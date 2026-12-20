'use strict';
// Ejecutar con Node 24 en una copia de confianza. No instala dependencias.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {performance} = require('node:perf_hooks');
const html = fs.readFileSync(path.join(__dirname, process.argv.includes('--base')?'cordillera.html':'VADO-Impacto.html'),'utf8');
const code = html.split('<script>')[1].split('</script>')[0];
const start = 'ready=true;requestAnimationFrame(frame);';
assert.equal(code.split(start).length,2,'Revisar el punto de arranque');
const bench=process.argv.includes("--medir");

function exercise(){
  const run = n => { for(let i=0;i<n;i++)step(1/120); };
  if(bench){
    assert.ok(war)
    resume();last=0;frame(20)
    function sample(fn,count){
      const times=[]
      for(let j=-3;j<count;j++){
        const begin=performance.now();fn()
        if(j>=0)times.push(performance.now()-begin)
      }
      times.sort((a,b)=>a-b)
      return times[count>>1].toFixed(2)
    }
    for(const size of [72,36,12]){
      walkers=walkers.slice(0,size)
      console.log(size,'actor ms',sample(()=>actor(100),18),'dos pasos ms',sample(()=>run(2),24))
    }
    return
  }
  if(scenario==='cadena'||scenario==='grupo'){
    resume()
    if(scenario==='cadena'){
      const [a,b]=walkers.slice(36,38)
      a.a=b.a=0;a.b=12;b.b=10.7
      const hp0=b.health
      shove(a,0,-1,13,true);run(34)
      assert.ok(transfers>=1 && b.rig && a.rig)
      assert.equal(b.health,hp0)
      console.log('Caídas',impacts,'transferencias',transfers)
    }else{
      for(let i=0;i<12;i++){
        const n=walkers[36+i];n.a=.45*(i%4);n.b=12+.45*Math.floor(i/4)
        collapse(n,0,-1,8)
      }
      assert.equal(activeBodies().length,8)
      for(let i=0;i<220;i++){
        run(1);assert.ok(activeBodies().length<=8)
        for(const n of activeBodies())for(const p of n.rig.points)
          assert.ok(p.every(v=>Number.isFinite(v)&&Math.abs(v)<100))
        if(i%30===0)actor(i)
      }
      assert.equal(peakBodies,8)
      console.log('Máximo simultáneo',peakBodies,'transferencias',transfers)
    }
    actor(80);return
  }
  if(war){
    resume();last=0;frame(20);assert.equal(walkers.length,72)
    assert.ok(!blocked(x,z));assert.ok(vc>0)
    command();assert.equal(order,1);command();assert.equal(order,2);command()
    run(120*23);assert.equal(walkers.length,96)
    assert.ok(loss[0]+loss[1]>0)
    const enemy=walkers.find(n=>n.side&&!n.dead&&!n.rig&&!(n.getup>0))
    if(enemy){x=enemy.a;z=enemy.b+1.2;face=0;y=floorY(x,z);enemy.fall=0
      const before=enemy.health;contact({reach:2.2,area:true})
      assert.ok(enemy.health<before)}
    toggle();frame(50);assert.equal(walk,false);toggle()
    for(let j=0;j<160&&!done;j++)run(120)
    assert.ok(done);console.log('Batalla',worldID,done,elapsed,points,loss);return
  }
  resume();last=0;frame(20);
  const signature = plan => JSON.stringify([plan.roads,plan.squares.map(s=>s.p),plan.plots.map(q=>q.p)]);
  assert.equal(signature(town),signature(planTown(worldID)));
  assert.ok(!blocked(x,z) && Number.isFinite(y),'Aparición');
  assert.equal(spans.reduce((sum,s)=>sum+s[1],0),vc,'Cobertura de sectores');
  assert.ok(visibleCount>0 && visibleCount<=vc);
  console.log('Semilla', worldID, 'parcelas', town.plots.length, 'vértices enviados',visibleCount,'de',vc);
  for(const q of town.plots.filter(p=>p.use!=='Huertas')){
    x=q.door[0]+q.f[0]; z=q.door[1]+q.f[1];
    assert.equal(options()?.[0],'door');
    assert.ok(blocked(...q.door));
    assert.ok(Math.abs(floorY(...q.door)-q.rise-1.855)<.02,'Umbral desalineado');
    useAction();assert.ok(!blocked(...q.door));useAction();
  }
  resetPlayer();goal=0;keys.add('KeyW');run(720);
  assert.equal(options()?.[0],'gate');useAction();run(580);
  assert.ok(z<22 && gateOpen);keys.clear();
  if(worldID===998){
    resetPlayer();useAction();assert.equal(camp.hand,2)
    z=30;useAction();assert.equal(camp.built,2)
    command();abierto=false;run(120*10);assert.equal(camp.built,2);assert.deepEqual([...camp.crew].join(','),'2,2')
    const snap=JSON.parse(localStorage.getItem(bookKey));assert.ok(validCamp(snap))
    camp=snap;abierto=true;run(120*60)
    assert.equal(camp.built,12);assert.equal(camp.stock,0);assert.ok(validCamp(camp))
    const n=walkers.find(n=>n.worker===0)
    assert.ok(!tell(n,camp.mem[0][0]));console.log('Obra, parada, copia, reanudación y memoria OK')
  }
  if(worldID!==998)return;
  visit();run(2);
  const n=walkers.find(w=>w.guard);
  takeHold();assert.ok(grab);run(200);
  assert.ok(n.fall>0 && !n.lift && crates.some(c=>!c.life),'Proyección contra caja');
  visit();requestMove('heavy');run(136);
  assert.ok(target.wind>0 && target.wind<.26);
  guardMove();run(33);assert.ok(perfect>0);
  requestMove('light');assert.ok(action.launch && action.contact===.118);
  run(45);assert.equal(score,2);
  visit();requestMove('heavy');run(73);guardMove();run(100);
  assert.equal(perfect,0);assert.equal(score,0,'Defensa anticipada');
  visit();requestMove('light');run(25);requestMove('light');run(40);requestMove('heavy');run(46);
  assert.ok(action.spin && score===3,'Cadena de tres');
  visit();jumpBuffer=.15;run(23);requestMove('heavy');run(35);assert.ok(action.slam && score===1);
  for(const [i,expected] of [1,2,0].entries()){
    el('quality').onclick({currentTarget:{blur(){}}});frame(1000+i*17);
    assert.equal(quality,expected);assert.equal(withEdges,expected!==2);
  }
  assert.ok(c.width*c.height<=1320000);
  const tree=trees[0];cut.add(tree.join(','));dropTree(tree);
  assert.ok(!grove.has(tree[0]*256+tree[1]));
  assert.ok(fallen.length>0);
  console.log('Patio, defensa, combo, salto, perfiles y tala OK');
}

for(const scenario of bench?['batalla']:['cadena','grupo','aldea','batalla']){
  const seed=scenario==='aldea'?'998&aldea=1':'998&batalla=1';
  const els=new Map(), noop=()=>{};
  const gl=new Proxy({FRAMEBUFFER_COMPLETE:true,bufferData(k,v){if(!bench&&v && v.length>1000)assert.ok(v.every(Number.isFinite))}},{get:(obj,k)=>obj[k]??(()=>true)});
  const document={body:{classList:{toggle:noop,add:noop}},getElementById(id){
    if(!els.has(id))els.set(id,{remove:noop,style:{},hidden:true});
    return els.get(id);
  }};
  const sandbox={scenario,bench,assert,console,performance,URLSearchParams,document,
    localStorage:{data:{},getItem(k){return this.data[k]},setItem(k,v){this.data[k]=v}},location:{search:'?s='+seed},window:{addEventListener:noop},
    c:{getContext:()=>gl},panel:{children:[{click:noop}]},bar:{children:[]},tip:{},
    innerWidth:390,innerHeight:844,devicePixelRatio:3,requestAnimationFrame:noop};
  vm.runInNewContext(code.replace(start,()=> 'ready=true;('+exercise.toString()+')();'),
    sandbox,{filename:'laboratorio.html',timeout:30000});
}
console.log('Prueba OK. DOM y WebGL simulados. Validar imagen y rendimiento aparte.');

