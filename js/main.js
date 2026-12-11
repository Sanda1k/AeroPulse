// 1. Мобильное меню (бургер)
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
if (burger && nav) {
  burger.addEventListener('click', () => nav.classList.toggle('open'));
}

// Форматирование числа в цену с символом рубля
const rub = n => n.toLocaleString('ru-RU') + ' ₽';

// 2. Функции для работы с localStorage (замена базы данных в браузере)
function getUser() {
  return localStorage.getItem('aeropulse_user') || '';
}

function setUser(name) {
  if (name) {
    localStorage.setItem('aeropulse_user', name);
  } else {
    localStorage.removeItem('aeropulse_user');
  }
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('aeropulse_cart')) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('aeropulse_cart', JSON.stringify(cart));
  updateHeaderUI();
}

// 3. Добавляем разметку модальных окон на страницу через JS (чтобы не дублировать в HTML)
document.body.insertAdjacentHTML('beforeend', `
  <div id="auth-modal" class="modal" hidden>
    <div class="modal-box">
      <button type="button" class="modal-close" data-close aria-label="Закрыть">&times;</button>
      <h2 id="auth-title">Вход в аккаунт</h2>
      <p id="auth-hint" class="hint" hidden></p>

      <form id="auth-form">
        <label class="field">Логин или имя
          <input id="login-input" type="text" placeholder="Например, Иван" required>
        </label>
        <label class="field">Пароль
          <input id="pass-input" type="password" placeholder="Минимум 4 символа" minlength="4" required>
        </label>
        <button type="submit" class="btn">Войти</button>
      </form>

      <div id="auth-profile" hidden>
        <p>Вы вошли как <strong id="profile-name"></strong>.</p>
        <button type="button" id="logout-btn" class="btn">Выйти из аккаунта</button>
      </div>
    </div>
  </div>

  <div id="cart-modal" class="modal" hidden>
    <div class="modal-box">
      <button type="button" class="modal-close" data-close aria-label="Закрыть">&times;</button>
      <h2>Корзина билетов</h2>
      <p id="cart-empty" class="hint">Корзина пока пуста. Перейдите в раздел «Рейсы», чтобы выбрать билет.</p>
      <div id="cart-list"></div>
      <div id="cart-footer" class="cart-footer" hidden>
        <div class="cart-total">Итого: <span id="cart-total">0 ₽</span></div>
        <button type="button" id="checkout-btn" class="btn">Оформить заказ</button>
      </div>
      <p id="cart-msg" class="msg-ok" hidden></p>
    </div>
  </div>
`);

// Получаем ссылки на элементы шапки и модальных окон
const authBtn = document.getElementById('auth-btn');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');

const authModal = document.getElementById('auth-modal');
const authTitle = document.getElementById('auth-title');
const authHint = document.getElementById('auth-hint');
const authForm = document.getElementById('auth-form');
const authProfile = document.getElementById('auth-profile');
const profileName = document.getElementById('profile-name');
const logoutBtn = document.getElementById('logout-btn');

const cartModal = document.getElementById('cart-modal');
const cartEmpty = document.getElementById('cart-empty');
const cartList = document.getElementById('cart-list');
const cartFooter = document.getElementById('cart-footer');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const cartMsg = document.getElementById('cart-msg');

// Обновление текста кнопки входа и счётчика билетов в шапке
function updateHeaderUI() {
  const user = getUser();
  if (authBtn) {
    authBtn.textContent = user ? user : 'Войти';
  }
  const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
  if (cartCount) {
    cartCount.textContent = totalQty;
  }
}

// Открытие окна входа или профиля
function openAuthModal(hintText = '') {
  const user = getUser();
  authHint.textContent = hintText;
  authHint.hidden = !hintText;

  if (user) {
    authTitle.textContent = 'Личный кабинет';
    authForm.hidden = true;
    authProfile.hidden = false;
    profileName.textContent = user;
  } else {
    authTitle.textContent = 'Вход в аккаунт';
    authForm.hidden = false;
    authProfile.hidden = true;
    authForm.reset();
  }
  authModal.hidden = false;
}

// Отрисовка списка билетов внутри окна корзины
function renderCartModal() {
  const cart = getCart();
  cartMsg.hidden = true;

  if (cart.length === 0) {
    cartEmpty.hidden = false;
    cartList.innerHTML = '';
    cartFooter.hidden = true;
    return;
  }

  cartEmpty.hidden = true;
  cartFooter.hidden = false;

  cartList.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-info">
        <strong>${item.number}: ${item.from} — ${item.to}</strong><br>
        Вылет: ${item.depart} · ${rub(item.price)} / билет
      </div>
      <div class="cart-controls">
        <button type="button" class="qty-btn" data-action="dec" data-index="${idx}">−</button>
        <span>${item.qty}</span>
        <button type="button" class="qty-btn" data-action="inc" data-index="${idx}">+</button>
        <button type="button" class="del-btn" data-action="del" data-index="${idx}" title="Удалить">&times;</button>
      </div>
    </div>
  `).join('');

  const sum = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  cartTotal.textContent = rub(sum);
}

// Обработчики кнопок шапки и форм
if (authBtn) {
  authBtn.addEventListener('click', () => openAuthModal());
}

if (cartBtn) {
  cartBtn.addEventListener('click', () => {
    renderCartModal();
    cartModal.hidden = false;
  });
}

authForm.addEventListener('submit', e => {
  e.preventDefault();
  const login = document.getElementById('login-input').value.trim();
  if (!login) return;
  setUser(login);
  updateHeaderUI();
  authModal.hidden = true;
});

logoutBtn.addEventListener('click', () => {
  setUser('');
  updateHeaderUI();
  authModal.hidden = true;
});

// Изменение количества билетов (+ / −) и удаление из корзины
cartList.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const index = Number(btn.dataset.index);
  const action = btn.dataset.action;
  const cart = getCart();

  if (action === 'inc') {
    cart[index].qty += 1;
  } else if (action === 'dec') {
    cart[index].qty -= 1;
    if (cart[index].qty <= 0) cart.splice(index, 1);
  } else if (action === 'del') {
    cart.splice(index, 1);
  }

  saveCart(cart);
  renderCartModal();
});

// Оформление заказа: если не вошёл в аккаунт — просим авторизоваться
checkoutBtn.addEventListener('click', () => {
  const user = getUser();
  if (!user) {
    cartModal.hidden = true;
    openAuthModal('Чтобы оформить заказ, сначала войдите в аккаунт.');
    return;
  }

  saveCart([]);
  renderCartModal();
  cartMsg.textContent = `Заказ успешно оформлен на имя ${user}!`;
  cartMsg.hidden = false;
});

// Закрытие модальных окон по крестику или клику по тёмному фону
document.addEventListener('click', e => {
  if (e.target.matches('[data-close]') || e.target.classList.contains('modal')) {
    authModal.hidden = true;
    cartModal.hidden = true;
  }
});

// 4. Таблица рейсов (работает только на странице flights.html)
const tbody = document.querySelector('#flights tbody');
if (tbody && typeof FLIGHTS !== 'undefined') {
  const filter = document.getElementById('filter');
  const sort = document.getElementById('sort');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');

  function render() {
    const q = filter.value.trim().toLowerCase();
    const list = FLIGHTS.filter(f => (f.from + ' ' + f.to + ' ' + f.number).toLowerCase().includes(q));
    list.sort(sort.value === 'price'
      ? (a, b) => a.price - b.price
      : (a, b) => a.depart.localeCompare(b.depart));

    tbody.innerHTML = list.map(f => `
      <tr>
        <td>${f.number}</td>
        <td>${f.from} — ${f.to}</td>
        <td>${f.depart}</td>
        <td>${f.duration}</td>
        <td>${rub(f.price)}</td>
        <td><button type="button" class="btn-buy" data-number="${f.number}">В корзину</button></td>
      </tr>
    `).join('');

    count.textContent = 'Найдено рейсов: ' + list.length;
    empty.hidden = list.length > 0;
  }

  // Добавление выбранного рейса в корзину
  tbody.addEventListener('click', e => {
    const btn = e.target.closest('.btn-buy');
    if (!btn) return;

    const flight = FLIGHTS.find(f => f.number === btn.dataset.number);
    if (!flight) return;

    const cart = getCart();
    const existing = cart.find(item => item.number === flight.number);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...flight, qty: 1 });
    }
    saveCart(cart);

    btn.textContent = 'Добавлено ✓';
    setTimeout(() => { btn.textContent = 'В корзину'; }, 800);
  });

  filter.addEventListener('input', render);
  sort.addEventListener('change', render);
  render();
}

// Обновляем шапку сразу при открытии любой страницы
updateHeaderUI();