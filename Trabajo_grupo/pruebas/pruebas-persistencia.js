// Pruebas de persistencia, calidad de datos e integridad de rutas.
// Ejecutar desde Trabajo_grupo:  node pruebas/pruebas-persistencia.js
// No requiere dependencias ni navegador (usa node:vm y un localStorage simulado).
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

const RAIZ = path.join(__dirname, '..');
const codigoApp = fs.readFileSync(path.join(RAIZ, 'script', 'app.js'), 'utf8');
const CLAVE = 'aprimeravista-pedidos-v2';
const CLAVE_ID = 'aprimeravista-ultimo-id-v1';

let total = 0;
function prueba(nombre, fn) {
  try { fn(); total++; console.log('  ✔', nombre); }
  catch (e) { console.error('  ✘', nombre, '\n   ', e.message); process.exitCode = 1; }
}

// Simula una carga de página: nuevo contexto de app.js sobre el mismo "navegador" (Map).
function entorno(datos, fallaEscritura = false) {
  const almacen = new Map(datos || []);
  let falla = fallaEscritura;
  const almacenamiento = {
    getItem: k => (almacen.has(k) ? almacen.get(k) : null),
    setItem(k, v) { if (falla) throw Error('Cuota de almacenamiento'); almacen.set(k, String(v)); },
    removeItem: k => almacen.delete(k)
  };
  const contexto = vm.createContext({
    localStorage: almacenamiento, structuredClone, console, Intl, URLSearchParams,
    window: { location: { pathname: '/index.html', search: '' } },
    document: { querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {} }
  });
  vm.runInContext(codigoApp, contexto);
  return { almacen, ejecutar: expr => vm.runInContext(expr, contexto), fallar: valor => { falla = valor; } };
}
const silencio = fn => { const e = console.error; console.error = () => {}; try { return fn(); } finally { console.error = e; } };

console.log('\n1. Lectura y escritura (localStorage + JSON)');
const a = entorno();
prueba('Inicialización: carga 3 ejemplos y los guarda', () => {
  assert.equal(a.ejecutar('pedidos.length'), 3);
  assert.equal(JSON.parse(a.almacen.get(CLAVE)).length, 3);
});
prueba('Actualización persiste tras una nueva carga', () => {
  assert.equal(a.ejecutar("modificarPedidos(() => { pedidos[0].estado = 'En revisión'; })"), true);
  assert.equal(entorno(a.almacen).ejecutar('pedidos[0].estado'), 'En revisión');
});
prueba('Eliminación persiste tras una nueva carga', () => {
  assert.equal(a.ejecutar('modificarPedidos(() => { pedidos.splice(0, 1); })'), true);
  assert.equal(entorno(a.almacen).ejecutar('pedidos.length'), 2);
});
prueba('Registro nuevo persiste tras una nueva carga', () => {
  const id = a.ejecutar('siguienteNumeroId()');
  const js = `modificarPedidos(() => pedidos.unshift({id:${id},codigo:'APV-${id}',tipo:'Personalizado',titulo:'T',nombre:'N',estado:'Pendiente de revisión',precioEstimado:50,precioFinal:50,numFlores:5}))`;
  assert.equal(a.ejecutar(js), true);
  const b = entorno(a.almacen);
  assert.equal(b.ejecutar('pedidos.length'), 3);
  assert.equal(b.ejecutar(`pedidos.filter(p => p.id === ${id}).length`), 1);
});

console.log('\n2. Identificadores');
prueba('El nuevo ID no se reutiliza tras eliminar el último pedido', () => {
  const x = entorno();
  const id1 = x.ejecutar('siguienteNumeroId()');
  x.ejecutar(`modificarPedidos(() => pedidos.unshift({id:${id1},codigo:'APV-${id1}',tipo:'t',titulo:'t',nombre:'n',estado:'e',precioEstimado:1,precioFinal:1,numFlores:3}))`);
  x.ejecutar(`modificarPedidos(() => { pedidos = pedidos.filter(p => p.id !== ${id1}); })`);
  assert.ok(Number(x.almacen.get(CLAVE_ID)) >= id1);
  assert.ok(entorno(x.almacen).ejecutar('siguienteNumeroId()') > id1);
});
prueba('IDs duplicados se detectan y no se sobrescriben', () => {
  const dup = JSON.parse(a.almacen.get(CLAVE)); dup.push({ ...dup[0] });
  const c = silencio(() => entorno([[CLAVE, JSON.stringify(dup)]]));
  assert.equal(c.ejecutar('pedidos.length'), 3);
  assert.equal(c.almacen.get(CLAVE), JSON.stringify(dup));
  assert.equal(silencio(() => c.ejecutar('guardarPedidos()')), false);
});

console.log('\n3. Calidad de datos (estructura de los registros)');
const base = () => JSON.parse(entorno().almacen.get(CLAVE))[0];
const invalidos = {
  'precio negativo': p => { p.precioFinal = -1; },
  'precio no numérico': p => { p.precioEstimado = 'abc'; },
  'código distinto del ID': p => { p.codigo = 'APV-9999'; },
  'ID no entero': p => { p.id = 1.5; },
  'campo esencial vacío': p => { p.nombre = '  '; },
  'cantidad de flores inválida': p => { p.numFlores = 'muchas'; },
  'cantidad de flores decimal': p => { p.numFlores = 2.5; },
  'referenciasVisuales no es arreglo': p => { p.referenciasVisuales = 'x'; }
};
for (const [nombre, mutar] of Object.entries(invalidos)) {
  prueba(`Rechaza ${nombre}`, () => {
    const p = base(); mutar(p);
    const e = silencio(() => entorno([[CLAVE, JSON.stringify([p])]]));
    assert.equal(e.ejecutar('pedidos.length'), 3);                 // ejemplos solo en memoria
    assert.equal(e.almacen.get(CLAVE), JSON.stringify([p]));       // no se sobrescribe
    assert.equal(silencio(() => e.ejecutar('guardarPedidos()')), false);
  });
}
prueba('JSON roto: no se interrumpe la carga ni se sobrescribe', () => {
  const e = silencio(() => entorno([[CLAVE, '{json roto']]));
  assert.equal(e.ejecutar('pedidos.length'), 3);
  assert.equal(e.almacen.get(CLAVE), '{json roto');
});
prueba('JSON que no es arreglo se rechaza', () => {
  const e = silencio(() => entorno([[CLAVE, '{"a":1}']]));
  assert.equal(e.almacen.get(CLAVE), '{"a":1}');
});
prueba('Con datos inválidos las operaciones de interfaz no guardan ni dicen que guardaron', () => {
  const e = silencio(() => entorno([[CLAVE, '{json roto']]));
  assert.equal(silencio(() => e.ejecutar("modificarPedidos(() => { pedidos[0].estado = 'X'; })")), false);
  assert.notEqual(e.ejecutar('pedidos[0].estado'), 'X'); // memoria restaurada
  assert.equal(e.almacen.get(CLAVE), '{json roto');
});
prueba('Registro con referenciasVisuales válido se acepta', () => {
  const p = base(); p.referenciasVisuales = [{ id: 'r1', nombre: 'a.png', tipo: 'image/png', tamano: 10 }];
  const e = entorno([[CLAVE, JSON.stringify([p])]]);
  assert.equal(e.ejecutar('pedidos.length'), 1);
});

console.log('\n4. Errores de almacenamiento (memoria vs. guardado)');
prueba('Fallo de escritura: devuelve false y restaura la memoria', () => {
  const b = entorno(a.almacen, true);
  const antes = b.ejecutar('pedidos[0].estado');
  assert.equal(silencio(() => b.ejecutar("modificarPedidos(() => { pedidos[0].estado = 'NO GUARDADO'; })")), false);
  assert.equal(b.ejecutar('pedidos[0].estado'), antes);
});
prueba('Fallo de escritura al eliminar: el pedido sigue en memoria', () => {
  const b = entorno(a.almacen, true);
  const n = b.ejecutar('pedidos.length');
  assert.equal(silencio(() => b.ejecutar('modificarPedidos(() => { pedidos = []; })')), false);
  assert.equal(b.ejecutar('pedidos.length'), n);
});
prueba('Una excepción dentro de la operación revierte los cambios', () => {
  const b = entorno();
  const n = b.ejecutar('pedidos.length');
  assert.equal(silencio(() => b.ejecutar("modificarPedidos(() => { pedidos.pop(); throw new Error('x'); })")), false);
  assert.equal(b.ejecutar('pedidos.length'), n);
});

prueba('Tras un fallo de escritura, el reintento sobre el registro vigente sí se guarda', () => {
  // Flujo del pago: el fallo restaura `pedidos` con una copia, así que el reintento debe buscar el registro de nuevo.
  const b = entorno();
  const id = b.ejecutar('pedidos[0].id');
  const op = `modificarPedidos(() => { pedidos.find(p => p.id === ${id}).estado = 'Pagado'; })`;
  b.fallar(true);
  assert.equal(silencio(() => b.ejecutar(op)), false);            // 1.er intento: no se guarda
  assert.notEqual(b.ejecutar(`pedidos.find(p => p.id === ${id}).estado`), 'Pagado');
  b.fallar(false);
  assert.equal(b.ejecutar(op), true);                              // reintento: se guarda
  assert.equal(entorno(b.almacen).ejecutar(`pedidos.find(p => p.id === ${id}).estado`), 'Pagado');
});

console.log('\n5. Integridad de rutas (HTML ↔ archivos)');
const paginas = ['index.html', ...fs.readdirSync(path.join(RAIZ, 'indice')).filter(f => f.endsWith('.html')).map(f => 'indice/' + f)];
for (const pagina of paginas) {
  prueba(`${pagina}: todos sus enlaces, scripts, estilos e imágenes existen`, () => {
    const html = fs.readFileSync(path.join(RAIZ, pagina), 'utf8');
    const refs = [...html.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)].map(m => m[1]).filter(r => !/^(https?:|data:|mailto:)/.test(r));
    const faltan = refs.filter(r => !fs.existsSync(path.join(RAIZ, path.dirname(pagina), r)));
    assert.deepEqual(faltan, []);
  });
}
prueba('Las páginas que usan pedidos cargan app.js antes que sus scripts específicos', () => {
  for (const f of ['personaliza', 'taller']) {
    const html = fs.readFileSync(path.join(RAIZ, 'indice', f + '.html'), 'utf8');
    const orden = [...html.matchAll(/<script src="\.\.\/script\/([^"]+)"/g)].map(m => m[1]);
    assert.equal(orden[0], 'app.js', f);
  }
});
prueba('Las imágenes del catálogo existen', () => {
  const e = entorno();
  const rutas = JSON.parse(JSON.stringify(e.ejecutar('CATALOGO.map(p => p.imagen)')));
  for (const r of rutas) assert.ok(fs.existsSync(path.join(RAIZ, r)), r);
});

console.log(`\n${total} pruebas completadas${process.exitCode ? ' (con fallos)' : ' correctamente'}.`);
