// Exercise real controls, numerical thresholds and collision geometry in the chapter build.
const html=process.argv[2]?require('node:fs').readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
require('./check-page.cjs')(html,()=>{
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const click=(x,y,button=0)=>{const e={button,clientX:x,clientY:y};c.onpointerdown(e);onpointerup(e)};
 const near=(a,b)=>assert(abs(a-b)<1e-5,a+' should equal '+b);
 const hit=(r)=>click(r[0]+r[2]/2,r[1]+r[3]/2);
 let saved='';
 window.localStorage={getItem:()=>saved||null,setItem:(key,data)=>saved=data};
 boot();rafFrames(2);Math.random=()=>.99;
 const start=(role,alt=true)=>{
  homeChapter();hit(homeLine(trip.record.camp?3:2));assert.equal(phase,'trial');
  hit(vowCard(role));hit(trialWardrobe);assert.equal(phase,'camp');assert.equal(job,role);
  const route=teach(job,alt),id=pathID(route);
  hit(professionTab(Number(alt)));hit(readySet);hit(takePath);
  assert.equal(checkpoint.promoted,id);render();
  key('KeyF');assert(!checkpoint.promoted);key('KeyF');assert.equal(checkpoint.promoted,id);
  hit(cityDepart);render();assert.equal(stage,4);assert.equal(p.promotion,id);
  const slots=echoSlots();key('KeyF');key('KeyE');assert.equal(p.promotion,id);assert.deepEqual(echoSlots(),slots);
  assert.equal(foes.length,1);assert(activeChief());assert.equal(trip.record.unlocked.length,0);
  key('KeyR');assert.equal(p.promotion,id);assert.deepEqual(echoSlots(),slots);
  started=true;p.x=-3;p.y=0;p.cut=aim=0;positionCamera()
 };
 const unit=(x=0,y=0,k=0)=>Object.assign(makeEnemy([x,y,k]),{side:false,hp:5000,max:5000});
 const lineShot=target=>{
  const before=target.hp;shoot();const arrow=bolts.shift();assert(!advanceBolt(arrow,1));
  return (before-target.hp)*(100+enemies[target.k].defense)/100
 };
 for(let i=0;i<3;i++)for(const a of [false,true]){
  start(i,a);key('KeyD');rafFrames(3);click(860,291,2);rafFrames(25);render();
  assert.equal(p.promotion,pathID(teach(i,a)));assert(!trip.record.unlocked.length)
 }
 for(let role=0;role<3;role++){
  homeChapter();selected=role;tryClasses();click(1136,31);assert(checkpoint.matched);
  for(let alt=0;alt<2;alt++){
   hit(professionTab(alt));hit(readySet);hit(takePath);render();
   assert.equal(checkpoint.promoted,pathID(teach(role,alt)));
   assert.equal(checkpoint.slots[2].id,'heart');assert.equal(checkpoint.slots[2].grade,1);
  }
  key('KeyG');assert(!checkpoint.matched);assert.equal(checkpoint.owned.length,6)
 }
 start(0);
 const mh=heroStats.maxHealth;
 bleedOut(1);near(p.hp,mh*.99);assert(!stats.hits);
 paused=true;bleedOut(3);near(p.hp,mh*.99);paused=false;
 map=true;bleedOut(3);near(p.hp,mh*.99);map=false;
 phase='reward';bleedOut(3);near(p.hp,mh*.99);phase='play';
 waveWait=2;bleedOut(2);near(p.hp,mh*.97);waveWait=0;bleedOut(200);near(p.hp,mh*.1);
 near(rate(),heroStats.attackSpeed*(1+.3*.81));near(lowGuard(),.9*.7);near(stealRate(.05),.35);near(stealRate(.2),.5);
 p.hp=mh*.18;const h=p.hp;drain(999);near(p.hp,h+mh*.03);
 near(lowGuard(),1);p.hp=mh*.1;hurt(100000);near(p.hp,0);
 start(1,false);const a=unit(0,0);foes=[a];p.volley=6;p.lastArrow=t;
 const base=currentPower();near(lineShot(a),base*1.5);near(p.pending[0].power,.45*base);
 assert.equal(p.haste,1);foes=[];shoot();assert.equal(p.haste,2);bolts=[];
 foes=[a];t+=.13;stepEchoes(.13);assert(bolts[0].twin===a);a.hp=0;assert(!advanceBolt(bolts[0],.1));
 start(1);const prey=unit(1,0),second=unit(1,.38);foes=[prey];
 near(rate(),heroStats.attackSpeed/1.1);
 const raw=currentPower()*1.15*(1+.4*(4-2)/5);
 near(lineShot(prey),raw);near(lineShot(prey),raw*1.04);
 for(let i=0;i<3;i++)lineShot(prey);
 assert.equal(quarryStacks(prey),5);
 const d=enemies[prey.k].defense;
 near(lineShot(prey),raw*1.2*(100+d)/(100+d*.9));
 markQuarry(second);assert.equal(quarryStacks(prey),0);assert.equal(quarryStacks(second),1);
 t+=6.02;assert(!quarryStacks(second));
 const testShot=()=>({x:0,y:0,dx:1,dy:0,travel:2,limit:7});
 const easy=unit(1,0),priority=unit(1.22,.43);
 foes=[easy,priority];markQuarry(priority);const guided=testShot();guideArrow(guided);
 assert(guided.dy>0);near(guided.limit,7);near(guided.travel,2);
 foes=[unit(.76,1),unit(-1,0)];const high=testShot();guideArrow(high);assert(!high.steered);
 const wall={x:0,y:0,w:.1,h:4,height:2};terrain.push(wall);foes=[unit(.45,0)];
 const against={...testShot(),x:-.5};guideArrow(against);assert(!against.steered);terrain.pop();
 Math.random=()=>heroStats.criticalChance+.05;foes=[unit(2.3,0)];lineShot(foes[0]);assert.equal(stats.crits,1);
 foes=[unit(1.9,0)];lineShot(foes[0]);assert.equal(stats.crits,1);Math.random=()=>.99;
 start(2);
 const fire=curseSlot(true),ice=curseSlot(false);assert.equal(fire.id,'fireball');assert.equal(ice.id,'frost');
 const nearEnemy=unit(-1.15,0);foes=[nearEnemy];const hp=nearEnemy.hp;
 requestCurse(true,false,nearEnemy);skillStart();near(p.cast,.25);assert.equal(p.spell,fire);
 const mp=p.mp;p.cast=0;releaseBurst();near(p.mp,mp-20);near(p.extraCD,7);assert(bolts[0].fire);
 assert(!advanceBolt(bolts.shift(),1));near(hp-nearEnemy.hp,2.2*1.15*currentPower()*100/(100+enemies[0].defense));
 assert.equal(nearEnemy.burn[0].count,3);near(manaPrice(ice),22.5);
 p.recover=p.sharedCD=0;requestSkill(nearEnemy);skillStart();near(p.cast,.15);near(p.lock.x,p.x);p.cast=0;releaseBurst();
 near(mp-p.mp,42.5);near(p.skillCD,12);near(p.shockReady-t,6.8);assert.equal(nearEnemy.frozenUntil,0);near(manaPrice(fire),18);
 const elite=unit(-1,0,4),boss=unit(-1,.4,10),common=unit(-1,-.3);foes=[elite,boss,common];
 pulseElement(p,currentPower(),false,false);near(common.frozenUntil-t,1.5);near(elite.frozenUntil-t,.75);assert(!boss.frozenUntil);
 const x=common.x;enemy(common,.2);near(common.x,x);render();
 terrain.push(wall);const far=unit(.55,0);foes=[far];const fireShot={x:-2,y:0,dx:1,dy:0,power:70,travel:0,speed:12,limit:7};
 assert(!advanceFlame(fireShot,1));assert(fireShot.x<0);near(far.hp,far.max);terrain.pop();
 start(2);const tgt=unit(-2,0);foes=[tgt];p.third=null;unleash(fire,true,{cost:20});advanceFlame(bolts.shift(),1);
 unleash(ice,false,{cost:22.5});assert(!p.shockReady);assert(tgt.frozenUntil>t);assert.equal(trip.record.unlocked.length,0);
 assert(!fitsMagic(11,[ice,fire]));assert(fitsMagic(12,[ice,fire]));assert(!fitsMagic(12,[ice,fire,callingCard('rot')]));
 start(0);homeChapter();key('Enter');key('Enter');key('Enter');p.level=3;offerEcho();
 const original=echoDraft.map(itemKey);key('Digit1');assert(!draft.armed);openChapter();key('Enter');key('Enter');p.level=3;offerEcho();
 assert.deepEqual(echoDraft.map(itemKey),original);pickEcho(0);assert.equal(trip.record.unlocked.length,1);
 key('Escape');key('KeyR');p.level=3;offerEcho();assert.equal(phase,'play');assert.equal(itemKey(p.echo),original[0]);assert.equal(trip.record.unlocked.length,1);
 console.log('All six loadouts, locked routes, stacks, health thresholds, elemental collisions, controls, collection and retry ledger OK')
});
