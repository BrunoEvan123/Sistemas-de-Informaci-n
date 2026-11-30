# Evidencias de la verificación integrada

**Serie definitiva.** 65 casos en Chromium, 61 superados y cuatro fallidos. Las 28 comprobaciones complementarias de Node.js se ejecutaron por separado y pasaron. La fecha, el agente de usuario y el tamaño de la ventana están en entorno.json. El informe conserva las ocho figuras anteriores de Isabel en su apartado 7.3. Aquí se incluyen las diez capturas nuevas.

| Archivo | Qué permite revisar |
|---|---|
| matriz-pruebas.csv y casos.json | Entrada, criterio, resultado y estado por caso. El CSV diferencia las comprobaciones no ejecutadas. |
| matriz-cumplimiento.csv | Matriz de seis columnas correspondiente al apartado 5.3. |
| persistencia.json | Dos instantáneas del mismo pedido y huellas del archivo original y del recuperado de IndexedDB. No contiene una copia de la tarjeta de pago. |
| consola.json | Mensajes de error o advertencia capturados por el controlador en las páginas instrumentadas. Incluye un error provocado de escritura. No es un volcado completo del protocolo del navegador. |
| http.txt | Accesos del servidor de ensayo. Incluye intentos preparatorios y repeticiones. La serie contabilizada se identifica por entorno.json, estado.json y casos.json. |
| pruebas-node.txt y sintaxis.txt | Ejecución de la suite integrada y verificación de sintaxis de los cinco JS. |
| inventario-integrado.csv y comparacion-individual.csv | SHA-256 de los archivos extraídos, cotejo con el ZIP y comparación de los cuatro archivos de Isabel y app.js. |
| dependencias-html.csv | Enlaces, imágenes, hojas de estilo y scripts declarados en las seis pantallas. La suite Node comprueba además recursos del catálogo generados por JS. |
| integridad-originales.csv y fuentes.txt | Huellas de las entradas y fuentes. El cotejo anterior/posterior incluye los adjuntos originales. |
| actividades-bizagi.json | Etiquetas y extremos de las transiciones extraídas del XML interno de ambos modelos BPM. |
| SHA256SUMS.txt | Huellas de los archivos de este paquete. |

## Capturas del navegador

Todas las imágenes son PNG de la ventana real, en proporción original. Los márgenes grises en la tercera captura corresponden al contenedor exterior de pruebas. El formulario dispuso de un ancho de 404 px.

| Nº | Ruta | Momento de la prueba |
|---|---|---|
| 01 | tienda/01-catalogo.png | Cuatro productos después de usar «Ver diseños». T01–T02. |
| 02 | producto/02-detalle.png | Dos unidades con dedicatoria, antes de comprar. C03. |
| 03 | personaliza/03-movil.png | Único JPG restante después de retirar cuatro referencias. P11. |
| 04 | persistencia/04-pendiente.png | APV-1047 recién registrado y filtrado por código. M01. |
| 05 | taller/05-detalle.png | Consulta de APV-1047 desde Taller con fotografía de plantilla. W01–W02. |
| 06 | pago/06-contrapropuesta.png | Alternativa antes de que el cliente acepte. W05–M02. |
| 07 | pago/07-pago.png | Checkout del diseño acordado con envío y datos ficticios. A01–A03. |
| 08 | persistencia/08-pagado.png | Mismo pedido tras el pago simulado y la recarga. A03. |
| 09 | taller/09-cierre.png | Pedido pagado en Taller, sin acciones posteriores de producción o entrega. W06–W07. |
| 10 | persistencia/10-error.png | Formulario tras el fallo controlado de escritura. El mensaje literal y los conteos de ambos almacenes figuran en D02. |

## Reproducción

1. Extraer el proyecto integrado en una carpeta nueva y conservar su estructura. Desde Trabajo_grupo, ejecutar `node pruebas/pruebas-persistencia.js`. El JS incluido en scripts/ es copia del original. Para ejecutar la suite, usar su ubicación en el proyecto, ya que resuelve rutas relativas.
2. Para repetir la serie de navegador, usar una ventana gráfica Linux con Chromium, Python 3 e ImageMagick con el comando `import` y una pantalla X11 accesible. Son herramientas externas para la auditoría. Desde esta carpeta, ejecutar `python3 scripts/servidor.py /ruta/a/Trabajo_grupo /ruta/a/salida-nueva`. La carpeta de salida debe existir.
3. Abrir `http://127.0.0.1:8766/ensayo.html` en primer plano, en un perfil dedicado de pruebas. Ese origen se reserva para QA. El controlador restablece únicamente las dos claves de pedidos y la base de imágenes del origen para que la numeración y los conteos sean reproducibles. Dejar la ventana visible, sin cubrirla ni navegar mientras se toman las imágenes.
4. Verificar que estado.json indique «Fin». El controlador registra el resultado de cada aserción en casos.json, incluso si una posterior falla. Los archivos agregados de esta entrega (CSV, inventarios e informe) se produjeron a partir de esos datos y de la revisión de los originales. Los identificadores aleatorios de los adjuntos y las fechas varían entre ejecuciones.
5. Revisar D01 en persistencia.json y D02–D04 en casos.json. D01 compara contenido y asociación después de una recarga. D02 inyecta un fallo de setItem en la copia de ensayo y comprueba la limpieza del nuevo archivo. D03 reintenta. D04 provoca un error de apertura de IndexedDB. Los errores intencionales afectan solo a la instancia de prueba.
