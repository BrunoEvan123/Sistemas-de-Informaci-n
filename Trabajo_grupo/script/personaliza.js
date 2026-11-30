// Inicializamos el formulario y sus eventos.
function iniciarPersonaliza() {
    let form = document.querySelector('#form-personaliza');

    // Si no existe el formulario de personalización, detenemos la ejecución.
    if (!form) {
        return;
    }

    // Obtenemos los controles de cantidad, complementos, prioridad, imágenes y envío.
    let numFlores = document.querySelector('#num-flores');
    let extraBombones = document.querySelector('#extra-bombones');
    const extraTarjeta = document.querySelector('#extra-tarjeta');
    const bloqueDedicatoria = document.querySelector('#bloque-dedicatoria');
    let extraJarron = document.querySelector('#extra-jarron');
    let prioridad = document.querySelector('#prioridad');
    let bloqueJustificacion = document.querySelector('#bloque-justificacion');
    let justificacion = document.querySelector('#justificacion');
    let mensaje = document.querySelector('#mensaje');
    let botonEnviar = document.querySelector('#btn-enviar-solicitud');
    let entradaArchivos = document.querySelector('#referencias-visuales');
    let zonaArchivos = document.querySelector('#zona-archivos');
    let listaReferencias = document.querySelector('#lista-referencias');
    let errorReferencias = document.querySelector('#error-referencias');

    // Guardamos las imágenes en memoria y controlamos los envíos repetidos.
    let referencias = [];
    let enviando = false;
    let enviada = false;

    // Limitamos las referencias a 5 imágenes de hasta 10 MB cada una.
    let maximoReferencias = 5;
    let maximoBytes = 10 * 1000 * 1000;

    // Obtenemos la fecha local de hoy en formato AAAA-MM-DD.
    function obtenerFechaLocal() {
        let hoy = new Date();
        let anio = hoy.getFullYear();
        let mes = String(hoy.getMonth() + 1).padStart(2, '0');
        let dia = String(hoy.getDate()).padStart(2, '0');
        return anio + '-' + mes + '-' + dia;
    }

    // Establecemos hoy como fecha mínima de entrega.
    let fechaEntrega = document.querySelector('#fecha-entrega');
    fechaEntrega.min = obtenerFechaLocal();

    // Actualizamos la vista previa del total a pagar según las flores y los complementos de pago.
    function calcularEstimacion() {
        let cantidad = Number(numFlores.value);

        if (Number.isInteger(cantidad) && cantidad >= 3 && cantidad <= 50) {
            document.querySelector('#res-flores-txt').textContent = cantidad + ' flores de limpiapipas';
        } else {
            document.querySelector('#res-flores-txt').textContent = 'Cantidad de flores por revisar';
        }
        document.querySelector('#res-bombones-row').hidden = !extraBombones.checked;
        document.querySelector('#res-jarron-row').hidden = !extraJarron.checked;

        // Calculamos el importe base: S/ 25.00 más S/ 3.00 por flor.
        const valida = numFlores.value !== '' && Number.isInteger(cantidad) && cantidad >= 3 && cantidad <= 50;
        const base = 25 + cantidad * 3;

        // Mostramos la estimación con los extras de S/ 8.00 y S/ 12.00 si la cantidad es válida.
        document.querySelector('#res-flores-precio').textContent = valida ? formatoMoneda(base) : '—';
        document.querySelector('#res-total-estimado').textContent = valida ? formatoMoneda(base + (extraBombones.checked ? 8 : 0) + (extraJarron.checked ? 12 : 0)) : 'Revisa la cantidad';
    }

    // Activamos la dedicatoria y mostramos la tarjeta en el resumen si está seleccionada.
    function actualizarTarjeta() {
        bloqueDedicatoria.hidden = !extraTarjeta.checked;
        document.querySelector('#dedicatoria').disabled = !extraTarjeta.checked;
        document.querySelector('#res-tarjeta-row').hidden = !extraTarjeta.checked;
    }

    // Exigimos una justificación solo para solicitudes urgentes.
    function actualizarPrioridad() {
        let esUrgente = prioridad.value === 'urgente';
        bloqueJustificacion.hidden = !esUrgente;
        justificacion.required = esUrgente;
        if (!esUrgente) {
            limpiarError('justificacion');
        }
    }

    // Quitamos el mensaje de error y la marca de campo inválido.
    function limpiarError(id) {
        let error = document.querySelector('#error-' + id);
        let campo = document.querySelector('#' + id);
        if (error) {
            error.textContent = '';
        }
        if (campo) {
            campo.setAttribute('aria-invalid', 'false');
        }
        if (id === 'acepto-privacidad') {
            document.querySelector('#error-acepto-privacidad').textContent = '';
        }
    }

    // Mostramos los errores de validación junto a cada campo del formulario.
    function mostrarErrores(errores) {
        let ids = [
            'titulo-idea', 'descripcion', 'num-flores', 'paleta', 'justificacion',
            'nombre', 'correo', 'telefono', 'fecha-entrega', 'acepto-privacidad'
        ];
        ids.forEach(function (id) {
            let campo = document.querySelector('#' + id);
            let error = document.querySelector('#error-' + id);
            if (error) {
                error.textContent = errores[id] || '';
            }
            // Indicamos con aria-invalid qué campos contienen errores.
            if (campo) {
                campo.setAttribute('aria-invalid', String(Boolean(errores[id])));
            }
        });
        // Si hay errores, llevamos el foco al primer campo inválido.
        if (Object.keys(errores).length > 0) {
            mensaje.textContent = 'Revisa los campos marcados antes de enviar tu solicitud.';
            document.querySelector('#' + Object.keys(errores)[0]).focus();
            return false;
        }
        return true;
    }
    // Comprobamos los datos introducidos antes de registrar la solicitud.
    function validarFormulario() {
        let errores = {};
        let tituloIdea = document.querySelector('#titulo-idea');
        let descripcion = document.querySelector('#descripcion');
        let nombre = document.querySelector('#nombre');
        let correo = document.querySelector('#correo');
        let telefono = document.querySelector('#telefono');
        let aceptoPrivacidad = document.querySelector('#acepto-privacidad');
        let cantidad = Number(numFlores.value);
        let fechaActual = obtenerFechaLocal();
        fechaEntrega.min = fechaActual;

        // Validamos el título, la descripción, el número de flores y la paleta.
        if (!tituloIdea.value.trim()) {
            errores['titulo-idea'] = 'Escribe un nombre para identificar tu idea.';
        }
        if (descripcion.value.trim().length < 15) {
            errores.descripcion = 'Describe tu idea con al menos 15 caracteres.';
        }
        if (!Number.isInteger(cantidad) || cantidad < 3 || cantidad > 50) {
            errores['num-flores'] = 'La cantidad debe ser un número entero entre 3 y 50.';
        }
        if (!document.querySelector('#paleta').value) {
            errores.paleta = 'Selecciona una combinación de colores.';
        }

        // Exigimos al menos 10 caracteres de justificación para la prioridad urgente.
        if (prioridad.value === 'urgente' && justificacion.value.trim().length < 10) {
            errores.justificacion = 'Explica la urgencia con al menos 10 caracteres.';
        }

        // Comprobamos el nombre, el formato del correo y los 9 dígitos del celular.
        if (!nombre.value.trim()) {
            errores.nombre = 'Escribe tu nombre y apellidos.';
        }
        if (!correo.value.trim() || !correo.validity.valid) {
            errores.correo = 'Introduce un correo electrónico válido.';
        }
        if (!/^\d{9}$/.test(telefono.value)) {
            errores.telefono = 'Escribe exactamente 9 dígitos, sin letras ni espacios.';
        }

        // Exigimos una fecha de entrega igual o posterior a hoy.
        if (!fechaEntrega.value) {
            errores['fecha-entrega'] = 'Selecciona la fecha deseada.';
        } else if (fechaEntrega.value < fechaActual) {
            errores['fecha-entrega'] = 'La fecha no puede ser anterior a hoy.';
        }

        // Comprobamos que la casilla de privacidad esté marcada.
        if (!aceptoPrivacidad.checked) {
            errores['acepto-privacidad'] = 'Acepta la política de privacidad para enviar la solicitud.';
        }
        return mostrarErrores(errores);
    }
    // Reconstruimos la lista de vistas previas de las imágenes adjuntas.
    function actualizarListaReferencias() {
        listaReferencias.replaceChildren();

        referencias.forEach(function (referencia, indice) {
            let elemento = document.createElement('li');
            elemento.className = 'referencia-item';

            // Mostramos la imagen mediante su URL temporal.
            let imagen = document.createElement('img');
            imagen.src = referencia.url;
            imagen.alt = 'Vista previa: ' + referencia.archivo.name;

            // Mostramos el nombre y el tamaño del archivo en KB o MB.
            let nombre = document.createElement('div');
            nombre.className = 'referencia-nombre';
            nombre.textContent = referencia.archivo.name;
            nombre.title = referencia.archivo.name;

            const detalles = document.createElement('div');
            detalles.className = 'referencia-detalles';
            const estado = document.createElement('div');
            estado.className = 'referencia-estado';
            const bytes = referencia.archivo.size;
            const unidad = bytes >= 1000000 ? ' MB' : ' KB';
            const tamano = bytes >= 1000000 ? bytes / 1000000 : bytes / 1000;
            estado.textContent = tamano.toLocaleString('es-PE', { maximumFractionDigits: 1 }) + unidad + ' · Lista para adjuntar';
            detalles.append(nombre, estado);

            // Creamos el botón para retirar cada imagen antes del envío.
            let botonQuitar = document.createElement('button');
            botonQuitar.type = 'button';
            botonQuitar.className = 'quitar-referencia';
            botonQuitar.textContent = '×';
            botonQuitar.setAttribute('aria-label', 'Quitar ' + referencia.archivo.name);

            botonQuitar.addEventListener('click', function () {
                if (enviando || enviada) return;

                // Liberamos la URL temporal y quitamos la referencia del arreglo.
                URL.revokeObjectURL(referencia.url);
                referencias.splice(indice, 1);
                actualizarListaReferencias();
                entradaArchivos.value = '';
                errorReferencias.textContent = '';
            });

            // Añadimos la vista previa, los detalles y el botón a la lista del HTML.
            elemento.append(imagen, detalles, botonQuitar);
            listaReferencias.append(elemento);
        });
    }
    // Validamos las imágenes elegidas desde el selector o mediante arrastre.
    function agregarReferencias(archivos) {
        if (enviando || enviada) return;
        let aceptados = [];
        let errores = [];

        // Calculamos cuántas imágenes faltan para alcanzar el máximo de 5.
        let disponibles = maximoReferencias - referencias.length;
        let lista = Array.from(archivos);

        if (lista.length > disponibles) {
            errores.push('Puedes adjuntar hasta 5 imágenes en total.');
        }
        // Revisamos el tipo MIME y el tamaño de los archivos dentro del límite disponible.
        lista.slice(0, Math.max(disponibles, 0)).forEach(function (archivo) {
            let mimePermitido = ['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type);
            if (!mimePermitido) {
                errores.push(archivo.name + ': el formato debe ser JPG, PNG o WEBP.');
                return;
            }
            if (archivo.size > maximoBytes) {
                errores.push(archivo.name + ': supera el máximo de 10 MB.');
                return;
            }
            // Creamos una URL temporal para la vista previa, sin usar IndexedDB todavía.
            aceptados.push({
                archivo: archivo,
                url: URL.createObjectURL(archivo)
            });
        });

        // Añadimos las imágenes aceptadas y mostramos los errores de carga.
        referencias = referencias.concat(aceptados);
        actualizarListaReferencias();
        errorReferencias.textContent = errores.join(' ');
        entradaArchivos.value = '';
    }

    // Desactivamos el botón durante el guardado y después de un registro exitoso.
    function actualizarControlEnvio(estaEnviando) {
        enviando = estaEnviando;
        botonEnviar.disabled = estaEnviando || enviada;
        botonEnviar.textContent = estaEnviando ? 'Guardando solicitud…' : 'Enviar mi propuesta →';
    }

    // Construimos la solicitud con los datos actuales del formulario.
    function copiarSolicitud() {
        const cantidad = Number(numFlores.value);
        const id = siguienteNumeroId();
        const extras = [];
        // Registramos solo los bombones, el jarrón y la tarjeta seleccionados.
        if (extraBombones.checked) extras.push('Bombones artesanos');
        if (extraJarron.checked) extras.push('Jarrón de cristal');
        if (extraTarjeta.checked) extras.push('Tarjeta con dedicatoria');
        const nombre = document.querySelector('#nombre').value.trim();
        // Calculamos el importe referencial que se guardará con la solicitud.
        const total = 25 + cantidad * 3 + (extraBombones.checked ? 8 : 0) + (extraJarron.checked ? 12 : 0);

        // Organizamos los datos de la solicitud para su registro y posterior revisión en Taller.
        return {
            id: id, codigo: 'APV-' + id, tipo: 'Personalizado',
            titulo: document.querySelector('#titulo-idea').value.trim(),
            nombre: nombre, correo: document.querySelector('#correo').value.trim(),
            telefono: document.querySelector('#telefono').value,
            descripcion: document.querySelector('#descripcion').value.trim(),
            numFlores: cantidad, paleta: document.querySelector('#paleta').value,
            paletaPropuesta: '', extras: extras.join(' + '),

            // Guardamos la dedicatoria si hay tarjeta y la justificación si hay urgencia.
            dedicatoria: extraTarjeta.checked ? document.querySelector('#dedicatoria').value.trim() : '',
            fechaEntrega: fechaEntrega.value, prioridad: prioridad.value,
            justificacion: prioridad.value === 'urgente' ? justificacion.value.trim() : '',

            // Inicializamos los precios con la estimación y el estado pendiente de revisión.
            precioEstimado: total, precioFinal: total,
            estado: 'Pendiente de revisión', referenciasVisuales: [],
            mensajeTaller: 'Gracias, ' + nombre.split(/\s+/)[0] + '. El taller revisará tu solicitud antes de confirmar el diseño, la fecha y el precio.'
        };
    }
    // Guardamos las imágenes en IndexedDB y la solicitud en localStorage.
    async function enviarSolicitud(solicitud, archivos) {
        let metadatos = [];
        let incorporada = false;
        try {
            // Guardamos los archivos en IndexedDB y asociamos sus metadatos a la solicitud.
            metadatos = await guardarReferencias(solicitud.id, archivos);
            solicitud.referenciasVisuales = metadatos;

            // Añadimos la solicitud al arreglo pedidos y la persistimos mediante guardarPedidos().
            pedidos.unshift(solicitud);
            incorporada = true;

            if (guardarPedidos() !== true) {
                throw new Error('No se pudo guardar la solicitud. Conservamos el formulario para reintentar.');
            }
        
        } catch (error) {
            // Si falla el guardado, retiramos la solicitud del arreglo pedidos.
            if (incorporada) {
                const posicion = pedidos.indexOf(solicitud);
                if (posicion !== -1) pedidos.splice(posicion, 1);
            }
            let aviso = 'No se registró la solicitud. ' + error.message;

            // Intentamos eliminar las imágenes guardadas para evitar referencias sin solicitud.
            try {
                await eliminarReferencias(metadatos);
            } catch (errorLimpieza) {
                aviso += ' No se pudo completar la limpieza de imágenes; informa al equipo.';
                console.error(errorLimpieza);
            }
            // Mostramos el error y habilitamos el botón para reintentar el envío.
            mensaje.textContent = aviso;
            actualizarControlEnvio(false);
            return;
        }
        // Confirmamos el registro y abrimos pedidos.html después de un segundo.
        enviada = true;
        actualizarControlEnvio(false);
        mensaje.textContent = 'Solicitud ' + solicitud.codigo + ' registrada como «Pendiente de revisión». Redirigiendo a Mis pedidos…';

        window.setTimeout(function () {
            window.location.href = 'pedidos.html';
        }, 1000);
    }
    // Recalculamos el precio al cambiar la cantidad, los bombones o el jarrón.
    [numFlores, extraBombones, extraJarron].forEach(function (elemento) {
        elemento.addEventListener('input', calcularEstimacion);
        elemento.addEventListener('change', calcularEstimacion);
    });
    // Restamos una flor y mantenemos la cantidad entre 3 y 50.
    document.querySelector('#restar-flor').addEventListener('click', function () {
        let actual = Number(numFlores.value);
        if (!Number.isFinite(actual)) {
            actual = 3;
        }
        numFlores.value = String(Math.min(50, Math.max(3, Math.floor(actual) - 1)));
        calcularEstimacion();
    });

    // Sumamos una flor y mantenemos la cantidad entre 3 y 50.
    document.querySelector('#sumar-flor').addEventListener('click', function () {
        let actual = Number(numFlores.value);
        if (!Number.isFinite(actual)) {
            actual = 2;
        }
        numFlores.value = String(Math.max(3, Math.min(50, Math.floor(actual) + 1)));
        calcularEstimacion();
    });

    // Vinculamos los cambios de tarjeta y prioridad con sus campos condicionales.
    extraTarjeta.addEventListener('change', actualizarTarjeta);
    actualizarTarjeta();
    prioridad.addEventListener('change', actualizarPrioridad);

    // Marcamos como inválidas las fechas anteriores a hoy.
    fechaEntrega.addEventListener('change', function () {
        if (fechaEntrega.value && fechaEntrega.value < obtenerFechaLocal()) {
            fechaEntrega.setCustomValidity('La fecha no puede ser anterior a hoy.');
        } else {
            fechaEntrega.setCustomValidity('');
        }
    });

    // Procesamos las imágenes elegidas desde el selector de archivos.
    entradaArchivos.addEventListener('change', function () {
        agregarReferencias(entradaArchivos.files);
    });
    // Abrimos el selector de imágenes con Enter o la barra espaciadora.
    zonaArchivos.addEventListener('keydown', function (evento) {
        if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            entradaArchivos.click();
        }
    });

    // Resaltamos la zona de carga al arrastrar archivos sobre ella.
    ['dragenter', 'dragover'].forEach(function (nombreEvento) {
        zonaArchivos.addEventListener(nombreEvento, function (evento) {
            evento.preventDefault();
            zonaArchivos.classList.add('arrastrando');
        });
    });
    // Retiramos el resaltado al salir de la zona o soltar los archivos.
    ['dragleave', 'drop'].forEach(function (nombreEvento) {
        zonaArchivos.addEventListener(nombreEvento, function (evento) {
            evento.preventDefault();
            zonaArchivos.classList.remove('arrastrando');
        });
    });
    // Procesamos las imágenes soltadas en la zona de carga.
    zonaArchivos.addEventListener('drop', function (evento) {
        agregarReferencias(evento.dataTransfer.files);
    });
    // Limpiamos los errores del formulario al editar sus campos, excepto las imágenes.
    form.addEventListener('input', function (evento) {
        if (evento.target.id && evento.target.id !== 'referencias-visuales') {
            limpiarError(evento.target.id);
            mensaje.textContent = '';
        }
    });
    form.addEventListener('change', function (evento) {
        if (evento.target.id && evento.target.id !== 'referencias-visuales') {
            limpiarError(evento.target.id);
            mensaje.textContent = '';
        }
    });

    // Interceptamos el envío del formulario para validarlo y registrarlo con JavaScript.
    form.addEventListener('submit', function (evento) {
        evento.preventDefault();

        // Bloqueamos otro envío mientras se guarda la solicitud o si ya fue registrada.
        if (enviando || enviada) {
            return;
        }
        mensaje.textContent = '';
        // Interrumpimos el registro si los datos no son válidos.
        if (!validarFormulario()) {
            return;
        }

        // Capturamos los datos y archivos seleccionados antes de iniciar el guardado.
        const solicitud = copiarSolicitud();
        const archivos = referencias.map(function (referencia) { return referencia.archivo; });
        actualizarControlEnvio(true);
        enviarSolicitud(solicitud, archivos);
    });
    // Liberamos las URL temporales de las imágenes al salir de la página.
    window.addEventListener('pagehide', function () {
        referencias.forEach(function (referencia) { URL.revokeObjectURL(referencia.url); });
    });
    // Calculamos el precio inicial y configuramos la justificación de urgencia.
    calcularEstimacion();
    actualizarPrioridad();
}
// Iniciamos el formulario cuando el DOM del HTML está listo.
document.addEventListener('DOMContentLoaded', iniciarPersonaliza);