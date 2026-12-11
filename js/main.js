const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
if (burger && nav) {
  burger.addEventListener('click', () => nav.classList.toggle('open'));
}

// Рейсы: данные берутся из data/flights.js (массив FLIGHTS)
const tbody = document.querySelector('#flights tbody');
if (tbody && typeof FLIGHTS !== 'undefined') {
  const filter = document.getElementById('filter');
  const sort = document.getElementById('sort');
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  const rub = n => n.toLocaleString('ru-RU') + ' ₽';

  function render() {
    const q = filter.value.trim().toLowerCase();
    const list = FLIGHTS.filter(f => (f.from + ' ' + f.to + ' ' + f.number).toLowerCase().includes(q));
    list.sort(sort.value === 'price'
      ? (a, b) => a.price - b.price
      : (a, b) => a.depart.localeCompare(b.depart));
    tbody.innerHTML = list.map(f =>
      `<tr><td>${f.number}</td><td>${f.from} — ${f.to}</td><td>${f.depart}</td><td>${f.duration}</td><td>${rub(f.price)}</td></tr>`
    ).join('');
    count.textContent = 'Найдено рейсов: ' + list.length;
    empty.hidden = list.length > 0;
  }
  filter.addEventListener('input', render);
  sort.addEventListener('change', render);
  render();
}
