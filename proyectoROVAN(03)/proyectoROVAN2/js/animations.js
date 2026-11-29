/* ==========================================================================
   ROVAN STYLE · ANIMACIONES
   --------------------------------------------------------------------------
   Aquí está TODO lo relacionado con movimiento. Para agregar más animaciones:
     • Elementos que aparecen al hacer scroll  → clase  "reveal"
     • Grupos con entrada escalonada           → atributo data-stagger
     • Títulos que aparecen palabra por palabra → atributo data-split
     • Fondos con movimiento al hacer scroll    → atributo data-parallax="0.1"
     • Capas que siguen al mouse               → atributo data-mouse="0.5"
     • Botones "imantados"                      → clase  "magnetic"
     • Números que cuentan                      → data-count="1500"
   Los estilos de cada animación están en css/styles.css (sección ANIMACIONES).
   ========================================================================== */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;
let revealObserver = null;
let parallaxEls = [];

/* ---------- 1) Se ejecuta cada vez que se dibuja una página ---------- */
function initPageAnimations(root = document) {

  // a) Títulos "data-split": separa las palabras para que suban una a una
  $$('[data-split]', root).forEach(el => {
    if (el.dataset.splitDone) return;
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/)
      .map((w, i) => `<span class="word" aria-hidden="true"><span style="--i:${i}">${esc(w)}</span></span>`)
      .join(' ');
    el.dataset.splitDone = '1';
    el.classList.add('split');
  });

  // b) Grupos "data-stagger": cada hijo entra con un pequeño retraso
  $$('[data-stagger]', root).forEach(parent => {
    const cycle = parseInt(parent.dataset.stagger, 10) || 999;   // data-stagger="4" → reinicia cada 4
    Array.from(parent.children).forEach((child, i) => {
      child.classList.add('reveal');
      child.style.setProperty('--i', i % cycle);
    });
  });

  // c) Observador: cuando el elemento entra en pantalla, se le añade "is-visible"
  const targets = $$('.reveal, .split, .reveal-img, [data-count]', root);

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(t => {
      t.classList.add('is-visible');
      if (t.dataset.count) t.textContent = t.dataset.count + (t.dataset.suffix || '');
    });
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        if (el.dataset.count) runCounter(el);
        revealObserver.unobserve(el);
        setTimeout(() => el.classList.add('reveal-done'), 1800);  // quita el retraso para no afectar el hover
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  targets.forEach(t => { if (!t.classList.contains('is-visible')) revealObserver.observe(t); });
}

/* ---------- 2) Contador animado de números ---------- */
function runCounter(el) {
  const end = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();
  function tick(now) {
    const k = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - k, 3);                  // empieza rápido y frena
    el.textContent = Math.round(end * eased) + suffix;
    if (k < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------- 3) Scroll: cabecera, barra de progreso y parallax ---------- */
function collectParallax() {
  parallaxEls = $$('[data-parallax]');
  onScrollFX();
}

function onScrollFX() {
  const y = window.scrollY;
  $('#siteHeader').classList.toggle('is-scrolled', y > 24);

  const max = document.documentElement.scrollHeight - window.innerHeight;
  $('#scrollProgress').style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

  if (reduceMotion) return;
  parallaxEls.forEach(el => {
    const box = el.parentElement.getBoundingClientRect();
    if (box.bottom < -150 || box.top > window.innerHeight + 150) return;   // fuera de pantalla
    const speed = parseFloat(el.dataset.parallax) || 0.1;
    const offset = (box.top + box.height / 2 - window.innerHeight / 2) * speed * -1;
    el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.18)`;
  });
}

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => { onScrollFX(); scrollTicking = false; });
}, { passive: true });
window.addEventListener('resize', onScrollFX);

/* ---------- 4) Efectos con el mouse (solo en computadoras) ---------- */
let activeMagnet = null;
let activeTile = null;

if (canHover && !reduceMotion) {
  document.addEventListener('mousemove', e => {

    // a) Portada: luz que sigue al cursor y capas con profundidad
    const hero = $('.hero');
    if (hero) {
      const r = hero.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
        $$('[data-mouse]', hero).forEach(layer => {
          const depth = parseFloat(layer.dataset.mouse) || 0.3;
          // Usamos la propiedad "translate" para no chocar con la animación flotante (que usa "transform")
          layer.style.translate = `${(x * depth * 80).toFixed(1)}px ${(y * depth * 80).toFixed(1)}px`;
        });
      }
    }

    // b) Botones magnéticos: se acercan suavemente al cursor
    const mag = e.target.closest ? e.target.closest('.magnetic') : null;
    if (activeMagnet && activeMagnet !== mag) { activeMagnet.style.transform = ''; activeMagnet = null; }
    if (mag) {
      const r = mag.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      mag.style.transform = `translate(${(dx * 0.18).toFixed(1)}px, ${(dy * 0.28).toFixed(1)}px)`;
      activeMagnet = mag;
    }

    // c) Tarjetas de categoría: leve inclinación 3D
    const tile = e.target.closest ? e.target.closest('.tile') : null;
    if (activeTile && activeTile !== tile) {
      activeTile.style.setProperty('--rx', '0deg');
      activeTile.style.setProperty('--ry', '0deg');
      activeTile = null;
    }
    if (tile) {
      const r = tile.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tile.style.setProperty('--rx', (px * 7).toFixed(2) + 'deg');
      tile.style.setProperty('--ry', (py * -7).toFixed(2) + 'deg');
      activeTile = tile;
    }
  });
}
