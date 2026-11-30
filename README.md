<div align="center">

[![✦ A primera vista ✦](https://readme-typing-svg.demolab.com?font=Courier+Prime&weight=700&size=38&duration=3200&pause=1800&color=D96184&center=true&vCenter=true&repeat=true&width=650&height=75&lines=%E2%9C%A6+A+primera+vista+%E2%9C%A6)](https://github.com/BrunoEvan123/Sistemas-de-Informaci-n)

**Hay detalles que se quedan.**

*Proyecto académico de Sistemas de Información · Ingeniería Informática · 2026-II*  
**Universidad Peruana Cayetano Heredia**

[Prototipo en Figma](https://www.figma.com/design/hHKelwXbvTBBjPQDxJggPw/Eternotas-Eternitas?node-id=0-1) · [Ejecución local](#ejecucion-local) · [Pruebas](#pruebas)

</div>

---

## ✦ Sobre el proyecto

**A primera vista** nace del trabajo de Fernanda, quien elabora flores de limpiapipas y vende arreglos de catálogo y ramos personalizados. En su proceso actual, muestra sus diseños en Instagram y atiende por WhatsApp. Allí comparte fotos y precios, acuerda los detalles del regalo y coordina la entrega. En fechas especiales, cada nueva consulta puede exigir volver a reunir la misma información.

El prototipo reúne el catálogo, la idea del cliente y la respuesta del taller. Un código de pedido permite volver a la solicitud y reconocer qué diseño, fecha e importe se acordaron.

## ✦ Dos formas de pedir flores

**Un arreglo de catálogo.** El cliente filtra los diseños en la tienda, abre la ficha de un producto, elige cuántos arreglos desea y puede añadir una dedicatoria. Al comprar, se registra un pedido **Confirmado** y se abre la pantalla de entrega y pago simulado.

**Un ramo personalizado.** El cliente describe su idea, elige flores, paleta y complementos, y puede adjuntar imágenes. Al enviarla, recibe un código y la solicitud aparece en **Mis pedidos** como **Pendiente de revisión**. Desde **Taller**, Fernanda puede confirmar el diseño, solicitar cambios, presentar una contrapropuesta o declarar la solicitud no viable. Si hay contrapropuesta, el cliente puede aceptarla desde Mis pedidos y continuar al pago.

En el **AS-IS**, Fernanda solicita un adelanto del **50 %** y cobra el saldo contra entrega. El **TO-BE** propone el pago del **100 %** una vez acordadas las condiciones. En el prototipo, la pantalla de pago **simula el cobro del total acordado más el envío** y registra el estado **Pagado**. La elaboración, el despacho y la entrega forman parte del TO-BE y quedan fuera del seguimiento implementado.

## ✦ Pantallas del prototipo

| Pantalla | Qué se puede hacer |
| :-- | :-- |
| [Tienda](Trabajo_grupo/index.html) | Explorar cuatro diseños con fotos y precios. Filtrar por ramos, cajas o pequeños detalles. |
| [Detalle del producto](Trabajo_grupo/indice/producto.html) | Consultar el arreglo, indicar la cantidad, escribir una dedicatoria opcional y pasar a la compra. |
| [Personaliza](Trabajo_grupo/indice/personaliza.html) | Solicitar de 3 a 50 flores, elegir paleta y complementos, ver la estimación y adjuntar referencias. El formulario valida el contacto, la fecha, el consentimiento y la justificación de urgencia. |
| [Espacio del taller](Trabajo_grupo/indice/taller.html) | Buscar, filtrar y ordenar solicitudes, ver su detalle y registrar la respuesta en el historial. |
| [Mis pedidos](Trabajo_grupo/indice/pedidos.html) | Buscar el código, consultar el estado y el mensaje del taller, aceptar una contrapropuesta y acceder al pago de un pedido confirmado. |
| [Entrega y pago](Trabajo_grupo/indice/checkout.html) | Completar los datos de entrega, ver el desglose con envío y registrar un pago de demostración. |

### ✧ Cuánto muestra el estimador

Los importes son **referenciales y están expresados en soles**. El ramo personalizado parte de S/ 25.00 más S/ 3.00 por flor. Los bombones suman S/ 8.00 y el jarrón S/ 12.00. La tarjeta con dedicatoria aparece seleccionada inicialmente, se puede retirar y es gratuita. El envío se calcula aparte en la pantalla de pago.

Por ejemplo, **18 flores cuestan S/ 79.00** antes del envío. Con bombones, la estimación sube a **S/ 87.00**. Marcar o desmarcar la tarjeta conserva el mismo importe.

<a id="ejecucion-local"></a>

## ✦ Ejecución local

Para obtener una copia con Git, usa estos comandos.

```bash
git clone https://github.com/BrunoEvan123/Sistemas-de-Informaci-n.git
cd Sistemas-de-Informaci-n
```

Si descargaste el ZIP, extráelo y abre una terminal en la carpeta que contiene `Trabajo_grupo`. Con Python 3 instalado, inicia el servidor desde esa misma carpeta. En Windows también puedes usar `py -m http.server 8000`.

```bash
cd Trabajo_grupo
python3 -m http.server 8000
```

Abre [la tienda en tu navegador](http://localhost:8000/index.html). La aplicación utiliza HTML, CSS y JavaScript nativo y se ejecuta sin instalar paquetes. Para recorrer las vistas de cliente y taller con los mismos pedidos, utiliza el mismo perfil de navegador y la misma dirección, incluido el puerto. Usa datos ficticios durante la demostración.

## ✦ Cómo está organizado el repositorio

| Ruta | Contenido |
| :-- | :-- |
| [Trabajo_grupo/index.html](Trabajo_grupo/index.html) | Punto de entrada a la tienda. |
| [Trabajo_grupo/indice/](Trabajo_grupo/indice/) | Las otras cinco pantallas del prototipo. |
| [script/app.js](Trabajo_grupo/script/app.js) | Catálogo, identificadores, persistencia compartida y lógica de tienda, producto, pedidos y pago. |
| [script/personaliza.js](Trabajo_grupo/script/personaliza.js) | Validación del formulario, estimación y registro de la solicitud personalizada. |
| [script/referencias.js](Trabajo_grupo/script/referencias.js) | Guardado, recuperación y eliminación de imágenes en IndexedDB. |
| [script/taller.js](Trabajo_grupo/script/taller.js) | Bandeja del taller, filtros, respuestas e historial. |
| [Trabajo_grupo/styles/](Trabajo_grupo/styles/) | Estilos compartidos y específicos de Personaliza y Taller. La interfaz utiliza Cormorant Garamond y Plus Jakarta Sans. |
| [Trabajo_grupo/img/](Trabajo_grupo/img/) | Fotografías y recursos visuales distribuidos con el proyecto. |
| [Trabajo_grupo/pruebas/](Trabajo_grupo/pruebas/) | Suite de persistencia y comprobación de rutas, ejecutable con Node.js. |

## ✦ Qué se conserva al recargar

| Almacenamiento | Contenido |
| :-- | :-- |
| localStorage · `aprimeravista-pedidos-v2` | Pedidos en JSON con su código, estado, importes y, cuando corresponde, los metadatos de sus referencias visuales. |
| localStorage · `aprimeravista-ultimo-id-v1` | Último consecutivo utilizado para generar códigos como `APV-1042`. |
| IndexedDB · `apv-referencias-v1` → `imagenes` | Archivos adjuntos. Personaliza admite hasta cinco imágenes JPG, PNG o WEBP de hasta 10 MB cada una y permite previsualizarlas o retirarlas antes de enviar. |

Si los pedidos guardados contienen JSON inválido o registros inconsistentes, la aplicación muestra ejemplos en memoria y protege el contenido original frente a nuevas escrituras. Si falla el guardado de una solicitud personalizada después de almacenar sus imágenes, el formulario intenta retirarlas e informa del error.

Los registros pertenecen al navegador y al origen web donde se generan. El prototipo funciona sin autenticación, autorización por roles, sincronización entre dispositivos ni pasarela bancaria. Las referencias visuales se conservan en IndexedDB y Taller muestra una imagen representativa para las solicitudes personalizadas. El contenido comercial y los importes tienen carácter demostrativo.

<a id="pruebas"></a>

## ✦ Pruebas

Con Node.js instalado, abre una segunda terminal en la raíz del repositorio y ejecuta la suite incluida.

```bash
cd Trabajo_grupo
node pruebas/pruebas-persistencia.js
```

**Suite de Node.js.** La auditoría del commit `4830eff` registró 28 comprobaciones aprobadas. La suite de `bff5571` amplía la cobertura a 30 comprobaciones, todas aprobadas en la verificación de esa versión. La suite verifica la carga, actualización y eliminación de pedidos, el consecutivo, los registros inválidos, los fallos de escritura, el orden de carga de los scripts y las rutas de los recursos. [Ver las pruebas](Trabajo_grupo/pruebas/pruebas-persistencia.js).

**Pruebas funcionales en Chromium.** En `4830eff` se ejecutaron 65 casos mediante el guion de auditoría en navegador. Se aprobaron 61 y fallaron 4. Los fallos correspondieron a la aceptación de una cantidad decimal en Producto, la apertura de adjuntos en Taller, el seguimiento posterior al pago y el botón de pago habilitado al reabrir un pedido pagado. La versión `bff5571` corrige la validación de cantidades al registrar pedidos de catálogo. Los resultados de la serie corresponden al código evaluado en `4830eff`. [Matriz y procedimiento de pruebas](Evidencias_Pruebas/LEEME.md).

### ✧ Recorrido para una demostración en navegador

1. En **Personaliza**, prepara un ramo de 18 flores. Alterna la tarjeta y añade bombones para comprobar los dos importes del ejemplo.
2. Adjunta una imagen ficticia, completa el formulario y envíalo. Anota el código en **Mis pedidos**. Recarga y busca el mismo código en **Taller**.
3. Desde **Taller**, envía una contrapropuesta con un cambio de precio, fecha o paleta. En **Mis pedidos**, revisa el cambio, acepta el acuerdo y completa el pago con datos ficticios. Comprueba que el mismo pedido aparece como **Pagado**.
4. Para revisar la imagen guardada después de recargar, abre las herramientas de desarrollo del navegador y compara el identificador de la referencia en el JSON del pedido con el registro en IndexedDB.

## ✦ Equipo y versión integrada

Cinco estudiantes de Ingeniería Informática desarrollamos el proyecto a partir del análisis AS-IS y TO-BE, con Figma como referencia de diseño y Scrum como marco de trabajo académico.

| Integrante | Aporte principal |
| :-- | :-- |
| Bruno Félix Agustín Evangelista Noreña | Tienda, catálogo y detalle del producto. |
| Isabel Antonella Padilla Romero | Personalización y registro de solicitudes. |
| Zulema Yamile Vega Cuzcano | Espacio del taller y seguimiento de solicitudes. |
| Daniel Fabrizio Oliva Moscoso | Entrega, pago simulado y gestión de pedidos. |
| Martha Sofía Medina Rojas | Persistencia, calidad de datos e integración grupal. |

La serie integrada de navegador corresponde al [commit `4830eff`](https://github.com/BrunoEvan123/Sistemas-de-Informaci-n/commit/4830eff78714d671362ba18ab1e33866231e62c5). La revisión de entrega documenta el código de [`bff5571`](https://github.com/BrunoEvan123/Sistemas-de-Informaci-n/commit/bff55719d08e5f55fdf03b0da602ed5eae906f1e), que incorpora las evidencias y actualiza las validaciones y el reintento de guardado del pago simulado.

## ✦ Declaración de uso de inteligencia artificial

Como equipo declaramos el uso de ChatGPT y ChatGPT Work, desarrollados por OpenAI, como herramientas de apoyar el análisis, la implementación, la revisión del código, las pruebas y la documentación técnica. Como equipo, asumimos la responsabilidad académica por las decisiones y el contenido presentado.

---

<div align="center">

**✦ A primera vista ✦**  
*Un pequeño gesto. Un recuerdo para siempre.*

</div>
