// Ejecutar: node pruebas-persistencia.js (no requiere dependencias).
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const codigo = fs.readFileSync(require('node:path').join(__dirname, 'app.js'), 'utf8');
function entorno(datos, fallaEscritura = false) {
  const almacen = new Map(datos || []);
  const almacenamiento = {
    getItem: k => almacen.has(k) ? almacen.get(k) : null,
    setItem(k, v) { if (fallaEscritura) throw Error('Cuota de almacenamiento'); almacen.set(k, String(v)); },
    removeItem: k => almacen.delete(k)
  };
  const contexto = vm.createContext({
    localStorage: almacenamiento, structuredClone, console, Intl, URLSearchParams,
    document: {querySelector: () => null, addEventListener: () => {}},
  });
  vm.runInContext(codigo, contexto);
  return { contexto, almacen, ejecutar: expresion => vm.runInContext(expresion, contexto) };
}
const clave = 'aprimeravista-pedidos-v2';
const a = entorno();
assert.equal(a.ejecutar('pedidos.length'), 3);
assert.equal(a.ejecutar('siguienteNumeroId()'), 1045);
assert.equal(a.ejecutar("modificarPedidos(() => { pedidos[0].estado = 'Revisado'; })"), true);
assert.equal(entorno(a.almacen).ejecutar('pedidos[0].estado'), 'Revisado');
assert.equal(a.ejecutar('modificarPedidos(() => { pedidos.splice(0, 1); })'), true);
assert.equal(entorno(a.almacen).ejecutar('pedidos.length'), 2);
assert.equal(a.ejecutar('siguienteNumeroId()'), 1045);
const b = entorno(a.almacen, true);
assert.equal(b.ejecutar("modificarPedidos(() => { pedidos[0].estado = 'NO GUARDADO'; })"), false);
assert.notEqual(b.ejecutar('pedidos[0].estado'), 'NO GUARDADO');
const corrupto = entorno([[clave, '{json roto']]);
assert.equal(corrupto.ejecutar('pedidos.length'), 3);
assert.equal(corrupto.almacen.get(clave), '{json roto');
const duplicados = JSON.parse(a.almacen.get(clave));
duplicados.push({...duplicados[0]});
const c = entorno([[clave, JSON.stringify(duplicados)]]);
assert.equal(c.ejecutar('pedidos.length'), 3);
assert.equal(c.almacen.get(clave), JSON.stringify(duplicados));
assert.equal(c.ejecutar('guardarPedidos()'), false); // protege contra sobrescritura de datos corruptos
console.log('OK: lectura, registro/actualización, eliminación, recarga, IDs, JSON incorrecto, duplicados y reversión ante fallo.');
