// Exercise the player entry point, including real selection and right-click controls.
const html=process.argv[2]?require('node:fs').readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
require('./check-page.cjs')(html,()=>{
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const near=(a,b)=>assert(abs(a-b)<1e-6,a+' != '+b);
 const maxhp=()=>heroStats.maxHealth;
 boot();rafFrames(1);Math.random=()=>.999;
 const start=(role,route)=>{
  homeChapter();selected=role;tryClasses();
  key(route==='alt'?'ArrowRight':'ArrowLeft');key('KeyE');
  if(route)key('KeyF');
  key('Enter');started=true;assert.equal(phase,'play');
  p.x=-3;p.y=0;p.cut=aim=heading=0;mouse=null;
  render()
 };
 const use=()=>{requestSkill({x:p.x+4,y:0});skillStart();render()};
 const dummy=(x,k=0)=>Object.assign(makeEnemy([x,0,k]),{side:false,hp:3000,max:3000});
 for(const e of chapterCatalog()){
  const lines=inscription(e);assert.equal(lines.length,3,e.name);
  assert(lines.every(s=>s&&!/undefined|NaN/.test(s)),e.name)
 }
 start(0);use();assert(unyielding());near(p.buff,5);
 start(0,'alt');p.hp=maxhp()*.5;
 const before=rate();use();
 assert.equal(activeName(),'狂血沸腾');assert(!unyielding());near(rate(),before*1.25);
 near(stealRate(.05),.17);near(p.skillCD,20);
 let hp=p.hp;bleedOut(.35);near(p.hp,hp);
 drain(20);near(p.hp,hp+3.4);
 p.hp=.26*maxhp();near(stealRate(.05),.25);
 pushFromShield(dummy(-3.1,6));assert(!p.push);
 p.hp=.5*maxhp();
 hp=p.hp;hurt(10);near(hp-p.hp,10*100/(100+heroStats.defense)*(1-heroStats.damageReduction));
 hp=p.hp;
 for(let i=0;i<300;i++){bleedOut(1/60);stepHero(1/60)}
 near(p.buff,0);near(p.hp,hp);
 bleedOut(1);near(p.hp,hp-.01*maxhp());near(stealRate(.05),.05);
 start(0,'main');use();
 assert(!unyielding());assert.equal(activeName(),'魔刃解放');
 near(stealRate(.05),.05);
 foes=[dummy(-2)];const power=currentPower();melee();
 near(3000-foes[0].hp,power*1.5*100/(100+enemies[0].defense));
 assert.equal(bolts.length,1);near(bolts[0].power,power);assert(bolts[0].hit.has(foes[0]));
 start(1,'main');use();assert.equal(activeName(),'风行箭舞');
 const run=held=>{
  if(held)buffer=1;for(let i=0;i<240;i++)stepHero(1/60);
  return stats.shots
 };
 const n=run(false);assert(n>4);
 start(1,'main');use();held=true;assert.equal(run(true),n);held=false;
 start(1,'alt');use();assert.equal(activeName(),'贯星一矢');
 assert(drawingStar());queued=.1;stepHero(.016);assert.equal(p.cast,0);assert.equal(p.skillCD,0);assert.equal(stats.casts,0);
 start(1,'alt');foes=[dummy(-2),dummy(-1),dummy(0),dummy(1)];
 markQuarry(foes[0]);use();for(let i=0;i<34;i++)stepHero(1/60);
 assert.equal(stats.casts,1);assert.equal(bolts.length,1);assert(p.skillCD>8);
 const shot=bolts[0];render();assert(!advanceBolt(shot,.3));assert.equal(shot.hit.size,3);
 near(3000-foes[0].hp,currentPower()*4.6*1.3*1.04*100/(100+enemies[0].defense));
 near(foes[3].hp,3000);near(foes[1].hp,foes[2].hp);
 start(1,'alt');foes=[Object.assign(dummy(-2,6),{moving:true,bearing:PI}),dummy(0)];
 use();for(let i=0;i<34;i++)stepHero(1/60);advanceBolt(bolts[0],.35);
 assert(foes[0].hp<3000);near(foes[1].hp,3000);
 start(1);use();assert.equal(activeName(),'疾风连射');near(p.buff,4);
 start(2,'main');assert(!mainTechnique());assert(curseSlot(true)&&curseSlot(false));
 start(2,'alt');assert(!mainTechnique());assert.equal(curseSlot(true).id,'fireball');assert.equal(curseSlot(false).id,'frost');
 homeChapter();screenAt('settings');key('ArrowLeft');near(mixLevel('music'),.6);near(mixLevel('combat'),.9);
 key('ArrowDown');key('ArrowRight');near(mixLevel('ui'),.8);render();
 console.log('Right-click replacement, fury boundaries, lifesteal, charge, piercing, 6 routes, '+chapterCatalog().length+' cards and audio settings OK')
});
