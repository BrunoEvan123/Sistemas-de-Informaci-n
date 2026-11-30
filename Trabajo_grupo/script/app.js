const CLAVE_STORAGE = 'aprimeravista-pedidos-v2';
const EN_SUBCARPETA = window.location.pathname.includes('/indice/');
const RUTA_BASE = EN_SUBCARPETA ? '../' : '';
const RUTA_PAGES = EN_SUBCARPETA ? '' : 'indice/';

const CATALOGO = [
  {
    id: 'siempre-tu',
    nombre: 'Siempre tú',
    categoria: 'ramos',
    etiqueta: 'El más querido',
    subtitulo: '12 rosas preservadas · Rosa empolvado',
    precio: 59.00,
    imagen: 'img/ramo_cerdito_rosa.png',
    descripcion: 'Doce rosas naturales preservadas en rosa empolvado, abrazadas por un envoltorio marfil y un lazo de satén. Para decir «te elegiría otra vez».'
  },
  {
    id: 'un-abrazo',
    nombre: 'Un abrazo',
    categoria: 'cajas',
    etiqueta: 'Listo para regalar',
    subtitulo: 'Caja sombrerera de 6 rosas blancas',
    precio: 39.00,
    imagen: 'img/un-abrazo.jpg',
    descripcion: 'Seis rosas preservadas en blanco marfil presentadas en caja cilíndrica artesanal con lazo de satén.'
  },
  {
    id: 'jardin-nosotros',
    nombre: 'Jardín de nosotros',
    categoria: 'ramos',
    etiqueta: 'Edición especial',
    subtitulo: 'Rosas e hortensias preservadas',
    precio: 69.00,
    imagen: 'img/ramo_osito_fresas.png',
    descripcion: 'Composición romántica de rosas pastel, hortensias preservadas y eucalipto natural.'
  },
  {
    id: 'pequeno-amor',
    nombre: 'Pequeño amor',
    categoria: 'detalles',
    etiqueta: 'Un bonito comienzo',
    subtitulo: '3 rosas preservadas · Rosa antiguo',
    precio: 29.00,
    imagen: 'img/maceta_flores_corazones.png',
    descripcion: 'Un detalle delicado de tres rosas preservadas en tono rosa antiguo con envoltorio de lino.'
  }
];

const DATOS_INICIALES = [
  {
    id: 1042,
    codigo: 'APV-1042',
    tipo: 'Personalizado',
    titulo: 'Para nuestro aniversario',
    nombre: 'Lucía Martín',
    correo: 'lucia.martin@example.com',
    telefono: '612 345 678',
    descripcion: 'Un ramo romántico de 18 rosas en rosa empolvado y malva, con envoltorio marfil y lazo de satén. Es para nuestro aniversario.',
    numFlores: 18,
    paleta: 'Rosa empolvado y malva',
    paletaPropuesta: 'Rosa empolvado y marfil',
    extras: 'Bombones artesanos + Tarjeta con dedicatoria',
    dedicatoria: 'Por todo lo vivido y todo lo que nos queda. Te quiero.',
    fechaEntrega: '2026-11-12',
    prioridad: 'normal',
    precioEstimado: 87.00,
    precioFinal: 91.00,
    estado: 'Contrapropuesta',
    mensajeTaller: 'Hola, Lucía. Las rosas malva no están disponibles para tu fecha. Te propongo combinarlas en rosa empolvado y marfil: el resultado será igual de delicado. Mantengo las 18 flores, el lazo y los bombones.'
  },
  {
    id: 1043,
    codigo: 'APV-1043',
    tipo: 'Personalizado',
    titulo: 'Un cielo azul',
    nombre: 'Lucía Martín',
    correo: 'lucia.martin@example.com',
    telefono: '612 345 678',
    descripcion: 'Ramo especial de 24 rosas preservadas en azul intenso para sorprender en cumpleaños.',
    numFlores: 24,
    paleta: 'Azul intenso',
    paletaPropuesta: '',
    extras: 'Tarjeta con dedicatoria',
    dedicatoria: 'Que nunca te falten motivos para sonreír.',
    fechaEntrega: '2026-10-29',
    prioridad: 'urgente',
    precioEstimado: 109.00,
    precioFinal: 109.00,
    estado: 'No viable',
    mensajeTaller: 'Lucía, no podemos conseguir rosas preservadas en azul intenso ni preparar 24 flores para esa fecha tan próxima. Prefiero ser honesta antes de prometerte algo que no podemos cuidar como merece.'
  },
  {
    id: 1044,
    codigo: 'APV-1044',
    tipo: 'Personalizado',
    titulo: 'Un cumpleaños bonito',
    nombre: 'Marta López',
    correo: 'marta.lopez@example.com',
    telefono: '655 987 321',
    descripcion: 'Caja floral en tonos melocotón y marfil con tarjeta dedicada para el cumpleaños de mi hermana.',
    numFlores: 12,
    paleta: 'Tonos tierra y melocotón',
    paletaPropuesta: '',
    extras: 'Jarrón de cristal + Tarjeta con dedicatoria',
    dedicatoria: 'Feliz vuelta al sol, hermana.',
    fechaEntrega: '2026-11-15',
    prioridad: 'normal',
    precioEstimado: 71.00,
    precioFinal: 71.00,
    estado: 'Pendiente de revisión',
    mensajeTaller: '¡Gracias, Marta! Tu inspiración y tus detalles ya están en el taller. Revisaremos disponibilidad y te responderemos en 1–2 días laborables.'
  }
];

function avisarAlmacenamiento(texto) {
  const el = document.querySelector('#almacenamiento');
  if (el) el.textContent = texto;
}

// Persistencia central: validar datos antes de utilizarlos y confirmar cada escritura.
const CLAVE_CONSECUTIVO = 'aprimeravista-ultimo-id-v1';
let almacenamientoBloqueado = false;
const CAMPOS_TEXTO_PEDIDO = ['codigo', 'tipo', 'titulo', 'nombre', 'estado'];

function validarColeccionPedidos(datos) {
  if (!Array.isArray(datos)) throw new Error('La colección de pedidos debe ser un arreglo.');
  const ids = new Set();
  const codigos = new Set();
  for (const p of datos) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Registro de pedido inválido.');
    if (!Number.isSafeInteger(p.id) || p.id <= 0) throw new Error('ID de pedido inválido.');
    if (ids.has(p.id)) throw new Error('Identificador de pedido duplicado.');
    ids.add(p.id);
    if (CAMPOS_TEXTO_PEDIDO.some(campo => typeof p[campo] !== 'string' || !p[campo].trim())) {
      throw new Error('El pedido carece de campos de identificación obligatorios.');
    }
    if (p.codigo !== `APV-${p.id}` || codigos.has(p.codigo)) throw new Error('Código de pedido inválido o duplicado.');
    codigos.add(p.codigo);
    if (!Number.isFinite(p.precioEstimado) || p.precioEstimado < 0 ||
        !Number.isFinite(p.precioFinal) || p.precioFinal < 0) throw new Error('Precio inválido.');
    if (!Number.isInteger(p.numFlores) || p.numFlores < 0) {
      throw new Error('Cantidad de flores inválida.');
    }
    if (p.referenciasVisuales !== undefined && !Array.isArray(p.referenciasVisuales)) {
      throw new Error('Referencias visuales inválidas.');
    }
  }
  return datos;
}

function cargarPedidos() {
  try {
    const raw = localStorage.getItem(CLAVE_STORAGE);
    if (raw === null) {
      const iniciales = structuredClone(DATOS_INICIALES);
      validarColeccionPedidos(iniciales);
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(iniciales));
      avisarAlmacenamiento('Datos de ejemplo guardados en este navegador.');
      return iniciales;
    }
    const datos = validarColeccionPedidos(JSON.parse(raw));
    avisarAlmacenamiento('Datos válidos recuperados del navegador.');
    return datos;
  } catch (err) {
    almacenamientoBloqueado = true;
    console.error('Error al recuperar pedidos:', err);
    avisarAlmacenamiento('No se pudieron recuperar los registros. Se muestran ejemplos solo en memoria; los datos guardados no se sobrescribieron.');
    return structuredClone(DATOS_INICIALES);
  }
}

let pedidos = cargarPedidos();

function guardarPedidos() {
  if (almacenamientoBloqueado) {
    avisarAlmacenamiento('Los datos guardados no son válidos. Corrige o respalda el almacenamiento antes de registrar cambios.');
    return false;
  }
  try {
    validarColeccionPedidos(pedidos);
    const serializado = JSON.stringify(pedidos);
    localStorage.setItem(CLAVE_STORAGE, serializado);
    // El consecutivo complementa el mayor ID actual, incluso tras eliminar registros.
    try {
      const anterior = Number(localStorage.getItem(CLAVE_CONSECUTIVO)) || 1044;
      const maximo = pedidos.reduce((max, p) => Math.max(max, p.id), anterior);
      localStorage.setItem(CLAVE_CONSECUTIVO, String(maximo));
    } catch (err) {
      console.warn('No se pudo actualizar el consecutivo auxiliar:', err);
    }
    avisarAlmacenamiento('Cambios guardados correctamente en este navegador.');
    actualizarBadgeNavegacion();
    return true;
  } catch (err) {
    console.error('Error de persistencia:', err);
    avisarAlmacenamiento('Error: los cambios no se guardaron. Reintenta la operación.');
    return false;
  }
}

// Cambios atómicos desde la interfaz: si la escritura falla, restauramos la memoria.
function modificarPedidos(operacion) {
  const anterior = structuredClone(pedidos);
  try {
    operacion();
    if (!guardarPedidos()) {
      pedidos = anterior;
      return false;
    }
    return true;
  } catch (err) {
    pedidos = anterior;
    console.error('Operación cancelada:', err);
    avisarAlmacenamiento('No se pudo completar la operación: ' + err.message);
    return false;
  }
}

function formatoMoneda(valor) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency', currency: 'PEN', minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(valor);
}

function siguienteNumeroId() {
  let ultimoGuardado = 1044;
  try { ultimoGuardado = Number(localStorage.getItem(CLAVE_CONSECUTIVO)) || 1044; }
  catch (err) { console.warn('Consecutivo no disponible:', err); }
  return pedidos.reduce((max, p) => Math.max(max, p.id), Math.max(1044, ultimoGuardado)) + 1;
}

function actualizarBadgeNavegacion() {
  const badge = document.querySelector('#badge-pedidos');
  if (badge) badge.textContent = String(pedidos.length);
}

function claseBadgeEstado(estado) {
  switch (estado) {
    case 'Confirmado':
    case 'Pagado':
      return 'badge-verde';
    case 'Contrapropuesta':
    case 'Cambios solicitados':
      return 'badge-ambar';
    case 'No viable':
      return 'badge-rojo';
    default:
      return 'badge-azul';
  }
}

/* =========================================================
   1. PÁGINA INICIO / CATÁLOGO (index.html)
   ========================================================= */
function iniciarInicio() {
  const grid = document.querySelector('#grid-catalogo');
  if (!grid) return;

  function renderCatalogo(categoria = 'todos') {
    const items = categoria === 'todos'
      ? CATALOGO
      : CATALOGO.filter(p => p.categoria === categoria);

    grid.replaceChildren();
    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card-producto';
      card.innerHTML = `
        <div>
          <div class="ilustracion-ramo">
            <span class="pill-tag">${item.etiqueta}</span>
           <img src="${RUTA_BASE}${item.imagen}" alt="${item.nombre}" class="foto-producto">
          </div>
          <h3>${item.nombre}</h3>
          <p style="font-size:13px; color:var(--text-muted); margin:0;">${item.subtitulo}</p>
        </div>
        <div class="precio-row">
          <span class="precio">${formatoMoneda(item.precio)}</span>
          <a href="${RUTA_PAGES}producto.html?id=${item.id}" class="btn btn-suave btn-sm">Elegir regalo</a>
        </div>
      `;
      grid.append(card);
    });
  }

  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('activo'));
      btn.classList.add('activo');
      renderCatalogo(btn.dataset.categoria);
    });
  });

  renderCatalogo();
}

/* =========================================================
   2. PÁGINA DETALLE PRODUCTO (producto.html)
   ========================================================= */
function iniciarProducto() {
  const formDirecto = document.querySelector('#form-directo');
  if (!formDirecto) return;

  const params = new URLSearchParams(window.location.search);
  const idProd = params.get('id') || 'siempre-tu';
  const prod = CATALOGO.find(p => p.id === idProd) || CATALOGO[0];

  document.querySelector('#crumb-nombre').textContent = prod.nombre;
  document.querySelector('#prod-etiqueta').textContent = prod.etiqueta;
  document.querySelector('#prod-titulo').textContent = prod.nombre;
  document.querySelector('#prod-precio').textContent = formatoMoneda(prod.precio);
  document.querySelector('#prod-descripcion').textContent = prod.descripcion;
  const imgProd = document.querySelector('#prod-imagen');
  if (imgProd) {
    imgProd.src = `${RUTA_BASE}${prod.imagen}`;
    imgProd.alt = prod.nombre;
  }

  const inputCant = document.querySelector('#dir-cantidad');
  const btnComprar = document.querySelector('#btn-comprar-ahora');

  function actualizarBoton() {
    const cant = Math.max(1, parseInt(inputCant.value, 10) || 1);
    btnComprar.textContent = `Comprar ahora ${formatoMoneda(prod.precio * cant)} →`;
  }
  inputCant.addEventListener('input', actualizarBoton);
  actualizarBoton();

  formDirecto.addEventListener('submit', (e) => {
    e.preventDefault();
    // Number() conserva los decimales (parseInt('1.5') daba 1 y registraba el pedido); la cadena vacía da 0 y se rechaza.
    const cant = Number(inputCant.value);
    const dedicatoria = document.querySelector('#dir-dedicatoria').value.trim();
    const errCant = document.querySelector('#error-dir-cantidad');
    errCant.textContent = '';

    if (!Number.isInteger(cant) || cant < 1 || cant > 10) {
      errCant.textContent = 'Selecciona una cantidad entre 1 y 10 arreglos.';
      return;
    }

    const nuevoId = siguienteNumeroId();
    const subtotal = prod.precio * cant;
    const nuevoPedido = {
      id: nuevoId,
      codigo: `APV-${nuevoId}`,
      tipo: 'Catálogo',
      titulo: `${prod.nombre} (x${cant})`,
      nombre: 'Cliente invitado',
      correo: '',
      telefono: '',
      descripcion: prod.subtitulo,
      numFlores: 12 * cant,
      paleta: 'Diseño original de catálogo',
      paletaPropuesta: '',
      extras: dedicatoria ? 'Tarjeta con dedicatoria personalizada' : 'Tarjeta estándar incluida',
      dedicatoria: dedicatoria || 'Con mucho cariño.',
      fechaEntrega: '2026-11-28',
      prioridad: 'normal',
      precioEstimado: subtotal,
      precioFinal: subtotal,
      estado: 'Confirmado',
      mensajeTaller: 'Diseño en stock reservado. Listo para completar datos de entrega y pago.'
    };

    if (!modificarPedidos(() => pedidos.unshift(nuevoPedido))) return;
    window.location.href = `checkout.html?id=${nuevoPedido.id}`;
  });
}

/* =========================================================
   3. PÁGINA MIS PEDIDOS (pedidos.html)
   ========================================================= */
function iniciarPedidos() {
  const contenedor = document.querySelector('#lista-pedidos');
  if (!contenedor) return;

  const inputBuscar = document.querySelector('#buscar-pedido');
  const selectEstado = document.querySelector('#filtro-estado-pedido');
  const contador = document.querySelector('#contador-pedidos');

  function renderPedidos() {
    const q = inputBuscar.value.trim().toLowerCase();
    const filtro = selectEstado.value;

    const filtrados = pedidos.filter(p => {
      const coincideTexto = `${p.codigo} ${p.titulo} ${p.nombre} ${p.descripcion}`.toLowerCase().includes(q);
      const coincideEstado = filtro === 'todos' || p.estado === filtro;
      return coincideTexto && coincideEstado;
    });

    contador.textContent = `${pedidos.length} solicitudes registradas en total · ${filtrados.length} visibles.`;
    contenedor.replaceChildren();

    if (filtrados.length === 0) {
      contenedor.innerHTML = `<div class="bloque-form"><p style="margin:0; color:var(--text-muted);">No hay solicitudes que coincidan con tu búsqueda.</p></div>`;
      return;
    }

    filtrados.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card-solicitud';

      const paso1 = 'completado';
      const paso2 = ['Pendiente de revisión', 'En revisión', 'Cambios solicitados'].includes(p.estado)
          ? 'actual'
          : 'completado';
      const paso3 = p.estado === 'Contrapropuesta' ? 'actual' : (['Confirmado', 'Pagado'].includes(p.estado) ? 'completado' : '');
      const paso4 = p.estado === 'Confirmado' ? 'actual' : (p.estado === 'Pagado' ? 'completado' : '');

      let bloqueComparativa = '';
      if (p.estado === 'Contrapropuesta') {
        bloqueComparativa = `
          <div class="comparativa-box">
            <strong>Propuesta alternativa del taller:</strong><br>
            Paleta original: <em>${p.paleta}</em> → Propuesta: <strong>${p.paletaPropuesta || p.paleta}</strong><br>
            Estimación inicial: ${formatoMoneda(p.precioEstimado)} → Precio propuesto: <strong>${formatoMoneda(p.precioFinal)}</strong> (+ ${formatoMoneda(4.9)} envío)
          </div>
        `;
      }

      let accionesHtml = '';
      if (p.estado === 'Contrapropuesta') {
        accionesHtml = `
          <button type="button" class="btn btn-primario btn-sm" data-accion="aceptar" data-id="${p.id}">
            Aceptar y confirmar ${formatoMoneda(p.precioFinal + 4.9)}
          </button>
        `;
      } else if (p.estado === 'Confirmado') {
        accionesHtml = `
          <a href="checkout.html?id=${p.id}" class="btn btn-primario btn-sm">
            Ir al pago ${formatoMoneda(p.precioFinal + 4.9)} →
          </a>
        `;
      } else if (p.estado === 'No viable') {
        accionesHtml = `
          <a href="personaliza.html" class="btn btn-suave btn-sm">Enviar una nueva idea</a>
        `;
      }

      card.innerHTML = `
        <div class="card-solicitud-top">
          <div>
            <span class="etiqueta" style="margin-bottom:4px;">${p.codigo} · ${p.tipo.toUpperCase()}</span>
            <h3>${p.titulo}</h3>
            <p style="font-size:13px; color:var(--text-muted); margin:0;">
              Cliente: <strong>${p.nombre}</strong> · Entrega: ${p.fechaEntrega} · ${p.numFlores} flores (${p.paletaPropuesta || p.paleta})
            </p>
          </div>
          <span class="badge-estado ${claseBadgeEstado(p.estado)}">${p.estado}</span>
        </div>

        <div class="stepper" aria-hidden="true">
          <div class="step-item ${paso1}">1. Solicitud recibida</div>
          <div class="step-item ${paso2}">2. Revisión en taller</div>
          <div class="step-item ${paso3}">3. Confirmación</div>
          <div class="step-item ${paso4}">4. Pago seguro</div>
        </div>

        <p style="font-size:14px; margin:8px 0;">${p.descripcion}</p>
        ${bloqueComparativa}
        <div class="mensaje-taller">
          <strong>Elena · A primera vista:</strong> «${p.mensajeTaller}»
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:14px;">
          <span style="font-size:14px;">
            Importe diseño: <strong>${formatoMoneda(p.precioFinal)}</strong>
            <span style="color:var(--text-soft); font-size:12.5px;">(+ ${formatoMoneda(4.9)} envío)</span>
          </span>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${accionesHtml}
            <button type="button" class="btn btn-peligro btn-sm" data-accion="eliminar" data-id="${p.id}">Eliminar</button>
          </div>
        </div>
      `;

      contenedor.append(card);
    });

    contenedor.querySelectorAll('button[data-accion="aceptar"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        const target = pedidos.find(x => x.id === id);
        if (!target) return;
        if (!modificarPedidos(() => {
        target.estado = 'Confirmado';
        target.paleta = target.paletaPropuesta || target.paleta;
        target.mensajeTaller = `¡Qué ilusión dar forma a «${target.titulo}»! Has aceptado la propuesta. El diseño y el precio final ya están confirmados: ahora puedes completar el pago.`;
        })) return;
        renderPedidos();
      });
    });

    contenedor.querySelectorAll('button[data-accion="eliminar"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (!confirm('¿Seguro que deseas eliminar esta solicitud?')) return;
        if (!modificarPedidos(() => { pedidos = pedidos.filter(x => x.id !== id); })) return;
        renderPedidos();
      });
    });
  }

  inputBuscar.addEventListener('input', renderPedidos);
  selectEstado.addEventListener('change', renderPedidos);
  renderPedidos();
}

/* =========================================================
   4. PÁGINA DE PAGO SEGURO (checkout.html)
   ========================================================= */
function iniciarCheckout() {
  const form = document.querySelector('#form-checkout');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const idParam = Number(params.get('id'));
  const pedido = pedidos.find(p => p.id === idParam)
    || pedidos.find(p => p.estado === 'Confirmado')
    || pedidos[0];

  if (!pedido) return;

  const envio = 4.90;
  const totalPagar = Number(pedido.precioFinal) + envio;

  document.querySelector('#chk-codigo-etiqueta').textContent = `${pedido.codigo} · ACUERDO CONFIRMADO`;
  document.querySelector('#chk-titulo-regalo').textContent = pedido.titulo;
  document.querySelector('#chk-detalle-regalo').textContent = `${pedido.numFlores} flores · ${pedido.paleta} · ${pedido.extras}`;
  document.querySelector('#chk-precio-base').textContent = formatoMoneda(pedido.precioFinal);
  document.querySelector('#chk-total').textContent = formatoMoneda(totalPagar);
  document.querySelector('#chk-fecha-texto').textContent = `Entrega prevista: ${pedido.fechaEntrega}`;
  document.querySelector('#btn-pagar-final').textContent = `Pagar ${formatoMoneda(totalPagar)} 🔒`;

  if (pedido.nombre && pedido.nombre !== 'Cliente invitado') {
    document.querySelector('#chk-nombre').value = pedido.nombre;
  }
  if (pedido.correo) document.querySelector('#chk-correo').value = pedido.correo;
  if (pedido.telefono) document.querySelector('#chk-telefono').value = pedido.telefono;

  const radiosMetodo = document.querySelectorAll('input[name="metodo"]');
  const camposTarjeta = document.querySelector('#campos-tarjeta');
  radiosMetodo.forEach(r => {
    r.addEventListener('change', () => {
      camposTarjeta.hidden = r.value !== 'Tarjeta';
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errores = {};

    const correo = document.querySelector('#chk-correo');
    const nombre = document.querySelector('#chk-nombre');
    const telefono = document.querySelector('#chk-telefono');
    const direccion = document.querySelector('#chk-direccion');
    const cp = document.querySelector('#chk-cp');
    const ciudad = document.querySelector('#chk-ciudad');
    const condiciones = document.querySelector('#chk-condiciones');
    const metodo = document.querySelector('input[name="metodo"]:checked').value;

    if (!correo.value.trim() || !correo.validity.valid) errores['chk-correo'] = 'Introduce un correo válido.';
    if (!nombre.value.trim()) errores['chk-nombre'] = 'Escribe nombre y apellidos.';
    if (telefono.value.trim().length < 7) errores['chk-telefono'] = 'Introduce un teléfono válido.';
    if (direccion.value.trim().length < 5) errores['chk-direccion'] = 'Indica la dirección completa de entrega.';
    if (cp.value.trim().length < 4) errores['chk-cp'] = 'Código postal obligatorio.';
    if (!ciudad.value.trim()) errores['chk-ciudad'] = 'Indica la ciudad de entrega.';

    if (metodo === 'Tarjeta') {
      const tarjeta = document.querySelector('#chk-tarjeta').value.replace(/\s+/g, '');
      const cad = document.querySelector('#chk-caducidad').value.trim();
      const cvc = document.querySelector('#chk-cvc').value.trim();
      if (tarjeta.length < 12) errores['chk-tarjeta'] = 'Introduce al menos 12 dígitos de tarjeta ficticia.';
      if (!/^\d{2}\/\d{2}$/.test(cad)) errores['chk-caducidad'] = 'Formato válido: MM/AA.';
      if (cvc.length < 3) errores['chk-cvc'] = 'CVC de 3 o 4 dígitos.';
    }

    if (!condiciones.checked) errores['chk-condiciones'] = 'Acepta las condiciones de compra para finalizar.';

    [
      'chk-correo', 'chk-nombre', 'chk-telefono', 'chk-direccion',
      'chk-cp', 'chk-ciudad', 'chk-tarjeta', 'chk-caducidad', 'chk-cvc', 'chk-condiciones'
    ].forEach(c => {
      const errEl = document.querySelector('#error-' + c);
      if (errEl) errEl.textContent = errores[c] || '';
    });

    const listaErr = Object.keys(errores);
    const msgEl = document.querySelector('#mensaje-checkout');
    if (listaErr.length > 0) {
      msgEl.textContent = 'Por favor revisa los campos marcados.';
      document.querySelector('#' + listaErr[0]).focus();
      return;
    }

    // modificarPedidos() restaura `pedidos` con una copia si la escritura falla; por eso el pedido
    // se vuelve a buscar dentro de la operación. Con la referencia obtenida al cargar la página,
    // un reintento modificaría un objeto ya descartado y se anunciaría un pago que no se guardó.
    const direccionEntrega = `${direccion.value.trim()}, ${cp.value.trim()} ${ciudad.value.trim()}`;
    if (!modificarPedidos(() => {
    const vigente = pedidos.find(p => p.id === pedido.id);
    if (!vigente) throw new Error('El pedido ya no existe.');
    vigente.nombre = nombre.value.trim();
    vigente.correo = correo.value.trim();
    vigente.telefono = telefono.value.trim();
    vigente.direccionEntrega = direccionEntrega;
    vigente.metodoPago = metodo;
    vigente.estado = 'Pagado';
    vigente.mensajeTaller = `¡Pago recibido (${formatoMoneda(totalPagar)} con ${metodo})! Estamos preparando tu arreglo para enviarlo a ${direccionEntrega}.`;
    })) {
      msgEl.textContent = 'El pago simulado no se guardó. Puedes reintentarlo.';
      return;
    }
    msgEl.textContent = `¡Pedido ${pedido.codigo} pagado con éxito! Redirigiendo a Mis pedidos...`;

    setTimeout(() => {
      window.location.href = 'pedidos.html';
    }, 1000);
  });
}

/* Inicialización global */
document.addEventListener('DOMContentLoaded', () => {
  actualizarBadgeNavegacion();
  iniciarInicio();
  iniciarProducto();
  iniciarPedidos();
  iniciarCheckout();
});
