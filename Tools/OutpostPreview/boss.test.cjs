// Regression tests against the actual offline battle script. No browser or game state is reused.
const assert=require('node:assert/strict');
const ctx=new Proxy({
 drawImage(img,...coords){assert(img);assert(coords.every(Number.isFinite))},
 fillText(s,x,y){assert(!/NaN|undefined/.test(s));assert(Number.isFinite(x+y))}
},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const canvas={style:{},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})};
const document={querySelector:()=>canvas,images:Array.from({length:require('./textures.cjs').length},(_,idx)=>({idx}))};
function check(){
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const run=n=>{for(let i=0;i<n;i++)tick(1/60)};
 const until=pred=>{for(let i=0;i<220&&!pred();i++)tick(1/60);assert(pred(),String(pred))};
 const near=(a,b)=>assert(abs(a-b)<.001,[a,b].join(' / '));
 let e;
 growing=true;Math.random=()=>.92;
 function start(kind,who=0){
  toMenu();key('Digit'+(who+1));key(kind===8?'Digit6':'Digit7');render();
  assert.equal(checkpoint.duel,kind);assert.equal(phase,'camp');
  if(kind===10)key('KeyF');
  key('Enter');e=foes[0];assert.equal(foes.length,1);assert.equal(e.k,kind);assert(canHit(e));render();
  assert.equal(p.level,kind===8?8:12);started=true;
  Object.assign(p,{x:3,y:1});Object.assign(e,{x:0,y:1,cd:0})
 }
 for(const jobId of [0,1,2])for(const kind of [8,10]){
  start(kind,jobId);
  const xp=p.xp;key('KeyM');run(60);assert(!e.wind);key('KeyM');run(1);
  key('Escape');const wind=e.wind;run(90);near(wind,e.wind);render();key('Escape');
  e.hp=0;finishKills();recordRun();assert.equal(xp,p.xp);settleBattle(1);render();
  assert(!canContinue()&&!rematchAvailable());assert.equal(results.length,0);
  key('KeyR');assert.equal(foes.length,1);near(foes[0].max,foes[0].hp);
  assert(!hazards.length&&foes[0].tier===1);assert.equal(p.promotion,kind===10);
 }
 for(const side of [0,1]){
  toMenu();c.onpointerdown({clientX:side?1220:48,clientY:245,button:0});onpointerup({button:0});
  assert.equal(checkpoint.duel,side?10:8)
 }
 toMenu();key('KeyK');
 for(const a of [11,13]){
  gallerySelect(a,3);
  for(let row=0;row<4;row++){
   const seq=sequence();assert.equal(seq.n,8);assert.equal(seq.frames[0].cell.image,sheets[a===11?'ChiefAssault':'RegentAssault'].image);
   for(let i=0;i<8;i++){inspectCell(i);render();assert.equal(sequence().index,i)}
   key('KeyW')
  }
 }
 key('KeyC');
 console.log('PASS both buttons, three classes, pause, retry, no XP or campaign result, 64 special poses');
 for(const kind of [8,10])for(const trial of ['hit','side','dash']){
  start(kind);p.x=4;const id=kind===8?'chase':'ram';beginBossMove(e,id);
  const end=e.plan.x,dir=e.dir;render();
  if(trial==='side')p.y+=bossMoves[id].contact+.015;
  if(trial==='dash')p.dash=2;
  until(()=>!e.wind);near(e.dir,dir);assert.equal(stats.hits,trial==='hit'?1:0);
  if(trial==='hit'){assert(e.x<p.x);run(10);assert.equal(stats.hits,1)}
  else near(e.x,end)
 }
 start(8);p.x=1.22;beginBossMove(e,'chop');p.x=-1.22;until(()=>!e.wind);
 assert.equal(stats.hits,0);run(15);assert(!e.wind&&!e.link&&e.opening);
 start(8);p.x=1.28;beginBossMove(e,'chop');until(()=>e.intent==='hook');
 const facing=e.dir;p.y+=3;until(()=>!e.wind);near(e.dir,facing);assert.equal(stats.hits,1);
 for(const back of [false,true]){
  start(8);e.hp=e.max*.54;run(1);assert.equal(e.intent,'breakFlag');
  until(()=>e.intent==='fault');p.y=2.4;render();until(()=>hazards.length);assert.equal(stats.hits,0);
  assert.equal(hazards[0].kind,'split');render();
  if(back)p.y=1;
  run(44);assert.equal(stats.hits,back?0:1);assert(!hazards.length);
  assert(e.stagger&&e.cd>0)
 }
 start(8);e.tier=2;beginBossMove(e,'fault');p.y=2.6;until(()=>hazards.length);
 e.hp=0;finishKills();run(90);assert(!hazards.length&&!stats.hits);
 start(8);
 const shrine=terrain.find(o=>o.id===10);
 e.x=shrine.x-3;e.y=p.y=shrine.y;p.x=shrine.x+1.8;
 beginBossMove(e,'chase');until(()=>!e.wind);assert(e.stagger&&!stats.hits&&terrain.includes(shrine));
 console.log('PASS both swept contacts, graze, invulnerability, fixed turn limit, delayed lanes, cover and death cleanup');
 start(10);e.hp=e.max*.69;run(1);assert.equal(e.intent,'order');render();
 const points=JSON.stringify(e.salvo);p.y+=.5;until(()=>hazards.length);
 assert.equal(JSON.stringify(hazards[0].points),points);
 until(()=>e.intent==='ram');render();run(12);assert.equal(stats.hits,1);
 assert.equal(stats.duel.events.spearRain.hits,1);
 for(const id of [19,20]){
  start(10);
  const o=terrain.find(b=>b.id===id&&b.x>0),n=corners.length;
  e.x=o.x-4;e.y=p.y=o.y;p.x=o.x-1.6;
  beginBossMove(e,'ram');assert.equal(e.plan.wall,o);p.y+=1.55;render();until(()=>!e.wind);
  assert(!stats.hits);assert(e.stagger);render();
  assert.equal(blocked(o.x,o.y),id===20);assert.equal(corners.length,n-(id===19?4:0));
  assert.equal(stats.duel.statues,id===19?1:0);
  assert.equal(clear(e,{x:o.x+2,y:o.y}),id===19);
  key('KeyR');assert.equal(terrain.length,4);assert(blocked(o.x,o.y))
 }
 start(10);const sta=terrain[1];e.x=sta.x-4;e.y=p.y=sta.y;p.x=e.x+1.7;
 beginBossMove(e,'ram');until(()=>!e.wind);assert.equal(stats.hits,1);assert(terrain.includes(sta));
 for(const trial of ['open','core','gap','cover','death']){
  start(10);e.tier=2;e.hp=e.max*.34;
  if(trial==='cover'){e.x=sta.x-2;e.y=p.y=sta.y;p.x=sta.x+2}
  if(trial==='core')p.x=.5;
  run(1);assert.equal(e.tier,3);assert.equal(e.intent,'toll');
  until(()=>hazards.length===2);render();
  assert(waveRules.interval<heroStats.dashCooldown);
  if(trial==='gap'){p.x=0;p.y=4}
  if(trial==='death'){e.hp=0;finishKills()}
  for(let j=0;j<170;j++)cityHazards(1/60);
  assert.equal(stats.hits,{open:2,core:1,gap:1,cover:0,death:0}[trial],trial);
  assert(!hazards.length)
 }
 console.log('PASS volley locks, first body stops ram, statue shatters, bell survives, path rebuild, two waves and safe areas');
 for(const kind of [8,10])for(const who of [0,1,2]){
  start(kind,who);key('KeyR');started=true;
  for(let f=0;f<5400&&foes.length&&p.hp;f++){
   drive(3,f);tick(1/60);
   if(f%9===0)render();
   assert(!blocked(p.x,p.y));
   for(const enemy of foes)assert(!blocked(enemy.x,enemy.y))
  }
  assert(p.hp&&!foes.length,'duel '+kind+' class '+who);
  assert(!hazards.length&&!bolts.length&&!p.pending.length);settleBattle(1);render()
 }
 console.log('PASS all six solo fights with input-only responses and no position or progress leaks')
}
new Function('assert','document','window',require('./script.cjs')+'\n('+check.toString()+')()')(assert,document,{addEventListener(){}});
