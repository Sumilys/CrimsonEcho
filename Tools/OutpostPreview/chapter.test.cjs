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
// Menu entries, inventory and a legal change of profession, with both types of input.
for(let id=0;id<3;id++){
 toMenu();key('Digit'+(id+1));click(890,680);assert.equal(checkpoint.destination,3);
 assert.equal(checkpoint.level,9);key('KeyF');assert(!checkpoint.promoted);render();
 key('Enter');assert.equal(stage,3);assert.equal(forestWave,1);assert.equal(foes.length,10);
 assert(foes.every(f=>!blocked(f.x,f.y)));render();key('KeyM');render();key('KeyM');
 const owned=checkpoint.owned.slice();
 p.level=11;p.xp=experienceGoal(11)-1;takeExperience(foes[0]);
 assert.equal(p.rewardLevel,12);render();assert.equal(echoDraft[0].id,paths[job].partner);
 pickEcho(0);assert(alignment(p.level,echoSlots()).legal);assert(!p.promotion);
 assert.equal(catalog().length,4);assert(!checkpoint.promoted);key('KeyR');
 assert.deepEqual(checkpoint.owned,owned);assert.equal(p.level,9);assert.equal(p.third,null);
 key('KeyC');click(1095,677);assert.equal(phase,'camp');assert.equal(checkpoint.destination,4);
 click(940,530);assert(checkpoint.promoted);render();
 key('Digit4');assert(!checkpoint.promoted);assert.equal(checkpoint.slots[0].grade,1);
 key('Digit6');key('KeyF');assert(checkpoint.promoted);key('Digit2');key('KeyX');assert(checkpoint.promoted);
 key('Digit5');key('Enter');render();assert.equal(job,id);assert(p.promotion);assert.equal(p.level,12);
 assert.equal(foes.length,4);assert(foes.every(f=>!blocked(f.x,f.y)));
 key('KeyF');assert(p.promotion);
 const saved=p.xp;p.hp-=23;p.skillCD=3;foes.filter(canHit).forEach(e=>e.hp=0);finishKills();
 assert(waveWait&&p.xp!==saved);const hp=p.hp;stepReinforcements(2.25);assert.equal(forestWave,2);
 near(p.hp,hp);near(p.skillCD,3);assert.equal(foes[0].k,10);render();
 key('KeyR');assert(p.promotion);near(p.hp,heroStats.maxHealth);near(p.mp,heroStats.maxMana);near(p.skillCD,0);
}
console.log('PASS all 3 professions, unequip, demote, upgrade, waves, direct routes and restart');
function exercise(id){
 toMenu();selected=id;cityCamp(4,true);armoryKey('KeyF');startKeep();started=true;
 p.x=-2;p.y=1;foes=[];aim=p.cut=0;Math.random=()=>.98
}
function dummy(x){
 const d=makeEnemy([x,1,0]);d.side=false;d.hp=d.max=2000;d.cd=20;foes.push(d);return d
}
exercise(0);
let front=dummy(-1),mid=dummy(.4),back=dummy(1.7),last=dummy(2.3);
melee();assert.equal(bolts.length,1);const base=heroStats.attackPower;
near(front.burn[0].power,.24*base);near(front.burn[0].count,5);
step(31);near(front.hp,2000-base/1.05);near(mid.hp,2000-base*.6/1.05);near(back.hp,mid.hp);near(last.hp,2000);
advanceCosmetics(1);burning();assert(stats.burnDamage>0);
exercise(1);let target=dummy(.9);
for(let i=0;i<7;i++)shoot();
near(bolts[6].power,bolts[0].power*1.5);assert.equal(p.volley,0);
bolts.length=1;step(12);assert.equal(p.pending.length,1);step(32);
near(2000-target.hp,heroStats.attackPower*1.45/1.05);assert.equal(stats.connected,1);
near(p.haste,1);near(rate(),heroStats.attackSpeed+.05);
exercise(2);target=dummy(0);render();mouse={x:640+z*(target.x-camX),y:360+z*(target.y-camY-.5)};
const mana=p.mp;
key('KeyQ');step(5);assert(p.cast>0);render();key('Space');step(20);near(p.mp,mana);assert(!p.extraCD);
p.x=-2;p.y=1;render();mouse={x:640+z*(target.x-camX),y:360+z*(target.y-camY-.5)};
key('KeyQ');step(20);near(p.mp,mana-30);near(p.extraCD,11);near(p.skillCD,0);
assert(target.rot&&target.rot.until-t>7);assert(p.sharedCD>0);requestSkill(target);assert(!skillQueue);step(62);
assert(target.hp<2000);assert(p.extraCD>0);requestSkill(target);step(22);
assert(p.extraCD>0&&p.skillCD>0);near(weaken(target),1);shoot();step(12);near(weaken(target),.85);
console.log('PASS no repeated sword wave hit, two pierces, burning, 7th arrow, secondary shot and Q cancellation, costs and cooldowns');
exercise(2);p.x=0;p.y=1;
const lord=makeEnemy([3,1,10]);lord.side=false;foes=[lord];resetCadence();cityEnemy(lord,.016);
assert.equal(lord.intent,'leap');const center={...lord.lock};p.y=3.8;step(60);
near(distance(lord,center),0);assert.equal(stats.hits,0);
lord.cd=0;lord.link=null;lord.tier=2;lord.hp=lord.max*.33;resetCadence();cityEnemy(lord,.016);assert.equal(lord.intent,'toll');
step(72);assert.equal(hazards.length,2);render();
p.dash=.1;for(let i=0;i<43;i++)cityHazards(1/60);p.dash=0;
assert(!stats.hits);for(let i=0;i<95;i++)cityHazards(1/60);assert.equal(stats.hits,1);
const stone=terrain[0];p.x=stone.x-2;p.y=stone.y;
hazards=[{kind:'wave',x:stone.x+2,y:p.y,duration:1.52,age:0,damage:30}];
for(let i=0;i<115;i++)cityHazards(1/60);
assert.equal(stats.hits,1);assert(!hazards.length);
p.x=0;p.y=1;hazards=[{kind:'pot',x:0,y:1,ox:3,oy:1,age:0,duration:.42,damage:20}];
cityHazards(.41);assert.equal(stats.hits,1);cityHazards(.02);assert.equal(stats.hits,2);
assert.equal(hazards[0].kind,'fire');advanceCosmetics(.7);cityHazards(.7);assert.equal(stats.hits,3);
p.y=3.1;advanceCosmetics(.7);cityHazards(.7);assert.equal(stats.hits,3);
exercise(2);p.level=14;p.xp=experienceGoal(14)-10;target=dummy(1);target.hp=0;target.xp=35;target.enemyLevel=14;finishKills();
assert.equal(p.rewardLevel,15);updateDraft(1);render();
const take=echoDraft.findIndex(e=>e.id==='slow');assert(take>=0);pickEcho(take);
assert.equal(catalog().length,5);assert(isVictory());settleBattle(1);render();
key('Enter');assert(checkpoint.rematch);assert.equal(checkpoint.level,15);
key('Digit2');key('Digit8');key('Enter');assert(p.promotion);assert(curseSlot(true)&&curseSlot(false));
const before=p.xp;takeExperience(foes[0]);near(before,p.xp);key('KeyR');near(before,p.xp);
console.log('PASS chapter end, fifth reward, two equipped curses and no XP during rematch');
console.log('PASS leap lock, double toll, dash immunity, stone shadow and flame damage');
`);
