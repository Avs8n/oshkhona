(() => {
'use strict';
// Телефон для WhatsApp и Telegram. Номера в кнопках «Позвонить» меняются в index.html.
const PHONE = '79687771001';
// Блюда в слайдере «С чего начать»: названия как в js/menu.js
const FIRST = ['Шашлык из бараньей мякоти', 'Шурпа из баранины', 'Казан-кебаб', 'Люля-кебаб из баранины', 'Лагман по-уйгурски', 'Дорадо на углях с наршарабом', 'Чучвара', 'Салат Мангал', 'Лепешка'];
// Короткий пересказ отзывов с Яндекс Карт
const REVIEWS = [
  ['Тима Г.', 'ноябрь 2026', 'Искали, где позавтракать в девять утра. Понравились рисовая каша, омлет, чучвара и шурпа.'],
  ['Александра П.', 'сентябрь 2026', 'Чистый зал, хорошая музыка и вежливая команда. Цены устроили, в планах вернуться.'],
  ['Natalia V.', 'август 2026', 'На столе были шурпа из баранины, шашлык и салаты. На веранде спокойно, хотя рядом выставочные павильоны.'],
  ['Марина', 'октябрь 2025', 'Праздновали день рождения, и кафе поздравило именинника подарками. Отдельная похвала куриному супу с лапшой.'],
  ['Ростислав Д.', 'октябрь 2025', 'После завтрака настроение держалось весь день, поэтому ужин перед дорогой тоже был здесь.'],
  ['Галина С.', 'июнь 2024', 'В шатрах хватает места для коляски, детям есть где играть. Хвалят люля, шурпу и овощи на мангале.'],
  ['Юлия Л.', 'октябрь 2022', 'Взяли дорадо и люля-кебаб. Порции такие, что половину пришлось забрать домой.'],
];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = calm ? 'auto' : 'smooth';
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ALL = new Map(MENU.flatMap(c => c.items).map(i => [i.id, i]));
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c;

// ---------- Корзина
let cart = {};
try { cart = JSON.parse(localStorage.getItem('oshkhona-cart')) || {}; } catch {}
for (const id in cart) if (!ALL.has(+id) || !(cart[id] > 0)) delete cart[id];
const sum = () => Object.entries(cart).reduce((s, [id, n]) => s + ALL.get(+id).price * n, 0);
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);

const qtyHTML = it => {
  const n = cart[it.id] || 0;
  return (n ? `<button type="button" class="sub" data-d="-1" aria-label="Убрать: ${it.name}">${ic('minus')}</button><b>${n}</b>` : '') +
    `<button type="button" class="add" data-d="1" aria-label="Добавить: ${it.name}">${ic('plus')}</button>`;
};
const card = (it, i = 0, pic = true) => `<article class="dish" style="--i:${i}">
  ${pic && it.img ? `<div class="dish__pic"><img src="img/menu/${it.img}" width="640" height="480" loading="lazy" alt="${it.name}" draggable="false"></div>` : ''}
  <div class="dish__b"><div class="dish__t"><h3>${it.name}</h3><small>${it.size}${it.desc ? '. ' + it.desc : ''}</small></div>
  <div class="dish__f"><span class="price">${rub(it.price)}</span><div class="qty" data-id="${it.id}">${qtyHTML(it)}</div></div></div></article>`;

function refresh(id) {
  try { localStorage.setItem('oshkhona-cart', JSON.stringify(cart)); } catch {}
  $$(id ? `.qty[data-id="${id}"]` : '.qty').forEach(q => { q.innerHTML = qtyHTML(ALL.get(+q.dataset.id)); });
  const n = count(), b = $('.badge'), p = $('#pill');
  b.hidden = !n; b.textContent = n;
  p.hidden = !n; $('span', p).textContent = `${n} ${plural(n, 'блюдо', 'блюда', 'блюд')}, ${rub(sum())}`;
  $('#total').textContent = rub(sum());
  $('#cartForm').hidden = !n;
}
function drawCart() {
  const ids = Object.keys(cart);
  $('#cartList').innerHTML = ids.length
    ? ids.map(id => { const it = ALL.get(+id); return `<div class="cart__row"><div>${it.name}<small>${rub(it.price)}</small></div><div class="qty" data-id="${id}">${qtyHTML(it)}</div></div>`; }).join('')
    : '<p class="empty">Пока пусто. Добавьте блюда из меню кнопкой с плюсом.</p>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('.qty button');
  if (b) {
    const q = b.parentNode, id = q.dataset.id, d = +b.dataset.d, inCart = q.closest('#cart');
    cart[id] = (cart[id] || 0) + d;
    if (cart[id] <= 0) delete cart[id];
    refresh(id);
    if (inCart && !cart[id]) drawCart();
    (q.isConnected ? (d < 0 && $('.sub', q)) || $('.add', q) : $('[data-close]')).focus({ preventScroll: true });
    if (d > 0) { q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop'); }
    return;
  }
  if (e.target.closest('[data-cart]')) { drawCart(); refresh(); $('#cart').showModal(); }
  if (e.target.closest('[data-close]') || e.target.id === 'cart') $('#cart').close();
});

// ---------- Меню
$('#firstTrack').innerHTML = FIRST.map(n => [...ALL.values()].find(i => i.name === n)).filter(Boolean).map(i => card(i)).join('');
const tabs = $('#tabs'), grid = $('#grid');
tabs.innerHTML = MENU.map((c, i) => `<button type="button" role="tab" aria-controls="grid" data-i="${i}">${c.title}</button>`).join('');
function show(i, user) {
  const c = MENU[i], rows = c.id === 'drink' || c.id === 'sauce';
  $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  grid.className = rows ? 'grid grid--rows' : 'grid';
  grid.innerHTML = c.items.map((it, k) => card(it, k, !rows)).join('');
  if (!user) return;
  const b = tabs.children[i];
  tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: smooth });
  const y = grid.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom;
  if (y < -20) scrollBy({ top: y - 10, behavior: smooth });
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i, true); });
tabs.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  const i = (+document.activeElement.dataset.i + d + MENU.length) % MENU.length;
  show(i, true); tabs.children[i].focus({ preventScroll: true });
});
show(0);

$('#revTrack').innerHTML = REVIEWS.map(([n, d, t]) => `<article class="rev"><header><i aria-hidden="true">${n[0]}</i><div><b>${n}</b><time>${d}</time></div></header><p>${t}</p><span class="stars" role="img" aria-label="Оценка 5 из 5">★★★★★</span></article>`).join('');

// ---------- Слайдеры: свайп, мышь, стрелки
$$('.arrows').forEach(box => {
  const t = document.getElementById(box.dataset.for);
  box.innerHTML = `<button type="button" aria-label="Назад">${ic('left')}</button><button type="button" aria-label="Вперёд">${ic('right')}</button>`;
  const [l, r] = box.children;
  const go = d => t.scrollBy({ left: d * Math.max(t.firstElementChild.offsetWidth + 20, t.clientWidth * .6), behavior: smooth });
  l.onclick = () => go(-1); r.onclick = () => go(1);
  const upd = () => { l.disabled = t.scrollLeft < 8; r.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8; };
  t.addEventListener('scroll', upd, { passive: true });
  new ResizeObserver(upd).observe(t);
  let x = null, s = 0, moved = false;
  t.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('button')) { x = e.clientX; s = t.scrollLeft; moved = false; }
  });
  addEventListener('pointermove', e => {
    if (x === null) return;
    if (Math.abs(e.clientX - x) > 5) { moved = true; t.classList.add('drag'); }
    if (moved) t.scrollLeft = s - (e.clientX - x);
  });
  addEventListener('pointerup', e => {
    if (x === null) return;
    const d = e.clientX - x;
    x = null;
    if (!moved) return;
    const w = t.firstElementChild.offsetWidth + 20;
    t.scrollTo({ left: (d < 0 ? Math.ceil : Math.floor)(t.scrollLeft / w) * w, behavior: smooth });
    setTimeout(() => t.classList.remove('drag'), 420);
  });
});

// ---------- Отправка заявки в мессенджер
let tt;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 5000); };
function send(via, text) {
  const q = encodeURIComponent(text);
  const url = via === 'tg' ? `https://t.me/+${PHONE}?text=${q}` : `https://wa.me/${PHONE}?text=${q}`;
  navigator.clipboard?.writeText(text).then(() => toast('Текст скопирован. Если он не появился в чате, просто вставьте его.'), () => {});
  const w = window.open(url, '_blank');
  if (w) w.opener = null; else location.href = url;
}
const fail = (box, msg, el) => {
  box.textContent = msg;
  $$('.bad').forEach(b => b.classList.remove('bad'));
  if (el) { el.classList.add('bad'); el.focus(); }
};

// Московское время, чтобы часы работы совпадали у гостей из любого города
const msk = () => new Date(Date.now() + 3 * 36e5);
const day = d => d.toISOString().slice(0, 10);
{
  const s = $('#status'), open = msk().getUTCHours() >= 9;
  s.textContent = open ? 'Сейчас открыто, до полуночи' : 'Сейчас закрыто, откроемся в 9:00';
  s.classList.toggle('is-open', open); s.hidden = false;
}
const bf = $('#bookForm'), date = bf.elements.date, time = bf.elements.time;
for (let m = 9 * 60; m <= 23 * 60; m += 30) time.add(new Option(`${m / 60 | 0}:${m % 60 ? '30' : '00'}`));
{
  const n = msk();
  date.min = day(n);
  date.value = day(n.getUTCHours() >= 18 ? new Date(+n + 864e5) : n);
  time.value = '19:00';
}
let guests = 2;
bf.addEventListener('click', e => {
  const b = e.target.closest('[data-g]');
  if (b) { guests = Math.min(60, Math.max(1, guests + +b.dataset.g)); $('#guests').textContent = guests; }
});
bf.addEventListener('submit', e => {
  e.preventDefault();
  const err = $('#bookErr'), name = bf.elements.name.value.trim(), [h, m] = time.value.split(':').map(Number), n = msk();
  if (!date.value || date.value < day(n)) return fail(err, 'Выберите день, начиная с сегодняшнего.', date);
  if (date.value === day(n) && h * 60 + m <= n.getUTCHours() * 60 + n.getUTCMinutes()) return fail(err, 'Это время уже прошло. Выберите время попозже.', time);
  if (!name) return fail(err, 'Напишите имя, на кого записать столик.', bf.elements.name);
  fail(err, '');
  const d = new Date(date.value + 'T12:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' });
  send(e.submitter?.value, `Здравствуйте! Хочу забронировать столик.\nДень: ${d}\nВремя: ${time.value}\nГостей: ${guests}\nМесто: ${bf.elements.spot.value}\nИмя: ${name}`);
});
const cf = $('#cartForm');
cf.addEventListener('change', () => { $('#addrF').hidden = cf.elements.way.value !== 'Доставка'; });
cf.addEventListener('submit', e => {
  e.preventDefault();
  const way = cf.elements.way.value, addr = cf.elements.addr.value.trim(), note = cf.elements.note.value.trim();
  if (way === 'Доставка' && !addr) return fail($('#cartErr'), 'Укажите адрес доставки.', cf.elements.addr);
  fail($('#cartErr'), '');
  const list = Object.entries(cart).map(([id, n]) => { const i = ALL.get(+id); return `${i.name} × ${n}: ${rub(i.price * n)}`; }).join('\n');
  send(e.submitter?.value, `Здравствуйте! Хочу сделать заказ.\n\n${list}\n\nИтого: ${rub(sum())}\n${way}${way === 'Доставка' ? ': ' + addr : ''}${note ? '\nКомментарий: ' + note : ''}`);
});

// ---------- Оригиналы отзывов: официальный виджет Яндекса, грузится по нажатию
$('#revBtn').onclick = e => {
  const b = $('#revBox'), open = b.hidden;
  if (open && !b.firstChild) b.innerHTML = '<iframe src="https://yandex.ru/maps-reviews-widget/79729126492?comments" title="Отзывы об «Ошхоне» на Яндекс Картах"></iframe>';
  b.hidden = !open;
  e.target.setAttribute('aria-expanded', open);
  e.target.textContent = open ? 'Свернуть отзывы' : 'Открыть отзывы с Яндекс Карт';
};

// ---------- Шапка, меню на телефоне, подсветка раздела
const head = $('#top'), burger = $('#burger'), plate = $('#plate');
const nav = o => { head.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
burger.onclick = () => nav(!head.classList.contains('open'));
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) nav(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') nav(false); });
const onScroll = () => {
  head.classList.toggle('stuck', scrollY > 30);
  if (!calm && scrollY < innerHeight) plate.style.setProperty('--py', scrollY * .12 + 'px');
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('#nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50%' });
['hero', 'menu', 'place', 'booking', 'reviews', 'contacts'].forEach(i => spy.observe(document.getElementById(i)));
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8%' });
$$('.rv').forEach(e => io.observe(e));

// ---------- Искры от мангала
const cv = $('#embers');
if (!calm && cv.getContext) {
  const c = cv.getContext('2d');
  let W, H, on = false, P = [];
  const size = () => { const k = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); };
  const born = p => Object.assign(p, { x: W * (W > 900 ? .45 + Math.random() * .55 : Math.random()), y: H + Math.random() * 40, r: .7 + Math.random() * 1.9, v: .35 + Math.random() * 1.1, s: Math.random() * 6.3, a: .4 + Math.random() * .6 });
  const tick = () => {
    if (!on) return;
    c.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y -= p.v; p.s += .025; p.x += Math.sin(p.s) * .45;
      const l = Math.max(0, p.y / H);
      if (l < .06) born(p);
      c.globalAlpha = Math.min(1, p.a * l * (.65 + .35 * Math.sin(p.s * 4)));
      c.fillStyle = l > .6 ? '#ffb347' : '#f0702a';
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.3); c.fill();
    }
    requestAnimationFrame(tick);
  };
  size();
  new ResizeObserver(size).observe(cv);
  P = Array.from({ length: W > 900 ? 60 : 28 }, () => { const p = born({}); p.y = Math.random() * H; return p; });
  new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) tick(); }).observe(cv);
}
refresh();
})();
