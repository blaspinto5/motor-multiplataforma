// Node 24. Ejecuta la simulación del HTML con el DOM y la GPU simulados.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, 'VADO-Legiones-II.html'), 'utf8');
const source = html.split('<script>')[1].split('</script>')[0];
const controls = {};
const gpu = new Proxy({
  getShaderParameter: () => true,
  getProgramParameter: () => true,
  uniform3f: (_, ...values) => assert(values.every(Number.isFinite)),
  drawArraysInstanced: (_, offset, vertices, copies) => {
    assert(vertices > 0 && vertices % 3 === 0);
    assert(copies > 0 && copies <= 4096);
  }
}, {get: (obj,key) => obj[key] || (() => {})});
const document = {getElementById: id => controls[id] ??= {
  style: {}, value: id === 'size' ? 1024 : 1, getContext: () => gpu
}};
let onkeydown, onkeyup, onresize, onblur;
const window = {}, innerWidth = 1366, innerHeight = 768, requestAnimationFrame = () => {};
eval(source + `
for (const n of [256,1024,2048,4096]) {
  $('size').value = n;
  reset();
  assert.deepEqual(counts,[n/2,n/2]);
  assert.equal(clamp(3,0,5),3);
  for (let m=0;m<4;m++) {
    camera(m);
    draw(0);
    assert.equal(tx,m===2?focus.x:0);
    assert(calls<=8);
  }
  assert.equal(draw(0),false);
  assert(visible<=n);
  toggle();
  let sample;
  while(running) {
    tick();
    assert(step<=7200);
    if(step===400) sample=JSON.stringify([counts,hits,falls]);
    if(step%120===0 || !running) {
      assert(army.every(a => Number.isFinite(a.x+a.z+a.ang) && a.hp>=0));
      for(const side of [0,1]) assert.equal(counts[side],army.filter(a=>a.side===side&&a.hp>0).length);
    }
  }
  assert(end && hits>0 && falls>0);
  console.log(n,'tropas',step,'pasos',hits,'impactos',falls,'derribos',counts);
  reset();
  for(let i=0;i<400;i++) tick();
  assert.equal(JSON.stringify([counts,hits,falls]),sample);
}
controls.size.value=256;
controls.quality.value=0;
reset();
controls.tour.onclick();
for(let i=0;i<60;i++) frame(last+35);
assert(rows.length>0 && autoScale<1 && cine && visible>0);
console.log('Auto y cámara de cine', autoScale, rows.length);
`);
