const textureCount=require('./textures.cjs').length;
// Menu, progression, geometry and real-frame input tests against the shipped script.
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=require('./build.cjs'),pilot=fs.readFileSync(__dirname+'/pilot.js','utf8');
let loadPage;
const seen=new Set();
const ctx=new Proxy({
 drawImage(img,...args){assert(img);assert(args.every(Number.isFinite));seen.add(img.idx)},
 fillText(s,x,y){assert(!/NaN|undefined/.test(s));assert(Number.isFinite(x+y))}
},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const canvas={style:{},getContext:()=>ctx,getBoundingClientRect:()=>({left:20,top:10,width:640,height:360})};
const document={images:Array.from({length:textureCount},(_,idx)=>({idx})),querySelector:()=>canvas};
const window={addEventListener(event,callback){if(event==='load')loadPage=callback}};
const requestAnimationFrame=()=>{};
assert.equal(html.match(/<img hidden/g).length,textureCount);
eval(html.split('<script>')[1].split('</script>')[0]+pilot+`
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
const evt=(x,y,button=0)=>({button,clientX:x/2+20,clientY:y/2+10});
const down=(...a)=>c.onpointerdown(evt(...a)),up=(...a)=>onpointerup(evt(...a));
const click=(...a)=>{down(...a);up(...a)};
const step=(n)=>{for(let i=0;i<n;i++)tick(1/60)};
loadPage();assert.equal(roundB,4);Math.random=()=>.92;
const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' vs '+b);
const waitFor=(predicate,maxTicks=180)=>{
 for(let i=0;i<maxTicks;i++){if(predicate())return;tick(1/60)}
 assert(predicate(),'timed out waiting for '+predicate)
};
key('Digit3');click(400,684);render();
assert.equal(practice,6);assert.equal(job,2);assert(!started);
const saved=results.length;
const original=foes.slice();
for(const e of original){assert(!blocked(e.x,e.y));assert.equal(e.hp,65)}
near(burstMultiplier(0),3);near(burstMultiplier(.65),3);
near(burstMultiplier((2.2+.65)/2),2.2);near(burstMultiplier(2.2),1.4);near(burstMultiplier(2.201),0);
const point=evt(640+z*(testCenter.x-camX),360-z*.41,2);
c.onpointerdown(point);onpointerup(point);
step(10);assert(p.cast>0);render();
near(p.mp,100);assert(foes.every(e=>e.hp===65));
key('Escape');const before=t;step(40);near(t,before);key('Escape');
step(10);render();near(p.mp,65);near(p.skillCD,6);assert.equal(stats.casts,1);
assert.equal(foes.length,4);assert.equal(stats.skillsHit,5);
assert.equal(stats.novaCore,1);assert.equal(stats.novaFull,1);assert.equal(stats.novaSweep,0);
for(const e of original)near(e.hp,Math.max(0,65-30*burstMultiplier(distance(testCenter,e))/1.05));
assert.equal(p.level,1);near(p.xp,0);
key('KeyT');assert.equal(roundB,3);assert.equal(practice,6);
requestSkill(testCenter);step(21);assert.equal(stats.novaFull,5);assert.equal(stats.novaSweep,1);
assert.equal(foes.length,0);assert(!canContinue());assert.equal(results.length,saved);
settleBattle(1);render();key('KeyT');assert.equal(roundB,4);
requestSkill(testCenter);step(5);key('Space');step(22);assert.equal(p.mp,100);assert(!p.skillCD&&!stats.casts);
key('KeyE');requestSkill(testCenter);step(3);p.x=-21;step(30);
assert.equal(p.mp,100);assert.equal(stats.skillsHit,0);
console.log('PASS five identical fresh targets, radial damage, MP, cooldown, pause, interrupt, range, B3 switch');
key('KeyC');key('Digit1');key('KeyE');assert.equal(practice,3);render();
function face(k){
 spar(k);const e=foes[0];started=true;
 p.x=e.x-1.5;p.y=e.y;aim=0;p.cut=0;return e
}
let e=face(3);
held=true;waitFor(()=>shieldUp(e));assert.equal(stats.blocks,0);render();
const guardHP=e.hp;
waitFor(()=>e.wind&&e.moveType==='bash');assert.equal(stats.bashes,1);assert.equal(stats.blocks,1);
near(guardHP-e.hp,20/1.1*combatRules.guardFraction);
near(e.wind,windupFor(2));render();held=false;
let hits=stats.hits;waitFor(()=>!e.wind);assert.equal(stats.hits,hits+1);assert(e.cd>1);
e=face(3);held=true;waitFor(()=>shieldUp(e));held=false;step(78);
assert.equal(stats.bashes,0);assert(!e.brace&&e.cd>0);assert(!stats.blocks);
e=face(3);held=true;waitFor(()=>shieldUp(e));held=false;
const hp=e.hp;p.x=e.x+1.15;p.cut=PI;melee();near(hp-e.hp,20/1.1);
assert.equal(stats.breaks,1);assert(!e.brace);assert(e.cd>.6);assert(!stats.bashes);
assert.equal(checkGuard(e,1,0),1);assert.equal(stats.blocks,0);
e=face(3);held=true;waitFor(()=>e.moveType==='bash');held=false;hits=stats.hits;
const old=e.dir;keys.add('KeyS');waitFor(()=>!e.wind);keys.clear();
near(e.dir,old);assert.equal(stats.hits,hits);assert(e.cd>1.3);
console.log('PASS frontal block and bash, waiting out guard, flank, locked direction and miss opening');
e=face(4);step(1);assert(e.brace);render();const initial=e.x;
waitFor(()=>e.wind);assert(e.x<initial);assert.equal(e.moveType,'heavy');
near(e.wind,combatRules.heavyWind);near(meleeShape(e).attackAngle,combatRules.heavyArc);render();
const facing=e.dir,landing=e.plan.x;
keys.add('KeyW');step(46);keys.clear();near(e.dir,facing);near(e.x,landing);
assert.equal(stats.hits,0);assert(e.cd>1.38);
e=face(5);waitFor(()=>e.follow!=null);assert.equal(stats.hits,1);
waitFor(()=>e.moveType==='second');near(e.wind,windupFor(0));render();
waitFor(()=>!e.wind);assert.equal(stats.hits,2);assert.equal(stats.returns,1);assert(e.follow==null);
e=face(5);step(1);keys.add('KeyW');waitFor(()=>!e.wind);keys.clear();assert.equal(stats.hits,0);
assert(e.cd>enemies[0].recoveryDuration);assert(e.follow==null);assert(!stats.returns);
e=face(5);waitFor(()=>e.follow!=null);p.x=e.x+.9;step(24);assert.equal(stats.returns,0);assert(!e.wind);
assert.equal(results.length,saved);
console.log('PASS heavy step, miss opening, exactly two cuts on contact, no follow after miss or flank');
for(const k of [1,3]){
 duel(k);let e=foes[0];step(1);near(e.wind,k===1?.6:.85);const lock={...e.lock},angle=e.dir;
 step(7);keys.add('KeyS');waitFor(()=>!e.wind);keys.clear();
 near(e.lock.x,lock.x);near(e.lock.y,lock.y);near(angle,e.dir);
 if(k===1)assert.equal(arrows.length,1);else assert.equal(bursts.length,1)
}
function rushing(k,side=0){
 reset();started=true;p.x=-13;p.y=side;
 const mob=makeEnemy([-14,0,k]);foes=[mob];mob.dir=0;mob.wind=.31;lockStep(mob,2.1,.31);
 return mob
}
for(const k of [0,2,4,6,7,8]){
 const mob=rushing(k);
 step(6);assert.equal(stats.hits,0);
 waitFor(()=>!mob.wind,25);
 assert.equal(stats.hits,1);assert(mob.x<p.x&&p.x-mob.x>=.47);
 step(8);assert.equal(stats.hits,1)
}
for(const side of [-.57,.57]){
 const mob=rushing(2,side);step(22);assert.equal(stats.hits,0);assert(mob.x>p.x);
}
e=rushing(2);step(7);keys.add("KeyA");key("Space");step(15);keys.clear();assert(!stats.hits);assert(e.x>p.x);
e=rushing(2);foes.push(makeEnemy([-13.3,0,0]));foes[1].cd=2;step(22);
assert(!stats.hits);assert(e.x<-13.7);
e=rushing(2);p.x=-11.32;step(22);assert.equal(stats.hits,1);
e=rushing(2);e.wind=.01;enemy(e,.02);assert.equal(stats.hits,1);assert(e.x<p.x);
console.log('PASS charge intercept, sidesteps, dash, blocker, end cone and single-frame sweep');
for(const drill of [3,4]){
 e=face(drill);held=true;
 if(drill===3)waitFor(()=>shieldUp(e));else waitFor(()=>e.moveType==='heavy'&&e.wind);
 p.hp=68;p.echo={id:'ember'};const before=e.hp;
 waitFor(()=>stats.blocks);assert.equal(e.hp,before);near(p.hp,68);assert(!e.burn?.length);
 held=false;waitFor(()=>p.push);step(11);assert(distance(p,e)>heroStats.attackRange);
}
console.log('PASS no chip, leech, or new burn on shield, and shield impact breaks sword reach');

// A body that stops a step cannot move the damage fan behind its painted apex.
reset();started=true;p.x=-11.75;
e=makeEnemy([-12,0,0]);foes=[e];e.dir=0;e.plan={x:-11.3,y:0};e.cd=enemies[0].recoveryDuration;
resolveSwing(e,enemies[0],18);
assert.equal(stats.hits,0);assert(e.follow==null);assert(e.cd>enemies[0].recoveryDuration);
reset();started=true;p.x=-15;
e=makeEnemy([-13.2,0,6]);foes=[e];step(1);assert(e.wind>.18&&shielded(e));
near(guardBolt(e,{dx:1,dy:0}),.35);near(guardBolt(e,{dx:-1,dy:0}),1);
waitFor(()=>e.wind<=.18);assert(e.wind>0&&!shielded(e));near(guardBolt(e,{dx:1,dy:0}),1);
console.log('PASS interrupted lunge respects painted fan, forest shield opens before impact');
function engaged(k,offset=0){
 reset();started=true;p.x=-15;const ally=makeEnemy([-13.72,offset,0]),ranged=makeEnemy([-10.75,0,k]);
 foes=[ally,ranged];step(1);return [ally,ranged]
}
const [front,hex]=engaged(3);
near(front.wind,0);near(hex.wind,.85);near(hex.lock.x,p.x);near(hex.lock.y,p.y);
assert(!admitAttack(front,windupFor(0)));
const ritual={...hex.lock};keys.add('KeyS');step(7);keys.clear();
near(hex.lock.x,ritual.x);near(hex.lock.y,ritual.y);
for(const offset of [0,.4,-.4]){
 const [,bow]=engaged(1,offset);
 assert.equal(stats.sidestep,1);assert(bow.shift);assert(!bow.wind);
 if(offset)assert(bow.shift.y*offset<0);
 waitFor(()=>bow.wind>0,36);near(bow.wind,.6);
 const {dir,x,y}=bow;assert(Math.abs(y)>.45&&Math.abs(y)<=.93);
 keys.add('KeyW');waitFor(()=>!bow.wind);keys.clear();near(bow.dir,dir);near(bow.x,x);near(bow.y,y);
 assert.equal(arrows.length,1);near(arrows[0].dx,cos(dir));near(arrows[0].dy,sin(dir))
}
console.log('PASS front line coordination, pre-draw sidestep only, shaman priority with shared cooldown');
reset();started=true;step(5);
const activeHero=p,activeMobs=foes;
for(const code of ['KeyE','Digit3','Digit4','Digit5','Digit6'])key(code);
assert.equal(p,activeHero);assert.equal(foes,activeMobs);assert.equal(practice,0);
key('Escape');assert(paused);key('Digit3');assert.equal(practice,3);
key('KeyE');assert.equal(practice,3);assert(!paused&&!started);key('Digit6');assert.equal(job,2);
key('KeyC');assert.equal(selected,0);
console.log('PASS new training shortcuts cannot discard a live run, pause to drill and retry');
toMenu();key('KeyK');for(const id of [3,5,7]){
 gallerySelect(id,3);assert.equal(sequence().frames[0].cell.image,sheets.GoblinCounters.image);
 for(let i=0;i<8;i++){inspectCell(i);render()}
 if(id===5){key('KeyW');assert(gallery.showGuard);near(sequence().total,combatRules.braceTime);render()}
}
console.log('PASS original gold and purple lock timings, counter gallery including guard and bash');
`);
