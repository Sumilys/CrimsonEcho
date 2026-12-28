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
const click=(x,y,button=0)=>{canvas.onpointerdown({button,clientX:20+x/2,clientY:10+y/2});if(phase!=='play'||!started)onpointerup({button})};
const near=(x,y)=>assert(abs(x-y)<.0001,x+' != '+y);
const framesFor=n=>{for(let f=0;f<n;f++)tick(1/60)};
loadPage();assert.equal(phase,'choose');assert(growing);
click(648,247);click(636,580);assert.equal(job,1);assert.equal(phase,'play');assert(!held);
click(807,350,2);framesFor(1);assert(p.buff>0);
click(847,339);onpointerup({button:2});assert(held);onblur();assert(paused&&!held&&!skillQueue);
onfocus();key('Escape');key('KeyC');assert.equal(phase,'choose');key('Digit3');click(550,680);
assert.equal(phase,'reward');render();click(160,343);assert.equal(draft.index,-1);
updateDraft(.9);click(160,343);assert.equal(draft.index,0);assert.equal(phase,'reward');key('Enter');updateDraft(.4);assert.equal(phase,'camp');render();
assert.equal(checkpoint.echo.id,'curse');click(328,440);assert(!checkpoint.wear);
click(640,580);assert.equal(stage,1);assert(!p.echo);assert.equal(p.level,4);assert.equal(p.mp,heroStats.maxMana);
assert(foes.every(e=>!blocked(e.x,e.y)));assert(!blocked(p.x,p.y));render();
key('KeyM');render();key('Escape');key('KeyR');assert.equal(stage,1);assert(!p.echo);
assert(seen.has(7)&&seen.has(sheets.SpearMotion.image)&&seen.has(8));
key('KeyC');key('KeyG');key('KeyB');assert.equal(phase,'camp');key('Enter');
assert.equal(p.level,1);assert(!p.echo);assert(!growing);assert.equal(stage,1);
key('KeyC');assert.equal(stage,0);assert(blocked(0,0));assert.equal(phase,'choose');
console.log('PASS selection, scaled pointer, RMB, pause, restart, loadout toggle, map and art sheets');

growing=true;
assert.deepEqual([0,.74999,.75,.98999,.99,.9999].map(echoGrade),[0,0,1,1,2,2]);
for(selected of [0,1,2]){
 reset();
 for(const item of rules.echoes.filter(x=>x.role<0&&(x.role===-1||job===2))){
  p.echo=item;recalc();
  const b=classes[job],v=item.amount;
  switch(item.id){
   case 'edge':near(heroStats.attackPower,b.attackPower*(1+v));break;
   case 'heart':near(heroStats.maxHealth,b.maxHealth*(1+v));break;
   case 'wind':near(rate(),b.attackSpeed+v);break;
   case 'steel':near(heroStats.defense,b.defense*(1+v));break;
   case 'sand':near(heroStats.cooldown,profile.cooldown*(1-v));break;
   case 'eye':near(heroStats.criticalChance,b.criticalChance+v);break;
   case 'mana':near(heroStats.manaRegeneration,3*(1+v));break;
   default:assert.fail('unhandled '+item.id)
  }
 }
 for(let i=0;i<64;i++){
  reset();gateCamp(true);assert.equal(echoDraft[0].role,job);pickEcho(i%5);startKeep();
  const first=p.echo;assert(first);offerEcho(true);assert.equal(echoDraft.length,5);
  assert(echoDraft.every(e=>e.id!==first.id&&(e.role===job||e.role===-1||job===2&&e.role===-2)));
  const chosen=echoDraft[i%5];pickEcho(i%5);assert.equal(p.echo,first);assert.equal(p.second,chosen);
 }
}
console.log('PASS common grades, effects, class-only choices, mana filter, no duplicate series across two drafts');

function spearTrial(x,y,px,py){
 selected=0;growing=false;gateCamp(true);startKeep();
 const u=makeEnemy([x,y,5]);u.side=false;foes=[u];p.x=px;p.y=py;started=true;
 return u
}
let enemyUnit=spearTrial(-8,1,-9,1);
const initial={x:enemyUnit.x,y:enemyUnit.y};
framesFor(51);
assert(distance(initial,enemyUnit)<=2.50001&&distance(initial,enemyUnit)>2.46);
assert(enemyUnit.retry>3&&enemyUnit.wind>0);assert(!enemyUnit.retreat);
const stop=enemyUnit.x;framesFor(20);assert(!arrows.length);near(enemyUnit.x,stop);
p.y+=1.7;framesFor(25);assert(arrows.some(b=>b.spear));near(enemyUnit.x,stop);
framesFor(33);assert.equal(stats.hits,0);near(enemyUnit.x,stop);assert(enemyUnit.cool>1.7);
enemyUnit=spearTrial(-8,1,-12,1);framesFor(77);assert.equal(stats.hits,1);assert(enemyUnit.cool>0);
enemyUnit=spearTrial(-4,-2.5,-10,-2.5);framesFor(1);assert.equal(enemyUnit.wind,0);
assert(!advanceArrow({x:-5.6,y:-2.55,dx:-1,dy:0,left:8,spear:true,damage:10},.1));
enemyUnit=spearTrial(-5,1,-10,1);
keys.add('KeyD');framesFor(80);
assert(distance(enemyUnit,p)<=heroStats.attackRange,'Unmodified warrior must be able to close in');
assert(!p.echo&&!p.dash);
console.log('PASS telegraphed launch, fixed aim, terrain, recovery, finite retreat, unassisted melee approach');

selected=2;growing=true;gateCamp(true);pickEcho(0);startKeep();
p.hp-=20;p.mp=17;p.skillCD=4;
const exact=p.hp;
started=true;foes.filter(e=>!e.side).forEach(e=>e.hp=0);growing=false;finishKills();
assert(waveWait>2&&!p.entered);near(p.hp,exact);near(p.mp,17);near(p.skillCD,4);
assert(foes.every(e=>!canHit(e)));framesFor(60);near(p.mp,20);near(p.skillCD,3);
paused=true;framesFor(30);near(waveWait,1.2);paused=false;framesFor(74);
assert(p.entered&&foes.every(e=>canHit(e)&&!blocked(e.x,e.y)));near(p.hp,exact);
console.log('PASS reinforcements, pause, inactive wave isolation, no free refill or cooldown reset');

roundB=2;growing=true;
for(selected of [0,1,2]){
 const res=playTrial(1,2);assert(res.won);assert.equal(p.level,4);
 const xp=p.xp,primary=p.echo;assert(primary);assert(canContinue());render();
 key('Enter');assert.equal(phase,'camp');render();key('Enter');
 near(p.xp,xp);assert.equal(p.echo,primary);assert.equal(p.level,4);assert.equal(stage,1);
 near(p.hp,heroStats.maxHealth);near(p.mp,heroStats.maxMana);near(p.skillCD,0);
 started=true;
 for(let i=0;i<4800&&p.hp&&foes.length;i++){
  drive(2,i);tick(1/60);
  if(i%90===0||phase==='reward'||waveWait&&i%20===0)render();
 }
 assert.equal(foes.length,0,'full two-encounter run for job '+job);
 assert(p.second&&p.level===6);assert(p.echo===primary);assert.equal(results[0].stage,1);
 assert.equal(results[1].stage,0);assert(canContinue());render();
 key('KeyR');assert.equal(stage,1);assert.equal(p.level,4);assert(!p.second);
}
console.log('PASS complete 2-stage B2 runs for all jobs, checkpoint XP, loadout, Lv.6 reward before victory');
for(const hz of [30,60,90,120,144]){
 reset();prev=lastFrame=accumulated=0;
 loop(100);onkeydown({code:'KeyD',preventDefault(){}});
 for(let frame=1;frame<=hz;frame++)loop(100+frame*1000/hz);
 near(stats.time,1);near(p.x,-13.5);
 key('Escape');loop(5000);near(stats.time,1);key('KeyV');assert(breakdown);render();
 key('KeyV');key('Escape');loop(5000+1000/60);near(stats.time,1+1/60)
}
reset();p.dash=.1;hurt(20,5);p.dash=0;hurt(17,3);
assert.equal(stats.byEnemy[5].avoided,1);assert.equal(stats.byEnemy[3].hits,1);
near(stats.damage,stats.byEnemy[3].damage);
console.log('PASS 30–144 Hz clock parity, pause without backlog and per-enemy combat reports');
for(selected of [0,1,2]){
 toMenu();const saved=results.length;
 click(302,683);assert(watching&&started);
 key('Escape');assert(paused);key('Escape');assert(!paused);
 for(let frame=0;frame<4800&&foes.length&&p.hp;frame++){
  if(phase==='reward'){watchDelay=.001;loop(prev+18)}
  if(phase==='play')advanceFrame()
 }
 assert.equal(foes.length,0);assert.equal(results.length,saved);
 assert(!canContinue());render();
 key('KeyC');assert(!watching);key('KeyB');pickEcho(0);key('KeyP');
 assert(watching&&stage===1);key('KeyR');assert(!watching&&stage===1&&!started);
}
console.log('PASS spectator clears with all 3 classes, does not enter personal results, play from checkpoint');
`)
