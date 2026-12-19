// Ejecutar con Node 24 en la raíz del laboratorio. Solo para los HTML locales de confianza.
// Este arnés comprueba lógica sin navegador. No mide FPS ni compila GLSL.
'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
function script(file) {
  const src = readFileSync(join(__dirname, file), 'utf8');
  const code = src.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(code, file);
  return code[1];
}
const atlas = script('mundo.html');
const editor = script('index.html');
const seeds = [997, 511373, 7826, 983765];
function run(code, seed, test, store = new Map()) {
  const gl = new Proxy({
    createImageData: () => ({ data: new Uint8Array(257 * 257 * 4) })
  }, { get: (obj, key) => obj[key] || (() => true) });
  const element = () => ({
    style: {}, addEventListener() {}, getContext: () => gl,
    classList: { add() {}, toggle() {}, remove() {} }
  });
  const ids = new Map();
  const context = {
    assert, console, URLSearchParams, innerWidth: 390, innerHeight: 844,
    devicePixelRatio: 1, requestAnimationFrame() {}, setTimeout() {},
    window: element(), history: { replaceState() {} },
    location: { search: '?s=' + seed + '&play=1' },
    localStorage: {
      getItem: key => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, String(value))
    },
    document: {
      body: element(), createElement: element,
      getElementById(id) {
        if (!ids.has(id)) ids.set(id, element());
        return ids.get(id);
      }
    }
  };
  const execute = Function(...Object.keys(context), code + '\n' + test); execute(...Object.values(context));
}
// Cortar justo después de construir el grafo para ampliar el barrido sin dibujar.
const end = atlas.indexOf('function shadow(');
assert.ok(end > 0, 'Revisar el punto de extracción del grafo');
const routes = atlas.slice(0, end);
for (const seed of [...seeds, ...Array.from({ length: 80 }, (_, i) => i * 12007)]) {
  run(routes, seed, `
    assert.ok(towns.length >= 2);
    assert.equal(legs.length, towns.length - 1);
    for (const leg of legs) {
      assert.ok(leg.length >= 2);
      for (let i = 1; i < leg.length; i++) {
        const [x,z] = leg[i-1], [u,v] = leg[i];
        const n = Math.ceil(hypot(x-u,z-v)*2);
        let prevY = floorAt(x,z);
        for (let j=1;j<=n;j++) {
          const X=mix(x,u,j/n), Z=mix(z,v,j/n), y=floorAt(X,Z);
          assert.ok(y>=.05 && abs(y-prevY)<=.56, 'Desnivel o agua en '+worldID);
          assert.ok(!obstacles.some(b=>hypot(X-b.x,Z-b.z)<b.r), 'Obstáculo en '+worldID);
          prevY=y;
        }
      }
    }
  `);
}
console.log('84 semillas con rutas válidas');
for (const seed of seeds) {
  const save = new Map();
  run(atlas, seed, `
    assert.ok(walking);
    frame(16);
    for (let i=0; i<tracks.length; i++) {
      $('guide').onclick();
      for (let j=0; j<4000 && guide; j++) follow(.065);
      assert.ok(arrived(), 'Entrega '+i+' en '+worldID);
      $('guide').onclick();
      assert.equal(Number(localStorage.getItem(saveKey)), i+1);
    }
    assert.ok(finished);
    console.log({worldID, plazas:towns.length, casas:homes.length,
      puentes:bridges.length, arboles:trees.length, vertices:count, entregas:tracks.length});
  `, save);
  run(atlas, seed, `
    assert.ok(finished);
    $('guide').onclick();
    assert.ok(!finished && dayTrip===0);
  `, save);
  run(editor, seed, `
    $('build').onclick();
    const {x,z}=parcel, initial=ground(x,z);
    assert.ok(proposal.ok);
    $('mode').onclick();
    proposal=plan(x,z);
    assert.ok(proposal.ok);
    $('apply').onclick();
    assert.ok(ground(x,z)<initial);
    choose('Restaurar'); proposal=plan(x,z); $('apply').onclick();
    assert.equal(ground(x,z),initial);
    $('mode').onclick(); $('plot').onclick(); $('apply').onclick();
    const id=state.units.length-1, demoUnit=state.units[id];
    assert.ok(!plan(x,z).ok);
    choose('Techo'); assert.ok(!plan(x,z,{id,k:-1}).ok);
    for (const k of [0,1]) {
      choose('Muro'); proposal=plan(...edge(demoUnit,k),{id,k:-1}); $('apply').onclick();
    }
    choose('Techo'); proposal=plan(x,z,{id,k:-1}); $('apply').onclick();
    assert.ok(demoUnit.roof);
    choose('Quitar'); proposal=plan(x,z,{id,k:0}); $('apply').onclick();
    assert.ok(!demoUnit.roof);
    $('undo').onclick(); assert.ok(state.units[id].roof);
  `, save);
  run(editor, seed, `
    assert.ok(state.units.at(-1).roof);
    assert.equal(state.units.length,cabins.length+1);
  `, save);
}
console.log('Correo, reinicio, obra y recarga correctos en las cuatro semillas de control');
