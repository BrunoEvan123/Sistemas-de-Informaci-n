// Gestión del almacenamiento local de imágenes de referencia!
// IndexedDB guarda los archivos y localStorage conserva sus metadatos.

// Abre la base de datos de imágenes o la crea si todavía no existe.
function abrirReferencias() {
    return new Promise(function (resolve, reject) {
        const solicitud = indexedDB.open('apv-referencias-v1', 1);
        let bloqueada = false;

        // Crea el almacén de imágenes durante la creación o actualización de la base de datos.
        solicitud.onupgradeneeded = function () {
            const base = solicitud.result;
            if (!base.objectStoreNames.contains('imagenes')) {
                base.createObjectStore('imagenes', { keyPath: 'id' });
            }
        };

        // Informa al usuario si otra conexión bloquea la apertura.
        solicitud.onblocked = function () {
            bloqueada = true;
            reject(new Error('Cierra otras pestañas de la aplicación y reintenta.'));
        };

        // Informa si ocurre un error al abrir la base de datos.
        solicitud.onerror = function () {
            reject(new Error('No se pudo abrir el almacenamiento de imágenes.'));
        };
        // Obtiene la conexión cuando la apertura termina correctamente.
        solicitud.onsuccess = function () {
            const base = solicitud.result;
            // Cierra la conexión si la operación ya había sido rechazada por un bloqueo.
            if (bloqueada) {
                base.close();
                return;
            }
            // Cierra la conexión si otra operación necesita actualizar la versión.
            base.onversionchange = function () { base.close(); };
            resolve(base);
        };
    });
}

// Guarda las imágenes asociadas a una solicitud y devuelve sus metadatos.
async function guardarReferencias(pedidoId, archivos) {
    // Si no se adjuntaron imágenes, no es ocupamos abrir IndexedDB.
    if (archivos.length === 0) return [];
    const base = await abrirReferencias();
    return new Promise(function (resolve, reject) {
        const transaccion = base.transaction('imagenes', 'readwrite');
        const almacen = transaccion.objectStore('imagenes');
        const metadatos = [];
        // Devuelve los metadatos únicamente cuando termina el almacenamiento.
        transaccion.oncomplete = function () {
            base.close();
            resolve(metadatos);
        };
        // Informa si la transacción se cancela y no se guardan las imágenes.
        transaccion.onabort = function () {
            base.close();
            reject(new Error('No se pudieron guardar las imágenes. Revisa el espacio disponible.'));
        };
        try {
            // Recorre cada uno de los archivos adjuntados por el cliente.
            archivos.forEach(function (archivo) {
                // Construye los metadatos y genera un identificador único para la imagen.
                const dato = {
                    id: 'APV-' + pedidoId + '-' + crypto.randomUUID(),
                    nombre: archivo.name, tipo: archivo.type, tamano: archivo.size
                };
                // IndexedDB conserva los metadatos, el pedido asociado y el archivo real.
                almacen.add({ ...dato, pedidoId: pedidoId, imagen: archivo });
                metadatos.push(dato);
            });
        } catch (error) {
            // Cancela la transacción si ocurre un error durante el almacenamiento.
            transaccion.abort();
        }
    });
}

// Recupera las imágenes almacenadas utilizando sus metadatos.
async function recuperarReferencias(metadatos = []) {
    if (metadatos.length === 0) return [];
    const base = await abrirReferencias();
    return new Promise(function (resolve, reject) {
        // Inicia una transacción de solo lectura.
        const transaccion = base.transaction('imagenes', 'readonly');
        const resultados = [];
        // Busca cada imagen mediante su identificador.
        metadatos.forEach(function (dato, indice) {
            const solicitud = transaccion.objectStore('imagenes').get(dato.id);
            // Conserva el orden original y devuelve null si la imagen no existe.
            solicitud.onsuccess = function () { resultados[indice] = solicitud.result || null; };
        });
        // Devuelve los registros recuperados al finalizar la consulta.
        transaccion.oncomplete = function () { base.close(); resolve(resultados); };
        transaccion.onabort = function () { base.close(); reject(new Error('No se pudieron recuperar las imágenes.')); };
    });
}

// Elimina las imágenes almacenadas mediante sus identificadores.
// Also permite limpiar las imágenes subidas cuando el registro de una solicitud falla.
async function eliminarReferencias(metadatos = []) {
    // Si no existen referencias, no hay archivos que eliminar.
    if (metadatos.length === 0) return;
    const base = await abrirReferencias();
    return new Promise(function (resolve, reject) {

        // Inicia una transacción con permisos de escritura para eliminar registros.
        const transaccion = base.transaction('imagenes', 'readwrite');
        // Elimina cada imagen asociada utilizando su identificador.
        metadatos.forEach(function (dato) { transaccion.objectStore('imagenes').delete(dato.id); });
        // La eliminación terminó correctamente.
        transaccion.oncomplete = function () { base.close(); resolve(); };
        transaccion.onabort = function () { base.close(); reject(new Error('No se pudieron eliminar las imágenes.')); };
    });
}