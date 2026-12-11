// Sea Chic — store behaviour (products, cart, carousels, quick view, search)
const SAR = '<svg class="sar" viewBox="0 0 24 24"><path d="M9 2v16l-6 1.5M15 1v17l6-1.5M3 10l18-4M3 15l18-4M14 22l7-1.5"/></svg>';
const EYE = '<svg viewBox="0 0 24 24"><path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';

// Grid order matches the design (RTL: first item sits on the right)
const PRODUCTS = [
  { id: 'kimono',   name: 'شال بحر',     price: 68, img: 'assets/p-kimono.jpg',   tags: ['women'] },
  { id: 'shorts',   name: 'شورت رجالي',  price: 60, img: 'assets/p-shorts.jpg',   tags: ['men', 'shorts'] },
  { id: 'swimsuit', name: 'فستان سباحة', price: 68, img: 'assets/p-swimsuit.jpg', tags: ['women', 'swimwear'] },
  { id: 'pouch',    name: 'حامي جوال',   price: 68, img: 'assets/p-pouch.jpg',    tags: ['women', 'men'] },
  { id: 'sandals',  name: 'حذاء بحر',    price: 68, img: 'assets/p-sandals.jpg',  tags: ['women'] },
  { id: 'hat',      name: 'قبعة نسائية', price: 50, img: 'assets/p-hat.jpg',      tags: ['women', 'hats'] },
];
const FILTER_NAMES = { women: 'القسم النسائي', men: 'القسم الرجالي', shorts: 'شورتات', hats: 'قبعات', glasses: 'نظارات', swimwear: 'مايوهات' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => PRODUCTS.find(p => p.id === id);

/* ---------- Products ---------- */
const grid = $('#grid');
grid.innerHTML = PRODUCTS.map(p => `
  <article class="card" data-id="${p.id}">
    <div class="card__media">
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <button class="eye" data-view="${p.id}" aria-label="عرض سريع">${EYE}</button>
    </div>
    <h3>${p.name}</h3>
    <p class="price">${p.price} ${SAR}</p>
    <button class="add-btn" data-add="${p.id}"><span>+</span> إضافة للسلة</button>
  </article>`).join('');

function applyFilter(tag, query = '') {
  let shown = 0;
  $$('.card', grid).forEach(card => {
    const p = byId(card.dataset.id);
    const ok = (!tag || p.tags.includes(tag)) && (!query || p.name.includes(query));
    card.classList.toggle('hidden', !ok);
    shown += ok;
  });
  const old = $('.filter-note');
  if (old) old.remove();
  if (tag || query) {
    const label = tag ? FILTER_NAMES[tag] : `"${query}"`;
    grid.insertAdjacentHTML('afterbegin',
      `<p class="filter-note">${shown ? 'عرض: ' + label : 'لا توجد منتجات في ' + label + ' حالياً'} <button data-clear>عرض الكل</button></p>`);
  }
}

/* ---------- Cart ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('seachic-cart') || '{}'); } catch (e) {}
function renderCart(bump) {
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = Object.entries(cart).reduce((s, [id, q]) => s + byId(id).price * q, 0);
  $$('[data-cart-count]').forEach(el => {
    el.textContent = count || (el.classList.contains("badge") ? "" : 0);
    el.classList.toggle('on', count > 0);
    if (bump) { el.classList.toggle('bump', false); void el.offsetWidth; el.classList.add('bump'); }
  });
  $('#cartTotal').textContent = total;
  $('#cartItems').innerHTML = count ? Object.entries(cart).map(([id, q]) => {
    const p = byId(id);
    return `<li><img src="${p.img}" alt=""><div class="info">${p.name}<small>${p.price} ر.س</small></div>
      <div class="qty"><button data-dec="${id}">−</button>${q}<button data-inc="${id}">+</button></div></li>`;
  }).join('') : '<p class="cart__empty">السلة فاضية.. ابدئي التسوق 🌴</p>';
  try { localStorage.setItem('seachic-cart', JSON.stringify(cart)); } catch (e) {}
}
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart(true);
  toast('تمت الإضافة للسلة ✓');
}
renderCart();

/* ---------- Panels ---------- */
const overlay = $('#overlay');
function openPanel(el) { closeAll(); el.classList.add('on'); overlay.classList.add('on'); }
function closeAll() { $$('.drawer,.cart,.modal,.search').forEach(x => x.classList.toggle('on', false)); overlay.classList.toggle('on', false); }

let viewing = null;
document.addEventListener('click', e => {
  const t = e.target;
  const f = t.closest('[data-filter]');           if (f) applyFilter(f.dataset.filter);
  if (t.closest('[data-clear]'))                   { applyFilter(null); $('#searchInput').value = ''; }
  const a = t.closest('[data-add]');              if (a) addToCart(a.dataset.add);
  const inc = t.closest('[data-inc]');            if (inc) { cart[inc.dataset.inc]++; renderCart(); }
  const dec = t.closest('[data-dec]');            if (dec) { if (--cart[dec.dataset.dec] <= 0) delete cart[dec.dataset.dec]; renderCart(); }
  const v = t.closest('[data-view]');
  if (v) {
    const p = byId(v.dataset.view); viewing = p.id;
    $('#modalImg').src = p.img; $('#modalImg').alt = p.name;
    $('#modalName').textContent = p.name;
    $('#modalPrice').innerHTML = `${p.price} ${SAR}`;
    openPanel($('#modal'));
  }
});
overlay.onclick = closeAll;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
$('#menuBtn').onclick = () => openPanel($('#drawer'));
$('#drawerClose').onclick = closeAll;
$$('#drawer a').forEach(a => a.addEventListener('click', closeAll));
$$('a[href="#cart"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openPanel($('#cart')); }));
$('#cartClose').onclick = closeAll;
$('#checkout').onclick = () => toast(Object.keys(cart).length ? 'شكراً لك! تم استلام طلبك 🎉' : 'السلة فاضية');
$$('a[href="#login"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('تسجيل الدخول قريباً'); }));
$('#searchBtn').addEventListener('click', e => {
  e.preventDefault(); openPanel($('#search')); setTimeout(() => $('#searchInput').focus(), 300);
});
$('#searchInput').addEventListener('input', e => {
  applyFilter(null, e.target.value.trim());
  $('#products').scrollIntoView({ block: 'start' });
});
$('#searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') closeAll(); });
$('#modalClose').onclick = closeAll;
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeAll(); });
$('#modalAdd').onclick = () => { addToCart(viewing); closeAll(); };
$('.bottom-nav a[href="#home"]').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0 }); });

/* ---------- Carousels (5 dots like the design, auto-play) ---------- */
$$('[data-carousel]').forEach(c => {
  const track = $('.carousel__track', c), dots = $('[data-dots]', c), N = 5;
  dots.innerHTML = Array.from({ length: N }, (_, i) => `<button aria-label="${i + 1}"></button>`).join('');
  const slides = $$('.slide', track);
  const step = () => Math.abs(slides[1].offsetLeft - slides[0].offsetLeft);
  const go = i => track.scrollTo({ left: -(i * step()) }); // RTL scrolls to negative offsets
  const sync = () => {
    const i = Math.min(N - 1, Math.round(Math.abs(track.scrollLeft) / step()));
    $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === i));
    return i;
  };
  $$('button', dots).forEach((b, i) => { b.onclick = () => go(i); });
  track.addEventListener('scroll', sync, { passive: true });
  // The design shows the middle dot active
  requestAnimationFrame(() => { track.style.scrollBehavior = 'auto'; go(2); track.style.scrollBehavior = ''; sync(); });
  const next = () => go((sync() + 1) % N);
  let timer = setInterval(next, 4000);
  c.addEventListener('pointerenter', () => clearInterval(timer));
  c.addEventListener('pointerleave', () => { timer = setInterval(next, 4000); });
});

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.toggle('on', false), 1800);
}
