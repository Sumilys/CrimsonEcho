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
for(let j=0;j<3;j++){
 selected=j;growing=true;reset();render();started=true;
 p.level=2;p.xp=experienceGoal(2)-1;
 foes.forEach(e=>e.cd=20);
 const dead=foes[0];dead.side=false;dead.hp=1;dead.x=p.x+.65;dead.y=p.y;
 down(640,360);
 // A real melee hit / projectile while the attack button remains physically down.
 step(26);assert.equal(stats.shots,1);assert.equal(phase,'reward');assert(!held&&!buffer&&!skillQueue);assert(!p.echo);
 const frozen=t;updateDraft(2);step(10);assert.equal(t,frozen);assert(!draft.armed);
 key('Digit1');key('Enter');assert.equal(draft.index,-1);
 up(160,343);for(let i=0;i<5;i++){down(160,343);updateDraft(.025);up(160,343);updateDraft(.025)}
 assert.equal(draft.index,-1);assert(!draft.armed);updateDraft(.12);
 assert(draft.armed);assert.equal(draft.index,-1);key('Enter');assert(!draft.closing);
 click(160,343,2);assert.equal(draft.index,-1);
 down(160,343);up(640,340);assert.equal(draft.index,-1);
 for(let i=0;i<9;i++)click(160,343);assert.equal(draft.index,0);assert(!p.echo);
 key('Digit3');assert.equal(draft.index,2);render();
 onkeydown({code:'Digit1',repeat:true});assert.equal(draft.index,2);
 down(640,634);onblur();onfocus();up(640,634);assert(!draft.closing);
 updateDraft(.14);key('Digit2');const chosen=echoDraft[1];
 if(j===1)click(640,634);else key('Enter');
 assert(draft.closing);down(160,343);updateDraft(.8);assert(!p.echo);assert.equal(phase,'reward');
 up(160,343);updateDraft(.01);assert.equal(phase,'play');assert.equal(p.echo,chosen);
 assert(!held&&!buffer&&!queued&&!skillQueue);assert.equal(physical.size,0);assert.equal(t,frozen);
 step(20);assert.equal(stats.shots,1);
}
console.log('PASS held attack triggering level-up, click spam, preview/confirm, drag-off, blur, full release, no queued attack');
selected=0;reset();started=open=p.entered=true;foes.forEach(e=>{e.cd=99});
const statue=terrain[4],low=terrain[3];assert(statue.h<.8);assert(!blocked(14,-4));assert(blocked(14,statue.y));
assert(!clear({x:12,y:statue.y},{x:16,y:statue.y},.08,.73));assert(clear({x:12,y:-3},{x:16,y:-3},.08,.73));
const a={x:low.x-3,y:low.y},b={x:low.x+3,y:low.y};
assert(!clear(a,b,.28));for(const h of [.68,.73,.76])assert(clear(a,b,.08,h));
p.x=12.3;p.y=-2.38;keys.add('KeyD');step(23);assert(statue.opacity<.4);assert(p.x>13.5);
step(32);assert.equal(statue.opacity,1);assert(p.x>15.5);
p.x=12.3;p.y=statue.y;step(40);assert(p.x<13.2);assert(!p.moving);
const still=p.stride;step(6);assert.equal(p.stride,still);key('KeyH');render();
assert.equal(showFeet,true);
console.log('PASS statue traversal, solid base, silhouette fades, low wall projectile heights, no running into walls');
for(let j=0;j<3;j++){
 selected=j;reset();started=true;foes.forEach(e=>e.cd=100);
 const samples=new Set();held=true;
 for(let i=0;i<33;i++){step(1);if(p.wind||p.recover){samples.add(attackCell());render()}}
 assert.equal(samples.size,8);assert.equal(stats.shots,1);held=false;
 for(let i=0;i<8;i++){
  p.facing=i;p.moving=false;heroBody();p.moving=true;heroBody();
  p.hit=.15;heroBody();p.hit=0;
 }
 queued=.1;step(1);const dashFrames=new Set();
 for(let i=0;i<16;i++){if(p.dash||p.landing)dashFrames.add(heroPose()[0].x);render();step(1)}
 assert.equal(dashFrames.size,8);
 hurt(1e5);assert.equal(p.hp,0);const damage=stats.damage;
 for(let i=0;i<60;i++){settleBattle(1/60);render()}
 assert.equal(stats.damage,damage);assert(settling>.76);
}
for(let k=0;k<6;k++){
 const e=makeEnemy([2,0,k]);e.wind=windupFor(k);e.dir=0;
 const sample=new Set();for(let i=0;i<60;i++){e.wind=windupFor(k)*(1-i/60);sample.add(enemyPose(e).x)}
 assert.equal(sample.size,4);e.wind=0;e.cd=enemies[k].recoveryDuration;e.fired=true;assert.equal(enemyPose(e).x,pose(enemyFamily[k]+'Motion',1,4).x);
 rememberDeath(e);const q=[];bodies(q);assert(q.length);q[0][1]();advanceCosmetics(.94);assert(!fallen.length)
}
console.log('PASS 8-way actors, eight poses per default attack & dodge, all six enemy tells, recovery, last-hit settlement');
toMenu();key('KeyK');assert.equal(phase,'gallery');const before=t;
for(let actor=0;actor<12;actor++)for(let action=0;action<6;action++){
 gallerySelect(actor,action);
 for(let i=0;i<(actor<3?8:2);i++){
  for(let j=0;j<sequence().n;j++){
   inspectCell(j);assert.equal(sequence().index,j);render();
  }
  key('KeyD');
 }
}
for(const j of [1,2]){
 gallerySelect(j,2);gallery.mobile=false;key('KeyW');render();
 assert.equal(sequence().frames[4].cell.image,sheets[heroFamily[j]+'Moving'].image);
}
assert.equal(before,t);click(1140,49);assert.equal(phase,'choose');
key('Enter');key('KeyD');started=true;samplePositions();const oldX=p.x;
keys.add('KeyD');step(1);keys.clear();const newX=p.x;
assert(newX>oldX);
const oldRender=render;let painted;
render=()=>{painted=p.x;oldRender()};
drawBetweenSteps(.5);assert(Math.abs(painted-(oldX+newX)/2)<.00001);
assert.equal(p.x,newX);drawBetweenSteps(.25);assert.equal(p.x,newX);render=oldRender;
console.log('PASS motion gallery, every actor/direction/frame, substep rendering restores combat positions');
`)
