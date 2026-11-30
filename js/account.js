/* ==========================================================================
   ROVAN STYLE · CUENTAS DE USUARIO
   --------------------------------------------------------------------------
   Páginas:   #/ingresar        → inicio de sesión
              #/registro/1      → paso 1: correo y contraseña
              #/registro/2      → paso 2: código, fecha de nacimiento, nombre
              #/registro/3      → paso 3: confirmar y crear cuenta
              #/registro/listo  → ¡bienvenido!
              #/cuenta          → mi cuenta
   ⚠ MODO DEMOSTRACIÓN: las cuentas se guardan en el navegador (localStorage).
     Para una tienda real necesitarás un servidor / base de datos.
   ========================================================================== */

/* Datos temporales del registro (se conservan si recargas la página)*/
let regDraft = DB.read('regDraft', null) || {};
const saveReg = () => DB.write('regDraft', regDraft);

/* Icono de Google (para el botón "Continuar con Gmail") */
const G_ICON = `<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

/* ---------- Piezas reutilizables ---------- */
function authShell(inner, crumb) {
  return `
  <div class="auth">
    <header class="mini-header">
      <a href="#/" class="logo" aria-label="ROVAN STYLE — Inicio"><span class="logo__main">ROVAN</span><span class="logo__sub">STYLE</span></a>
    </header>
    <div class="auth__box">${inner}</div>
    <nav class="auth__crumbs" aria-label="Ruta">
      <a href="#/">ROVAN.COM</a> / <span>MI CUENTA</span> / <strong>${crumb}</strong>
    </nav>
  </div>`;
}

function emailField(value = '') {
  return `
  <div class="field">
    <label for="email">Correo electrónico *</label>
    <input type="email" id="email" name="email" value="${esc(value)}" autocomplete="email" required>
    <p class="field__error" data-error-for="email"></p>
  </div>`;
}

function passwordField(label, autocomplete, withMeter = false) {
  return `
  <div class="field">
    <label for="password">${label} *</label>
    <div class="field__pw">
      <input type="password" id="password" name="password" autocomplete="${autocomplete}" required>
      <button type="button" class="field__eye" data-action="pw-toggle" aria-label="Mostrar contraseña">${icon('eye')}</button>
    </div>
    ${withMeter ? `<div class="pw-meter" data-strength="0"><span></span></div><p class="pw-hint">Mínimo 8 caracteres. Mezcla letras y números para mayor seguridad.</p>` : ''}
    <p class="field__error" data-error-for="password"></p>
  </div>`;
}

const gmailButton = (label = 'Continuar con Gmail') =>
  `<button class="btn btn--gmail-light btn--block" type="button" data-action="gmail">${G_ICON} ${label}</button>`;

const secureNote = () => `<p class="auth__secure">${icon('lock')} Todos los datos se mantienen de forma segura</p>`;

function stepsBar(current) {
  const labels = ['Tu cuenta', 'Tus datos', 'Confirmar'];
  return `<ol class="steps" aria-label="Progreso del registro">` +
    labels.map((l, i) => `<li class="${i + 1 < current ? 'is-done' : ''} ${i + 1 === current ? 'is-current' : ''}"><span>${i + 1 < current ? icon('check') : i + 1}</span>${l}</li>`).join('') +
    `</ol>`;
}

/* Guarda a dónde volver después de iniciar sesión (ej: el checkout) */
const setReturnTo = path => DB.write('return', path);
function afterAuth(defaultPath = '/cuenta') {
  const back = DB.read('return', null);
  DB.write('return', null);
  go(back || defaultPath);
}

/* ==========================================================================
   INICIO DE SESIÓN
   ========================================================================== */
function viewLogin() {
  if (currentUser()) { go('/cuenta'); return null; }
  return authShell(`
    <h1 class="auth__title">BIENVENIDO/A</h1>
    <p class="auth__lead">Inicia sesión con tu correo electrónico o regístrate para hacerte ROVAN Member y obtener <strong>10% OFF</strong> en tu primera compra.</p>

    <form data-form="login" novalidate>
      ${emailField(regDraft.email || '')}
      ${passwordField('Contraseña', 'current-password')}
      <a href="#" class="auth__forgot" data-action="forgot">Olvidé mi contraseña</a>
      <p class="form-error" data-error></p>
      <button class="btn btn--dark btn--block btn--lg" type="submit">CONTINUAR</button>
      <a class="btn btn--outline btn--block btn--lg" href="#/">ATRÁS</a>
      <div class="admin-demo-box">
  <p class="admin-demo-title">Cuentas de admin de prueba:</p>
  <ul class="admin-demo-list">
    <li><strong>admin1@rovanstyle.com</strong> / <code>admin1</code></li>
    <li><strong>admin2@rovanstyle.com</strong> / <code>admin2</code></li>
  </ul>
</div>
    </form>

    <div class="auth__or"><span>o</span></div>
    ${gmailButton()}
    ${secureNote()}
    <p class="auth__alt">¿Aún no tienes cuenta? <a href="#/registro/1">Hazte ROVAN Member</a></p>
  `, 'LOGIN');
  
}

async function handleLogin(form) {
  clearErrors(form);
  const email = form.elements.email.value.trim().toLowerCase();
  const pw = form.elements.password.value;
  let ok = true;
  if (!isEmail(email)) { setError(form, 'email', 'Ingresa un correo electrónico válido.'); ok = false; }
  if (!pw) { setError(form, 'password', 'Ingresa tu contraseña.'); ok = false; }
  if (!ok) return focusFirstError(form);

  const general = $('.form-error', form);
  try {
    const resp = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pw })
    });
    const data = await resp.json();

    if (resp.status === 404) {
      setError(form, 'email', data.error || 'No encontramos una cuenta con este correo.');
      general.innerHTML = '¿Eres nuevo? <a href="#/registro/1">Crea tu cuenta y obtén 10% de Descuento en tu primera compra</a>';
      regDraft.email = email;
      saveReg();
      return;
    }
    if (!resp.ok) {
      if (resp.status === 401 && data.error?.includes('Contraseña')) {
        setError(form, 'password', data.error);
        return focusFirstError(form);
      }
      general.innerHTML = esc(data.error || 'No se pudo iniciar sesión.');
      return;
    }

    setAuth(data);
    toast(`¡Hola de nuevo, ${esc(data.user.name)}!`);
    afterAuth(data.user.role === 'admin' ? '/admin' : '/cuenta');
  } catch (err) {
    general.textContent = 'No se pudo conectar con el servidor.';
  }
}

/* ==========================================================================
   REGISTRO · 3 PASOS
   ========================================================================== */
function viewRegister(step) {
  if (currentUser() && step !== 'listo') { go('/cuenta'); return null; }
  if (step === 'listo') return viewRegisterDone();

  step = parseInt(step, 10);
  if (![1, 2, 3].includes(step)) { go('/registro/1'); return null; }
  if (step === 2 && !regDraft.email) { go('/registro/1'); return null; }
  if (step === 3 && !(regDraft.email && regDraft.name)) { go(regDraft.email ? '/registro/2' : '/registro/1'); return null; }

  /* ----- PASO 1: correo y contraseña ----- */
  if (step === 1) {
    return authShell(`
      ${stepsBar(1)}
      <h1 class="auth__title">BIENVENIDO/A</h1>
      <p class="auth__lead">Regístrate con tu correo electrónico para hacerte ROVAN Member y recibir <strong>10% OFF</strong> en tu primera compra.</p>
      <form data-form="reg1" novalidate>
        ${emailField(regDraft.email || '')}
        ${passwordField('Crea una contraseña', 'new-password', true)}
        <p class="form-error" data-error></p>
        <button class="btn btn--dark btn--block btn--lg" type="submit">CONTINUAR</button>
        <a class="btn btn--outline btn--block btn--lg" href="#/ingresar">ATRÁS</a>
      </form>
      <div class="auth__or"><span>o regístrate con</span></div>
      ${gmailButton()}
      ${secureNote()}
      <p class="auth__alt">¿Ya tienes cuenta? <a href="#/ingresar">Inicia sesión</a></p>
    `, 'REGISTRO');
  }

  /* ----- PASO 2: código, nacimiento, nombre ----- */
  if (step === 2) {
    const d = regDraft;
    const codeBlock = d.viaGmail
      ? `<div class="notice notice--ok">${icon('check')}<span>Cuenta de Gmail verificada: <strong>${esc(d.email)}</strong></span></div>`
      : `<div class="notice">
           <span><strong>Modo demostración:</strong> en una tienda real enviaríamos un código a <b>${esc(d.email)}</b>. Tu código es <b class="notice__code">${d.code}</b></span>
           <button type="button" class="link" data-action="fill-code" data-code="${d.code}">Autocompletar</button>
         </div>
         <div class="field">
           <label for="code">DIGITA EL CÓDIGO ENVIADO A TU E-MAIL *</label>
           <input type="text" id="code" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="000000">
           <p class="field__error" data-error-for="code"></p>
         </div>`;
    return authShell(`
      ${stepsBar(2)}
      <h1 class="auth__title">HAZTE ROVAN MEMBER</h1>
      <form data-form="reg2" novalidate>
        ${codeBlock}
        <div class="field">
          <label>FECHA DE NACIMIENTO *</label>
          <div class="dob">
            <input type="text" name="dd" placeholder="DD" maxlength="2" inputmode="numeric" aria-label="Día" value="${esc(d.dd || '')}">
            <span>/</span>
            <input type="text" name="mm" placeholder="MM" maxlength="2" inputmode="numeric" aria-label="Mes" value="${esc(d.mm || '')}">
            <span>/</span>
            <input type="text" name="yyyy" placeholder="AAAA" maxlength="4" inputmode="numeric" aria-label="Año" value="${esc(d.yyyy || '')}">
          </div>
          <p class="field__error" data-error-for="dd"></p>
        </div>
        <div class="field">
          <label for="rname">NOMBRE *</label>
          <input type="text" id="rname" name="name" autocomplete="given-name" value="${esc(d.name || '')}" required>
          <p class="field__error" data-error-for="name"></p>
        </div>
        <div class="field">
          <label for="rlast">APELLIDO *</label>
          <input type="text" id="rlast" name="last" autocomplete="family-name" value="${esc(d.last || '')}" required>
          <p class="field__error" data-error-for="last"></p>
        </div>

        <button type="button" class="expander" data-action="expander" aria-expanded="false">
          <span>AÑADIR MÁS Y OBTENER MÁS</span><span class="expander__ico">${icon('plus')}</span>
        </button>
        <div class="expander__body" hidden>
          <div class="field">
            <label for="rphone">TELÉFONO / MÓVIL (opcional)</label>
            <input type="tel" id="rphone" name="phone" autocomplete="tel" inputmode="tel" value="${esc(d.phone || '')}" placeholder="999 999 999">
          </div>
          <div class="field">
            <label for="rcity">CIUDAD (opcional)</label>
            <input type="text" id="rcity" name="city" autocomplete="address-level2" value="${esc(d.city || '')}">
          </div>
        </div>

        <label class="check">
          <input type="checkbox" name="promo" ${d.promo === false ? '' : 'checked'}>
          <span class="check__box">${icon('check')}</span>
          <span>Me gustaría recibir promociones personalizadas de ROVAN STYLE por correo electrónico y mensajes de texto. Puedo cancelar este consentimiento en cualquier momento. Confirmo que soy mayor de 16 años.</span>
        </label>

        <p class="auth__legal">Tus datos personales serán procesados conforme al <a href="#/info/privacidad">Aviso de Privacidad</a> de ROVAN STYLE.</p>
        <p class="form-error" data-error></p>
        <button class="btn btn--dark btn--block btn--lg" type="submit">CONTINUAR</button>
        <a class="btn btn--outline btn--block btn--lg" href="#/registro/1">ATRÁS</a>
      </form>
      ${secureNote()}
    `, 'REGISTRO');
  }

  /* ----- PASO 3: confirmar ----- */
  const d = regDraft;
  return authShell(`
    ${stepsBar(3)}
    <h1 class="auth__title">CONFIRMA Y ÚNETE</h1>
    <div class="summary-card">
      <div><span>Nombre</span><strong>${esc(d.name)} ${esc(d.last || '')}</strong></div>
      <div><span>Correo</span><strong>${esc(d.email)}</strong></div>
      <div><span>Nacimiento</span><strong>${esc(d.dd)}/${esc(d.mm)}/${esc(d.yyyy)}</strong></div>
      <div class="summary-card__gift">${icon('gift')}<span><strong>10% OFF</strong> en tu primera compra, aplicado automáticamente.</span></div>
    </div>
    <p class="auth__legal">Tus datos personales serán procesados conforme al <a href="#/info/privacidad">Aviso de Privacidad</a> de ROVAN STYLE.</p>
    <p class="auth__legal">Al continuar, aceptas los <a href="#/info/terminos">Términos y Condiciones de la membresía de ROVAN</a>.</p>
    <form data-form="reg3" novalidate>
      <button class="btn btn--dark btn--block btn--lg" type="submit">HAZTE ROVAN MEMBER</button>
      <a class="btn btn--outline btn--block btn--lg" href="#/registro/2">ATRÁS</a>
    </form>
    ${secureNote()}
    <p class="auth__alt"><a href="#/info/terminos">Membresía de ROVAN</a></p>
  `, 'REGISTRO');
}

function handleReg1(form) {
  clearErrors(form);
  const email = form.elements.email.value.trim().toLowerCase();
  const pw = form.elements.password.value;
  let ok = true;
  if (!isEmail(email)) { setError(form, 'email', 'Ingresa un correo electrónico válido.'); ok = false; }
  if (pw.length < 8) { setError(form, 'password', 'La contraseña debe tener al menos 8 caracteres.'); ok = false; }
  if (!ok) return focusFirstError(form);

  regDraft = {
    ...regDraft,
    email,
    password: pw,
    viaGmail: false,
    code: String(Math.floor(100000 + Math.random() * 900000))
  };
  saveReg();
  go('/registro/2');
}

function handleReg2(form) {
  clearErrors(form);
  const el = form.elements;
  const val = n => (el[n] ? el[n].value.trim() : '');
  let ok = true;

  if (!regDraft.viaGmail && val('code') !== regDraft.code) { setError(form, 'code', 'El código no es correcto.'); ok = false; }

  const dd = parseInt(val('dd'), 10), mm = parseInt(val('mm'), 10), yyyy = parseInt(val('yyyy'), 10);
  const birth = new Date(yyyy, mm - 1, dd);
  const validDate = dd && mm && yyyy && yyyy > 1900 && birth.getFullYear() === yyyy && birth.getMonth() === mm - 1 && birth.getDate() === dd;
  if (!validDate) { setError(form, 'dd', 'Ingresa una fecha de nacimiento válida.'); ok = false; }
  else {
    const age = (Date.now() - birth.getTime()) / (365.25 * 24 * 3600 * 1000);
    if (age < 16) { setError(form, 'dd', 'Debes ser mayor de 16 años para crear una cuenta.'); ok = false; }
  }
  if (val('name').length < 2) { setError(form, 'name', 'Ingresa tu nombre.'); ok = false; }
  if (val('last').length < 2) { setError(form, 'last', 'Ingresa tu apellido.'); ok = false; }
  if (!ok) return focusFirstError(form);

  regDraft = {
    ...regDraft,
    dd: String(dd).padStart(2, '0'), mm: String(mm).padStart(2, '0'), yyyy: String(yyyy),
    name: val('name'), last: val('last'), phone: val('phone'), city: val('city'),
    promo: el.promo.checked
  };
  saveReg();
  go('/registro/3');
}
/* ======================FETCH REGISTRO=================================
=====================================================================*/

async function handleReg3() {
  const d = regDraft;
  if (!d.email || !d.name) return go('/registro/1');

  try {
    const resp = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: d.email,
        password: d.password || '',
        viaGmail: !!d.viaGmail,
        name: d.name,
        last: d.last || '',
        birth: `${d.yyyy}-${d.mm}-${d.dd}`,
        phone: d.phone || '',
        city: d.city || '',
        promo: d.promo !== false
      })
    });
    const data = await resp.json();

    if (!resp.ok) {
      toast(data.error || 'No se pudo crear la cuenta.', { type: 'error' });
      return resp.status === 409 ? go('/ingresar') : null;
    }

    setAuth(data);
    regDraft = {};
    saveReg();
    go('/registro/listo');
  } catch (err) {
    toast('Error de conexión con el servidor.', { type: 'error' });
  }
}

function viewRegisterDone() {
  const user = currentUser();
  if (!user) { go('/registro/1'); return null; }
  const hasCart = State.cart.length > 0;
  return authShell(`
    <div class="done">
      <svg class="done__check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 14-16"/></svg>
      <h1 class="auth__title">¡BIENVENIDO, ${esc(user.name.toUpperCase())}!</h1>
      <p class="auth__lead">Ya eres ROVAN Member. Tu cuenta está lista.</p>
      <div class="ticket">
        <span class="ticket__big">10% OFF</span>
        <span class="ticket__txt">en tu primera compra · se aplica automáticamente en tu bolsa</span>
      </div>
      <a class="btn btn--dark btn--block btn--lg" href="${hasCart ? '#/carrito' : '#/categoria/prendas'}">${hasCart ? 'IR A MI BOLSA' : 'EXPLORAR EL CATÁLOGO'}</a>
      <a class="btn btn--outline btn--block btn--lg" href="#/">VOLVER AL INICIO</a>
    </div>
  `, 'BIENVENIDA');
}

/* ==========================================================================
   MI CUENTA ROLES
   ========================================================================== */
function viewAccount() {
  const user = currentUser();
  if (!user) { go('/ingresar'); return null; }

  const isAdmin = user.role === 'admin';
  const orders = isAdmin
    ? getRegisteredUsersOrders()
    : State.orders.filter(o => o.email === user.email);

  const bottomSection = isAdmin ? `
      <article class="card-box card-box--wide">
        <h2>Administración de catálogo</h2>
        <p>Gestiona las prendas visibles en la tienda o agrega nuevos productos.</p>
        <a class="btn btn--dark" href="#/admin">Abrir panel admin</a>
      </article>` : `
      <article class="card-box card-box--wide">
        <h2>Mis pedidos</h2>
        ${orders.length ? `<ul class="orders">${orders.map(o => `
          <li>
            <div><strong>${esc(o.id)}</strong><span>${formatDate(o.date)}</span></div>
            <div>${o.items.reduce((s, i) => s + i.qty, 0)} artículo(s)</div>
            <div><strong>${money(o.totals.total)}</strong></div>
            <a class="link" href="#/confirmacion/${esc(o.id)}">Ver detalle</a>
          </li>`).join('')}</ul>`
        : '<p class="muted">Aún no tienes pedidos. Cuando compres, aparecerán aquí.</p>'}
      </article>`;

  return `
  <section class="page container account">
    <p class="eyebrow">Mi cuenta</p>
    <h1 class="page__title" data-split>Hola, ${esc(user.name)}</h1>
    <div class="account__grid" data-stagger="3">
      <article class="card-box">
        <h2>Mis datos</h2>
        <dl class="kv">
          <dt>Nombre</dt><dd>${esc(user.name)} ${esc(user.last)}</dd>
          <dt>Correo</dt><dd>${esc(user.email)}</dd>
          <dt>Nacimiento</dt><dd>${esc(user.birth)}</dd>
          ${user.phone ? `<dt>Teléfono</dt><dd>${esc(user.phone)}</dd>` : ''}
          <dt>Acceso</dt><dd>${user.viaGmail ? 'Gmail' : 'Correo y contraseña'}</dd>
          <dt>Rol</dt><dd>${esc(user.role || 'cliente')}</dd>
        </dl>
        <button class="btn btn--outline" data-action="logout">Cerrar sesión</button>
      </article>

      <article class="card-box card-box--gift">
        ${icon('gift')}
        <h2>Tu beneficio ROVAN Member</h2>
        ${user.welcomeUsed
          ? '<p>Ya usaste tu 10% de bienvenida. ¡Gracias por comprar con nosotros!</p>'
          : '<p><strong>10% OFF</strong> disponible en tu primera compra. Se aplicará automáticamente en tu bolsa.</p><a class="btn btn--dark" href="#/categoria/prendas">Empezar a comprar</a>'}
      </article>

      ${bottomSection}
    </div>
  </section>`;
}
/* ==========================================================================
   POPUP DE BIENVENIDA Y GMAIL
   ========================================================================= */
function handleWelcome(form) {
  clearErrors(form);
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim().toLowerCase();
  let ok = true;
  if (name.length < 2) { setError(form, 'name', 'Escribe tu nombre.'); ok = false; }
  else if (!isEmail(email)) { setError(form, 'email', 'Escribe un correo electrónico válido.'); ok = false; }
  if (!ok) return;

  State.leads.push({ name, email, date: new Date().toISOString() });
  save('leads');
  closeModal('welcomeModal');

  if (State.users.some(u => u.email === email)) {
    toast('Ya tienes una cuenta. Inicia sesión para usar tu descuento.');
    regDraft.email = email; saveReg();
    return go('/ingresar');
  }
  regDraft = { ...regDraft, name, email };
  saveReg();
  toast('¡Perfecto! Crea tu cuenta para activar tu 10% OFF.');
  go('/registro/1');
}

async function handleGmail(form) {
  clearErrors(form);
  const email = form.elements.email.value.trim().toLowerCase();
  if (!isEmail(email) || !/@gmail\.com$/.test(email)) {
    return setError(form, 'email', 'Escribe una cuenta de Gmail válida (termina en @gmail.com).');
  }
  closeModal('gmailModal');
  closeModal('welcomeModal');

  try {
    const resp = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, viaGmail: true })
    });
    const data = await resp.json();

    if (resp.ok) {
      setAuth(data);
      toast(`¡Hola de nuevo, ${esc(data.user.name)}!`);
      return afterAuth(data.user.role === 'admin' ? '/admin' : '/cuenta');
    }
    if (resp.status === 401) {
      toast(data.error || 'Esta cuenta usa correo y contraseña.', { type: 'error' });
      return go('/ingresar');
    }
  } catch (err) {
    toast('No se pudo conectar con el servidor.', { type: 'error' });
    return;
  }

  regDraft = { ...regDraft, email, viaGmail: true, password: '' };
  saveReg();
  go('/registro/2');
}
/* ---------- Pequeños comportamientos de los formularios ---------- */
document.addEventListener('input', e => {
  const t = e.target;

  // Medidor de seguridad de la contraseña
  if (t.name === 'password' && t.closest('[data-form="reg1"]')) {
    const v = t.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) score++;
    $('.pw-meter', t.closest('.field')).dataset.strength = v ? score : 0;
  }

  // Fecha de nacimiento: pasa al siguiente campo automáticamente
  if (t.closest('.dob') && /^\d*$/.test(t.value) && t.value.length === t.maxLength) {
    const next = t.nextElementSibling && t.nextElementSibling.nextElementSibling;
    if (next && next.tagName === 'INPUT') next.focus();
  }

  // Solo números en código, documento y teléfono
  if (['code', 'doc', 'phone', 'dd', 'mm', 'yyyy'].includes(t.name) && t.type !== 'tel') {
    t.value = t.value.replace(/\D/g, '');
  }
});