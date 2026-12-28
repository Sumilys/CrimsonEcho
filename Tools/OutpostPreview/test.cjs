const textureCount=require('./textures.cjs').length;
const assert=require('node:assert/strict'),html=require('./build.cjs');
const seen=new Set(),ctx=new Proxy({drawImage(i,...r){assert(i);assert(r.every(Number.isFinite));seen.add(i.idx)}},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))});
const document={images:Array.from({length:textureCount},(_,idx)=>({idx,width:1086,height:1448})),querySelector:()=>({style:{},getContext:()=>ctx})},window={addEventListener(){}};
eval(html.split('<script>')[1].split('</script>')[0]+`
assert.equal(roundB,4);roundB=2;
function advance(n){for(let i=0;i<n;i++){tick(.01);render()}}
render();assert.equal(foes.length,9);assert(blocked(-14,-4));assert(blocked(0,0));
assert.equal(colors.gold,'#ffbe326e');assert.equal(colors.purple,'#b58ad56e');
assert.deepEqual(enemies.slice(0,5).map(e=>[e.maxHealth,e.defense]),[[65,5],[50,3],[110,10],[80,5],[180,18]]);
for(const name of ['Guard','Slash','Contact','Hurt','Shaft','Bow','ArcHit','Bolt','Cleave','Crush','Rubble','BellWave','WatchReply','Stone','Fire','Frost','Nova','Knife','Gale','Dash','Resolve','Spear','Shortbow','Hex','Curse','Burst','Chain','Gate','Chime'])assert(config.sounds[name],name);
for(const encoded of Object.values(config.sounds)){
 const wav=Buffer.from(encoded,'base64');assert.equal(wav.toString('ascii',0,4),'RIFF');
 assert.equal(wav.readUInt32LE(40),wav.length-44);
}
const random=Math.random;
for(let k=0;k<5;k++){
 reset();started=true;held=true;Math.random=()=>1;
 let unit=foes.find(e=>e.k===k);unit.x=p.x+1;unit.y=p.y;unit.cd=30;unit.side=false;foes=[unit];
 let hits=0;
 while(foes.length&&hits<15){advance(65);hits++}
 assert.equal(hits,[4,3,7,5,11][k]);assert.equal(stats.crits,0)
}
reset();started=true;held=true;Math.random=()=>0;
let victim=foes.find(e=>e.k===0&&!e.side);victim.x=p.x+1;victim.y=p.y;
advance(18);assert.equal(stats.crits,1);assert(Math.abs(victim.hp-(65-32/1.05))<1e-6);
console.log('PASS material colors, combat WAVs, L1 defense, critical and noncritical damage');
duel(1);advance(1);assert.equal(foes[0].wind,.6);advance(59);assert.equal(arrows.length,0);
advance(1);assert.equal(arrows.length,1);assert.equal(p.hp,150);assert.equal(foes[0].cd,1.3);
advance(36);assert.equal(p.hp,150);advance(4);assert(p.hp<150);assert.equal(arrows.length,0);
duel(1);advance(5);p.y+=2;advance(57);assert.equal(arrows.length,1);assert(Math.abs(arrows[0].dy)<1e-6);
advance(106);assert.equal(arrows.length,0);assert.equal(p.hp,150);
let arrow={x:-11,y:-4,dx:-1,dy:0,left:10};assert(!advanceArrow(arrow,.5));assert(arrow.x>-12.6);
duel(3);advance(1);assert.equal(foes[0].wind,.85);advance(84);assert.equal(p.hp,150);advance(1);assert.equal(foes[0].cd,1.6);assert(p.hp<150);assert.equal(arrows.length,0);
duel(3);advance(5);p.y=1.61;advance(84);assert.equal(p.hp,150);assert.equal(bursts[0].y,0);
duel(3);advance(5);p.y=1.59;advance(84);assert(p.hp<150);
duel(3);p.x=-12;p.y=-4;foes[0].x=-16;foes[0].y=-4;advance(1);assert(!foes[0].wind);
duel(1);p.x=-15;let first=foes[0].x;advance(10);assert(foes[0].x>first);assert(!foes[0].wind);
duel(3);advance(12);p.x=-15;advance(12);assert(foes[0].wind>0);assert(!foes[0].retreat);
duel(3);advance(80);queued=.1;advance(10);assert.equal(p.hp,150);
console.log('PASS archer draw/flight/hit/miss/cover, shaman timing/lock/radius/LOS, retreat, dash');
reset();started=true;keys.add('KeyD');advance(10);keys.clear();assert(p.x>-18);
buffer=.15;advance(5);assert(p.wind>0);advance(12);assert(p.recover>0);advance(18);assert(p.recover<.02);
assert(seen.has(sheets.SwordMotion.image)&&seen.has(sheets.FletcherMotion.image)&&seen.has(sheets.HexerMotion.image));
reset();started=true;held=true;
for(let side of [false,true]){
 if(side){assert(open);assert(!blocked(0,0));p.x=0;p.y=2;advance(1);assert(found)}
 for(let e of foes.filter(e=>e.side===side)){
  let count=0;
  while(foes.includes(e)&&count++<900){
   p.hp=150;heading=[0,Math.PI,Math.PI/2,-Math.PI/2].find(a=>!blocked(e.x-.65*cos(a),e.y-.65*sin(a)));assert(Number.isFinite(heading));p.x=e.x-.65*cos(heading);p.y=e.y-.65*sin(heading);advance(1)
  }
  assert(!foes.includes(e),JSON.stringify(e))
 }
}
assert(!foes.length);reset();map=true;render();
Math.random=random;
console.log('PASS movement, attack phases, sprites, 9 kills (test positioning), gate, C, restart, overview');
// A melee unit should navigate around the long inner wall without crossing it.
reset();started=open=p.entered=true;p.x=12;p.y=-3;
let guard=foes.find(e=>e.k===4);guard.x=16;guard.y=-3;foes=[guard];
for(let i=0;i<350&&!guard.wind;i++){tick(1/60);assert(!blocked(guard.x,guard.y))}
assert(guard.wind>0);
// Original continuous run must still clear on the comparison setting.
assert.equal(roundB,2);
assert.deepEqual(enemies.slice(0,5).map((_,k)=>windupFor(k)),[.31,.6,.45,.85,.55]);
function sidestep(k,dash=false){
 reset();started=true;
 const unit=foes.find(e=>e.k===k);
 unit.side=false;unit.x=p.x+.9;unit.y=p.y;foes=[unit];
 tick(.01);assert.equal(unit.wind,windupFor(k));
 for(let i=0;i<15;i++)tick(.01);
 keys.add('KeyS');if(dash)queued=.1;
 for(let i=0;i<52;i++)tick(.01);
 assert(unit.cd>0);return stats.hits
}
assert.equal(sidestep(0),1);
for(const k of [0,2,4])assert.equal(sidestep(k,true),0);
onkeydown({code:'KeyT'});assert.equal(roundB,1);
assert.deepEqual(enemies.slice(0,5).map((_,k)=>windupFor(k)),[.35,.6,.5,.85,.6]);
assert.equal(sidestep(0),0);
console.log('PASS B2 melee timing, late sidestep vs dash, unchanged ranged warnings');
onkeydown({code:'KeyT'});assert.equal(roundB,0);
reset();started=held=true;let seed=1;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<7200&&p.hp&&foes.length;i++){
 keys.clear();
 const dist=e=>distance(e,p),gate=open&&!p.entered;
 const target=gate?{x:1,y:0}:foes.filter(e=>!e.side||p.entered).sort((a,b)=>dist(a)-dist(b))[0];
 const dx=target.x-p.x,dy=target.y-p.y;
 let angle=atan2(dy,dx);
 const danger=foes.some(e=>e.wind>0&&e.wind<.21&&dist(e)<(e.k===3?5:1.55));
 if(!gate&&danger&&!p.cd){queued=.1;angle+=PI/2}
 if(gate||dist(target)>1.46||queued){
  if(abs(cos(angle))>.39)keys.add(cos(angle)>0?'KeyD':'KeyA');
  if(abs(sin(angle))>.39)keys.add(sin(angle)>0?'KeyS':'KeyW')
 }
 mouse={x:640+(target.x-camX)*z,y:360+(target.y-camY-.42)*z};
 tick(1/60)
}
Math.random=random;
assert(p.hp>0&&!foes.length&&open&&p.entered);
console.log('PASS navigation and original continuous L1 clear',Math.round(stats.time),'seconds',Math.ceil(p.hp),'HP left');
for(const speed of [5,4.5]){
 reset();started=true;keys.add('KeyD');advance(10);
 assert(Math.abs(p.x+18-speed*.1)<1e-6);
 assert.equal(warrior.attackRange,1.8);assert.equal(warrior.dashSpeed,18);
 const mob=foes.find(e=>e.k===0&&!e.side);
 foes=[mob];mob.x=-12;mob.y=0;mob.routeAt=0;let x=mob.x;
 tick(.01);assert(Math.abs(x-mob.x-(roundB?3.2:2.8)*.01)<1e-6);
 if(!roundB){onkeydown({code:"KeyT"});assert.equal(roundB,4);onkeydown({code:"KeyT"});assert.equal(roundB,3);onkeydown({code:"KeyT"})}
}
reset();p.x=-11;p.y=0;p.vy=4.5;
const veteran=foes.find(e=>e.k===2);
assert(approach(veteran,7).y>1);
const flanker=foes.find(e=>e.k===0&&e.y<0);
assert(approach(flanker,6).y<0);
let bow=foes.find(e=>e.k===1);
 foes=[bow,veteran];bow.x=-4;bow.y=0;veteran.x=-9;veteran.y=0;
assert(Math.abs(approach(bow,7).y)>1);
assert(admitAttack(bow,.6));
assert(!admitAttack(veteran,.5));
t+=.37;bow.wind=.23;assert(!admitAttack(flanker,.35));
assert(admitAttack(veteran,.5));t+=.7;
assert(!admitAttack(flanker,.35));t+=.11;bow.wind=0;
assert(admitAttack(flanker,.35));
console.log('PASS round switch, speeds, intercept, flank, shooting angle and pacing');
onkeydown({code:'KeyT'});assert.equal(roundB,1);
onkeydown({code:'KeyT'});assert.equal(roundB,0);
onkeydown({code:'KeyT'});assert.equal(roundB,4);onkeydown({code:'KeyT'});assert.equal(roundB,3);onkeydown({code:'KeyT'});assert.equal(roundB,2);
`)
