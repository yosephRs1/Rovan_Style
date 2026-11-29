/* ==========================================================================
   ROVAN STYLE · SCRIPT PRINCIPAL
   --------------------------------------------------------------------------
   Contenido de este archivo:
     1) Navegación entre "páginas" (router con #hash)
     2) Piezas reutilizables (tarjeta de producto)
     3) Páginas: inicio, categorías, producto, favoritos, carrito, info
     4) Reseñas de clientes
     5) Buscador y menú móvil
     6) Eventos globales (clics, formularios, teclado)
     7) Arranque
   Las cuentas están en account.js, el checkout en checkout.js.
   ========================================================================== */

/* ==========================================================================
   1) ROUTER — cada ruta muestra una "página" dentro de <main id="app"> PUNTO 1 M
   ========================================================================== */
const ROUTES = [  
  { re: /^\/$/,                       name: 'home',     view: () => viewHome(),            mount: () => mountHome() },
  { re: /^\/categoria\/([\w-]+)$/,    name: 'category', view: id => viewCategory(id),      mount: () => renderCatalog(false) },
  { re: /^\/producto\/([\w-]+)$/,     name: 'product',  view: id => viewProduct(id),       mount: id => mountProduct(id) },
  { re: /^\/carrito$/,                name: 'cart',     view: () => viewCart() },
  { re: /^\/favoritos$/,              name: 'wishlist', view: () => viewWishlist() },
  { re: /^\/pedidos$/,                name: 'orders',   view: () => viewOrders() },
  { re: /^\/ingresar$/,               name: 'auth',     view: () => viewLogin() },
  { re: /^\/registro\/(\d|listo)$/,   name: 'auth',     view: s => viewRegister(s) },
  { re: /^\/cuenta$/,                 name: 'account',  view: () => viewAccount() },
  { re: /^\/checkout\/(\d)$/,         name: 'checkout', view: s => viewCheckout(s) },
  { re: /^\/confirmacion\/([\w-]+)$/, name: 'confirm',  view: id => viewConfirmation(id) },
  { re: /^\/info\/(\w+)$/,            name: 'info',     view: t => viewInfo(t) },
  { re: /^\/admin$/, name: 'admin', view: () => viewAdmin() },
  { re: /^\/historial-compras$/, name: 'admin-orders', view: () => viewAdminOrders() },
  { re: /^\/dashboard-ventas$/,       name: 'admin-dashboard',  view: () => viewAdminDashboard() }
];

/* Cambia de página PUNTO 1 M*/
function go(path) {
  if (location.hash === '#' + path) router();
  else location.hash = '#' + path;
}

/* Cambia de pagina PUNTO 1 M*/
function router() {
  const path = location.hash.replace(/^#/, '') || '/';
  const route = ROUTES.find(r => r.re.test(path));
  const params = route ? path.match(route.re).slice(1) : [];
  const app = $('#app');

  const html = route ? route.view(...params) : viewNotFound();
  if (html === null) return;                          // la vista redirigió a otra página

  closeOverlays();
  app.innerHTML = html;
  document.body.dataset.route = route ? route.name : 'notfound';
  window.scrollTo(0, 0);

  if (route && route.mount) route.mount(...params);
  initPageAnimations(app);
  collectParallax();

  // Transición de entrada de la página
  app.classList.remove('page-in');
  void app.offsetWidth;
  app.classList.add('page-in');

  // Pequeños ajustes según la página
  const activeCat = route && route.name === 'category' ? params[0]
    : route && route.name === 'product' && getProduct(params[0]) ? getProduct(params[0]).cat
    : route && route.name === 'orders' ? 'pedidos' : null;
  $$('.nav a, .nav-orders').forEach(a => a.classList.toggle('is-active', a.dataset.nav === activeCat));

  const prod = route && route.name === 'product' ? getProduct(params[0]) : null;
  $('#waFloat').href = prod
    ? waLink(`Hola ROVAN STYLE 👋, me interesa el producto "${prod.name}" (${prod.id}). ¿Me ayudan con tallas y disponibilidad?`)
    : waLink();

  const titles = { home: 'Moda urbana para hombre', cart: 'Mi bolsa', wishlist: 'Favoritos', orders: 'Mis pedidos', auth: 'Mi cuenta', account: 'Mi cuenta', checkout: 'Finalizar compra', confirm: 'Pedido confirmado' };
  let title = route ? (titles[route.name] || '') : 'Página no encontrada';
  if (route && route.name === 'category' && getCategory(params[0])) title = getCategory(params[0]).name;
  if (prod) title = prod.name;
  if (route && route.name === 'info' && INFO_PAGES[params[0]]) title = INFO_PAGES[params[0]].title;
  document.title = title ? `${title} — ROVAN STYLE` : 'ROVAN STYLE — Moda urbana para hombre';
}

/* ==========================================================================
   2) PIEZAS REUTILIZABLES
   ========================================================================== */
const catProducts = id => getCatalogList().filter(p => p.cat === id);

const priceHTML = p => (p.oldPrice && p.oldPrice > p.price)
  ? `<span class="price__now is-sale">${money(p.price)}</span><s>${money(p.oldPrice)}</s>`
  : `<span class="price__now">${money(p.price)}</span>`;

function tagHTML(p) {
  if (p.oldPrice && p.oldPrice > p.price) return `<span class="tag tag--sale">-${Math.round((1 - p.price / p.oldPrice) * 100)}%</span>`;
  if (p.tag === 'nuevo') return '<span class="tag">Nuevo</span>';
  if (p.tag === 'top') return '<span class="tag tag--dark">Top ventas</span>';
  return '';
}

/* Tarjeta de producto (estilo H&M): foto, favorito, tallas rápidas, nombre, precio y colores */
function productCard(p) {
  const color = p.colors[0];
  return `
  <article class="card">
    <div class="card__figure">
      <a class="card__media" href="#/producto/${p.id}" aria-label="Ver ${esc(p.name)}">
        ${productImg(p, color, 'card__img')}
        ${tagHTML(p)}
      </a>
      <button class="heart ${isWished(p.id) ? 'is-active' : ''}" data-action="wish" data-wish-id="${p.id}" aria-label="Guardar ${esc(p.name)} en favoritos">${icon('heart')}</button>
      <div class="card__quick">
        <span>Añadir rápido</span>
        <div class="card__sizes">
          ${sizesOf(p).map(s => `<button type="button" data-action="quick-add" data-id="${p.id}" data-size="${esc(s)}" ${sizeAvailable(p, s, color) ? '' : 'disabled'}>${esc(s)}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="card__info">
      <a href="#/producto/${p.id}"><h3>${esc(p.name)}</h3></a>
      <p class="price">${priceHTML(p)}</p>
      <div class="dots" aria-label="Colores disponibles">
        ${p.colors.map(c => `<i style="--c:${PALETTE[c].hex}" title="${PALETTE[c].name}"></i>`).join('')}
      </div>
    </div>
  </article>`;
}

const breadcrumb = parts => `<nav class="breadcrumb" aria-label="Ruta">${parts.map((p, i) =>
  i < parts.length - 1 ? `<a href="${p[1]}">${p[0]}</a><span>/</span>` : `<strong>${p[0]}</strong>`).join('')}</nav>`;

function viewNotFound() {
  return `<section class="page container empty"><p class="eyebrow">Error 404</p><h1 class="page__title">Esta página no existe</h1>
  <p class="muted">Quizás el enlace cambió. Vuelve al inicio y sigue explorando.</p><a class="btn btn--dark" href="#/">Ir al inicio</a></section>`;
}

function viewInfo(topic) {
  const page = INFO_PAGES[topic];
  if (!page) return viewNotFound();
  return `<section class="page container info">
    ${breadcrumb([['Inicio', '#/'], [page.title]])}
    <h1 class="page__title" data-split>${page.title}</h1>
    <div class="info__body">${page.body.map(t => `<p class="reveal">${t}</p>`).join('')}</div>
    <a class="btn btn--whatsapp" href="${waLink()}" target="_blank" rel="noopener noreferrer">${icon('whatsapp', 'ico--fill')} Escríbenos por WhatsApp</a>
  </section>`;
}

/* ==========================================================================
   3A) PÁGINA DE INICIO
   ========================================================================== */
function viewHome() {
  const user = currentUser();

  // 12 productos destacados (3 por categoría, intercalados)
  const picks = CATEGORIES.map(c => catProducts(c.id).filter(p => p.tag === 'top' || p.tag === 'nuevo').slice(0, 3));
  const featured = [0, 1, 2].flatMap(i => picks.map(arr => arr[i]).filter(Boolean));

  const words = ['URBAN STYLE', 'CASUAL MODERNO', 'ESSENTIALS', 'NEW SEASON', 'ROVAN'];
  const marquee = [...words, ...words, ...words].map(w => `<span>${w}</span><i></i>`).join('');

  return `
  <!-- PORTADA -->
  <section class="hero" id="top">
    <div class="hero__bg"><img src="${IMAGES.hero}" alt="" data-parallax="0.12" fetchpriority="high"></div>
    <div class="hero__shade"></div>
    <div class="ambient" aria-hidden="true">
      <span class="blob blob--1" data-mouse="0.5"></span>
      <span class="blob blob--2" data-mouse="-0.35"></span>
      <span class="blob blob--3" data-mouse="0.2"></span>
    </div>
    <div class="hero__glow" aria-hidden="true"></div>

    <div class="container hero__content">
      
      <h1 class="hero__title" data-split>Viste tu ritmo. Domina la ciudad</h1>
      <p class="hero__lead reveal" style="--i:6">Moda urbana y casual moderna para hombres que marcan tendencia. Calidad premium, precios claros y envíos a todo el Perú.</p>
      <div class="hero__cta reveal" style="--i:7">
        <a class="btn btn--light btn--lg magnetic" href="#/categoria/prendas">Explorar colección ${icon('arrow-right')}</a>
        <a class="btn btn--ghost btn--lg magnetic" href="${user ? '#/cuenta' : '#/registro/1'}">${user ? 'Mi cuenta' : 'Crear cuenta · 10% OFF'}</a>
      </div>
    </div>

    <div class="container hero__stats">
      <div><b data-count="60">0</b><span>Productos</span></div>
      <div><b data-count="4">0</b><span>Categorías</span></div>
      <div><b data-count="30" data-suffix=" días">0</b><span>Para cambios</span></div>
    </div>
    <a class="hero__scroll" href="#" data-scroll="#categorias" aria-label="Bajar a categorías"><span></span></a>
  </section>

  <!-- CINTA DE PALABRAS -->
  <div class="marquee" aria-hidden="true"><div class="marquee__track">${marquee}${marquee}</div></div>

  <!-- CATEGORÍAS -->
  <section class="section" id="categorias">
    <div class="container">
      <header class="section__head">
        <p class="eyebrow reveal">Compra por categoría</p>
        <h2 class="section__title" data-split>Cuatro formas de definir tu estilo</h2>
      </header>
      <div class="tiles" data-stagger>
        ${CATEGORIES.map((c, i) => `
          <a class="tile" href="#/categoria/${c.id}">
            <div class="tile__inner">
              <img src="${IMAGES[c.id]}" alt="${c.name}" loading="lazy">
              <div class="tile__shade"></div>
              <div class="tile__txt">
                <span class="tile__num">0${i + 1}</span>
                <h3>${c.short}</h3>
                <p>${catProducts(c.id).length} productos</p>
                <span class="tile__cta">Ver todo ${icon('arrow-right')}</span>
              </div>
            </div>
          </a>`).join('')}
      </div>
    </div>
  </section>

  <!-- DESTACADOS -->
  <section class="section section--sand" id="destacados">
    <div class="container">
      <header class="section__head section__head--row">
        <div>
          <p class="eyebrow reveal">Lo más buscado</p>
          <h2 class="section__title" data-split>Favoritos de la temporada</h2>
        </div>
        <div class="rail__nav reveal">
          <button class="round-btn" data-action="rail" data-dir="-1" data-target="featuredRail" aria-label="Anterior">${icon('chevron-left')}</button>
          <button class="round-btn" data-action="rail" data-dir="1" data-target="featuredRail" aria-label="Siguiente">${icon('chevron-right')}</button>
        </div>
      </header>
    </div>
    <div class="rail" id="featuredRail" data-stagger="4">${featured.map(productCard).join('')}</div>
  </section>

  <!-- EDITORIAL -->
  <section class="editorial">
    <div class="editorial__media"><img src="${IMAGES.editorial}" alt="" data-parallax="0.1" loading="lazy"></div>
    <div class="editorial__shade"></div>
    <div class="container editorial__content">
      <p class="eyebrow eyebrow--light reveal">Colección Tierra</p>
      <h2 class="editorial__title" data-split>Tonos de tierra, actitud de ciudad</h2>
      <p class="reveal" style="--i:5">Beige, camel, chocolate y negro. Una paleta atemporal para construir looks que van del trabajo a la noche.</p>
      <a class="btn btn--light btn--lg magnetic reveal" style="--i:6" href="#/categoria/abrigos">Ver abrigos ${icon('arrow-right')}</a>
    </div>
  </section>

  <!-- BENEFICIOS -->
  <section class="benefits">
    <div class="container benefits__grid" data-stagger>
      <div>${icon('truck')}<h3>Envío gratis</h3><p>En compras desde ${money(CONFIG.freeShippingFrom)} a todo el Perú.</p></div>
      <div>${icon('refresh')}<h3>Cambios en 30 días</h3><p>Cambia de talla o color sin complicaciones.</p></div>
      <div>${icon('shield')}<h3>Compra segura</h3><p>Tus datos protegidos en cada paso.</p></div>
      <div>${icon('whatsapp', 'ico--fill')}<h3>Asesoría personal</h3><p>Resolvemos tus dudas por WhatsApp.</p></div>
    </div>
  </section>

  <!-- REGISTRO / ROVAN MEMBER -->
  <section class="member" id="miembros">
    <div class="ambient ambient--dark" aria-hidden="true">
      <span class="blob blob--4"></span><span class="blob blob--5"></span>
    </div>
    <div class="container member__grid">
      <div class="member__copy">
        <p class="eyebrow eyebrow--light reveal">ROVAN Member</p>
        <h2 class="section__title section__title--light" data-split>${user ? 'Ya eres parte de ROVAN Member' : 'Únete y recibe 10% OFF en tu primera compra'}</h2>
        <p class="reveal" style="--i:6">${user ? 'Gracias por ser parte. Tu descuento de bienvenida se aplica automáticamente en tu bolsa.' : 'Crea tu cuenta gratis en menos de un minuto y disfruta de beneficios exclusivos pensados para ti.'}</p>
        <ul class="member__list" data-stagger>
          <li>${icon('check')} 10% de descuento en tu primera compra</li>
          <li>${icon('check')} Acceso anticipado a nuevas colecciones</li>
          <li>${icon('check')} Seguimiento de tus pedidos y favoritos</li>
          <li>${icon('check')} Compra más rápido con tus datos guardados</li>
        </ul>
        <div class="member__cta reveal" style="--i:8">
          ${user
            ? `<a class="btn btn--light btn--lg magnetic" href="#/categoria/prendas">Empezar a comprar</a>`
            : `<a class="btn btn--light btn--lg magnetic" href="#/registro/1">Crear mi cuenta</a>
               <button class="btn btn--gmail btn--lg" data-action="gmail">${G_ICON} Registrarme con Gmail</button>`}
        </div>
      </div>
      <div class="member__visual reveal">
        <div class="member__photo"><img src="${IMAGES.member}" alt="Cliente ROVAN Member" loading="lazy"></div>
        <div class="member__badge"><b>10%</b><span>OFF</span></div>
        <div class="member__card">${icon('gift')}<div><strong>Primera compra</strong><span>Descuento automático</span></div></div>
      </div>
    </div>
  </section>`;
}
function mountHome() { /* La portada no necesita preparación adicional */ }

/* ==========================================================================
   3B) CATEGORÍAS (catálogo estilo H&M con filtros)
   ========================================================================== */
const catState = { cat: null, sort: 'relevancia', colors: [], sizes: [], sale: false, open: false };

function viewCategory(id) {
  const cat = getCategory(id);
  if (!cat) return viewNotFound();
  if (catState.cat !== id) Object.assign(catState, { cat: id, sort: 'relevancia', colors: [], sizes: [], sale: false, open: false });

  return `
  <section class="page container catalog">
    ${breadcrumb([['Inicio', '#/'], ['Hombre', '#/categoria/prendas'], [cat.name]])}
    <header class="catalog__head">
      <div>
        <p class="eyebrow">Hombre</p>
        <h1 class="page__title" data-split>${cat.name}</h1>
        <p class="muted catalog__blurb reveal">${cat.blurb}</p>
      </div>
      <nav class="pills" aria-label="Categorías">
        ${CATEGORIES.map(c => `<a class="pill ${c.id === id ? 'is-active' : ''}" href="#/categoria/${c.id}">${c.short}</a>`).join('')}
      </nav>
    </header>

    <div class="toolbar">
      <button class="btn btn--outline btn--sm" data-action="toggle-filters" aria-expanded="${catState.open}">${icon('sliders')} Filtrar</button>
      <span class="toolbar__count" id="catCount"></span>
      <label class="toolbar__sort">Ordenar por
        <select id="sortSelect">
          <option value="relevancia">Destacados</option>
          <option value="nuevo">Novedades</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
        </select>
      </label>
    </div>

    <div class="filters" id="filtersPanel" ${catState.open ? '' : 'hidden'}></div>
    <div class="chips" id="activeChips"></div>
    <div class="grid" id="grid" data-stagger="4"></div>
  </section>`;
}

function filteredProducts() {
  let list = catProducts(catState.cat);
  if (catState.sale) list = list.filter(p => p.oldPrice);
  if (catState.colors.length) list = list.filter(p => p.colors.some(c => catState.colors.includes(c)));
  if (catState.sizes.length) list = list.filter(p => sizesOf(p).some(s => catState.sizes.includes(s) && p.colors.some(c => sizeAvailable(p, s, c))));
  if (catState.sort === 'precio-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (catState.sort === 'precio-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (catState.sort === 'nuevo') list = [...list].sort((a, b) => (b.tag === 'nuevo') - (a.tag === 'nuevo'));
  return list;
}

function filtersHTML() {
  const all = catProducts(catState.cat);
  const colors = [...new Set(all.flatMap(p => p.colors))];
  const sizes = [...new Set(all.flatMap(p => sizesOf(p)))];
  return `
    <div class="filters__group">
      <h4>Color</h4>
      <div class="filters__swatches">
        ${colors.map(c => `<button type="button" class="fsw ${catState.colors.includes(c) ? 'is-active' : ''}" style="--c:${PALETTE[c].hex}" data-action="filter-color" data-value="${c}" title="${PALETTE[c].name}" aria-label="${PALETTE[c].name}" aria-pressed="${catState.colors.includes(c)}"></button>`).join('')}
      </div>
    </div>
    <div class="filters__group">
      <h4>Talla</h4>
      <div class="filters__sizes">
        ${sizes.map(s => `<button type="button" class="fsize ${catState.sizes.includes(s) ? 'is-active' : ''}" data-action="filter-size" data-value="${esc(s)}" aria-pressed="${catState.sizes.includes(s)}">${esc(s)}</button>`).join('')}
      </div>
    </div>
    <div class="filters__group">
      <h4>Precio</h4>
      <button type="button" class="fsize ${catState.sale ? 'is-active' : ''}" data-action="filter-sale" aria-pressed="${catState.sale}">Solo ofertas</button>
    </div>
    <button type="button" class="link filters__clear" data-action="filter-clear">Limpiar filtros</button>`;
}

function renderCatalog(animate = true) {
  const grid = $('#grid');
  if (!grid) return;
  const list = filteredProducts();
  $('#filtersPanel').innerHTML = filtersHTML();
  $('#sortSelect').value = catState.sort;
  $('#catCount').textContent = `${list.length} producto${list.length === 1 ? '' : 's'}`;

  // Chips de filtros activos
  const chips = [
    ...catState.colors.map(c => [PALETTE[c].name, 'filter-color', c]),
    ...catState.sizes.map(s => ['Talla ' + s, 'filter-size', s]),
    ...(catState.sale ? [['Ofertas', 'filter-sale', '']] : [])
  ];
  $('#activeChips').innerHTML = chips.map(([label, action, value]) =>
    `<button class="chip" data-action="${action}" data-value="${esc(value)}">${esc(label)} ${icon('close')}</button>`).join('');

  grid.innerHTML = list.length
    ? list.map(productCard).join('')
    : `<div class="empty empty--grid"><h3>No encontramos productos con esos filtros</h3><p class="muted">Prueba quitando algún filtro.</p><button class="btn btn--dark" data-action="filter-clear">Limpiar filtros</button></div>`;
  if (animate) initPageAnimations($('.catalog'));
}

function toggleInList(arr, v) { const i = arr.indexOf(v); i >= 0 ? arr.splice(i, 1) : arr.push(v); }

/* ==========================================================================
   3C) PÁGINA DE PRODUCTO (estilo H&M)
   ========================================================================== */
let pv = { id: null, color: null, size: null };

function swatchesHTML(p) {
  return p.colors.map(c => `
    <button type="button" class="sw ${c === pv.color ? 'is-active' : ''}" data-action="pick-color" data-color="${c}" aria-label="${PALETTE[c].name}" aria-pressed="${c === pv.color}">
      ${productImg(p, c)}
    </button>`).join('');
}
function sizesHTML(p) {
  return sizesOf(p).map(s => {
    const ok = sizeAvailable(p, s, pv.color);
    return `<button type="button" class="size ${pv.size === s ? 'is-active' : ''}" data-action="pick-size" data-size="${esc(s)}" ${ok ? '' : 'disabled'} aria-pressed="${pv.size === s}" ${ok ? '' : 'title="Agotado"'}>${esc(s)}</button>`;
  }).join('');
}
function galleryHTML(p, color, extras = []) {
  const ns = [1, ...extras];
  return `
    <div class="pdp__thumbs">
      ${ns.map((n, i) => `<button type="button" class="pdp__thumb ${i === 0 ? 'is-active' : ''}" data-action="gallery-thumb" data-n="${n}" aria-label="Ver foto ${n}">${productImg(p, color, '', n)}</button>`).join('')}
    </div>
    <div class="pdp__main" id="pdpMain">${productImg(p, color, 'pdp__img', 1)}${tagHTML(p)}</div>`;
}

function viewProduct(id) {
  const p = getProduct(id);
  if (!p) return viewNotFound();
  pv = { id, color: p.colors[0], size: null };
  const cat = getCategory(p.cat);
  const user = currentUser();

  const list = catProducts(p.cat);
  const idx = list.findIndex(x => x.id === p.id);
  const similar = [1, 2, 3, 4].map(n => list[(idx + n) % list.length]);
  const look = CATEGORIES.filter(c => c.id !== p.cat)
  .map(c => { const l = catProducts(c.id); return l.length ? l[(idx + 3) % l.length] : null; })
  .filter(Boolean);

  const care = {
    prendas: 'Lavar a máquina a 30 °C con colores similares. No usar blanqueador. Planchar a temperatura baja.',
    calzados: 'Limpiar con un paño húmedo y cepillo suave. Evitar el contacto prolongado con agua. Dejar secar al aire.',
    accesorios: 'Limpiar con un paño suave y seco. Evitar la humedad y la exposición directa al sol.',
    abrigos: 'Lavar en seco o a mano con agua fría. No usar secadora. Guardar en un lugar ventilado.'
  }[p.cat];

  return `
  <section class="page container pdp-page">
    ${breadcrumb([['Inicio', '#/'], ['Hombre', '#/categoria/prendas'], [cat.short, `#/categoria/${cat.id}`], [esc(p.name)]])}

    <div class="pdp">
      <div class="pdp__gallery" id="gallery">${galleryHTML(p, pv.color)}</div>

      <div class="pdp__panel">
        <p class="pdp__members">${user ? 'ROVAN MEMBER' : 'EXTRA MEMBERS'} · <a href="${user ? '#/carrito' : '#/registro/1'}" data-action="login-return">${user ? 'Tu 10% se aplica en la bolsa' : '-10% en tu primera compra'}</a></p>

        <div class="pdp__title">
          <div>
            <h1>${esc(p.name)}</h1>
            <p class="price price--lg">${priceHTML(p)}</p>
            <p class="pdp__art">Art. No. <span id="artNo">${artNo(p, pv.color)}</span></p>
          </div>
          <button class="heart heart--static ${isWished(p.id) ? 'is-active' : ''}" data-action="wish" data-wish-id="${p.id}" aria-label="Guardar en favoritos">${icon('heart')}</button>
        </div>

        <p class="pdp__label">COLOR: <strong id="colorName">${PALETTE[pv.color].name}</strong></p>
        <div class="swatches" id="swatches">${swatchesHTML(p)}</div>

        <p class="pdp__label">${p.sizeType === 'unica' ? 'TALLA' : 'TALLA HOMBRE'}:</p>
        <div class="sizes" id="sizes">${sizesHTML(p)}</div>
        <div class="pdp__sizelink">
          ${p.sizeType !== 'unica' ? `<button class="link" data-action="size-guide" data-type="${p.sizeType === 'calzado' ? 'calzado' : p.sizeType === 'pantalon' ? 'pantalon' : 'ropa'}">GUÍA DE TALLAS</button>` : ''}
        </div>

        <button class="btn btn--dark btn--block btn--xl magnetic" id="addBtn" data-action="add-to-cart">AÑADIR</button>

        <div class="pdp__note">
          <span class="pdp__note-dot"></span>
          <p>OPCIÓN "ENVÍO RÁPIDO": COMPRA ANTES DE LAS 12H Y RECIBE AL DÍA HÁBIL SIGUIENTE (LIMA Y CALLAO)</p>
        </div>

        <div class="acc-list">
          <details class="acc" open>
            <summary>Descripción ${icon('plus')}</summary>
            <div><p>${esc(p.desc)}</p>
              <ul><li>Art. No.: <span id="artNo2">${artNo(p, pv.color)}</span></li><li>Categoría: ${cat.name}</li><li>Colores: ${p.colors.map(c => PALETTE[c].name).join(', ')}</li></ul></div>
          </details>
          <details class="acc">
            <summary>Composición y cuidados ${icon('plus')}</summary>
            <div><p><strong>Material:</strong> ${esc(p.mat)}</p><p><strong>Cuidados:</strong> ${care}</p></div>
          </details>
          <details class="acc">
            <summary>Envíos y devoluciones ${icon('plus')}</summary>
            <div><p>Envío gratis desde ${money(CONFIG.freeShippingFrom)}. Entregas en 2 a 4 días hábiles en Lima y 4 a 7 en provincias.</p><p>Tienes 30 días para solicitar cambios. <a href="#/info/cambios">Ver política</a></p></div>
          </details>
        </div>
      </div>
    </div>

    <section class="block">
      <h2 class="block__title" data-split>Completa tu look</h2>
      <div class="grid grid--4" data-stagger="4">${look.map(productCard).join('')}</div>
    </section>
    <section class="block">
      <h2 class="block__title" data-split>Más en ${cat.short}</h2>
      <div class="grid grid--4" data-stagger="4">${similar.map(productCard).join('')}</div>
    </section>
  </section>`;
}

/* Busca fotos adicionales del producto (PRE-01-negro-2.jpg, -3, -4) y las agrega a la galería */
function loadExtraPhotos(p, color) {
  const found = [];
  [2, 3, 4].forEach(n => {
    const im = new Image();
    im.onload = () => {
      if (pv.id !== p.id || pv.color !== color) return;
      found.push(n); found.sort();
      const g = $('#gallery');
      if (g) g.innerHTML = galleryHTML(p, color, found);
    };
    im.src = productImageURL(p, color, n);
  });
}
function mountProduct(id) {
  const p = getProduct(id);
  if (p) loadExtraPhotos(p, pv.color);
}
function setProductColor(color) {
  const p = getProduct(pv.id);
  pv.color = color;
  if (pv.size && !sizeAvailable(p, pv.size, color)) pv.size = null;
  $$('#swatches .sw').forEach(b => { const on = b.dataset.color === color; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
  $('#colorName').textContent = PALETTE[color].name;
  $('#artNo').textContent = $('#artNo2').textContent = artNo(p, color);
  $('#sizes').innerHTML = sizesHTML(p);
  $('#gallery').innerHTML = galleryHTML(p, color);
  loadExtraPhotos(p, color);
}

/* ==========================================================================
   3D) FAVORITOS
   ========================================================================== */
function viewWishlist() {
  const items = State.wishlist.map(getProduct).filter(Boolean);
  return `
  <section class="page container">
    ${breadcrumb([['Inicio', '#/'], ['Favoritos']])}
    <p class="eyebrow">Tu selección</p>
    <h1 class="page__title" data-split>Favoritos</h1>
    ${items.length
      ? `<div class="grid" data-stagger="4">${items.map(productCard).join('')}</div>`
      : `<div class="empty"><div class="empty__ico">${icon('heart')}</div><h2>Aún no tienes favoritos</h2><p class="muted">Toca el corazón en cualquier producto para guardarlo aquí.</p><a class="btn btn--dark" href="#/categoria/prendas">Explorar prendas</a></div>`}
  </section>`;
}

/* ==========================================================================
   3D-bis) MIS PEDIDOS (botón "Pedidos" de la barra de navegación)
   ========================================================================== */
function viewOrders() {
  const user = currentUser();
  // Si iniciaste sesión solo ves tus pedidos; si no, se muestran los de este navegador
  const orders = State.orders.filter(o => !user || o.email === user.email);

  return `
  <section class="page container">
    ${breadcrumb([['Inicio', '#/'], ['Mis pedidos']])}
    <p class="eyebrow">Seguimiento</p>
    <h1 class="page__title" data-split>Mis pedidos</h1>

    ${orders.length ? `
      <div class="orders-page" data-stagger="3">
        ${orders.map(o => `
          <article class="card-box order-card">
            <header class="order-card__head">
              <div><strong>${esc(o.id)}</strong><span>Pedido del ${formatDate(o.date)}</span></div>
              <b>${money(o.totals.total)}</b>
            </header>

            <ul class="order-card__items">
              ${o.items.map(i => {
                const p = getProduct(i.id);
                return `<li>${p ? productImg(p, i.color) : ''}
                  <div><strong>${esc(i.name)}</strong><span>${PALETTE[i.color].name} · Talla ${esc(i.size)} · Cantidad ${i.qty}</span></div>
                  <b>${money(i.price * i.qty)}</b></li>`;
              }).join('')}
            </ul>

            <dl class="kv order-card__meta">
              <dt>Entrega</dt><dd>${o.delivery.mode === 'pickup' ? 'Recojo en tienda' : `${esc(o.delivery.dist)}, ${esc(o.delivery.prov)}`}</dd>
              <dt>Llega</dt><dd>${esc(o.eta)}</dd>
              <dt>Pago</dt><dd>${PAY_LABELS[o.payment]}</dd>
            </dl>

            <div class="order-card__actions">
              <a class="btn btn--outline btn--sm" href="#/confirmacion/${esc(o.id)}">Ver detalle</a>
              <a class="btn btn--whatsapp btn--sm" href="${waLink('Hola ROVAN STYLE 👋, consulto por mi pedido ' + o.id)}" target="_blank" rel="noopener noreferrer">${icon('whatsapp', 'ico--fill')} Consultar por WhatsApp</a>
            </div>
          </article>`).join('')}
      </div>`
    : `
      <div class="empty">
        <div class="empty__ico">${icon('box')}</div>
        <h2>Aún no tienes pedidos</h2>
        <p class="muted">Cuando completes una compra, aquí verás el estado y el detalle de cada pedido.</p>
        <div class="hero__cta hero__cta--center">
          ${user ? `<a class="btn btn--dark" href="#/categoria/prendas">Explorar el catálogo</a>`
                 : `<a class="btn btn--dark" href="#/ingresar">Iniciar sesión</a>
                    <a class="btn btn--outline" href="#/categoria/prendas">Explorar el catálogo</a>`}
        </div>
      </div>`}
  </section>`;
}

/* ==========================================================================
   3E) CARRITO DE COMPRAS (estilo H&M)
   ========================================================================== */
let cartTerms = false;

function shipBarHTML(t) {
  const remaining = CONFIG.freeShippingFrom - t.subtotal;
  const pct = Math.min(100, (t.subtotal / CONFIG.freeShippingFrom) * 100);
  return `
    <div class="shipbar ${remaining <= 0 ? 'is-ok' : ''}">
      <p>${remaining > 0
        ? `Te faltan <strong>${money(remaining)}</strong> para el envío gratis`
        : `${icon('check')} <strong>¡Tienes envío gratis!</strong>`}</p>
      <div class="bar"><span style="width:${pct}%"></span></div>
    </div>`;
}

function cartItemsHTML(t) {
  return t.items.map(i => {
    const p = i.product;
    const k = esc(i.key);
    return `
    <article class="citem">
      <a class="citem__img" href="#/producto/${p.id}">${productImg(p, i.color)}</a>
      <div class="citem__body">
        <div class="citem__top">
          <a href="#/producto/${p.id}"><h3>${esc(p.name)} · ${esc(i.size)}</h3></a>
          <button class="heart heart--static ${isWished(p.id) ? 'is-active' : ''}" data-action="wish" data-wish-id="${p.id}" aria-label="Guardar en favoritos">${icon('heart')}</button>
        </div>
        <p class="price">${priceHTML(p)}</p>
        <dl class="citem__meta">
          <dt>Art. No.</dt><dd>${artNo(p, i.color)}</dd>
          <dt>Color</dt><dd>${PALETTE[i.color].name}</dd>
          <dt>Talla</dt><dd>${esc(i.size)}</dd>
          <dt>Cantidad</dt><dd>${i.qty}</dd>
          <dt>Total</dt><dd class="citem__total">${money(p.price * i.qty)}</dd>
        </dl>
        <div class="citem__actions">
          <div class="qty" role="group" aria-label="Cantidad">
            <button data-action="qty" data-key="${k}" data-delta="-1" aria-label="${i.qty === 1 ? 'Eliminar producto' : 'Disminuir cantidad'}">${icon(i.qty === 1 ? 'trash' : 'minus')}</button>
            <span>${i.qty}</span>
            <button data-action="qty" data-key="${k}" data-delta="1" aria-label="Aumentar cantidad" ${i.qty >= 10 ? 'disabled' : ''}>${icon('plus')}</button>
          </div>
          <button class="link-sm" data-action="remove" data-key="${k}">ELIMINAR</button>
        </div>
      </div>
    </article>`;
  }).join('');
}

function cartSummaryHTML(t) {
  // En la bolsa todavía no se muestra el envío (se calcula en el checkout)
  const tc = { ...t, shipping: null, total: round2(t.subtotal - t.discountTotal) };
  const user = currentUser();
  return `
  <aside class="summary">
    <div class="summary__head">
      <h2>DESCUENTOS</h2>
      <button class="link-sm" data-action="toggle-coupon">AÑADIR CUPÓN</button>
    </div>
    <form class="coupon" id="couponForm" data-form="coupon" hidden novalidate>
      <input type="text" name="code" placeholder="Código de cupón" aria-label="Código de cupón" autocomplete="off">
      <button class="btn btn--dark btn--sm" type="submit">Aplicar</button>
    </form>
    ${State.coupon ? `<p class="coupon__active">Cupón ${esc(State.coupon)} aplicado · <button class="link-sm" data-action="remove-coupon">QUITAR</button></p>` : ''}

    <dl class="totals">${totalsRows(tc)}</dl>

    ${!user ? `<a class="member-nudge" href="#/registro/1" data-action="login-return">${icon('gift')}<span><strong>Crea tu cuenta y ahorra 10%</strong> en esta compra.</span>${icon('arrow-right')}</a>` : ''}

    <label class="check" id="termsBox">
      <input type="checkbox" id="terms" ${cartTerms ? 'checked' : ''}>
      <span class="check__box">${icon('check')}</span>
      <span>Acepto los <a href="#/info/terminos">Términos y Condiciones</a>. Autorizo a ROVAN STYLE a procesar mis datos personales, de acuerdo con el <a href="#/info/privacidad">Aviso de Privacidad</a>.</span>
    </label>

    <button class="btn btn--dark btn--block btn--xl magnetic" data-action="checkout">PROCEDER AL PAGO</button>

    <div class="pay-icons" aria-label="Medios de pago"><b>VISA</b><b>MASTERCARD</b><b class="b-yape">YAPE</b><b class="b-plin">PLIN</b></div>
    <p class="summary__note">Los precios y gastos de envío no están confirmados hasta que hayas llegado a completar la compra.</p>
    <p class="summary__note">¿Necesitas ayuda? Escríbenos por <a href="${waLink()}" target="_blank" rel="noopener noreferrer">WhatsApp</a>.</p>
    <p class="summary__free">Envío gratis en compras sobre ${money(CONFIG.freeShippingFrom)}</p>
  </aside>`;
}

function suggestionsHTML() {
  const inCart = State.cart.map(i => i.id);
  const list = getCatalogList().filter(p => !inCart.includes(p.id) && (p.tag === 'top' || p.tag === 'nuevo' || p.oldPrice)).slice(0, 12);
  return `
  <section class="suggest">
    <header class="suggest__head">
      <h2>PRODUCTOS SUGERIDOS</h2>
      <div class="rail__nav">
        <button class="round-btn" data-action="rail" data-dir="-1" data-target="suggestRail" aria-label="Anterior">${icon('chevron-left')}</button>
        <button class="round-btn" data-action="rail" data-dir="1" data-target="suggestRail" aria-label="Siguiente">${icon('chevron-right')}</button>
      </div>
    </header>
    <div class="rail rail--inner" id="suggestRail">${list.map(productCard).join('')}</div>
  </section>`;
}

function viewCart() {
  const t = cartTotals();
  const has = t.items.length > 0;
  return `
  <section class="page container cart">
    ${breadcrumb([['Inicio', '#/'], ['Mi bolsa']])}
    <h1 class="page__title" data-split>${has ? 'Tu bolsa' : 'Tu bolsa está vacía'}</h1>
    ${has ? `
      <div class="cart__layout">
        <div class="cart__main">
          <div id="shipBar">${shipBarHTML(t)}</div>
          <div id="cartList">${cartItemsHTML(t)}</div>
        </div>
        <div id="cartSummary">${cartSummaryHTML(t)}</div>
      </div>
      ${suggestionsHTML()}`
    : `
      <div class="empty">
        <div class="empty__ico">${icon('bag')}</div>
        <p class="muted">Añade productos para verlos aquí. ¡Y crea tu cuenta para recibir 10% de Descuento!</p>
        <div class="pills">${CATEGORIES.map(c => `<a class="pill" href="#/categoria/${c.id}">${c.short}</a>`).join('')}</div>
      </div>`}

    <!-- Reseñas: al final de la bolsa, sin distraer del proceso de compra -->
    <section class="reviews" id="reviews" aria-labelledby="reviewsTitle">${reviewsHTML()}</section>
  </section>`;
}

function refreshCart() {
  const t = cartTotals();
  if (!t.items.length) return router();       // bolsa vacía → dibuja la versión vacía
  $('#cartList').innerHTML = cartItemsHTML(t);
  $('#cartSummary').innerHTML = cartSummaryHTML(t);
  $('#shipBar').innerHTML = shipBarHTML(t);
}

function handleCoupon(form) {
  const code = form.elements.code.value.trim().toUpperCase();
  if (!code) return;
  if (code === 'BIENVENIDA10') {
    const u = currentUser();
    if (!u) return toast('Crea tu cuenta para activar tu 10% de bienvenida.', { href: '#/registro/1', action: 'Crear cuenta' });
    return toast(u.welcomeUsed ? 'Tu descuento de bienvenida ya fue utilizado.' : 'Tu 10% de bienvenida ya está aplicado.');
  }
  if (!COUPONS[code]) return toast('El cupón no es válido.', { type: 'error' });
  State.coupon = code; save('coupon');
  toast(`Cupón ${code} aplicado.`);
  refreshCart();
}

/* ==========================================================================
   4) RESEÑAS DE CLIENTES
   ========================================================================== */
let reviewsShown = 4;

function reviewCard(r) {
  return `
  <article class="review">
    <div class="review__top">
      <span class="review__avatar">${esc(r.name.charAt(0).toUpperCase())}</span>
      <div><strong>${esc(r.name)}</strong><span>${esc(r.city || 'Perú')} · ${formatDate(r.date)}</span></div>
      ${stars(r.rating)}
    </div>
    ${r.title ? `<h4>${esc(r.title)}</h4>` : ''}
    <p>${esc(r.text)}</p>
    ${r.verified ? `<span class="review__badge">${icon('check')} Cliente ROVAN Member</span>` : ''}
  </article>`;
}

function reviewsHTML() {
  const list = State.reviews;
  const n = list.length;
  const avg = n ? list.reduce((s, r) => s + r.rating, 0) / n : 0;
  const counts = [5, 4, 3, 2, 1].map(s => list.filter(r => r.rating === s).length);
  const user = currentUser();

  return `
    <header class="reviews__head">
      <div>
        <p class="eyebrow">Comentarios y reseñas</p>
        <h2 id="reviewsTitle">Experiencias de nuestros clientes</h2>
      </div>
      <div class="reviews__score"><b>${avg.toFixed(1)}</b>${stars(avg, 'stars--lg')}<span>${n} reseñas</span></div>
    </header>
    <div class="reviews__layout">
      <div class="reviews__bars" aria-label="Distribución de calificaciones">
        ${counts.map((c, i) => `<div><span>${5 - i} ${icon('star')}</span><div class="bar"><span style="width:${n ? (c / n) * 100 : 0}%"></span></div><em>${c}</em></div>`).join('')}
      </div>
      <div class="reviews__list">
        ${list.slice(0, reviewsShown).map(reviewCard).join('')}
        ${list.length > reviewsShown ? `<button class="btn btn--outline" data-action="more-reviews">Ver más reseñas</button>` : ''}
      </div>
      <form class="reviews__form" data-form="review" novalidate>
        <h3>Cuéntanos tu experiencia</h3>
        <div class="field">
          <label>Tu calificación *</label>
          <div class="star-input" role="radiogroup" aria-label="Calificación">
            ${[1, 2, 3, 4, 5].map(i => `<button type="button" class="star-btn" data-action="star-pick" data-value="${i}" aria-label="${i} estrellas">${icon('star')}</button>`).join('')}
          </div>
          <input type="hidden" name="rating" value="0">
          <p class="field__error" data-error-for="rating"></p>
        </div>
        <div class="field"><label for="rvName">Nombre *</label><input id="rvName" name="name" value="${esc(user ? user.name : '')}" autocomplete="given-name"><p class="field__error" data-error-for="name"></p></div>
        <div class="field"><label for="rvCity">Ciudad</label><input id="rvCity" name="city" value="${esc(user ? user.city : '')}" autocomplete="address-level2"></div>
        <div class="field"><label for="rvText">Tu comentario *</label><textarea id="rvText" name="text" rows="4" placeholder="¿Qué tal fue la calidad, la talla o la entrega?"></textarea><p class="field__error" data-error-for="text"></p></div>
        <button class="btn btn--dark btn--block" type="submit">Publicar reseña</button>
      </form>
    </div>`;
}

function handleReview(form) {
  clearErrors(form);
  const v = n => form.elements[n].value.trim();
  const rating = parseInt(v('rating'), 10);
  let ok = true;
  if (!rating) { setError(form, 'rating', 'Selecciona una calificación.'); ok = false; }
  if (v('name').length < 2) { setError(form, 'name', 'Escribe tu nombre.'); ok = false; }
  if (v('text').length < 10) { setError(form, 'text', 'Cuéntanos un poco más (mínimo 10 caracteres).'); ok = false; }
  if (!ok) return focusFirstError(form);

  State.reviews.unshift({ name: v('name'), city: v('city'), rating, title: '', text: v('text'), date: new Date().toISOString(), verified: !!currentUser() });
  save('reviews');
  $('#reviews').innerHTML = reviewsHTML();
  toast('¡Gracias por compartir tu experiencia!');
}

/* ==========================================================================
   5) BUSCADOR Y MENÚS
   ========================================================================== */
function openSearch() {
  const s = $('#searchOverlay');
  s.classList.add('is-open');
  s.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  renderSearch($('#searchInput').value);
  setTimeout(() => $('#searchInput').focus(), 150);
}
function closeSearch() {
  const s = $('#searchOverlay');
  s.classList.remove('is-open');
  s.setAttribute('aria-hidden', 'true');
  if (!$('.modal.is-open') && !$('.drawer.is-open')) document.body.classList.remove('no-scroll');
}
function renderSearch(q) {
  const box = $('#searchResults');
  const words = norm(q.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) { box.innerHTML = '<p class="muted">Escribe para buscar entre nuestros nuestros productos.</p>'; return; }
  const res = getCatalogList().filter(p => {
    const hay = norm(`${p.name} ${getCategory(p.cat).name} ${p.colors.map(c => PALETTE[c].name).join(' ')}`);
    return words.every(w => hay.includes(w));
  }).slice(0, 8);
  box.innerHTML = res.length
    ? res.map(p => `<a class="sr" href="#/producto/${p.id}">${productImg(p, p.colors[0])}<div><strong>${esc(p.name)}</strong><span>${getCategory(p.cat).short}</span></div><b>${money(p.price)}</b></a>`).join('')
    : `<p class="muted">Sin resultados para “${esc(q)}”. Prueba con otra palabra.</p>`;
}

function openMenu() {
  const d = $('#menuDrawer');
  d.classList.add('is-open');
  d.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}
function closeMenu() {
  const d = $('#menuDrawer');
  d.classList.remove('is-open');
  d.setAttribute('aria-hidden', 'true');
  if (!$('.modal.is-open') && !$('.search.is-open')) document.body.classList.remove('no-scroll');
}
function closeOverlays() { closeMenu(); closeSearch(); }

/* ==========================================================================
   6) EVENTOS GLOBALES
   ========================================================================== */
const FORMS = {
  welcome: handleWelcome, gmail: handleGmail, login: handleLogin,
  reg1: handleReg1, reg2: handleReg2, reg3: handleReg3,
  ck1: handleCk1, ck2: handleCk2, ck3: handleCk3, ck4: handleCk4,
  coupon: handleCoupon, review: handleReview
};

/* ----- Clics ----- */
document.addEventListener('click', e => {

  // Pestañas de la guía de tallas
  const tab = e.target.closest('.tab');
  if (tab) {
    $$('.tab').forEach(t => t.classList.toggle('is-active', t === tab));
    $$('.tabpanel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab));
    return;
  }

  // Sugerencias del buscador
  const chip = e.target.closest('[data-chip]');
  if (chip) { $('#searchInput').value = chip.dataset.chip; renderSearch(chip.dataset.chip); return; }

  // Resultado del buscador → cierra el panel al navegar
  if (e.target.closest('.sr')) { closeSearch(); return; }

  // Desplazamiento suave a una sección
  const sc = e.target.closest('[data-scroll]');
  if (sc) {
    e.preventDefault();
    const target = $(sc.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    return;
  }

  const t = e.target.closest('[data-action]');
  if (!t) return;
  if (t.tagName === 'A' && t.getAttribute('href') === '#') e.preventDefault();

  switch (t.dataset.action) {
    /* --- menús y ventanas --- */
    case 'open-menu':   openMenu(); break;
    case 'close-menu':  closeMenu(); break;
    case 'open-search': openSearch(); break;
    case 'close-search': closeSearch(); break;
    case 'close-modal': { const m = t.closest('.modal'); if (m) closeModal(m.id); break; }
    case 'gmail': {
      const input = $('#gmailEmail');
      input.value = /@gmail\.com$/.test(regDraft.email || '') ? regDraft.email : '';
      clearErrors($('#gmailModal form'));
      openModal('gmailModal');
      break;
    }
    case 'size-guide': {
      const type = t.dataset.type || 'ropa';
      $$('.tab').forEach(x => x.classList.toggle('is-active', x.dataset.tab === type));
      $$('.tabpanel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === type));
      openModal('sizeModal');
      break;
    }

    /* --- favoritos y compra rápida --- */
    case 'wish': {
      e.preventDefault();
      const on = toggleWish(t.dataset.wishId);
      toast(on ? 'Guardado en favoritos' : 'Eliminado de favoritos', on ? { href: '#/favoritos', action: 'Ver favoritos' } : {});
      if (document.body.dataset.route === 'wishlist' && !on) router();
      break;
    }
    case 'quick-add': {
      const p = getProduct(t.dataset.id);
      addToCart(p.id, p.colors[0], t.dataset.size);
      toast(`<strong>${esc(p.name)}</strong> · ${PALETTE[p.colors[0]].name} · Talla ${esc(t.dataset.size)}`, { href: '#/carrito', action: 'Ver bolsa' });
      break;
    }

    /* --- página de producto --- */
    case 'pick-color': setProductColor(t.dataset.color); break;
    case 'pick-size': {
      pv.size = t.dataset.size;
      $$('#sizes .size').forEach(b => { const on = b.dataset.size === pv.size; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
      break;
    }
    case 'gallery-thumb': {
      const p = getProduct(pv.id);
      const n = parseInt(t.dataset.n, 10);
      $$('.pdp__thumb').forEach(b => b.classList.toggle('is-active', b === t));
      const old = $('#pdpMain img');
      const fresh = document.createElement('div');
      fresh.innerHTML = productImg(p, pv.color, 'pdp__img', n);
      old.replaceWith(fresh.firstElementChild);
      break;
    }
    case 'add-to-cart': {
      const p = getProduct(pv.id);
      if (!pv.size) {
        const g = $('#sizes');
        g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
        toast('Selecciona una talla para continuar.', { type: 'error' });
        break;
      }
      addToCart(pv.id, pv.color, pv.size);
      t.classList.add('is-added');
      t.innerHTML = `${icon('check')} AÑADIDO A LA BOLSA`;
      setTimeout(() => { t.classList.remove('is-added'); t.textContent = 'AÑADIR'; }, 1900);
      toast(`<strong>${esc(p.name)}</strong> añadido a tu bolsa`, { href: '#/carrito', action: 'Ver bolsa' });
      break;
    }

    /* --- filtros del catálogo --- */
    case 'toggle-filters': {
      catState.open = !catState.open;
      $('#filtersPanel').hidden = !catState.open;
      t.setAttribute('aria-expanded', catState.open);
      break;
    }
    case 'filter-color': toggleInList(catState.colors, t.dataset.value); renderCatalog(); break;
    case 'filter-size':  toggleInList(catState.sizes, t.dataset.value); renderCatalog(); break;
    case 'filter-sale':  catState.sale = !catState.sale; renderCatalog(); break;
    case 'filter-clear': Object.assign(catState, { colors: [], sizes: [], sale: false }); renderCatalog(); break;

    /* --- carrito --- */
    case 'qty':    changeQty(t.dataset.key, parseInt(t.dataset.delta, 10)); refreshCart(); break;
    case 'remove': removeFromCart(t.dataset.key); toast('Producto eliminado de tu bolsa'); refreshCart(); break;
    case 'toggle-coupon': { const f = $('#couponForm'); f.hidden = !f.hidden; if (!f.hidden) f.elements.code.focus(); break; }
    case 'remove-coupon': State.coupon = null; save('coupon'); refreshCart(); break;
    case 'checkout': {
      if (!cartTerms) {
        const box = $('#termsBox');
        box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
        toast('Acepta los Términos y Condiciones para continuar.', { type: 'error' });
        break;
      }
      go('/checkout/' + checkoutNextStep());
      break;
    }

    /* --- carruseles horizontales --- */
    case 'rail': {
      const rail = document.getElementById(t.dataset.target);
      rail.scrollBy({ left: parseInt(t.dataset.dir, 10) * rail.clientWidth * 0.8, behavior: 'smooth' });
      break;
    }

    /* --- cuentas y formularios --- */
    case 'pw-toggle': {
      const input = t.parentElement.querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      t.innerHTML = icon(show ? 'eye-off' : 'eye');
      t.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
      break;
    }
    case 'fill-code': $('#code').value = t.dataset.code; break;
    case 'expander': {
      const body = t.nextElementSibling;
      const open = body.hidden;
      body.hidden = !open;
      t.setAttribute('aria-expanded', open);
      t.querySelector('.expander__ico').innerHTML = icon(open ? 'minus' : 'plus');
      break;
    }
    case 'forgot': toast('Demostración: la recuperación de contraseña requiere un servidor.'); break;
    case 'logout': logoutUser(); toast('Sesión cerrada'); go('/'); break;
    case 'logout-checkout': logoutUser(); State.checkout.id.email = ''; save('checkout'); router(); break;
    case 'login-return': setReturnTo(location.hash.replace(/^#/, '') || '/'); break;   // después de iniciar sesión vuelve a esta página
    case 'delivery-mode': setDeliveryMode(t); break;
    case 'more-reviews': reviewsShown += 4; $('#reviews').innerHTML = reviewsHTML(); break;
    case 'star-pick': {
      const form = t.closest('form');
      const val = parseInt(t.dataset.value, 10);
      form.elements.rating.value = val;
      $$('.star-btn', form).forEach((b, i) => b.classList.toggle('is-on', i < val));
      break;
    }
     case 'toggle-admin-orders': {
      const box = $('#adminOrdersList');
      if (box) box.hidden = !box.hidden;
      break;
    }
  }
});

/* ----- Envío de formularios ----- */
document.addEventListener('submit', e => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  if (FORMS[form.dataset.form]) FORMS[form.dataset.form](form);
});

/* ----- Cambios en selects, radios y casillas ----- */
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ubigeo) onUbigeoChange(t);
  if (t.id === 'sortSelect') { catState.sort = t.value; renderCatalog(); }
  if (t.id === 'terms') cartTerms = t.checked;
  if (t.name === 'method' && t.closest('[data-form="ck3"]')) {
    State.checkout.delivery.method = t.value;
    save('checkout');
    refreshCkSummary();
  }
  if (t.name === 'pay') $$('.pay').forEach(p => p.classList.toggle('is-open', p.dataset.pay === t.value));
});

/* ----- Buscador: escribir y enviar ----- */
$('#searchInput').addEventListener('input', e => renderSearch(e.target.value));
$('#searchForm').addEventListener('submit', e => {
  e.preventDefault();
  const first = $('#searchResults .sr');
  if (first) { closeSearch(); location.hash = first.getAttribute('href'); }
});

/* ----- Teclado: ESC cierra lo que esté abierto ----- */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const modal = $$('.modal.is-open').pop();
  if (modal) return closeModal(modal.id);
  if ($('.search.is-open')) return closeSearch();
  if ($('.drawer.is-open')) closeMenu();
});

/* ----- Zoom de la foto del producto (solo con mouse) ----- */
document.addEventListener('mousemove', e => {
  const main = e.target.closest && e.target.closest('.pdp__main');
  if (!main) return;
  const r = main.getBoundingClientRect();
  main.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
  main.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
});

/* ==========================================================================
   7) ARRANQUE
   ========================================================================== */
history.scrollRestoration = 'manual';
window.addEventListener('hashchange', router);

applyConfigLinks();
updateHeaderAccount();
updateBadges();
router();

/* Popup de bienvenida: solo la primera vez que se visita y si no hay sesión */
if (!DB.read('popupSeen', false) && !currentUser()) {
  setTimeout(() => {
    const route = document.body.dataset.route;
    if (route !== 'checkout' && route !== 'auth' && !$('.modal.is-open')) openModal('welcomeModal');
  }, 2800);
}
