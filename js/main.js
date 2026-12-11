const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
if (burger && nav) {
  burger.addEventListener('click', () => nav.classList.toggle('open'));
}

// Фильтр рейсов на странице flights.html
const filter = document.getElementById('filter');
const rows = document.querySelectorAll('#flights tbody tr');
if (filter) {
  filter.addEventListener('input', () => {
    const q = filter.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach(r => {
      const ok = r.textContent.toLowerCase().includes(q);
      r.hidden = !ok;
      if (ok) shown++;
    });
    document.getElementById('empty').hidden = shown > 0;
  });
}
