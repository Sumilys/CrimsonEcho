// Run against the same inline payload as the single-file build. No canvas/GPU needed.
const assert=require('node:assert/strict'),html=require('./build.cjs');
const document={images:[],querySelector:()=>({style:{},getContext:()=>({})})};
const window={addEventListener(){}};
eval(html.split('<script>')[1].split('</script>')[0]+`
const nearly=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,a+' != '+b);
const sim=(n,dt=.01)=>{for(let i=0;i<n;i++)tick(dt)};
function arena(id,count=1){
 selected=id;growing=false;roundB=2;reset();started=true;Math.random=()=>.99;
 p.x=-15;p.y=0;mouse=null;
 foes=foes.filter(e=>!e.side&&e.k===0).slice(0,count);
 for(let i=0;i<foes.length;i++)Object.assign(foes[i],{x:-14,y:i*.3,hp:300,max:300,cd:100});
}
function tap(){buffer=.15}
assert.deepEqual(classes.map(s=>s.characterClass),[0,1,2]);
for(let id=0;id<3;id++){
 arena(id);assert.equal(p.hp,[150,110,90][id]);assert.equal(heroStats.moveSpeed,4.5);
 p.level=50;recalc();assert.equal(heroStats.attackPower,[192,170,277][id]);
 assert.equal(heroStats.maxHealth,[840,440,321][id]);assert.equal(heroStats.maxMana,id===2?332:0);
}
arena(0,3);p.hp=50;tap();sim(16);
nearly(p.hp,50+3*20/1.05*.05);
nearly(stats.connected,1);nearly(stats.damageDone,3*20/1.05);
arena(0);p.hp=80;foes[0].hp=1;tap();sim(20);nearly(p.hp,80.05);
arena(0,3);p.hp=75;requestSkill();sim(1);assert.equal(stats.casts,1);assert.equal(p.skillCD,20);
hurt(20);nearly(75-p.hp,20/1.12*.75);
tap();sim(18);nearly(stats.healed,7.5);
drain(200);nearly(stats.healed,7.5);
sim(27);drain(200);nearly(stats.healed,12);
sim(501);assert.equal(p.buff,0);assert(p.skillCD>14);
console.log('PASS class IDs, growth, real HP loss, shared single-hit, ICD and rolling drain caps, Resolve');
arena(1);foes[0].x=-9;tap();sim(17);assert.equal(stats.damageDone,0);assert.equal(bolts.length,1);
heroStats.attackPower=80;sim(45);nearly(stats.damageDone,16/1.05);
arena(1,2);foes[0].x=-9;foes[1].x=-14.85;foes[1].y=0;tap();sim(30);
nearly(foes[0].hp,300);nearly(foes[1].hp,300-16/1.05);
arena(1);requestSkill();sim(1);nearly(rate(),1.2);nearly(p.skillCD,12);
heroStats.attackSpeed=2.8;nearly(rate(),3);sim(410);nearly(rate(),2.5);
arena(1);foes[0].x=-6.9;tap();sim(70);nearly(stats.damageDone,0);assert.equal(bolts.length,0);
for(let id of [1,2]){
 arena(id);p.x=-16;p.y=-4;foes[0].x=-12;foes[0].y=-4;tap();sim(85);
 assert.equal(stats.damageDone,0);assert.equal(bolts.length,0);
}
console.log('PASS projectile travel, snapshot, 1st contact, point blank, range, walls, Gale and speed cap');
arena(2);assert.equal(p.mp,100);tap();sim(50);nearly(p.mp,100);nearly(stats.damageDone,30/1.05);
arena(2,3);requestSkill({x:-14,y:0});sim(16);
assert(p.cast>0);nearly(p.mp,100);nearly(p.skillCD,0);queued=.1;sim(40);
nearly(p.mp,100);nearly(p.skillCD,0);assert.equal(stats.casts,0);nearly(stats.damageDone,0);
arena(2,3);Math.random=()=>0;requestSkill({x:-14,y:0});sim(32);
nearly(p.mp,65);nearly(p.skillCD,6);nearly(stats.damageDone,3*120/1.05);assert.equal(stats.crits,0);
requestSkill({x:-14,y:0});sim(100);nearly(p.mp,68);nearly(p.skillCD,5);assert.equal(stats.casts,1);
arena(2);p.mp=30;requestSkill({x:-14,y:0});sim(50);nearly(p.mp,31.5);nearly(p.skillCD,0);
arena(2);p.x=-16;p.y=-4;requestSkill({x:-12,y:-4});sim(45);nearly(p.mp,100);assert.equal(stats.casts,0);
arena(2);p.x=-16;p.y=-4;foes[0].x=-14;foes[0].y=-2.9;requestSkill({x:-15.6,y:-3.1});sim(40);assert.equal(stats.casts,1);nearly(stats.damageDone,0);
arena(2);p.x=-.8;open=true;p.mp=40;p.skillCD=4;keys.add('KeyD');sim(25);assert(p.entered);nearly(p.mp,40.75);nearly(p.skillCD,3.75);
paused=true;sim(150);nearly(p.mp,40.75);nearly(p.skillCD,3.75);
console.log('PASS free bolt, cost on valid release only, burst AoE/LOS, regen, cancel and gate carry');
for(let id=0;id<3;id++){
 arena(id);growing=true;const max=heroStats.maxHealth;p.hp-=10;
 for(let n=0;n<7;n++)takeExperience({k:0});
 assert.equal(p.level,3);assert.equal(phase,'reward');assert.equal(echoDraft.length,5);
 assert.equal(new Set(echoDraft.map(e=>e.id)).size,5);
 assert(specialEchoes[id].includes(echoDraft[0]));
 nearly(heroStats.maxHealth-p.hp,10);const before=stats.time;sim(5);nearly(stats.time,before);
 const option=echoDraft[0];pickEcho(0);pickEcho(2);assert.equal(p.echo,option);assert.equal(phase,'play');
}
arena(0);p.echo=specialEchoes[0][0];tap();sim(318);nearly(stats.damageDone,29/1.05);
arena(1);p.echo=specialEchoes[1][0];tap();sim(32);nearly(rate(),1.03);sim(210);nearly(rate(),1);
arena(2);p.echo=specialEchoes[2][0];tap();sim(50);assert(foes[0].weak>t);
console.log('PASS level 3 choices, class filter, pause, unique take, HP delta, burn, string, curse');
`)

