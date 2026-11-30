/* ==========================================================================
   ROVAN STYLE · ESTADO Y UTILIDADES
   --------------------------------------------------------------------------
   Aquí viven las "reglas" de la tienda que se usan en todas las páginas:
   carrito, favoritos, usuarios, descuentos, envío, avisos, ventanas modales…
   Todo se guarda en el navegador con localStorage (no hay servidor).
   ========================================================================== */

/* ---------- Atajos para escribir menos código ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const money  = n => `${CONFIG.currency} ${Number(n).toFixed(2)}`;
const round2 = n => Math.round(n * 100) / 100;
const cap    = s => s.charAt(0).toUpperCase() + s.slice(1);
const norm   = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/* Escapa texto escrito por el usuario antes de mostrarlo en HTML (seguridad) */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

/* Dibuja un icono del sprite que está en index.html */
const icon = (name, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

/* ---------- Guardado en el navegador (localStorage) ---------- */
const DB = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem('rovan_' + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  },
  write(key, value) {
  try { localStorage.setItem('rovan_' + key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}
};

/* Datos vacíos del proceso de compra */
const defaultCheckout = () => ({
  id: { email: '', name: '', last: '', doc: '', phone: '', promo: false },
  delivery: { mode: 'home', dept: '', prov: '', dist: '', street: '', number: '', extra: '', recipient: '', method: 'standard', pickup: 'pk1' },
  payment: 'card',
  done: { 1: false, 2: false, 3: false },
  shippingKnown: false
});

/* ---------- ESTADO GLOBAL ---------- */
const State = {
  cart:     DB.read('cart', []),            // [{ key, id, color, size, qty }]
  wishlist: DB.read('wishlist', []),        // [ 'PRE-01', ... ]
  users:    DB.read('users', []),           // cuentas creadas (DEMO: sin servidor)
  session:  DB.read('session', null),       // correo del usuario con sesión iniciada
  reviews:  DB.read('reviews', null) || REVIEWS_SEED.slice(),
  orders:   DB.read('orders', []),
  coupon:   DB.read('coupon', null),
  leads:    DB.read('leads', []),           // correos captados por el popup
  checkout: DB.read('checkout', null) || defaultCheckout()
};
const save = key => DB.write(key, State[key]);
/* ---------- CATÁLOGO DINÁMICO (BASE + ADMIN) ---------- PUNTO 4 M*/
const CUSTOM_PRODUCTS_KEY = 'customProducts';
const DELETED_PRODUCTS_KEY = 'deletedProducts';

function getCatalogList() {
  const deleted = new Set(DB.read(DELETED_PRODUCTS_KEY, []));
  const custom = DB.read(CUSTOM_PRODUCTS_KEY, []);
  const base = (typeof PRODUCTS !== 'undefined' ? PRODUCTS : [])
    .filter(p => !deleted.has(p.id));

  const mapById = new Map();
  base.forEach(p => mapById.set(p.id, { ...p }));
  custom.forEach(p => {
    if (!deleted.has(p.id)) mapById.set(p.id, { ...p });
  });
  return Array.from(mapById.values());
}

function syncCatalog() {
  const list = getCatalogList();
  Object.keys(PRODUCT_MAP).forEach(k => delete PRODUCT_MAP[k]);
  list.forEach(p => { PRODUCT_MAP[p.id] = p; });
  return list;
}

function addCatalogProduct(product) {
  const custom = DB.read(CUSTOM_PRODUCTS_KEY, []).filter(p => p.id !== product.id);
  const deleted = DB.read(DELETED_PRODUCTS_KEY, []).filter(id => id !== product.id);
  custom.push(product);
  const saved = DB.write(CUSTOM_PRODUCTS_KEY, custom); 
  DB.write(DELETED_PRODUCTS_KEY, deleted);
  syncCatalog();
  return saved;                                          
}
function updateCatalogProductPrice(id, newPrice) {
  const prod = getProduct(id);
  const price = round2(Number(newPrice));
  if (!prod || Number.isNaN(price) || price <= 0) return false;

  const custom = DB.read(CUSTOM_PRODUCTS_KEY, []).filter(p => p.id !== id);
  const updated = { ...prod, price };

  if (updated.oldPrice && updated.oldPrice <= updated.price) {
    updated.oldPrice = null;
  }

  custom.push(updated);
  const saved = DB.write(CUSTOM_PRODUCTS_KEY, custom);
  if (saved) syncCatalog();
  return saved;
}
function removeCatalogProduct(id) {
  const custom = DB.read(CUSTOM_PRODUCTS_KEY, []).filter(p => p.id !== id);
  const deleted = new Set(DB.read(DELETED_PRODUCTS_KEY, []));
  deleted.add(id);
  DB.write(CUSTOM_PRODUCTS_KEY, custom);
  DB.write(DELETED_PRODUCTS_KEY, Array.from(deleted));
  State.cart = State.cart.filter(i => i.id !== id);       save('cart');
  State.wishlist = State.wishlist.filter(x => x !== id);  save('wishlist');
  updateBadges();
  syncCatalog();
}

syncCatalog();

/* ---------- PRODUCTOS ---------- */
const getProduct  = id => PRODUCT_MAP[id];
const getCategory = id => CATEGORIES.find(c => c.id === id);
const sizesOf     = p  => SIZE_SETS[p.sizeType];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}
/* Simula tallas agotadas de forma estable (1 de cada 7). Cámbialo cuando tengas stock real. */
const sizeAvailable = (p, size, color) => p.sizeType === 'unica' || hashString(p.id + color + size) % 7 !== 0;

const artNo = (p, color) => `${p.id.replace('-', '')}-${color.slice(0, 3).toUpperCase()}`;

/* Ruta de la foto:  img/productos/PRE-01-negro.jpg  (la 2.ª foto: PRE-01-negro-2.jpg) */
const productImageURL = (p, color, n = 1) => {
  if (n === 1 && p && p.imageData) return p.imageData;
  return `${CONFIG.imageFolder}${p.id}-${color}${n > 1 ? '-' + n : ''}.${CONFIG.imageExt}`;
};

/* <img> del producto. Si la foto aún no existe, se muestra una ilustración de respaldo. */
function productImg(p, color, cls = '', n = 1) {
  return `<img class="${cls}" src="${productImageURL(p, color, n)}" alt="${esc(p.name)} en color ${PALETTE[color].name}" data-pid="${p.id}" data-color="${color}" loading="lazy" onerror="imgFallback(this)">`;
}
function imgFallback(img) {
  img.onerror = null;
  img.src = placeholderImage(getProduct(img.dataset.pid), img.dataset.color);
  img.classList.add('is-placeholder');
}

/* ---------- Ilustraciones de respaldo (mientras no subas tus fotos)---------- */
const _phCache = {};
function placeholderImage(p, color) {
  const key = p.id + color;
  if (_phCache[key]) return _phCache[key];

  const hex = PALETTE[color].hex;
  const line = 'stroke="rgba(0,0,0,.22)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  let shape = '';
  const n = norm(p.name);

  if (p.cat === 'calzados') {
    shape = `<g transform="translate(0 40)">
      <path d="M10 148 L10 112 Q10 104 19 102 L60 94 Q76 90 86 78 L100 62 Q108 54 118 60 L130 80 Q140 92 158 98 L180 106 Q196 111 196 128 L196 148 Z" fill="${hex}" ${line}/>
      <rect x="8" y="146" width="190" height="18" rx="8" fill="rgba(255,255,255,.75)" ${line}/>
      <path d="M96 74 l14 10 M104 66 l14 10 M112 62 l12 10" stroke="rgba(0,0,0,.28)" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  } else if (p.cat === 'abrigos') {
    shape = `<path d="M72 14 L34 30 L12 150 L44 156 L56 90 L56 215 L144 215 L144 90 L156 156 L188 150 L166 30 L128 14 L100 44 Z" fill="${hex}" ${line}/>
      <path d="M100 44 L100 215" stroke="rgba(0,0,0,.28)" stroke-width="2.4" fill="none"/>
      <path d="M72 14 L100 44 L128 14" fill="rgba(0,0,0,.12)" ${line}/>`;
  } else if (p.cat === 'accesorios') {
    if (/gorra|beanie|bucket/.test(n)) {
      shape = `<g transform="translate(0 20)"><path d="M30 140 Q30 60 100 55 Q170 60 170 140 Z" fill="${hex}" ${line}/>
        <path d="M30 140 Q100 124 170 140 L196 152 Q100 172 8 152 Z" fill="${hex}" ${line}/>
        <path d="M30 140 Q100 124 170 140" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/></g>`;
    } else if (/lentes|gafas/.test(n)) {
      shape = `<g transform="translate(0 20)"><circle cx="55" cy="130" r="38" fill="rgba(40,30,20,.28)" stroke="${hex}" stroke-width="9"/>
        <circle cx="145" cy="130" r="38" fill="rgba(40,30,20,.28)" stroke="${hex}" stroke-width="9"/>
        <path d="M93 126 Q100 114 107 126" fill="none" stroke="${hex}" stroke-width="8" stroke-linecap="round"/>
        <path d="M17 124 L2 112 M183 124 L198 112" stroke="${hex}" stroke-width="8" stroke-linecap="round"/></g>`;
    } else if (/reloj/.test(n)) {
      shape = `<g><rect x="75" y="10" width="50" height="200" rx="14" fill="${hex}" ${line}/>
        <circle cx="100" cy="112" r="48" fill="${hex}" ${line}/>
        <circle cx="100" cy="112" r="38" fill="rgba(255,255,255,.88)" ${line}/>
        <path d="M100 112 L100 90 M100 112 L116 120" stroke="#222" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
    } else {
      shape = `<path d="M70 62 Q70 14 100 14 Q130 14 130 62" fill="none" stroke="${hex}" stroke-width="9" stroke-linecap="round"/>
        <rect x="42" y="50" width="116" height="165" rx="30" fill="${hex}" ${line}/>
        <rect x="62" y="130" width="76" height="56" rx="14" fill="rgba(0,0,0,.14)" ${line}/>
        <path d="M62 100 L138 100" stroke="rgba(0,0,0,.25)" stroke-width="2.4"/>`;
    }
  } else if (p.sizeType === 'pantalon') {
    shape = `<path d="M55 15 L145 15 L153 215 L108 215 L100 85 L92 215 L47 215 Z" fill="${hex}" ${line}/>
      <path d="M55 15 L145 15 L146 38 L54 38 Z" fill="rgba(0,0,0,.14)" ${line}/>`;
  } else {
    shape = `<path d="M70 20 L35 38 L10 82 L42 98 L58 80 L58 205 L142 205 L142 80 L158 98 L190 82 L165 38 L130 20 Q100 48 70 20 Z" fill="${hex}" ${line}/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3ede2"/><stop offset="1" stop-color="#ded2bd"/></linearGradient></defs>
    <rect width="400" height="500" fill="url(#g)"/>
    <ellipse cx="200" cy="440" rx="110" ry="11" fill="rgba(60,40,20,.12)"/>
    <g transform="translate(60 72) scale(1.4)">${shape}</g>
    <text x="200" y="480" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" letter-spacing="1.5" fill="rgba(60,40,20,.5)">${p.id}-${color}.jpg</text>
  </svg>`;

  return (_phCache[key] = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg));
}

/* ---------- CARRITO ---------- */
const cartKey   = (id, color, size) => `${id}|${color}|${size}`;
const cartCount = () => State.cart.reduce((s, i) => s + i.qty, 0);

function addToCart(id, color, size, qty = 1) {
  const key = cartKey(id, color, size);
  const found = State.cart.find(i => i.key === key);
  if (found) found.qty = Math.min(10, found.qty + qty);
  else State.cart.push({ key, id, color, size, qty });
  save('cart');
  updateBadges(true);
}
function changeQty(key, delta) {
  const item = State.cart.find(i => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) State.cart = State.cart.filter(i => i.key !== key);
  else item.qty = Math.min(10, item.qty);
  save('cart');
  updateBadges();
}
function removeFromCart(key) {
  State.cart = State.cart.filter(i => i.key !== key);
  save('cart');
  updateBadges();
}

/* Gastos de envío según lo elegido en el checkout (null = aún no se conoce) */
function calcShipping(subtotal) {
  const ck = State.checkout, d = ck.delivery;
  if (!ck.shippingKnown) return null;
  if (d.mode === 'pickup') return 0;
  const lima = d.dept === 'Lima' || d.dept === 'Callao';
  if (d.method === 'express') return lima ? 18 : 35;
  if (subtotal >= CONFIG.freeShippingFrom) return 0;
  return lima ? 12 : 24;
}
/* Costo de cada método (para mostrar las opciones en el checkout) */
function shippingOptionCost(method, subtotal) {
  const d = State.checkout.delivery;
  const lima = d.dept === 'Lima' || d.dept === 'Callao';
  if (method === 'express') return lima ? 18 : 35;
  return subtotal >= CONFIG.freeShippingFrom ? 0 : (lima ? 12 : 24);
}

/* Calcula subtotal, descuentos, envío y total */
function cartTotals() {
  const items = State.cart.map(i => ({ ...i, product: getProduct(i.id) })).filter(i => i.product);
  const subtotal = round2(items.reduce((s, i) => s + i.product.price * i.qty, 0));

  const discounts = [];
  const user = currentUser();
  if (user && !user.welcomeUsed) {
    discounts.push({ label: `Bienvenida ROVAN Member (-${Math.round(CONFIG.welcomeDiscount * 100)}%)`, amount: round2(subtotal * CONFIG.welcomeDiscount) });
  }
  if (State.coupon && COUPONS[State.coupon]) {
    const c = COUPONS[State.coupon];
    discounts.push({ label: `Cupón ${State.coupon} (-${Math.round(c.percent * 100)}%)`, amount: round2(subtotal * c.percent) });
  }
  const discountTotal = round2(discounts.reduce((s, d) => s + d.amount, 0));
  const shipping = calcShipping(subtotal);
  const total = round2(subtotal - discountTotal + (shipping || 0));
  return { items, subtotal, discounts, discountTotal, shipping, total, count: cartCount() };
}

/* ---------- FAVORITOS ---------- */
const isWished = id => State.wishlist.includes(id);
function toggleWish(id) {
  if (isWished(id)) State.wishlist = State.wishlist.filter(x => x !== id);
  else State.wishlist.push(id);
  save('wishlist');
  updateBadges();
  $$(`[data-wish-id="${id}"]`).forEach(b => b.classList.toggle('is-active', isWished(id)));
  return isWished(id);
}

/* ======================== USUARIOS / SESIÓN (DEMO) ===========================
   ⚠ En una tienda real las cuentas y contraseñas se guardan en un servidor
   con cifrado. Aquí se guardan en tu navegador solo para aprender el flujo. */
const API_URL = 'https://rovan-style.onrender.com/api';

const getAuth = () => DB.read('auth', null);
const setAuth = authData => {
  DB.write('auth', authData);
  State.session = authData?.user?.email || null;
  save('session');
  updateHeaderAccount();
};
const currentUser = () => getAuth()?.user || null;

function loginUser(email, token = null, userObj = null) {
  const prev = getAuth();
  setAuth({
    token: token ?? prev?.token ?? null,
    user: userObj ?? prev?.user ?? { email }
  });
}

function logoutUser() {
  setAuth(null);
}
function updateHeaderAccount() {
  const user = currentUser();
  const link = $('#accountLink');
  link.href = user ? '#/cuenta' : '#/ingresar';
  link.setAttribute('aria-label', user ? `Mi cuenta (${user.name})` : 'Iniciar sesión');
  link.classList.toggle('is-logged', !!user);
  $('#headerRegister').hidden = !!user;
  const adminLink = $('#adminNavLink');
  if (adminLink) adminLink.hidden = !(user && user.role === 'admin');
}

/* ---------- INSIGNIAS DEL ENCABEZADO ---------- */
function updateBadges(bump = false) {
  const c = cartCount();
  const cartEl = $('#cartCount');
  cartEl.textContent = c;
  cartEl.hidden = c === 0;
  if (bump) {
    cartEl.classList.remove('bump');
    void cartEl.offsetWidth;            // reinicia la animación
    cartEl.classList.add('bump');
  }
  const wishEl = $('#wishCount');
  wishEl.textContent = State.wishlist.length;
  wishEl.hidden = State.wishlist.length === 0;
}

/* ---------- AVISOS (toast) ---------- */
function toast(message, opts = {}) {
  const el = document.createElement('div');
  el.className = 'toast' + (opts.type ? ' toast--' + opts.type : '');
  el.innerHTML = `<span>${message}</span>` + (opts.href ? `<a href="${opts.href}">${opts.action}</a>` : '');
  $('#toasts').appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, opts.time || 3400);
}

/* ---------- VENTANAS MODALES ---------- */
function openModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('is-open');
  m.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  const first = $('input, button.tab', m);
  if (first && id !== 'welcomeModal') setTimeout(() => first.focus(), 120);
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('is-open');
  m.setAttribute('aria-hidden', 'true');
  if (!$('.modal.is-open') && !$('.drawer.is-open') && !$('.search.is-open')) document.body.classList.remove('no-scroll');
  if (id === 'welcomeModal') DB.write('popupSeen', true);
}

/* ---------- ENLACES DE CONFIGURACIÓN (WhatsApp y redes) ---------- */
const waLink = msg => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg || CONFIG.whatsappMessage)}`;

function applyConfigLinks() {
  $('#socialTiktok').href = CONFIG.social.tiktok;
  $('#socialFacebook').href = CONFIG.social.facebook;
  $('#waFloat').href = waLink();
  $('#year').textContent = new Date().getFullYear();
}

/* ---------- ESTRELLAS ---------- */
const stars = (rating, cls = '') =>
  `<span class="stars ${cls}" aria-label="${rating} de 5 estrellas">` +
  [1, 2, 3, 4, 5].map(i => `<svg class="ico${i <= Math.round(rating) ? ' is-on' : ''}"><use href="#i-star"/></svg>`).join('') +
  `</span>`;

/* ---------- FECHAS ---------- */
const formatDate = iso => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
function deliveryDate(businessDays) {
  const d = new Date();
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return cap(d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'short' }));
}

/* ---------- VALIDACIÓN DE FORMULARIOS ---------- */
function clearErrors(form) {
  $$('[data-error-for]', form).forEach(e => (e.textContent = ''));
  $$('[data-error]', form).forEach(e => (e.textContent = ''));
  $$('.has-error', form).forEach(e => e.classList.remove('has-error'));
}
function setError(form, name, msg) {
  const el = $(`[data-error-for="${name}"]`, form) || $('[data-error]', form);
  if (el) el.textContent = msg;
  const input = form.elements[name];
  const box = input && input.closest ? input.closest('.field, .line-field, .check') : null;
  if (box) box.classList.add('has-error');
}
function focusFirstError(form) {
  const f = $('.has-error input, .has-error select', form);
  if (f) f.focus();
}
/* ---------- HISTORIAL DE COMPRAS PARA ADMIN ---------- */
function getRegisteredUsersOrders() {
  const registeredEmails = new Set(
    (State.users || []).map(u => String(u.email || '').trim().toLowerCase()).filter(Boolean)
  );
  const userByEmail = new Map(
    (State.users || []).map(u => [String(u.email || '').trim().toLowerCase(), u])
  );

  return (State.orders || []).map(o => {
    const emailNorm = String(o.email || '').trim().toLowerCase();
    const u = userByEmail.get(emailNorm);
    const fullName = u
      ? `${u.name || ''} ${u.last || ''}`.trim()
      : (o.idData?.name ? `${o.idData.name} ${o.idData.last || ''}`.trim() : emailNorm || 'Usuario');

    return {
      ...o,
      userName: fullName,
      isRegistered: registeredEmails.has(emailNorm)
    };
  });
}