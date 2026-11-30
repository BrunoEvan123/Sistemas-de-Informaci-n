/* =========================================================
   ESPACIO DEL TALLER — taller.js
   Script exclusivo de taller.html (no lo usan otras páginas).
   Comparte con app.js la misma clave de localStorage, así que
   las respuestas del taller aparecen en «Mis pedidos».

   Incluye:
   1. Consulta, búsqueda (sin distinguir tildes), filtros y orden.
   2. Acciones: revisión, pedir cambios, contrapropuesta,
      confirmación y rechazo (no viable).
   3. Transiciones de estado validadas + historial de respuestas.
   4. Presentación segura: todo texto del usuario se escapa.
   ========================================================= */
(function () {
  'use strict';

  const CLAVE_STORAGE = 'aprimeravista-pedidos-v2'; // misma clave que app.js
  const ENVIO = 4.90;
  const PRECIOS_EXTRA = { 'Bombones artesanos': 8, 'Jarrón de cristal': 12 };
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  /* Copia de los datos de ejemplo de app.js, para «Restaurar datos de ejemplo». */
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

  /* =========================================================
     TRANSICIONES DE ESTADO DEL TALLER
     Desde cada estado, el taller solo puede pasar a los
     listados. «Pagado», «Confirmado» y «No viable» quedan
     bloqueados: ya no se pueden modificar desde aquí.
     (El cliente acepta contrapropuestas y paga desde sus
     propias páginas, gestionadas por app.js.)
     ========================================================= */
  const TRANSICIONES_TALLER = {
    'Pendiente de revisión': ['En revisión', 'Cambios solicitados', 'Contrapropuesta', 'Confirmado', 'No viable'],
    'En revisión': ['Cambios solicitados', 'Contrapropuesta', 'Confirmado', 'No viable'],
    'Cambios solicitados': ['Contrapropuesta', 'Confirmado', 'No viable'],
    'Contrapropuesta': ['Contrapropuesta', 'No viable'],
    'Confirmado': [],
    'Pagado': [],
    'No viable': []
  };

  const ESTADOS_CERRADOS = ['Pagado', 'No viable'];

  function puedeTransicionar(desde, hacia) {
    return (TRANSICIONES_TALLER[desde] || []).includes(hacia);
  }

  function aplicarTransicion(pedido, nuevoEstado, mensaje, cambios) {
    const desde = pedido.estado;
    if (!puedeTransicionar(desde, nuevoEstado)) {
      return { ok: false, error: `Acción no permitida: una solicitud en «${desde}» no puede pasar a «${nuevoEstado}».` };
    }
    Object.assign(pedido, cambios || {});
    pedido.estado = nuevoEstado;
    if (mensaje) pedido.mensajeTaller = mensaje;
    if (!Array.isArray(pedido.historialTaller)) pedido.historialTaller = [];
    pedido.historialTaller.push({ fecha: new Date().toISOString(), desde, estado: nuevoEstado, mensaje: mensaje || '' });
    return { ok: true };
  }

  /* =========================================================
     PRESENTACIÓN SEGURA
     La plantilla html`` escapa por defecto cada valor que se
     interpola. Así, si un cliente escribe
     <img src=x onerror=alert(1)> en su solicitud, el taller
     lo ve como texto y no se ejecuta.
     ========================================================= */
  function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  class FragmentoSeguro {
    constructor(texto) { this.texto = texto; }
  }

  function valorSeguro(valor) {
    if (valor instanceof FragmentoSeguro) return valor.texto;
    if (Array.isArray(valor)) return valor.map(valorSeguro).join('');
    if (valor === false || valor === null || valor === undefined) return '';
    return escaparHTML(valor);
  }

  function html(partes, ...valores) {
    let salida = '';
    partes.forEach((parte, i) => {
      salida += parte;
      if (i < valores.length) salida += valorSeguro(valores[i]);
    });
    return new FragmentoSeguro(salida);
  }

  function pintar(elemento, fragmento) {
    if (!(fragmento instanceof FragmentoSeguro)) throw new TypeError('pintar() solo acepta plantillas html``');
    elemento.innerHTML = fragmento.texto;
  }

  /* =========================================================
     DATOS Y UTILIDADES
     ========================================================= */
  function avisarAlmacenamiento(texto) {
    const el = document.querySelector('#almacenamiento');
    if (el) el.textContent = texto;
  }

  function cargarPedidos() {
    try {
      const raw = localStorage.getItem(CLAVE_STORAGE);
      if (raw === null) {
        localStorage.setItem(CLAVE_STORAGE, JSON.stringify(DATOS_INICIALES));
        avisarAlmacenamiento('Datos iniciales cargados y guardados en el navegador.');
        return structuredClone(DATOS_INICIALES);
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error('Formato inválido en localStorage');
      avisarAlmacenamiento('Datos recuperados del navegador (persisten al recargar).');
      return parsed;
    } catch (err) {
      console.error(err);
      avisarAlmacenamiento('Error al leer localStorage; usando datos por defecto en memoria.');
      return structuredClone(DATOS_INICIALES);
    }
  }

  function guardarPedidos() {

    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(pedidos));
      avisarAlmacenamiento('Cambios guardados correctamente en este navegador.');
      return true;
    } catch (err) {
      console.error(err);
      avisarAlmacenamiento('No se pudo guardar en localStorage.');
      return false;
    }
  }
  function actualizarBadgePedidos() {
      const badge = document.querySelector('#badge-pedidos');
      if (badge) badge.textContent = String(pedidos.length);
  }

  let pedidos = cargarPedidos();

  /* Antes de modificar se relee el almacenamiento, por si el cliente
     respondió en otra pestaña (por ejemplo, aceptó la contrapropuesta). */
  function obtenerPedidoActualizado(id) {
    pedidos = cargarPedidos();
    return pedidos.find(p => Number(p.id) === Number(id)) || null;
  }

  function formatoEuro(valor) {
    return Number(valor).toFixed(2).replace('.', ',') + ' €';
  }

  function formatoFecha(valor) {
    if (!valor) return '—';
    const soloFecha = /^\d{4}-\d{2}-\d{2}$/.test(valor);
    const d = soloFecha ? new Date(`${valor}T00:00:00`) : new Date(valor);
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatoFechaCorta(valor) {
    const f = formatoFecha(valor);
    return f === '—' ? f : f.split(' ').slice(0, 2).join(' ');
  }

  function formatoFechaHora(valor) {
    const d = new Date(valor);
    if (Number.isNaN(d.getTime())) return '—';
    return `${formatoFecha(valor)} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  /* «lucia» encuentra «Lucía»; «mama» encuentra «mamá». */
  function normalizarTexto(texto) {
    return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  function paletaAcordada(p) {
    return p.paletaPropuesta || p.paleta;
  }

  function primerNombre(p) {
    return String(p.nombre || 'cliente').trim().split(/\s+/)[0];
  }

  function calcularComplementos(p) {
    if (typeof p.precioComplementos === 'number') return p.precioComplementos;
    return Object.entries(PRECIOS_EXTRA)
      .reduce((suma, [nombre, precio]) => suma + (String(p.extras || '').includes(nombre) ? precio : 0), 0);
  }

  function desglosePrecio(p) {
    const complementos = calcularComplementos(p);
    const final = Number(p.precioFinal) || 0;
    return { diseno: Math.max(0, final - complementos), complementos, total: final + ENVIO };
  }

  function claseBadgeEstado(estado) {
    switch (estado) {
      case 'Confirmado':
      case 'Pagado':
        return 'badge-verde';
      case 'Pendiente de revisión':
        return 'badge-ambar';
      case 'En revisión':
        return 'badge-azul';
      case 'Contrapropuesta':
      case 'Cambios solicitados':
        return 'badge-rosa';
      case 'No viable':
        return 'badge-gris';
      default:
        return 'badge-azul';
    }
  }

  const ICONO_RAMO = html`
    <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#9E4760" stroke-width="1.4" aria-hidden="true">
      <path d="M12 7.5a4.5 4.5 0 1 1 4.5 4.5M12 7.5A4.5 4.5 0 1 0 7.5 12M12 7.5V9m-4.5 3a4.5 4.5 0 1 0 4.5 4.5M7.5 12H9m7.5 0a4.5 4.5 0 1 1-4.5 4.5m4.5-4.5H15m-3 4.5V15"></path>
      <circle cx="12" cy="12" r="2"></circle>
      <path d="M12 16.5V22"></path>
    </svg>`;
  function rutaFotoPedido(p) {
    if (p.imagen) {
      return p.imagen.startsWith('../') || p.imagen.startsWith('http') || p.imagen.startsWith('data:')
        ? p.imagen
        : `../${p.imagen}`;
    }
    const t = normalizarTexto(p.titulo);
    if (t.includes('siempre')) return '../img/siempre-tu.jpg';
    if (t.includes('abrazo')) return '../img/un-abrazo.jpg';
    if (t.includes('jardin')) return '../img/jardin-nosotros.jpg';
    if (t.includes('pequeno')) return '../img/pequeno-amor.jpg';
    return '../img/personalizado-ref.jpg';
  }
  /* =========================================================
     ACCIONES DEL TALLER
     ========================================================= */
  const ACCIONES_TALLER = [
    {
      estado: 'Confirmado',
      etiqueta: 'Confirmar',
      boton: 'Confirmar solicitud',
      campos: ['fecha', 'precio'],
      aviso: { tono: 'verde', titulo: 'Se habilitará el pago', texto: 'Al confirmar, {nombre} podrá pagar directamente. El diseño y el precio quedan cerrados.' },
      placeholder: 'Ej. ¡Qué bonita idea! Podemos hacerla tal como la imaginaste para la fecha que necesitas…'
    },
    {
      estado: 'Cambios solicitados',
      etiqueta: 'Pedir cambios',
      boton: 'Pedir cambios',
      campos: [],
      aviso: { tono: 'ambar', titulo: 'La solicitud vuelve al cliente', texto: 'Le pedimos a {nombre} que ajuste su idea. El pago sigue bloqueado mientras tanto.' },
      placeholder: 'Ej. ¿Podrías indicarnos otra fecha de entrega? Para ese día ya tenemos la agenda completa…'
    },
    {
      estado: 'Contrapropuesta',
      etiqueta: 'Contrapropuesta',
      boton: 'Enviar contrapropuesta',
      campos: ['paleta', 'fecha', 'precio'],
      aviso: { tono: 'rosa', titulo: 'El pago seguirá bloqueado', texto: 'Al enviar esta contrapropuesta, {nombre} deberá aceptar y confirmar el acuerdo. Solo entonces se habilitará su pago. Este envío no realiza ningún cobro.' },
      placeholder: 'Ej. Las rosas malva no están disponibles para tu fecha. Te propongo…'
    },
    {
      estado: 'No viable',
      etiqueta: 'No viable',
      boton: 'Marcar como no viable',
      campos: [],
      aviso: { tono: 'gris', titulo: 'Se cierra sin ningún cobro', texto: '{nombre} verá que la solicitud está cerrada y podrá enviar una nueva idea.' },
      placeholder: 'Explica con cariño por qué no podemos realizarla y qué alternativa tiene…'
    }
  ];

  const AYUDA_ACCIONES = 'Confirmar mantiene la idea original; pedir cambios devuelve la solicitud al cliente; una contrapropuesta requiere su aceptación; «No viable» cierra la solicitud sin cobro.';

  const NOTA_ESPERA = {
    'Cambios solicitados': 'Esperando que {nombre} ajuste su idea. Cuando te responda, puedes confirmarla, enviarle una contrapropuesta o cerrarla.',
    'Contrapropuesta': 'Esperando la respuesta de {nombre}. Puedes actualizar la propuesta o cerrarla como no viable.',
    'Confirmado': 'Acuerdo cerrado: esperando el pago de {nombre}. Ya no se puede modificar desde el taller.',
    'Pagado': 'Pagado. Solo queda preparar el regalo y coordinar la entrega.',
    'No viable': 'Solicitud cerrada como no viable. No admite más cambios.'
  };

  const ORDEN_ATENCION = {
    'Pendiente de revisión': 0,
    'En revisión': 1,
    'Cambios solicitados': 2,
    'Contrapropuesta': 3,
    'Confirmado': 4,
    'Pagado': 5,
    'No viable': 6
  };

  /* =========================================================
     PANEL
     ========================================================= */
  function iniciarTaller() {
    const bandeja = document.querySelector('#bandeja-taller');
    if (!bandeja) return;

    const detalle = document.querySelector('#detalle-taller');
    const inputBuscar = document.querySelector('#buscar-taller');
    const selectFiltro = document.querySelector('#filtro-taller');
    const selectTipo = document.querySelector('#filtro-tipo-taller');
    const selectOrden = document.querySelector('#orden-taller');
    const contador = document.querySelector('#contador-taller');
    const porRevisar = document.querySelector('#por-revisar');

    let seleccionadoId = Number(new URLSearchParams(window.location.search).get('id')) || null;
    let avisoTemporal = '';

    const conNombre = (texto, p) => texto.replaceAll('{nombre}', primerNombre(p));

    function solicitudesVisibles() {
      const q = normalizarTexto(inputBuscar.value.trim());
      const fEstado = selectFiltro.value;
      const fTipo = selectTipo.value;

      const visibles = pedidos.filter(p => {
        const texto = normalizarTexto(`${p.codigo} ${p.nombre} ${p.correo} ${p.titulo} ${p.descripcion}`);
        const matchEstado = fEstado === 'todos'
          || (fEstado === 'activas' ? !ESTADOS_CERRADOS.includes(p.estado) : p.estado === fEstado);
        const matchTipo = fTipo === 'todos' || p.tipo === fTipo;
        return texto.includes(q) && matchEstado && matchTipo;
      });

      const porEntrega = (a, b) => String(a.fechaEntrega).localeCompare(String(b.fechaEntrega));
      visibles.sort((a, b) => {
        switch (selectOrden.value) {
          case 'entrega': return porEntrega(a, b);
          case 'recientes': return Number(b.id) - Number(a.id);
          case 'urgentes':
            return (a.prioridad === 'urgente' ? 0 : 1) - (b.prioridad === 'urgente' ? 0 : 1) || porEntrega(a, b);
          default: /* 'atencion': lo que requiere acción primero */
            return (ORDEN_ATENCION[a.estado] ?? 9) - (ORDEN_ATENCION[b.estado] ?? 9) || porEntrega(a, b);
        }
      });
      return visibles;
    }

    function renderBandeja() {
      const visibles = solicitudesVisibles();
      const pendientes = pedidos.filter(p => p.estado === 'Pendiente de revisión' || p.estado === 'En revisión').length;

      porRevisar.textContent = pendientes === 1 ? '1 por revisar' : `${pendientes} por revisar`;
      porRevisar.hidden = pendientes === 0;
      contador.textContent = `${visibles.length} de ${pedidos.length} solicitudes`;

      selectFiltro.querySelectorAll('option[data-estado]').forEach(opt => {
        opt.textContent = `${opt.dataset.estado} (${pedidos.filter(p => p.estado === opt.value).length})`;
      });

      if (visibles.length === 0) {
        pintar(bandeja, html`<li class="tl-vacio">No hay solicitudes con estos filtros.</li>`);
        return;
      }
      pintar(bandeja, html`${visibles.map(p => html`
        <li>
          <button type="button" class="tl-item ${Number(p.id) === seleccionadoId ? 'seleccionado' : ''}" data-id="${p.id}" aria-pressed="${Number(p.id) === seleccionadoId}">
            <span class="tl-item-codigo">${p.codigo}${p.prioridad === 'urgente' ? html` · <span class="tl-urgente-tag">Urgente</span>` : ''}</span>
            <span class="tl-item-nombre">${p.nombre}</span>
            <span class="tl-item-titulo">${p.titulo}</span>
            <span class="tl-item-fechas">${p.tipo} · Entrega ${formatoFechaCorta(p.fechaEntrega)}</span>
            <span class="tl-item-pie"><span class="badge-estado ${claseBadgeEstado(p.estado)}">${p.estado}</span></span>
          </button>
        </li>
      `)}`);
    }

    function plantillaHistorial(p) {
      const entradas = [...(p.historialTaller || [])].reverse();
      if (entradas.length === 0) return html`<p class="tl-ayuda">Aún no hay respuestas registradas desde este panel.</p>`;
      return html`
        <ol class="historial-lista">
          ${entradas.map(e => html`
            <li class="historial-item">
              <div class="historial-cabecera">
                <strong>${e.desde === e.estado ? 'Propuesta actualizada' : `${e.desde} → ${e.estado}`}</strong>
                <span>${formatoFechaHora(e.fecha)}</span>
              </div>
              ${e.mensaje ? html`<p>«${e.mensaje}»</p>` : ''}
            </li>
          `)}
        </ol>
      `;
    }

    function plantillaCampos(p, d) {
      return html`
        <div class="tl-campos">
          <div class="fila-2">
            <div data-campo="paleta">
              <label for="taller-paleta">Paleta alternativa</label>
              <input id="taller-paleta" type="text" maxlength="80" value="${paletaAcordada(p)}" aria-describedby="error-taller-paleta">
              <p class="error" id="error-taller-paleta"></p>
            </div>
            <div data-campo="fecha">
              <label for="taller-fecha">Entrega confirmada</label>
              <input id="taller-fecha" type="date" value="${p.fechaEntrega}" aria-describedby="error-taller-fecha">
              <p class="error" id="error-taller-fecha"></p>
            </div>
          </div>
          <div data-campo="precio">
            <div class="tl-fila-3">
              <div>
                <label for="taller-diseno">Diseño · ${p.numFlores} flores</label>
                <input id="taller-diseno" type="number" step="0.10" min="10" value="${d.diseno.toFixed(2)}" aria-describedby="error-taller-precio">
              </div>
              <div>
                <label for="taller-complementos">Complementos</label>
                <input id="taller-complementos" type="number" step="0.10" min="0" value="${d.complementos.toFixed(2)}" aria-describedby="error-taller-precio">
              </div>
              <div>
                <label for="taller-envio">Envío</label>
                <input id="taller-envio" type="text" value="${formatoEuro(ENVIO)}" readonly>
              </div>
            </div>
            <p class="error" id="error-taller-precio"></p>
            <div class="tl-total">
              <span>Total final · IVA incluido</span>
              <strong id="taller-total">${formatoEuro(d.total)}</strong>
            </div>
          </div>
          <label for="taller-mensaje">Mensaje para ${primerNombre(p)} *</label>
          <textarea id="taller-mensaje" maxlength="600" required aria-describedby="error-taller-mensaje"></textarea>
          <p class="error" id="error-taller-mensaje"></p>
        </div>
      `;
    }

    function renderDetalle() {
      const p = pedidos.find(x => Number(x.id) === seleccionadoId);
      if (!p) {
        pintar(detalle, html`
          <div class="tl-detalle-vacio">
            ${ICONO_RAMO}
            <h2>Selecciona una solicitud</h2>
            <p>Elige una tarjeta de la bandeja para revisarla y responder al cliente.</p>
          </div>
        `);
        return;
      }

      const nombre = primerNombre(p);
      const permitidas = TRANSICIONES_TALLER[p.estado] || [];
      const accionInicial = ACCIONES_TALLER.find(a => permitidas.includes(a.estado));
      const notaEspera = NOTA_ESPERA[p.estado];
      const historial = p.historialTaller || [];

      pintar(detalle, html`
        <div class="tl-det-cabecera">
          <div>
            <span class="tl-meta">${p.codigo} · ${p.tipo}</span>
            <h2>${p.titulo}</h2>
          </div>
          <span class="badge-estado ${claseBadgeEstado(p.estado)}">${p.estado}</span>
        </div>

        <div class="tl-det-cliente">
          <img src="${rutaFotoPedido(p)}" alt="${p.titulo}" class="tl-foto" style="width: 96px; height: 110px; object-fit: cover; border-radius: 10px;">
          <div>
            <p class="tl-contacto"><strong>${p.nombre}</strong> · ${p.correo || 'Sin correo'}${p.telefono ? ` · ${p.telefono}` : ''}</p>
            <p class="tl-cita">«${p.descripcion}»</p>
            <p class="tl-meta-linea">${p.numFlores} flores · Paleta: ${p.paleta}${p.paletaPropuesta ? ` → propuesta: ${p.paletaPropuesta}` : ''} · ${p.extras}</p>
            <p class="tl-meta-linea">Entrega deseada: ${formatoFecha(p.fechaEntrega)} · Estimación: ${formatoEuro(p.precioEstimado)} + envío</p>
            ${p.dedicatoria ? html`<p class="tl-meta-linea">Dedicatoria: «${p.dedicatoria}»</p>` : ''}
            ${p.prioridad === 'urgente' ? html`<p class="tl-urgente">Urgente${p.justificacion ? html`: ${p.justificacion}` : ''}</p>` : ''}
          </div>
        </div>

        ${p.estado === 'Pendiente de revisión' ? html`
          <div class="tl-revision">
            <span>¿Empiezas a revisarla? ${nombre} verá en «Mis pedidos» que ya está en el taller.</span>
            <button type="button" class="btn btn-secundario btn-sm" id="btn-empezar-revision">Marcar en revisión</button>
          </div>` : ''}

        <hr class="tl-separador">

        <h3 class="tl-pregunta">¿Cómo respondemos a ${nombre}?</h3>
        <div class="tl-acciones" role="radiogroup" aria-label="Acción del taller">
          ${ACCIONES_TALLER.map(a => html`
            <label class="tl-accion ${permitidas.includes(a.estado) ? '' : 'deshabilitada'}">
              <input type="radio" name="accion-taller" value="${a.estado}"
                ${permitidas.includes(a.estado) ? '' : html`disabled`}
                ${accionInicial && a.estado === accionInicial.estado ? html`checked` : ''}>
              <span>${a.etiqueta}</span>
            </label>
          `)}
        </div>
        <p class="tl-ayuda">${AYUDA_ACCIONES}</p>

        ${notaEspera ? html`<div class="tl-nota-espera" role="note">${conNombre(notaEspera, p)}</div>` : ''}

        ${accionInicial ? html`
          <form id="form-respuesta-taller" class="tl-form" novalidate>
            ${plantillaCampos(p, desglosePrecio(p))}
            <div class="tl-aviso" id="taller-aviso">
              <strong id="taller-aviso-titulo"></strong>
              <span id="taller-aviso-texto"></span>
            </div>
            <div class="tl-pie">
              <span class="tl-borrador">Borrador · Aún no enviado</span>
              <button type="submit" class="btn btn-primario" id="taller-enviar">Enviar</button>
            </div>
          </form>` : ''}

        ${p.estado === 'No viable' ? html`
          <div class="tl-pie">
            <span class="tl-borrador">Solicitud cerrada</span>
            <button type="button" class="btn btn-peligro btn-sm" id="btn-eliminar">Eliminar del registro</button>
          </div>` : ''}

        <p class="estado-msg" id="mensaje-taller-status" role="status">${avisoTemporal}</p>

        <details class="tl-historial">
          <summary>Respuestas del taller (${historial.length})</summary>
          ${plantillaHistorial(p)}
        </details>
      `);
      avisoTemporal = '';

      detalle.querySelector('#btn-empezar-revision')?.addEventListener('click', () => marcarEnRevision(p.id));
      detalle.querySelector('#btn-eliminar')?.addEventListener('click', () => eliminar(p.id));

      const form = detalle.querySelector('#form-respuesta-taller');
      if (!form) return;
      detalle.querySelectorAll('input[name="accion-taller"]').forEach(radio => {
        radio.addEventListener('change', () => configurarAccion(p));
      });
      form.querySelector('#taller-diseno').addEventListener('input', recalcularTotal);
      form.querySelector('#taller-complementos').addEventListener('input', recalcularTotal);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        enviarRespuesta(p.id);
      });
      configurarAccion(p);
    }

    function accionSeleccionada() {
      const radio = detalle.querySelector('input[name="accion-taller"]:checked');
      return ACCIONES_TALLER.find(a => a.estado === radio?.value) || null;
    }

    function configurarAccion(p) {
      const accion = accionSeleccionada();
      if (!accion) return;
      detalle.querySelectorAll('[data-campo]').forEach(el => {
        el.hidden = !accion.campos.includes(el.dataset.campo);
      });
      detalle.querySelector('#taller-aviso').className = `tl-aviso tl-aviso-${accion.aviso.tono}`;
      detalle.querySelector('#taller-aviso-titulo').textContent = accion.aviso.titulo;
      detalle.querySelector('#taller-aviso-texto').textContent = conNombre(accion.aviso.texto, p);
      detalle.querySelector('#taller-enviar').textContent = accion.boton;
      detalle.querySelector('#taller-mensaje').placeholder = accion.placeholder;
      detalle.querySelectorAll('.tl-form .error').forEach(el => { el.textContent = ''; });
    }

    function leerPrecios() {
      return {
        diseno: parseFloat(detalle.querySelector('#taller-diseno').value),
        complementos: parseFloat(detalle.querySelector('#taller-complementos').value)
      };
    }

    function recalcularTotal() {
      const { diseno, complementos } = leerPrecios();
      const total = (Number.isFinite(diseno) ? diseno : 0) + (Number.isFinite(complementos) ? complementos : 0) + ENVIO;
      detalle.querySelector('#taller-total').textContent = formatoEuro(total);
    }

    function marcarEnRevision(id) {
      const p = obtenerPedidoActualizado(id);
      if (!p) return renderTodo();
      const r = aplicarTransicion(p, 'En revisión', '', {
        mensajeTaller: `¡Gracias, ${primerNombre(p)}! Ya estamos revisando tu idea en el taller. Te responderemos muy pronto.`
      });
      if (r.ok) guardarPedidos();
      avisoTemporal = r.ok ? `${p.codigo} marcada como «En revisión».` : r.error;
      renderTodo();
    }

    function eliminar(id) {
      const p = obtenerPedidoActualizado(id);
      if (!p || p.estado !== 'No viable') return renderTodo();
      if (!confirm(`¿Eliminar ${p.codigo} del registro?`)) return;
      pedidos = pedidos.filter(x => Number(x.id) !== Number(id));
      guardarPedidos();
      actualizarBadgePedidos();
      seleccionadoId = null;
      renderTodo();
    }

    function enviarRespuesta(id) {
      const accion = accionSeleccionada();
      const p = obtenerPedidoActualizado(id);
      if (!accion || !p) return renderTodo();

      const mensaje = detalle.querySelector('#taller-mensaje').value.trim();
      const errores = {};
      const cambios = {};

      if (mensaje.length < 10) errores['taller-mensaje'] = `Escribe un mensaje de al menos 10 caracteres para ${primerNombre(p)}.`;

      if (accion.campos.includes('fecha')) {
        const fecha = detalle.querySelector('#taller-fecha').value;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) errores['taller-fecha'] = 'Indica la fecha de entrega confirmada.';
        else cambios.fechaEntrega = fecha;
      }
      if (accion.campos.includes('precio')) {
        const { diseno, complementos } = leerPrecios();
        if (!Number.isFinite(diseno) || diseno < 10) errores['taller-precio'] = 'El diseño debe costar al menos 10,00 €.';
        else if (!Number.isFinite(complementos) || complementos < 0) errores['taller-precio'] = 'Los complementos no pueden ser negativos.';
        else {
          cambios.precioComplementos = Math.round(complementos * 100) / 100;
          cambios.precioFinal = Math.round((diseno + complementos) * 100) / 100;
        }
      }
      if (accion.campos.includes('paleta')) {
        const paleta = detalle.querySelector('#taller-paleta').value.trim();
        if (paleta.length < 3) errores['taller-paleta'] = 'Indica la paleta que propones.';
        else cambios.paletaPropuesta = paleta === p.paleta ? '' : paleta;
      }
      if (accion.estado === 'Confirmado') cambios.paletaPropuesta = '';

      /* Una contrapropuesta tiene que cambiar algo respecto a lo que el cliente tiene hoy. */
      if (accion.estado === 'Contrapropuesta' && Object.keys(errores).length === 0) {
        const cambiaAlgo = (cambios.paletaPropuesta || p.paleta) !== paletaAcordada(p)
          || cambios.fechaEntrega !== p.fechaEntrega
          || cambios.precioFinal !== Number(p.precioFinal);
        if (!cambiaAlgo) {
          errores['taller-paleta'] = 'Una contrapropuesta debe cambiar la paleta, la fecha o el precio. Si todo se mantiene, usa «Confirmar».';
        }
      }

      ['taller-mensaje', 'taller-fecha', 'taller-precio', 'taller-paleta'].forEach(campo => {
        const errEl = detalle.querySelector('#error-' + campo);
        if (errEl) errEl.textContent = errores[campo] || '';
        const input = detalle.querySelector('#' + (campo === 'taller-precio' ? 'taller-diseno' : campo));
        if (input) input.setAttribute('aria-invalid', String(Boolean(errores[campo])));
      });

      const primerError = Object.keys(errores)[0];
      if (primerError) {
        detalle.querySelector('#' + (primerError === 'taller-precio' ? 'taller-diseno' : primerError))?.focus();
        return;
      }

      const r = aplicarTransicion(p, accion.estado, mensaje, cambios);
      if (r.ok) guardarPedidos();
      avisoTemporal = r.ok
        ? `Respuesta enviada: ${p.codigo} ahora está en «${p.estado}». ${primerNombre(p)} ya la ve en «Mis pedidos».`
        : r.error;
      renderTodo();
    }

    function renderTodo() {
      renderBandeja();
      renderDetalle();
    }

    bandeja.addEventListener('click', (e) => {
      const item = e.target.closest('button.tl-item');
      if (!item) return;
      seleccionadoId = Number(item.dataset.id);
      history.replaceState(null, '', `?id=${seleccionadoId}`);
      renderTodo();
      actualizarBadgePedidos();
      if (window.matchMedia('(max-width: 1100px)').matches) detalle.scrollIntoView({ behavior: 'smooth' });
    });

    document.querySelector('#btn-restaurar-demo').addEventListener('click', () => {
      if (!confirm('¿Restaurar las solicitudes de ejemplo originales? Se perderán los cambios hechos en este navegador.')) return;
      pedidos = structuredClone(DATOS_INICIALES);
      guardarPedidos();
      seleccionadoId = null;
      history.replaceState(null, '', 'taller.html');
      if (!seleccionadoId) seleccionadoId = Number(solicitudesVisibles()[0]?.id) || null;
      renderTodo();
      actualizarBadgePedidos();
    });

    inputBuscar.addEventListener('input', renderBandeja);
    [selectFiltro, selectTipo, selectOrden].forEach(el => el.addEventListener('change', renderBandeja));

    /* Si el cliente responde en otra pestaña (acepta, paga…), se actualiza la bandeja. */
    window.addEventListener('storage', (e) => {
      if (e.key !== CLAVE_STORAGE) return;
      pedidos = cargarPedidos();
      renderBandeja();
      actualizarBadgePedidos();
    });

    if (!seleccionadoId) seleccionadoId = Number(solicitudesVisibles()[0]?.id) || null;
    renderTodo();
    actualizarBadgePedidos()
  }

  document.addEventListener('DOMContentLoaded', iniciarTaller);
})();
