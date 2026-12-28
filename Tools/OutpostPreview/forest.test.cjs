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
loadPage();assert.equal(roundB,4);roundB=3;
function runLevel(){
 started=true;
 for(let f=0;f<5400&&foes.length&&p.hp;f++){
  drive(2,f);step(1);if(f%30===0)render();
  if(phase==='reward'){
   assert.equal(echoDraft.length,5);assert.equal(new Set(echoDraft.map(e=>e.id)).size,5);
   render();pickEcho(0)
  }
 }
 assert(!foes.length&&p.hp>0,'clear '+stage+' job '+job);
 render()
}
for(selected of [0,1,2]){
 const result=playTrial(1,2);assert(result.won&&canContinue());key('Enter');key('Enter');
 assert.equal(stage,1);runLevel();assert(canContinue());
 const prev=p.xp,echo=p.echo,second=p.second;
 assert.equal(p.level,6);key('Enter');assert(checkpoint.forest);render();
 key('Digit2');assert(!checkpoint.wear2);click(560,456);assert(checkpoint.wear2);
 key('Enter');assert.equal(stage,2);assert.equal(forestWave,1);
 assert.equal(p.echo,echo);assert.equal(p.second,second);assert.equal(p.xp,prev);
 assert.equal(foes.filter(canHit).length,4);assert(foes.every(e=>!blocked(e.x,e.y)));
 assert(!blocked(p.x,p.y));assert(terrain.length===6);
 map=showFeet=true;render();map=showFeet=false;
 runLevel();assert(canContinue());assert.equal(p.level,9);assert(p.third);
 assert.equal(new Set([p.echo.id,p.second.id,p.third.id]).size,3);key('KeyV');render();
 key('KeyR');assert.equal(stage,2);assert.equal(p.level,6);assert(!p.third);assert.equal(p.xp,prev);
 key('KeyC');click(713,685);assert(viaCamp&&phase==='reward');pickEcho(1);assert(viaCamp&&secondDraw);
 pickEcho(0);assert.equal(phase,'camp');assert(checkpoint.forest);render();key('Enter');
 p.level=8;p.xp=experienceGoal(8)-5;takeExperience(foes[0]);assert(thirdDraw);
 assert.equal(echoDraft.length,5);assert(echoDraft.every(e=>e&&e.id!==p.echo.id&&e.id!==p.second.id));
 assert.equal(new Set(echoDraft.map(e=>e.id)).size,5);
 pickEcho(0);assert(p.third);if(p.third.role>=0)assert.equal(roleEcho(),p.third.id);
 key('KeyC');growing=false;key('KeyJ');key('Enter');assert.equal(stage,2);assert.equal(p.level,1);
 assert(!checkpoint.echo&&!checkpoint.second);key('KeyC');growing=true
}
console.log('PASS all jobs play through three maps, LV9, trial drafts, checkpoint, retry, no duplicate series');
reset();p.x=-13;p.y=0;p.vx=-4;p.vy=0;
const raider=makeEnemy([-10.25,0,0]);foes=[raider];enemy(raider,.01);
assert(raider.plan&&raider.wind>0);assert.equal(raider.wind,.31);
const stop=raider.plan.x,dir=raider.dir;p.y=2;p.vx=0;p.vy=4;
for(let i=0;i<20;i++)enemy(raider,1/60);
assert.equal(raider.dir,dir);assert.equal(raider.x,stop);assert.equal(stats.hits,0);
assert(raider.cd>enemies[0].recoveryDuration);
p.x=-11;p.y=0;p.vx=0;p.vy=0;assert.equal(stepRange(raider),0);
assert.equal(windupFor(1),.6);assert.equal(windupFor(3),.85);
const guard=makeEnemy([-10,0,6]);guard.bearing=PI;guard.moving=true;
assert.equal(guardBolt(guard,{dx:1,dy:0}),.35);assert.equal(guardBolt(guard,{dx:-1,dy:0}),1);
guard.cd=.2;assert.equal(guardBolt(guard,{dx:1,dy:0}),1);
guard.cd=0;guard.wind=.31;assert.equal(guardBolt(guard,{dx:1,dy:0}),1);
const chief=makeEnemy([-12,0,8]);foes=[chief];p.x=-6;resetCadence();assert(chiefIntent(chief,6,0));
assert(insideFault(chief,{x:-7,y:.7}));assert(!insideFault(chief,{x:-7,y:.77}));
assert(insideFault(chief,p));chiefBlow(chief,30);assert.equal(stats.hits,1);
console.log('PASS fixed pursuit landing, punishable miss, shield angle and opening, single-hit fissure');
for(selected of [0,1,2]){
 reset();p.vx=4.5;updateGait(.1);assert(Math.abs(p.stride-.45/profile.stride)<1e-6);
 assert.equal(heroPose()[0].image,sheets[heroFamily[job]+'Pace'].image);
 queued=.1;stepHero(1/60);updateGait(1/60);
 assert.equal(heroPose()[0].image,sheets[profile.dodgeSheet].image);
 assert.equal(heroStats.dashDuration,.15)
}
for(selected of [0,1,2]){
 toMenu();key('KeyK');gallerySelect(selected,1);render();
 const now=sequence();key('KeyW');render();const b7=sequence();
 assert(gallery.legacy&&!gallery.early);assert.equal(now.speed,b7.speed);
 assert(Math.abs(b7.total*b7.speed-rules.profiles[selected].stride)<1e-6);
 assert(now.total>b7.total);key('KeyW');assert.equal(sequence().total,now.total);
 key('KeyV');render();const old=sequence();
 assert(now.total>old.total*1.3);assert.equal(now.speed,old.speed);
 assert.notEqual(now.frames[0].cell.image,old.frames[0].cell.image);
 click(420,186);assert.equal(sequence().total,now.total);key('Escape')
}
console.log('PASS distance-driven pace, three different dash sheets, same invulnerability');
`);
