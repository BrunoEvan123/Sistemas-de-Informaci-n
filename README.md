<div align="center">

[![Título animado: A primera vista](https://readme-typing-svg.demolab.com?font=Courier+Prime&weight=700&size=38&duration=3200&pause=1800&color=D96184&center=true&vCenter=true&repeat=true&width=650&height=75&lines=%E2%9C%A6+A+primera+vista+%E2%9C%A6)](https://github.com/BrunoEvan123/Sistemas-de-Informaci-n)

**Hay detalles que se quedan.**

*Proyecto académico de Sistemas de Información · Ingeniería Informática*  
**Universidad Peruana Cayetano Heredia**

</div>

---

## ✦ Sobre el proyecto

**A primera vista** es un proyecto académico desarrollado a partir de un emprendimiento real de **flores eternas artesanales elaboradas con limpiapipas**. Fernanda, la emprendedora, ofrece arreglos de catálogo y pedidos personalizados, combinando creatividad, dedicación y atención directa a sus clientes.

Nuestro propósito es comprender cómo funciona su proceso de venta y proponer una experiencia web que facilite la consulta de productos y la organización de solicitudes, respetando el valor del trabajo artesanal.

> Nuestra **idea central** es usar la tecnología para **acompañar** cada detalle hecho a mano, no para reemplazarlo.

## ✦ El reto

Fernanda promociona sus productos en Instagram y atiende solicitudes por WhatsApp. Para presentar las opciones disponibles, comparte fotografías y precios manualmente; después conversa con cada cliente sobre su elección, el adelanto y la coordinación de entrega.

Este proceso implica tareas repetitivas de atención que se vuelven especialmente relevantes cuando aumentan las consultas en fechas especiales. **La oportunidad de mejora** consiste en facilitar el acceso a la información de los arreglos y ofrecer una forma más ordenada de gestionar las solicitudes.

## ✦ Nuestra propuesta

Desarrollar una aplicación web orientada a dos experiencias complementarias:

- **Para los clientes:** explorar un catálogo de flores eternas, conocer sus características y solicitar un ramo de catálogo o personalizado.
- **Para Fernanda:** consultar las solicitudes recibidas, organizarlas por fecha y dar seguimiento a su preparación y entrega.

La propuesta nace del análisis **AS-IS** (proceso actual) y **TO-BE** (proceso propuesto), y se organiza mediante **Scrum**, **Product Backlog**, **Sprint Backlog** y la definición de un **producto mínimo viable** (MVP).

### ✧ Recorrido propuesto

```text
Explorar el catálogo
         ↓
Elegir un arreglo o personalización
         ↓
Enviar la solicitud
         ↓
Revisión y confirmación por Fernanda
         ↓
Verificación del adelanto acordado
         ↓
Elaboración o preparación del ramo
         ↓
Coordinación de la entrega
```

Este recorrido describe **la experiencia que buscamos construir**, no una afirmación de que todas sus etapas ya estén disponibles en el sitio. En el proceso comercial informado por Fernanda se contempla un adelanto del **50 %** y el saldo contra entrega.

## ✦ Funcionalidades del producto

| Experiencia del cliente | Organización del emprendimiento |
| :-- | :-- |
| Explorar arreglos con fotografías y precios. | Centralizar las solicitudes recibidas. |
| Consultar detalles de cada producto. | Consultar pedidos por fecha de entrega. |
| Solicitar ramos de catálogo o personalizados. | Registrar y actualizar el estado de los pedidos. |

Estas son las **capacidades definidas para la propuesta**; su disponibilidad se verifica en el código y en las entregas del equipo.

## ✦ Tecnologías utilizadas

| Tecnología | Propósito |
| :-- | :-- |
| **HTML5** | Estructura semántica de la interfaz web. |
| **CSS3** | Presentación visual y adaptación a pantallas móviles. |
| **JavaScript** | Interacciones, validaciones y persistencia en el navegador. |
| **localStorage + JSON** | Registro de pedidos y solicitudes. |
| **IndexedDB** | Imágenes de referencia de las solicitudes personalizadas. |
| **Node.js** *(solo para pruebas)* | Ejecución de las pruebas automáticas, sin dependencias. |
| **Google Fonts · Cormorant Garamond y Plus Jakarta Sans** | Tipografía enlazada en el documento HTML. |
| **Git y GitHub** | Historial de cambios y colaboración del equipo. |

## ✦ Estructura del proyecto

```text
Sistemas-de-Informaci-n/
│
├── Trabajo_grupo/
│   ├── index.html                 # Tienda y catálogo (página de inicio)
│   ├── indice/                    # Demás pantallas
│   │   ├── producto.html          # Detalle del producto y compra directa
│   │   ├── personaliza.html       # Formulario de personalización
│   │   ├── pedidos.html           # Mis pedidos (vista del cliente)
│   │   ├── checkout.html          # Entrega y pago simulado
│   │   └── taller.html            # Espacio del taller (vista de Fernanda)
│   ├── script/
│   │   ├── app.js                 # Catálogo, persistencia compartida y pantallas del cliente
│   │   ├── personaliza.js         # Formulario, validaciones y registro de solicitudes
│   │   ├── referencias.js         # Imágenes de referencia en IndexedDB
│   │   └── taller.js              # Consulta, filtros y respuestas del taller
│   ├── styles/
│   │   ├── estilos.css            # Estilos generales
│   │   ├── personaliza.css        # Estilos del formulario de personalización
│   │   └── taller.css             # Estilos del espacio del taller
│   ├── img/                       # Fotografías de productos y referencias
│   └── pruebas/
│       └── pruebas-persistencia.js  # Pruebas automáticas (Node.js)
│
└── README.md                      # Presentación y documentación ✦
```

## ✦ Ejecución local

1. Clona el repositorio o descarga el ZIP y extráelo **manteniendo las carpetas**.
2. Abre una terminal en la carpeta `Trabajo_grupo`.
3. Inicia un servidor web local (necesario para que el almacenamiento y las imágenes de IndexedDB tengan un origen estable):

```bash
python -m http.server 8000     # o python3 -m http.server 8000
```

4. Abre `http://localhost:8000/index.html` en Chrome o Firefox actualizados.

```bash
# Clonar el repositorio del equipo
git clone https://github.com/BrunoEvan123/Sistemas-de-Informaci-n.git
```

> No abrir los archivos con `file://`: el almacenamiento del navegador puede comportarse de otro modo. No se instalan dependencias de JavaScript para ejecutar la web.

## ✦ Configuración

No hay variables de entorno, servidor ni cuentas. Los valores de negocio del prototipo están en el código:

| Parámetro | Valor | Ubicación |
| :-- | :-- | :-- |
| Clave de pedidos | `aprimeravista-pedidos-v2` (arreglo JSON) | `script/app.js` → `CLAVE_STORAGE` |
| Clave del consecutivo | `aprimeravista-ultimo-id-v1` | `script/app.js` → `CLAVE_CONSECUTIVO` |
| Base de imágenes | `apv-referencias-v1`, almacén `imagenes` | `script/referencias.js` |
| Catálogo y precios | `CATALOGO` (importes en soles, S/) | `script/app.js` |
| Estimación personalizada | S/ 25.00 + S/ 3.00 por flor; bombones S/ 8.00; jarrón S/ 12.00 | `script/personaliza.js` |
| Límites de la solicitud | 3–50 flores, hasta 5 imágenes JPG/PNG/WEBP de 10 MB | `script/personaliza.js` |

## ✦ Persistencia y calidad de datos

- **Una sola lógica de lectura/escritura:** `app.js` concentra `cargarPedidos()`, `guardarPedidos()` y `modificarPedidos()`; `personaliza.js` y `taller.js` la reutilizan (en esas páginas `app.js` se carga primero).
- **Validación al leer y escribir:** IDs enteros positivos y sin duplicar, código `APV-<ID>` coherente, campos de identificación, precios finitos no negativos, cantidad de flores y `referenciasVisuales` como arreglo cuando existe.
- **Identificadores:** `siguienteNumeroId()` usa el mayor ID existente y un consecutivo auxiliar, por lo que no reutiliza códigos tras eliminar pedidos.
- **Errores de lectura:** si el JSON es inválido o hay registros corruptos, se muestran ejemplos **solo en memoria** y no se sobrescribe el contenido guardado. Hay que respaldar o corregir ese contenido antes de registrar cambios.
- **Memoria frente a guardado:** `guardarPedidos()` devuelve `true` solo si la escritura se completó. Las acciones de catálogo, pago, eliminación y taller restauran la memoria y avisan al usuario cuando el guardado falla.
- **Imágenes:** los archivos viven en IndexedDB; en los pedidos solo se guardan metadatos (id, nombre, tipo y tamaño). Si falla el registro de la solicitud, se limpian sus imágenes.
- **Datos de ejemplo:** aparecen al primer uso; el botón «Restaurar datos de ejemplo» del taller los vuelve a guardar de forma deliberada.

## ✦ Pruebas

### Automáticas

```bash
cd Trabajo_grupo
node pruebas/pruebas-persistencia.js
```

Verifican (28 comprobaciones): inicialización, actualización, eliminación y registro tras simular una recarga; IDs sin reutilización; IDs duplicados; JSON roto o registros inválidos sin sobrescritura; fallos de escritura con restauración de memoria; y que cada página HTML enlace solo a archivos existentes. No sustituyen la revisión visual en navegador.

### Manuales en navegador

1. En **Personaliza**, enviar una solicitud válida con una imagen y anotar su código. Recargar **Mis pedidos** y **Taller**: debe aparecer una sola vez.
2. En **Taller**, pulsar «Marcar en revisión». Recargar y comprobar el nuevo estado.
3. Eliminar una solicitud «No viable» desde el taller y recargar: no debe reaparecer.
4. Crear otra solicitud: su código no debe repetir ningún registro actual ni el último consecutivo.
5. En DevTools › Application › Local Storage, **guardar una copia** de `aprimeravista-pedidos-v2` y luego reemplazarla por `{roto`. Al recargar, la aplicación no debe fallar ni sobrescribir el valor.
6. Reducir el ancho a ~390 px y revisar la navegación y el formulario.

> No borrar el almacenamiento del navegador sin una copia de seguridad.

## ✦ Versión final entregada

**Versión 1.2 · 29/11/2026.** Integra en una sola estructura el módulo de persistencia y calidad de datos (punto 5) con el formulario de personalización (punto 2) y el espacio del taller (punto 3). Los importes del prototipo se muestran en soles.

**Limitaciones conocidas:** no hay servidor, cuentas ni pasarela de pago real (el pago es una simulación); los datos viven únicamente en el navegador y origen usados, sin sincronización entre dispositivos; no se probó concurrencia entre pestañas ni recuperación ante desastres; `localStorage` e IndexedDB no sustituyen una base de datos ni un almacenamiento seguro de datos sensibles.

## ✦ Metodología y trabajo colaborativo

Somos un equipo de **cinco estudiantes de Ingeniería Informática**. Aplicamos Scrum como marco de organización académica para trabajar en incrementos, revisar resultados y ajustar nuestra propuesta a partir del aprendizaje obtenido.

Para colaborar con el código, recomendamos crear una rama para cada cambio, redactar commits descriptivos, comprobar el resultado y abrir un *pull request* para su revisión antes de integrarlo a `main`.

Por un tema de **seguridad** no incluir contraseñas, tokens, credenciales de base de datos ni información personal de clientes en este repositorio público.

Pendientes del equipo: la revisión del contenido comercial del catálogo (descripciones y precios definitivos de las flores de limpiapipas), la política de privacidad y la verificación visual final de los módulos de adelanto y pedido.

---

<div align="center">

**✦ A primera vista ✦**  
*Un pequeño gesto. Un recuerdo para siempre.*

</div>
