/* ==========================================================================
   ROVAN STYLE · PANEL ADMINISTRATIVO DE CATÁLOGO
   ========================================================================== */

function isAdminUser() {
  const u = typeof currentUser === 'function' ? currentUser() : null;
  return !!(u && u.role === 'admin');
}

function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });
}
function adminNav(active) {
  const links = [
    ['/cuenta', 'Volver a Mi cuenta', 'cuenta'],
    ['/admin', 'Gestión de prendas', 'admin'],
    ['/historial-compras', 'Historial de compras', 'orders'],
    ['/dashboard-ventas', 'Dashboard de ventas', 'dash']
  ];
  return `<div class="order-card__actions" style="margin-bottom:1.5rem">${
    links.map(([h, l, id]) => `<a class="btn btn--${id === active ? 'dark' : 'outline'} btn--sm" href="#${h}">${l}</a>`).join('')
  }</div>`;
}
function requireAdmin() {
  const u = currentUser();
  if (!u) { go('/ingresar'); return false; }
  if (u.role !== 'admin') {
    toast('Acceso restringido: solo administradores.', { type: 'error' });
    go('/cuenta');
    return false;
  }
  return true;
}
function viewAdmin() {
  if (!requireAdmin()) return null;

  const items = syncCatalog();
  const catOptions = (typeof CATEGORIES !== 'undefined' ? CATEGORIES : [])
    .filter(c => c.id !== 'all')
    .map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`)
    .join('');

  const colorOptions = Object.entries(typeof PALETTE !== 'undefined' ? PALETTE : {})
    .map(([key, val]) => `<option value="${esc(key)}">${esc(val.name)}</option>`)
    .join('');

  const sizeSetOptions = Object.keys(typeof SIZE_SETS !== 'undefined' ? SIZE_SETS : {})
    .map(s => `<option value="${esc(s)}">${esc(s)}</option>`)
    .join('');

  return `
  <section class="page container admin">
    <p class="eyebrow">Panel administrativo · Rol: admin</p>
    <h1 class="page__title">Gestión de prendas</h1>

   ${adminNav('admin')}
    <div class="admin__layout">
      <article class="card-box admin__form-box">
        <h2>Agregar prenda</h2>
        <form id="adminAddProductForm" class="admin-form" novalidate>
          <div class="admin-form__row">
            <div class="field">
              <label for="prodId">Código / ID *</label>
              <input type="text" id="prodId" name="id" placeholder="Ej. PRE-99" required>
              <p class="field__error" data-error-for="id"></p>
            </div>

            <div class="field">
              <label for="prodName">Nombre de la prenda *</label>
              <input type="text" id="prodName" name="name" placeholder="Ej. Casaca Urbana Rovan" required>
              <p class="field__error" data-error-for="name"></p>
            </div>

            <div class="field">
              <label for="prodPrice">Precio (${esc(CONFIG.currency)}) *</label>
              <input type="number" id="prodPrice" name="price" step="0.01" min="1" placeholder="129.00" required>
              <p class="field__error" data-error-for="price"></p>
            </div>
          </div>

          <div class="admin-form__row">
            <div class="field">
              <label for="prodCat">Categoría *</label>
              <select id="prodCat" name="cat">
                ${catOptions || '<option value="prendas">Prendas</option>'}
              </select>
            </div>

            <div class="field">
              <label for="prodColor">Color principal *</label>
              <select id="prodColor" name="color">
                ${colorOptions || '<option value="negro">Negro</option>'}
              </select>
            </div>

            <div class="field">
              <label for="prodSizeType">Tipo de talla *</label>
              <select id="prodSizeType" name="sizeType">
                ${sizeSetOptions || '<option value="ropa">ropa</option>'}
              </select>
            </div>
          </div>

          <div class="admin-form__row admin-form__row--2">
            <div class="field">
              <label for="prodMat">Material / Composición *</label>
              <input type="text" id="prodMat" name="mat" placeholder="Ej. 100% Algodón pima peinado" required>
              <p class="field__error" data-error-for="mat"></p>
            </div>

            <div class="field">
              <label for="prodImage">Imagen de la prenda (opcional)</label>
              <input type="file" id="prodImage" name="image" accept="image/*">
              <p class="field__error" data-error-for="image"></p>
            </div>
          </div>

          <div class="field">
            <label for="prodDesc">Descripción de la prenda *</label>
            <textarea id="prodDesc" name="desc" rows="3" placeholder="Describe el calce, estilo, detalles y uso recomendado..." required></textarea>
            <p class="field__error" data-error-for="desc"></p>
          </div>

          <p class="form-error" data-error></p>
          <button class="btn btn--dark btn--lg" type="submit">Agregar al catálogo</button>
        </form>
      </article>

      <article class="card-box card-box--wide">
        <h2>Prendas en catálogo (${items.length})</h2>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Imagen</th>
                <th>ID</th>
                <th>Prenda</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              ${items.length ? items.map(p => {
                const thumbColor = p.defaultColor || (p.colors && p.colors[0]) || 'negro';
                return `
                <tr>
                  <td>
                    ${productImg(p, thumbColor, 'admin-thumb', 1)}
                  </td>
                  <td><strong>${esc(p.id)}</strong></td>
                  <td>${esc(p.name)}</td>
                  <td>${esc(p.cat)}</td>
                  <td>${money(p.price)}</td>
                  <td>
                    <div class="admin-actions">
                   <button type="button" class="btn btn--outline btn--sm" data-admin-edit-price="${esc(p.id)}">Editar precio</button>
                   <button type="button" class="btn btn--outline btn--sm" data-admin-delete="${esc(p.id)}">Quitar</button>
                   </div>
                 <form class="admin-price-form" data-admin-price-form="${esc(p.id)}" hidden>
                     <input
                  type="number"
                   name="price"
                    step="0.01"
                    min="0.01"
      value="${esc(Number(p.price).toFixed(2))}"
      aria-label="Nuevo precio para ${esc(p.name)}"
    >
    <button type="submit" class="btn btn--dark btn--sm">Guardar</button>
    <button type="button" class="btn btn--outline btn--sm" data-admin-cancel-price="${esc(p.id)}">Cancelar</button>
  </form>
                  </td>
                </tr>`;
              }).join('') : `
                <tr><td colspan="6">No hay prendas en el catálogo.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  </section>`;
}
function viewAdminOrders() {
  if (!requireAdmin()) return null;

  const allUserOrders = typeof getRegisteredUsersOrders === 'function' ? getRegisteredUsersOrders() : [];

  return `
  <section class="page container admin">
    <p class="eyebrow">Panel administrativo · Rol: admin</p>
    <h1 class="page__title">Historial de compras</h1>

   ${adminNav('orders')}


    <article class="card-box card-box--wide">
      <h2>Compras realizadas (${allUserOrders.length})</h2>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Usuario / Correo</th>
              <th>Fecha</th>
              <th>Artículos</th>
              <th>Total</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            ${allUserOrders.length ? allUserOrders.map(o => `
              <tr>
                <td><strong>${esc(o.id)}</strong></td>
                <td>
                  <div><strong>${esc(o.userName || o.email)}</strong></div>
                  <span class="muted small">${esc(o.email)}${o.isRegistered ? ' · Registrado' : ''}</span>
                </td>
                <td>${formatDate(o.date)}</td>
                <td>${o.items.reduce((s, i) => s + i.qty, 0)}</td>
                <td><strong>${money(o.totals.total)}</strong></td>
                <td><a class="btn btn--outline btn--sm" href="#/confirmacion/${esc(o.id)}">Ver detalle</a></td>
              </tr>
            `).join('') : `
              <tr><td colspan="6">Aún no hay compras registradas.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </article>
  </section>`;
}

document.addEventListener('submit', async e => {
  const form = e.target.closest('#adminAddProductForm');
  if (!form) return;
  e.preventDefault();

  if (!isAdminUser()) {
    toast('Solo los administradores pueden agregar prendas.', { type: 'error' });
    return;
  }

  clearErrors(form);
  const id = form.elements.id.value.trim().toUpperCase();
  const name = form.elements.name.value.trim();
  const price = parseFloat(form.elements.price.value);
  const cat = form.elements.cat.value || 'prendas';
  const color = form.elements.color.value || 'negro';
  const sizeType = form.elements.sizeType.value || 'ropa';
  const mat = form.elements.mat.value.trim();
  const desc = form.elements.desc.value.trim();
  const fileInput = form.elements.image;
  const file = fileInput && fileInput.files ? fileInput.files[0] : null;

  let ok = true;
  if (!id) { setError(form, 'id', 'Ingresa un código para la prenda.'); ok = false; }
  if (!name) { setError(form, 'name', 'Ingresa el nombre de la prenda.'); ok = false; }
  if (Number.isNaN(price) || price <= 0) { setError(form, 'price', 'Ingresa un precio válido mayor a 0.'); ok = false; }
  if (!mat) { setError(form, 'mat', 'Ingresa el material de la prenda.'); ok = false; }
  if (!desc) { setError(form, 'desc', 'Ingresa una descripción para la prenda.'); ok = false; }

  let imageData = null;
  if (file) {
    if (!file.type.startsWith('image/')) {
      setError(form, 'image', 'Selecciona un archivo de imagen válido.');
      ok = false;
    } else if (file.size > 1.5 * 1024 * 1024) {
      setError(form, 'image', 'La imagen debe pesar máximo 1.5 MB.');
      ok = false;
    } else {
      try {
        imageData = await readImageAsDataURL(file);
      } catch (err) {
        setError(form, 'image', 'No se pudo cargar la imagen seleccionada.');
        ok = false;
      }
    }
  }

  if (!ok) return focusFirstError(form);

  if (PRODUCT_MAP[id]) {
    setError(form, 'id', 'Ya existe una prenda con ese ID.');
    return focusFirstError(form);
  }

  const newProduct = {
    id,
    name,
    price: round2(price),
    cat,
    colors: [color],
    defaultColor: color,
    sizeType,
    mat,
    desc,
    ...(imageData ? { imageData } : {})
  };

  if (!addCatalogProduct(newProduct)) {
  return setError(form, 'image', 'No hay espacio en el navegador. Usa una imagen más pequeña o quítala.');
}
});
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-admin-delete]');
  if (!btn) return;

  if (!isAdminUser()) {
    toast('Solo los administradores pueden quitar prendas.', { type: 'error' });
    return;
  }

  const id = btn.getAttribute('data-admin-delete');
  if (!id) return;

  const prod = typeof getProduct === 'function' ? getProduct(id) : null;
  removeCatalogProduct(id);
  toast(`Prenda "${prod ? prod.name : id}" quitada del catálogo.`);
  router();
});
function viewAdminDashboard() {
  if (!requireAdmin()) return null;

  const orders = typeof getRegisteredUsersOrders === 'function'
    ? getRegisteredUsersOrders()
    : (Array.isArray(State.orders) ? State.orders : []);

  const totalRevenue = round2(
    orders.reduce((sum, o) => sum + (Number(o?.totals?.total) || 0), 0)
  );
  const totalOrders = orders.length;
  const totalUnits = orders.reduce(
    (sum, o) => sum + (Array.isArray(o.items) ? o.items.reduce((s, i) => s + (Number(i.qty) || 0), 0) : 0),
    0
  );
  const avgTicket = totalOrders ? round2(totalRevenue / totalOrders) : 0;

  // 1) Agrupar ventas por fecha (últimos 7 días con ventas)
  const byDate = {};
  orders.forEach(o => {
    const dayKey = (o.date || '').slice(0, 10) || 'Sin fecha';
    byDate[dayKey] = round2((byDate[dayKey] || 0) + (Number(o?.totals?.total) || 0));
  });
  const dateEntries = Object.entries(byDate)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7);

  // 2) Agrupar ventas por categoría
  const byCategory = {};
  orders.forEach(o => {
    (o.items || []).forEach(item => {
      const prod = typeof getProduct === 'function' ? getProduct(item.id) : null;
      const catId = (prod && prod.cat) || item.cat || 'otros';
      const catName = (typeof getCategory === 'function' && getCategory(catId)?.short) || catId;
      const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 0);
      if (!byCategory[catName]) byCategory[catName] = { units: 0, revenue: 0 };
      byCategory[catName].units += Number(item.qty) || 0;
      byCategory[catName].revenue = round2(byCategory[catName].revenue + lineTotal);
    });
  });
  const categoryRows = Object.entries(byCategory).sort((a, b) => b[1].revenue - a[1].revenue);
  const totalCatRevenue = categoryRows.reduce((s, [, v]) => s + v.revenue, 0);

  // 3) Top 5 productos más vendidos
  const byProduct = {};
  orders.forEach(o => {
    (o.items || []).forEach(item => {
      const key = item.id || item.name;
      if (!byProduct[key]) {
        byProduct[key] = { name: item.name || key, units: 0, revenue: 0 };
      }
      byProduct[key].units += Number(item.qty) || 0;
      byProduct[key].revenue = round2(
        byProduct[key].revenue + (Number(item.price) || 0) * (Number(item.qty) || 0)
      );
    });
  });
  const topProducts = Object.values(byProduct)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const maxProdRevenue = topProducts.length ? Math.max(...topProducts.map(p => p.revenue), 1) : 1;

  // 4) Ventas por método de pago
  const byPayment = {};
  orders.forEach(o => {
    const label = (typeof PAY_LABELS !== 'undefined' && PAY_LABELS[o.payment]) || o.payment || 'Otro';
    if (!byPayment[label]) byPayment[label] = { count: 0, revenue: 0 };
    byPayment[label].count += 1;
    byPayment[label].revenue = round2(byPayment[label].revenue + (Number(o?.totals?.total) || 0));
  });
  const paymentRows = Object.entries(byPayment).sort((a, b) => b[1].revenue - a[1].revenue);
  const maxPayRevenue = paymentRows.length ? Math.max(...paymentRows.map(([, v]) => v.revenue), 1) : 1;

  // --- Construcción SVG: Gráfico de línea de evolución de ventas ---
  const buildSalesLineSVG = () => {
    if (!dateEntries.length) {
      return '<p class="muted">Aún no hay ventas registradas para graficar la evolución diaria.</p>';
    }
    const W = 620, H = 220, padL = 48, padR = 24, padT = 24, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxVal = Math.max(...dateEntries.map(([, v]) => v), 1);

    const pts = dateEntries.map(([day, val], idx) => {
      const x = dateEntries.length === 1
        ? padL + plotW / 2
        : padL + (idx / (dateEntries.length - 1)) * plotW;
      const y = padT + plotH - (val / maxVal) * plotH;
      return { x: round2(x), y: round2(y), day: day.slice(5), val };
    });

    const linePoints = pts.map(p => `${p.x},${p.y}`).join(' ');
    const areaPoints = `${pts[0].x},${padT + plotH} ${linePoints} ${pts[pts.length - 1].x},${padT + plotH}`;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="dash-svg" role="img" aria-label="Evolución de ventas">
        <defs>
          <linearGradient id="rovanSalesGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#141414" stop-opacity="0.22" />
            <stop offset="100%" stop-color="#141414" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" stroke="#e6dfd5" stroke-dasharray="4 4" />
        <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" stroke="#e6dfd5" stroke-dasharray="4 4" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#cfc6b8" />

        <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="11" fill="#6e685f">${money(maxVal)}</text>
        <text x="${padL - 8}" y="${padT + plotH + 4}" text-anchor="end" font-size="11" fill="#6e685f">0</text>

        <polygon points="${areaPoints}" fill="url(#rovanSalesGrad)" />
        <polyline fill="none" stroke="#141414" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${linePoints}" />

        ${pts.map(p => `
          <g>
            <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#141414" />
            <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="11" font-weight="600" fill="#141414">${money(p.val)}</text>
            <text x="${p.x}" y="${H - 12}" text-anchor="middle" font-size="11" fill="#6e685f">${esc(p.day)}</text>
          </g>
        `).join('')}
      </svg>`;
  };

  // --- Construcción SVG: Donut de ventas por categoría ---
  const buildCategoryDonutSVG = () => {
    if (!categoryRows.length || totalCatRevenue <= 0) {
      return '<p class="muted">Sin datos de categorías vendidas todavía.</p>';
    }
    const palette = ['#141414', '#8b5e34', '#c29b70', '#5c5852', '#a89f91'];
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segments = categoryRows.map(([catName, data], idx) => {
      const pct = data.revenue / totalCatRevenue;
      const dash = pct * circumference;
      const color = palette[idx % palette.length];
      const seg = `
        <circle
          cx="90" cy="90" r="${radius}"
          fill="transparent"
          stroke="${color}"
          stroke-width="22"
          stroke-dasharray="${dash} ${circumference - dash}"
          stroke-dashoffset="${-offset}"
          transform="rotate(-90 90 90)"
        />`;
      offset += dash;
      return { seg, catName, data, pct: Math.round(pct * 100), color };
    });

    return `
      <div class="dash-donut">
        <svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Participación por categoría">
          <circle cx="90" cy="90" r="${radius}" fill="transparent" stroke="#efe9e0" stroke-width="22" />
          ${segments.map(s => s.seg).join('')}
          <text x="90" y="86" text-anchor="middle" font-size="11" fill="#6e685f">TOTAL</text>
          <text x="90" y="104" text-anchor="middle" font-size="13" font-weight="700" fill="#141414">${money(totalCatRevenue)}</text>
        </svg>
        <ul class="dash-legend">
          ${segments.map(s => `
            <li>
              <span class="dash-legend__dot" style="background:${s.color}"></span>
              <div>
                <strong>${esc(s.catName)}</strong>
                <span class="muted small">${s.pct}% · ${s.data.units} u. · ${money(s.data.revenue)}</span>
              </div>
            </li>
          `).join('')}
        </ul>
      </div>`;
  };

  return `
  <section class="page container admin">
    <p class="eyebrow">Panel administrativo · Rol: admin</p>
    <h1 class="page__title">Dashboard de ventas</h1>

   ${adminNav('dash')}

    <div class="dash-kpis">
      <article class="card-box dash-kpi">
        <span class="muted small">Ingresos totales (con envío y descuentos)</span>
        <strong>${money(totalRevenue)}</strong>
      </article>
      <article class="card-box dash-kpi">
        <span class="muted small">Pedidos realizados</span>
        <strong>${totalOrders}</strong>
      </article>
      <article class="card-box dash-kpi">
        <span class="muted small">Prendas vendidas</span>
        <strong>${totalUnits}</strong>
      </article>
      <article class="card-box dash-kpi">
        <span class="muted small">Ticket promedio</span>
        <strong>${money(avgTicket)}</strong>
      </article>
    </div>

    <div class="dash-grid">
      <article class="card-box">
        <h2>Evolución de ventas por fecha</h2>
        ${buildSalesLineSVG()}
      </article>

      <article class="card-box">
        <h2>Participación por categoría (precio de lista)</h2>
        ${buildCategoryDonutSVG()}
      </article>

      <article class="card-box">
        <h2>Top 5 prendas más vendidas (precio de lista)</h2>
        ${topProducts.length ? `
          <div class="reviews__bars">
            ${topProducts.map(p => {
              const pct = Math.min(100, Math.round((p.revenue / maxProdRevenue) * 100));
              return `
                <div>
                  <span>${esc(p.name)} (${p.units} u.)</span>
                  <div class="bar"><span style="width:${pct}%"></span></div>
                  <em>${money(p.revenue)}</em>
                </div>`;
            }).join('')}
          </div>`
        : '<p class="muted">Aún no hay productos vendidos.</p>'}
      </article>

      <article class="card-box">
        <h2>Ingresos por método de pago</h2>
        ${paymentRows.length ? `
          <div class="reviews__bars">
            ${paymentRows.map(([label, data]) => {
              const pct = Math.min(100, Math.round((data.revenue / maxPayRevenue) * 100));
              return `
                <div>
                  <span>${esc(label)} (${data.count})</span>
                  <div class="bar"><span style="width:${pct}%"></span></div>
                  <em>${money(data.revenue)}</em>
                </div>`;
            }).join('')}
          </div>`
        : '<p class="muted">Aún no hay pagos registrados.</p>'}
      </article>
    </div>
  </section>`;
}
document.addEventListener('click', e => {
  const editBtn = e.target.closest('[data-admin-edit-price]');
  if (editBtn) {
    if (!isAdminUser()) {
      toast('Solo los administradores pueden editar precios.', { type: 'error' });
      return;
    }
    const id = editBtn.getAttribute('data-admin-edit-price');
    const row = editBtn.closest('td');
    const form = row ? row.querySelector(`[data-admin-price-form="${CSS.escape(id)}"]`) : null;
    if (form) {
      form.hidden = false;
      const input = form.elements.price;
      if (input) { input.focus(); input.select(); }
    }
    return;
  }

  const cancelBtn = e.target.closest('[data-admin-cancel-price]');
  if (cancelBtn) {
    const id = cancelBtn.getAttribute('data-admin-cancel-price');
    const form = cancelBtn.closest(`[data-admin-price-form="${CSS.escape(id)}"]`);
    if (form) {
      form.hidden = true;
      const prod = typeof getProduct === 'function' ? getProduct(id) : null;
      if (prod && form.elements.price) form.elements.price.value = Number(prod.price).toFixed(2);
    }
  }
});

document.addEventListener('submit', e => {
  const priceForm = e.target.closest('[data-admin-price-form]');
  if (!priceForm) return;
  e.preventDefault();

  if (!isAdminUser()) {
    toast('Solo los administradores pueden editar precios.', { type: 'error' });
    return;
  }

  const id = priceForm.getAttribute('data-admin-price-form');
  const rawVal = priceForm.elements.price.value;
  const newPrice = parseFloat(rawVal);

  if (Number.isNaN(newPrice) || newPrice <= 0) {
    toast('Ingresa un precio válido mayor a 0.', { type: 'error' });
    priceForm.elements.price.focus();
    return;
  }

  if (!updateCatalogProductPrice(id, newPrice)) {
    toast('No se pudo guardar el nuevo precio.', { type: 'error' });
    return;
  }

  const prod = getProduct(id);
  toast(`Precio de "${prod ? prod.name : id}" actualizado a ${money(newPrice)}.`);
  router();
});