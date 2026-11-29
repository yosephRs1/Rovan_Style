/* ==========================================================================
   ROVAN STYLE · PROCESO DE COMPRA (CHECKOUT) POR ETAPAS
   --------------------------------------------------------------------------
   Cada etapa es una "página" distinta (como en H&M):
     #/checkout/1  → Identificación (nombre, documento, teléfono)
     #/checkout/2  → Envío: a domicilio o recojo + departamento/provincia/distrito
     #/checkout/3  → Dirección completa y método de entrega
     #/checkout/4  → Pago (DEMOSTRATIVO, no cobra nada)
     #/confirmacion/ID → Pedido confirmado
   Las etapas ya completadas quedan resumidas arriba con el enlace "EDITAR".
   ========================================================================== */

const PAY_LABELS = {
  card: 'Tarjeta de crédito o débito',
  yape: 'Yape / Plin',
  mp:   'Mercado Pago',
  cash: 'Pago contra entrega'
};

/* ---------- Resumen del pedido (columna derecha) ---------- */
function totalsRows(t) {
  return `
    <div><dt>SUBTOTAL</dt><dd>${money(t.subtotal)}</dd></div>
    ${t.discounts.map(d => `<div class="is-discount"><dt>${esc(d.label)}</dt><dd>- ${money(d.amount)}</dd></div>`).join('')}
    ${t.shipping !== null ? `<div><dt>GASTOS DEL ENVÍO</dt><dd>${t.shipping === 0 ? 'GRATIS' : money(t.shipping)}</dd></div>` : ''}
    <div class="is-total"><dt>TOTAL</dt><dd>${money(t.total)}</dd></div>`;
}

function ckSummaryHTML() {
  const t = cartTotals();
  return `
  <aside class="ck-summary" aria-label="Resumen del pedido">
    <div class="ck-summary__sticky">
      <div class="summary__head"><h2>DESCUENTOS</h2><a class="link-sm" href="#/carrito">AÑADIR CUPÓN</a></div>
      <ul class="ck-items">
        ${t.items.map(i => `
          <li>
            <div class="ck-items__img">${productImg(i.product, i.color)}<span class="ck-items__qty">${i.qty}</span></div>
            <div class="ck-items__info"><strong>${esc(i.product.name)}</strong><span>${PALETTE[i.color].name} · Talla ${esc(i.size)}</span></div>
            <b>${money(i.product.price * i.qty)}</b>
          </li>`).join('')}
      </ul>
      <dl class="totals">${totalsRows(t)}</dl>
    </div>
  </aside>`;
}
function refreshCkSummary() {
  const el = $('.ck-summary');
  if (el) el.outerHTML = ckSummaryHTML();
}

/* ---------- Qué etapa toca ahora ---------- */
function checkoutNextStep() {
  const ck = State.checkout;
  if (!ck.done[1]) return 1;
  if (!ck.done[2]) return 2;
  if (ck.delivery.mode === 'home' && !ck.done[3]) return 3;
  return 4;
}

function ckProgress(step) {
  const pickup = State.checkout.delivery.mode === 'pickup';
  const items = [['Identificación', 1], ['Envío', 2], ['Entrega', 3], ['Pago', 4]];
  return `<ol class="ck-progress" aria-label="Progreso de la compra">` +
    items.map(([label, n]) =>
      `<li class="${n < step ? 'is-done' : ''} ${n === step ? 'is-current' : ''} ${pickup && n === 3 ? 'is-skip' : ''}">
         <span>${n < step ? icon('check') : n}</span><em>${label}</em></li>`).join('') +
    `</ol>`;
}

function ckSection(title, state, summary, form, editHref) {
  return `
  <section class="ck ck--${state}">
    <div class="ck__head">
      <h2>${title}</h2>
      ${state === 'done' && editHref ? `<a class="link-sm" href="${editHref}">EDITAR</a>` : ''}
    </div>
    ${state === 'done' ? `<div class="ck__summary">${summary}</div>` : ''}
    ${state === 'active' ? `<div class="ck__body">${form}</div>` : ''}
  </section>`;
}

/* ---------- Campos reutilizables ---------- */
function ckField(name, label, value = '', attrs = '', required = true) {
  return `
  <div class="field">
    <label for="ck_${name}">${label}${required ? ' <i>*</i>' : ''}</label>
    <input id="ck_${name}" name="${name}" value="${esc(value)}" ${attrs}>
    <p class="field__error" data-error-for="${name}"></p>
  </div>`;
}
function selectField(name, label, options, value) {
  return `
  <div class="field">
    <label for="ck_${name}">${label} <i>*</i></label>
    <div class="select">
      <select id="ck_${name}" name="${name}" data-ubigeo="${name}">
        <option value="">Selecciona…</option>
        ${options.map(o => `<option value="${esc(o)}" ${o === value ? 'selected' : ''}>${esc(o)}</option>`).join('')}
      </select>
      ${icon('chevron-down')}
    </div>
    <p class="field__error" data-error-for="${name}"></p>
  </div>`;
}

/* ==========================================================================
   PÁGINA DE CHECKOUT
   ========================================================================== */
function viewCheckout(stepStr) {
  const step = parseInt(stepStr, 10);
  if (!State.cart.length) { go('/carrito'); return null; }

  const ck = State.checkout;
  const pickup = ck.delivery.mode === 'pickup';
  const maxStep = checkoutNextStep();
  if (![1, 2, 3, 4].includes(step)) { go('/checkout/' + maxStep); return null; }
  if (step > maxStep) { go('/checkout/' + maxStep); return null; }
  if (step === 3 && pickup) { go('/checkout/4'); return null; }

  const user = currentUser();
  const id = ck.id;
  // Rellena con los datos de la cuenta si ya inició sesión
  if (user) {
    id.email = user.email;
    if (!id.name) id.name = user.name;
    if (!id.last) id.last = user.last;
    if (!id.phone) id.phone = user.phone;
  }
  const d = ck.delivery;
  const shipDone = pickup ? ck.done[2] : ck.done[3];

  /* ----- 1. IDENTIFICACIÓN ----- */
  const form1 = `
    <form data-form="ck1" novalidate>
      ${user
        ? `<div class="ck__mail"><span>Correo:</span><strong>${esc(user.email)}</strong></div>`
        : `${ckField('email', 'CORREO ELECTRÓNICO', id.email, 'type="email" autocomplete="email"')}
           <p class="ck__hint">¿Ya tienes cuenta? <a href="#/ingresar" data-action="login-return">Inicia sesión</a> o <a href="#/registro/1" data-action="login-return">crea tu cuenta y obtén 10% de Descuento en tu primera compra</a>.</p>`}
      ${ckField('name', 'NOMBRE', id.name, 'autocomplete="given-name" placeholder="Nombre"')}
      ${ckField('last', 'APELLIDOS', id.last, 'autocomplete="family-name" placeholder="Apellidos"')}
      ${ckField('doc', 'DOCUMENTO DE IDENTIDAD', id.doc, 'inputmode="numeric" maxlength="12" placeholder="DNI / CE"')}
      ${ckField('phone', 'TELÉFONO / MÓVIL', id.phone, 'type="tel" autocomplete="tel" inputmode="tel" placeholder="999 999 999"')}
      <label class="check">
        <input type="checkbox" name="promo" ${id.promo ? 'checked' : ''}>
        <span class="check__box">${icon('check')}</span>
        <span>Me gustaría recibir promociones personalizadas de ROVAN STYLE por correo electrónico y mensajes de texto. Puedo retirar este consentimiento en cualquier momento. Confirmo que tengo 18 años o más.</span>
      </label>
      <p class="auth__legal">Procesaremos sus datos personales de acuerdo con el <a href="#/info/privacidad">Aviso de privacidad</a> de ROVAN STYLE.</p>
      <button class="btn btn--dark btn--block btn--lg" type="submit">GUARDAR</button>
    </form>`;

  const sum1 = `
    <p class="ck__mail-line">${esc(id.email).toUpperCase()}${user ? ` — <a href="#" class="link-sm" data-action="logout-checkout">No soy yo, cerrar sesión</a>` : ''}</p>
    <p>Nombre: ${esc(id.name).toUpperCase()} ${esc(id.last).toUpperCase()}</p>
    <p>Documento: ${esc(id.doc)}</p>
    <p>Teléfono / Móvil: ${esc(id.phone)}</p>`;

  /* ----- 2. ENVÍO (etapas 2 y 3) ----- */
  let form2 = '';
  if (step === 2) {
    const provs = d.dept ? Object.keys(UBIGEO[d.dept] || {}) : [];
    const dists = d.dept && d.prov && UBIGEO[d.dept] ? (UBIGEO[d.dept][d.prov] || []) : [];
    form2 = `
    <form data-form="ck2" novalidate>
      <div class="seg" role="group" aria-label="Tipo de entrega">
        <button type="button" class="seg__btn ${!pickup ? 'is-active' : ''}" data-action="delivery-mode" data-mode="home"><strong>Enviar</strong><small>a la dirección</small></button>
        <button type="button" class="seg__btn ${pickup ? 'is-active' : ''}" data-action="delivery-mode" data-mode="pickup"><strong>Recoger en tienda</strong><small>o en punto</small></button>
      </div>
      <input type="hidden" name="mode" value="${pickup ? 'pickup' : 'home'}">

      <div class="mode-panel" data-panel="home" ${pickup ? 'hidden' : ''}>
        ${selectField('dept', 'DEPARTAMENTO', Object.keys(UBIGEO), d.dept)}
        ${selectField('prov', 'PROVINCIA', provs, d.prov)}
        ${selectField('dist', 'DISTRITO', dists, d.dist)}
      </div>

      <div class="mode-panel" data-panel="pickup" ${!pickup ? 'hidden' : ''}>
        <p class="ck__label">ELIGE DÓNDE RECOGER (GRATIS)</p>
        ${PICKUP_POINTS.map(p => `
          <label class="radio-card">
            <input type="radio" name="pickup" value="${p.id}" ${d.pickup === p.id ? 'checked' : ''}>
            <span class="radio-card__dot"></span>
            <span class="radio-card__txt"><strong>${esc(p.name)}</strong><small>${esc(p.address)}</small></span>
            <span class="radio-card__price">GRATIS</span>
          </label>`).join('')}
      </div>

      <button class="btn btn--dark btn--block btn--lg" type="submit">CONTINUAR</button>
    </form>`;
  } else if (step === 3) {
    const t = cartTotals();
    const lima = d.dept === 'Lima' || d.dept === 'Callao';
    const options = [
      { id: 'standard', name: 'ENVÍO ESTÁNDAR', date: deliveryDate(lima ? 3 : 5) },
      { id: 'express',  name: 'ENVÍO EXPRÉS',   date: deliveryDate(lima ? 1 : 2) }
    ];
    form2 = `
    <form data-form="ck3" novalidate>
      <p class="ck__label">COMPLETE SU DIRECCIÓN DE ENTREGA</p>
      <div class="loc-card">
        ${icon('home')}
        <div><strong>${esc(d.dist).toUpperCase()}</strong><span>${esc(d.prov).toUpperCase()}, ${esc(d.dept).toUpperCase()} — <a class="link-sm" href="#/checkout/2">CAMBIAR</a></span></div>
      </div>
      ${ckField('street', 'CALLE', d.street, 'autocomplete="address-line1" placeholder="Dirección"')}
      ${ckField('number', 'NÚMERO', d.number, 'inputmode="numeric" placeholder="Número"')}
      ${ckField('extra', 'INFORMACIÓN ADICIONAL (EJ.: APTO. 201)', d.extra, 'placeholder="Dirección complementaria"', false)}
      ${ckField('recipient', 'DESTINATARIO', d.recipient || `${id.name} ${id.last}`.trim(), 'autocomplete="name"')}

      <p class="ck__label">MÉTODO DE ENTREGA</p>
      <div class="delivery-options">
        ${options.map(o => {
          const cost = shippingOptionCost(o.id, t.subtotal);
          return `
          <label class="radio-card">
            <input type="radio" name="method" value="${o.id}" ${d.method === o.id ? 'checked' : ''}>
            <span class="radio-card__dot"></span>
            <span class="radio-card__txt"><strong>${o.name}</strong><small>DISPONIBLE ${o.date.toUpperCase()}</small></span>
            <span class="radio-card__price ${cost === 0 ? 'is-free' : ''}">${cost === 0 ? 'GRATIS' : money(cost)}</span>
          </label>`;
        }).join('')}
      </div>
      <p class="ck__hint">Envío estándar gratis en compras desde ${money(CONFIG.freeShippingFrom)}.</p>
      <button class="btn btn--dark btn--block btn--lg" type="submit">CONTINUAR</button>
    </form>`;
  }

  let sum2 = '';
  if (shipDone) {
    if (pickup) {
      const pk = PICKUP_POINTS.find(p => p.id === d.pickup) || PICKUP_POINTS[0];
      sum2 = `<div class="ck__ship"><div><p><strong>RECOJO EN TIENDA</strong></p><p>${esc(pk.name).toUpperCase()}</p><p>${esc(pk.address)}</p></div><span>GRATIS</span></div>`;
    } else {
      const t = cartTotals();
      const lima = d.dept === 'Lima' || d.dept === 'Callao';
      const eta = d.method === 'express' ? deliveryDate(lima ? 1 : 2) : deliveryDate(lima ? 3 : 5);
      sum2 = `
      <div class="ck__ship">
        <div>
          <p>${esc(d.street).toUpperCase()} ${esc(d.number)}${d.extra ? ', ' + esc(d.extra).toUpperCase() : ''}</p>
          <p>${esc(d.dist).toUpperCase()}</p>
          <p>${esc(d.prov).toUpperCase()}, ${esc(d.dept).toUpperCase()}</p>
          <p class="ck__eta">DISPONIBLE ${eta.toUpperCase()}</p>
          <p><a class="link-sm" href="#/checkout/3">CAMBIAR OPCIONES DE ENTREGA</a></p>
        </div>
        <span>${t.shipping === 0 ? 'GRATIS' : money(t.shipping || 0)}</span>
      </div>`;
    }
  }

  /* ----- 3. PAGO (etapa 4) ----- */
  const total = cartTotals().total;
  const pay = ck.payment || 'card';
  const form4 = `
    <form data-form="ck4" novalidate>
      <div class="pay-list">
        ${payOption('card', pay, `
          <div class="field"><label for="cardNumber">NÚMERO DE TARJETA</label><input id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="off" placeholder="0000 0000 0000 0000" maxlength="23"><p class="field__error" data-error-for="cardNumber"></p></div>
          <div class="field"><label for="cardName">NOMBRE EN LA TARJETA</label><input id="cardName" name="cardName" autocomplete="off" placeholder="Como aparece en la tarjeta"><p class="field__error" data-error-for="cardName"></p></div>
          <div class="row2">
            <div class="field"><label for="cardExp">VENCIMIENTO</label><input id="cardExp" name="cardExp" inputmode="numeric" autocomplete="off" placeholder="MM/AA" maxlength="5"><p class="field__error" data-error-for="cardExp"></p></div>
            <div class="field"><label for="cardCvv">CVV</label><input id="cardCvv" name="cardCvv" type="password" inputmode="numeric" autocomplete="off" placeholder="•••" maxlength="4"><p class="field__error" data-error-for="cardCvv"></p></div>
          </div>
          <p class="muted small">Demostración: estos datos no se envían ni se guardan en ningún lugar.</p>`,
          '<span class="pay__brands"><b>VISA</b><b>MC</b><b>AMEX</b></span>')}
        ${payOption('yape', pay, `
          <p>Yapea o plinea <strong>${money(total)}</strong> al número <strong>999 999 999</strong> a nombre de <strong>ROVAN STYLE</strong>.</p>
          <p>Luego envíanos la captura del pago por WhatsApp junto con tu número de pedido y confirmaremos tu compra.</p>`,
          '<span class="pay__brands"><b class="b-yape">YAPE</b><b class="b-plin">PLIN</b></span>')}
        ${payOption('mp', pay, `
          <p>${icon('lock')} <strong>Paga con tus tarjetas guardadas</strong> o dinero disponible sin completar datos.</p>
          <p>${icon('shield')} <strong>Compra de forma segura</strong> con el medio de pago que prefieras.</p>
          <div class="pay__note"><strong>Te llevaremos a Mercado Pago</strong><br>Si no tienes una cuenta, puedes usar tu e-mail. <em>(Demostración: no se realiza ningún cobro.)</em></div>`,
          '<span class="pay__brands"><b>MP</b></span>')}
        ${payOption('cash', pay, `
          <p>Pagas en efectivo cuando recibes tu pedido. Disponible para envíos a domicilio en Lima y Callao.</p>
          <p class="muted small">Te contactaremos por WhatsApp para confirmar el pedido antes del envío.</p>`,
          '<span class="pay__brands"><b>S/</b></span>')}
      </div>
      <p class="demo-banner">${icon('shield')} Modo demostración: no se procesa ningún cobro real.</p>
      <button class="btn btn--dark btn--block btn--lg" type="submit" id="payBtn">PAGAR ${money(total)}</button>
      <p class="auth__legal">Al pagar aceptas los <a href="#/info/terminos">Términos y Condiciones</a> de ROVAN STYLE.</p>
    </form>`;

  const s1 = step === 1 ? 'active' : (ck.done[1] ? 'done' : 'todo');
  const s2 = (step === 2 || step === 3) ? 'active' : (shipDone ? 'done' : 'todo');
  const s3 = step === 4 ? 'active' : 'todo';

  return `
  <div class="checkout">
    <header class="mini-header mini-header--split">
      <a class="back-link" href="#/carrito">${icon('arrow-left')}<span>VOLVER A LA BOLSA DE LA COMPRA</span></a>
      <a href="#/" class="logo" aria-label="ROVAN STYLE — Inicio"><span class="logo__main">ROVAN</span><span class="logo__sub">STYLE</span></a>
      <span class="mini-header__secure">${icon('lock')} Pago seguro</span>
    </header>

    <div class="checkout__grid">
      <div class="checkout__main">
        ${ckProgress(step)}
        ${ckSection('IDENTIFICACIÓN', s1, sum1, form1, '#/checkout/1')}
        ${ckSection('ENVÍO', s2, sum2, form2, pickup ? '#/checkout/2' : '#/checkout/3')}
        ${ckSection('PAGO', s3, '', form4)}
      </div>
      ${ckSummaryHTML()}
    </div>
  </div>`;
}

function payOption(id, current, panel, brands) {
  const open = id === current;
  return `
  <div class="pay ${open ? 'is-open' : ''}" data-pay="${id}">
    <label class="pay__head">
      <input type="radio" name="pay" value="${id}" ${open ? 'checked' : ''}>
      <span class="pay__radio"></span>
      <span class="pay__name">${PAY_LABELS[id].toUpperCase()}</span>
      ${brands}
    </label>
    <div class="pay__panel">${panel}</div>
  </div>`;
}

/* ---------- Envío: cambiar entre "a domicilio" y "recojo" ---------- */
function setDeliveryMode(btn) {
  const form = btn.closest('form');
  const mode = btn.dataset.mode;
  form.elements.mode.value = mode;
  $$('.seg__btn', form).forEach(b => b.classList.toggle('is-active', b === btn));
  $$('.mode-panel', form).forEach(p => (p.hidden = p.dataset.panel !== mode));
}

/* ---------- Departamento → Provincia → Distrito ---------- */
function onUbigeoChange(sel) {
  const form = sel.closest('form');
  const { dept, prov, dist } = form.elements;
  const fill = (select, opts) => {
    select.innerHTML = '<option value="">Selecciona…</option>' + opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
  };
  if (sel === dept) {
    const provs = dept.value ? Object.keys(UBIGEO[dept.value]) : [];
    fill(prov, provs);
    fill(dist, []);
    if (provs.length === 1) { prov.value = provs[0]; fill(dist, UBIGEO[dept.value][provs[0]]); }
  }
  if (sel === prov) fill(dist, dept.value && prov.value ? UBIGEO[dept.value][prov.value] : []);
}

/* ==========================================================================
   ENVÍO DE CADA ETAPA
   ========================================================================== */
function handleCk1(form) {
  clearErrors(form);
  const ck = State.checkout, user = currentUser();
  const el = form.elements;
  const v = n => (el[n] ? el[n].value.trim() : '');
  let ok = true;

  if (!user && !isEmail(v('email').toLowerCase())) { setError(form, 'email', 'Ingresa un correo electrónico válido.'); ok = false; }
  if (v('name').length < 2) { setError(form, 'name', 'Ingresa tu nombre.'); ok = false; }
  if (v('last').length < 2) { setError(form, 'last', 'Ingresa tus apellidos.'); ok = false; }
  if (!/^\d{8,12}$/.test(v('doc'))) { setError(form, 'doc', 'Ingresa un documento válido (8 a 12 dígitos).'); ok = false; }
  const phoneDigits = v('phone').replace(/\D/g, '');
  if (phoneDigits.length < 9 || phoneDigits.length > 12) { setError(form, 'phone', 'Ingresa un teléfono válido de 9 dígitos.'); ok = false; }
  if (!ok) return focusFirstError(form);

  ck.id = {
    email: user ? user.email : v('email').toLowerCase(),
    name: v('name'), last: v('last'), doc: v('doc'), phone: v('phone'),
    promo: el.promo.checked
  };
  ck.done[1] = true;
  save('checkout');
  go('/checkout/2');
}

function handleCk2(form) {
  clearErrors(form);
  const ck = State.checkout, d = ck.delivery;
  const mode = form.elements.mode.value;
  d.mode = mode;

  if (mode === 'home') {
    const { dept, prov, dist } = form.elements;
    let ok = true;
    if (!dept.value) { setError(form, 'dept', 'Selecciona un departamento.'); ok = false; }
    if (!prov.value) { setError(form, 'prov', 'Selecciona una provincia.'); ok = false; }
    if (!dist.value) { setError(form, 'dist', 'Selecciona un distrito.'); ok = false; }
    if (!ok) return focusFirstError(form);
    d.dept = dept.value; d.prov = prov.value; d.dist = dist.value;
  } else {
    d.pickup = form.elements.pickup.value;
  }
  ck.done[2] = true;
  ck.done[3] = false;           // hay que confirmar de nuevo la dirección
  ck.shippingKnown = true;      // ya se puede mostrar el costo de envío
  save('checkout');
  go(mode === 'home' ? '/checkout/3' : '/checkout/4');
}

function handleCk3(form) {
  clearErrors(form);
  const d = State.checkout.delivery;
  const v = n => form.elements[n].value.trim();
  let ok = true;
  if (v('street').length < 3) { setError(form, 'street', 'Ingresa tu dirección.'); ok = false; }
  if (!v('number')) { setError(form, 'number', 'Ingresa el número.'); ok = false; }
  if (v('recipient').length < 3) { setError(form, 'recipient', 'Indica quién recibirá el pedido.'); ok = false; }
  if (!ok) return focusFirstError(form);

  d.street = v('street'); d.number = v('number'); d.extra = v('extra'); d.recipient = v('recipient');
  d.method = form.elements.method.value;
  State.checkout.done[3] = true;
  save('checkout');
  go('/checkout/4');
}

function handleCk4(form) {
  clearErrors(form);
  const ck = State.checkout;
  const method = form.elements.pay.value;
  ck.payment = method;

  if (method === 'card') {
    const v = n => form.elements[n].value.trim();
    let ok = true;
    const digits = v('cardNumber').replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(digits)) { setError(form, 'cardNumber', 'Número de tarjeta inválido.'); ok = false; }
    if (v('cardName').length < 3) { setError(form, 'cardName', 'Ingresa el nombre de la tarjeta.'); ok = false; }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(v('cardExp'))) { setError(form, 'cardExp', 'Usa el formato MM/AA.'); ok = false; }
    if (!/^\d{3,4}$/.test(v('cardCvv'))) { setError(form, 'cardCvv', 'CVV inválido.'); ok = false; }
    if (!ok) return focusFirstError(form);
  }
  save('checkout');

  // Simulación de "procesando pago…"
  const btn = $('#payBtn');
  btn.disabled = true;
  btn.classList.add('is-loading');
  btn.innerHTML = '<span class="spinner"></span> PROCESANDO…';
  setTimeout(() => createOrder(method), 1500);
}

/* ---------- Crea el pedido y limpia la bolsa ---------- */
function createOrder(method) {
  const ck = State.checkout;
  const t = cartTotals();
  const user = currentUser();
  const lima = ck.delivery.dept === 'Lima' || ck.delivery.dept === 'Callao';

  const order = {
    id: 'RV-' + Date.now().toString(36).toUpperCase(),
    date: new Date().toISOString(),
    email: ck.id.email,
    customer: { ...ck.id },
    delivery: { ...ck.delivery },
    payment: method,
    items: t.items.map(i => ({ id: i.id, name: i.product.name, color: i.color, size: i.size, qty: i.qty, price: i.product.price })),
    totals: { subtotal: t.subtotal, discounts: t.discounts, discountTotal: t.discountTotal, shipping: t.shipping || 0, total: t.total },
    eta: ck.delivery.mode === 'pickup'
      ? 'Te avisaremos cuando esté listo para recoger'
      : deliveryDate(ck.delivery.method === 'express' ? (lima ? 1 : 2) : (lima ? 3 : 5))
  };
  State.orders.unshift(order);
  save('orders');

  // El 10 % de bienvenida solo vale para la primera compra
  if (user && !user.welcomeUsed) { user.welcomeUsed = true; save('users'); }

  State.cart = [];         save('cart');
  State.coupon = null;     save('coupon');
  State.checkout = defaultCheckout(); save('checkout');
  updateBadges();
  go('/confirmacion/' + order.id);
}

/* ==========================================================================
   PEDIDO CONFIRMADO
   ========================================================================== */
function viewConfirmation(orderId) {
  const o = State.orders.find(x => x.id === orderId);
  if (!o) { go('/'); return null; }
  const d = o.delivery;
  const waMsg = `Hola ROVAN STYLE 👋, quiero confirmar mi pedido ${o.id} por ${money(o.totals.total)} (${PAY_LABELS[o.payment]}).`;
  const pk = PICKUP_POINTS.find(p => p.id === d.pickup) || PICKUP_POINTS[0];

  return `
  <section class="page container confirm">
    <div class="done">
      <svg class="done__check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 14-16"/></svg>
      <p class="eyebrow">Pedido confirmado</p>
      <h1 class="page__title">¡Gracias por tu compra, ${esc(o.customer.name)}!</h1>
      <p class="muted">Pedido <strong>${esc(o.id)}</strong> · ${formatDate(o.date)}. Enviamos el detalle a <strong>${esc(o.email)}</strong>.</p>
    </div>

    <div class="confirm__grid">
      <div class="card-box">
        <h2>Tu pedido</h2>
        <ul class="ck-items">
          ${o.items.map(i => {
            const p = getProduct(i.id);
            return `<li>
              <div class="ck-items__img">${p ? productImg(p, i.color) : ''}<span class="ck-items__qty">${i.qty}</span></div>
              <div class="ck-items__info"><strong>${esc(i.name)}</strong><span>${PALETTE[i.color].name} · Talla ${esc(i.size)}</span></div>
              <b>${money(i.price * i.qty)}</b></li>`;
          }).join('')}
        </ul>
        <dl class="totals">
          <div><dt>SUBTOTAL</dt><dd>${money(o.totals.subtotal)}</dd></div>
          ${o.totals.discounts.map(x => `<div class="is-discount"><dt>${esc(x.label)}</dt><dd>- ${money(x.amount)}</dd></div>`).join('')}
          <div><dt>GASTOS DEL ENVÍO</dt><dd>${o.totals.shipping === 0 ? 'GRATIS' : money(o.totals.shipping)}</dd></div>
          <div class="is-total"><dt>TOTAL</dt><dd>${money(o.totals.total)}</dd></div>
        </dl>
      </div>

      <div class="card-box">
        <h2>Entrega y pago</h2>
        <dl class="kv">
          <dt>Entrega</dt>
          <dd>${d.mode === 'pickup'
            ? `Recojo: ${esc(pk.name)}<br><small>${esc(pk.address)}</small>`
            : `${esc(d.street)} ${esc(d.number)}${d.extra ? ', ' + esc(d.extra) : ''}<br>${esc(d.dist)}, ${esc(d.prov)}, ${esc(d.dept)}`}</dd>
          <dt>Fecha estimada</dt><dd>${esc(o.eta)}</dd>
          <dt>Pago</dt><dd>${PAY_LABELS[o.payment]}</dd>
          <dt>Contacto</dt><dd>${esc(o.customer.name)} ${esc(o.customer.last)} · ${esc(o.customer.phone)}</dd>
        </dl>
        <a class="btn btn--whatsapp btn--block" href="${waLink(waMsg)}" target="_blank" rel="noopener noreferrer">${icon('whatsapp', 'ico--fill')} Confirmar por WhatsApp</a>
        <a class="btn btn--dark btn--block" href="#/categoria/prendas">Seguir comprando</a>
      </div>
    </div>
  </section>`;
}

/* ---------- Formato automático de la tarjeta (número y vencimiento) ---------- */
document.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'cardNumber') {
    t.value = t.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
  }
  if (t.name === 'cardExp') {
    let v = t.value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
    t.value = v;
  }
  if (t.name === 'cardCvv') t.value = t.value.replace(/\D/g, '');
});
