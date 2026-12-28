// Chapter I. The two officers share grounded contact tests, but have different tactics.
// Timings are seconds. A stepped move includes the last "travel" seconds in its tell.
const bossMoves={
 chase: {name:'压肩突进',time:.91,travel:.33,range:7.1,contact:.70,power:.80},
 chop:  {name:'踏步重斩',time:.68,travel:.19,range:2.20,arc:132,step:1.44,power:1},
 hook:  {name:'反手回砍',time:.52,travel:.14,range:2.58,arc:175,step:.81,power:.82},
 breakFlag:{name:'折旗',time:.78},
 fault: {name:'裂地',time:.84,range:8.5,power:1.05},
 split: {name:'两侧崩裂',time:.70,power:.82},
 hammer:{name:'横扫',time:.68,travel:.18,range:2.68,arc:154,step:1.16,power:1},
 returnHammer:{name:'回身扫',time:.54,travel:.16,range:2.88,arc:182,step:.88,power:.8},
 leap:  {name:'跃锤',time:.94,range:8.5,radius:1.86,power:1.07},
 toll:  {name:'鸣钟',time:1.09,power:.8},
 order: {name:'号角令',time:.89,power:.71},
 spearRain:{name:'落矛',time:.43,radius:1.17},
 ram:   {name:'破阵',time:1.04,travel:.40,range:9.6,contact:.76,power:1.06},
 sundering:{name:'碎钟重锤',time:.72,radius:2.52,power:1.15}
};
const bossCuts={8:[.55],10:[.70,.35]};
const waveRules={speed:6.7,life:1.73,interval:.91,band:.18,gap:Math.PI*.204,core:1.07};
function isChief(e){return e.k===10||e.k===8&&stage===2&&(roundB>=4||!!checkpoint?.duel)}
function activeChief(){return (stage===2||stage===4)&&foes.find(e=>isChief(e)&&canHit(e))}
function bossData(e){
 if(e.tier)return;
 e.tier=1;e.turn=0;e.nextBell=e.nextFault=e.nextLeap=e.nextRush=0;
 stats.duel={kind:e.k,started:stats.time,events:{},statues:0,openings:0};
}
function bossHit(kind,id,power,attacker){
 const before=p.hp;
 hurt(power,kind,attacker);
 const fight=stats.duel;
 if(!fight||!before||fight.kind!==kind)return;
 const row=fight.events[id]??={hits:0,dodges:0,damage:0};
 if(p.dash)row.dodges++;
 else{row.hits++;row.damage+=before-p.hp;fight.last=id}
}
function bossPower(e){
 return enemies[e.k].attackDamage*(growing?1:.6)
}
// Read the last visible stride once. Neither target nor velocity is read during travel.
function bossHeading(e,lead){
 const scale=min(lead,1.5/max(.01,hypot(p.vx,p.vy)));
 const next={x:p.x+p.vx*scale,y:p.y+p.vy*scale};
 const q=clear(p,next,.28)&&clear(e,next,.05)?next:p;
 return atan2(q.y-e.y,q.x-e.x)
}
function chooseChief(e,d){
 if(e.tier===1&&e.hp<=e.max*bossCuts[8][0]){
  e.tier=2;e.nextFault=e.nextRush=0;
  announce('战旗折断　·　当心裂缝两侧的碎石',2.35);
  return 'breakFlag'
 }
 if(d>8||!clear(e,p,.04))return;
 if(e.followCrack&&d<7.3&&clear(e,p,.28)){
  e.followCrack=false;
  return d>2.8?'chase':'chop'
 }
 if(e.forceFault||e.turn>0&&t>=e.nextFault&&(e.turn%2||d>3.45)){
  e.forceFault=false;return 'fault'
 }
 if(d>3.28&&d<7.4&&t>=e.nextRush&&clear(e,p,.28))return 'chase';
 if(d<=3.28)return 'chop'
}
function chooseKing(e,d){
 const near=d<9.3;
 if(e.tier===1&&e.hp<=e.max*bossCuts[10][0]&&near){
  e.tier=2;e.nextRush=0;
  announce('钟楼号令　·　避开三处落矛',1.95);
  return 'order'
 }
 if(e.tier===2&&e.hp<=e.max*bossCuts[10][1]&&near){
  e.tier=3;e.nextLeap=0;e.shatterCombo=true;
  announce('钟槌碎裂　·　第二圈两侧有缺口',2.45);
  return 'toll'
 }
 if(!near)return;
 if(e.shatterCombo&&d<8.4&&clear(e,p,.28)){
  e.shatterCombo=false;
  if(d<=2.5)return 'sundering';
  e.dropHammer=true;return 'leap'
 }
 if(e.tier>=2&&e.nextRush<=t&&d<8.9&&(d>2.65||e.turn%3===1))return 'ram';
 if(e.turn>0&&t>=e.nextBell)return 'toll';
 if(e.tier>=2&&t>=e.nextOrder&&d>3.6)return 'order';
 if(!clear(e,p,.08))return;
 if(d<=2.78||d<=3.18&&e.nextLeap>t)return 'hammer';
 if(d<=bossMoves.leap.range&&t>=e.nextLeap&&clear(e,p,.28))return 'leap'
}
function nextBossMove(e){
 const d=distance(e,p),link=e.link;
 e.link=null;
 if(link){
  if(link==='ram'&&d<=9.2)return link;
  if(link==='sundering'&&d<4.45&&clear(e,p))return link;
  // A planted foot limits how far the second cut can turn. Crossing behind is a real escape.
  if((link==='hook'||link==='returnHammer')&&d<=3.6&&clear(e,p)&&
     cos(atan2(p.y-e.y,p.x-e.x)-e.dir)>-.36)return link;
  // If the follow-up no longer reaches, commit to a visible miss recovery.
  if(link!=='ram'){e.cd=.81;e.opening=true;return}
 }
 const kind=e.k===8?chooseChief(e,d):chooseKing(e,d);
 if(kind)e.turn++;
 return kind
}
function bossPursue(e,dt){
 const d=distance(e,p);
 if(!e.routeAt||t>=e.routeAt||e.goal&&distance(e,e.goal)<.13){
  let goal=p;
  if(d>3.8){
   const a=bossHeading(e,.27);
   const point={x:e.x+d*cos(a),y:e.y+d*sin(a)};
   if(clear(e,point,.30))goal=point
  }
  e.goal=clear(e,goal,.28)?goal:waypoint(e,p);e.routeAt=t+.18
 }
 const a=atan2(e.goal.y-e.y,e.goal.x-e.x);
 const speed=(d>5.4?5.16:e.k===8?3.65:3.89)*(e.slowUntil>t?.75/.85:1);
 moveThrower(e,a,speed*dt,false)
}
function chargeLock(e,move,d){
 const rush=!move.arc;
 const length=rush?min(move.range,d+(e.k===8?1.16:3.75)):min(move.step,max(0,d-.82));
 lockStep(e,length,e.told);
 const s=e.plan;
 s.raid=true;s.duration=move.travel;s.radius=move.contact??combatRules.contactRadius;
 if(!rush||distance(e,s)>=length-.01)return;
 // Capture the actual blocking base, not the tall artwork above it.
 const x=s.x+.057*cos(e.dir),y=s.y+.057*sin(e.dir);
 s.wall=terrain.find(o=>abs(o.x-x)<o.w/2+.28&&abs(o.y-y)<o.h/2+.28)
}
function beginBossMove(e,id){
 bossData(e);
 const spec=bossMoves[id],d=distance(e,p);
 const lead=id==='chase'?.34:id==='ram'?.38:id==='leap'?.25:id==='chop'?.16:id==='fault'?.19:0;
 e.dir=bossHeading(e,lead);e.intent=id;
 e.wind=e.told=spec.time;e.fired=e.opening=false;e.swingAt=null;
 e.origin={x:e.x,y:e.y};e.lock=e.plan=null;e.routeAt=0;e.stagger=0;e.cd=0;e.moving=false;
 if(spec.travel){
  chargeLock(e,spec,d);
  if(id==='chase'||id==='ram'){
   e.nextRush=t+(id==='ram'?5.45:3.5);cue('Dash',.213,e,.805);
   if(id==='ram'&&!e.explained){e.explained=true;announce('破阵　·　引它撞向石像',1.32)}
  }
 }else if(id==='leap'){
  const length=max(0,min(spec.range,d-.46));
  e.lock={x:e.x+length*cos(e.dir),y:e.y+length*sin(e.dir)};
  if(!clear(e,e.lock,.28)){
   e.dir=atan2(p.y-e.y,p.x-e.x);
   e.lock={x:e.x+length*cos(e.dir),y:e.y+length*sin(e.dir)}
  }
  e.nextLeap=t+(e.tier===3?2.45:3.65)
 }else if(id==='fault'){
  e.nextFault=t+(e.tier===2?3.4:4.5);e.lanes=crackLanes(e,false);cue('Chain',.143,e,.772)
 }else if(id==='breakFlag'){
  cue('Chain',.199,e,.843)
 }else if(id==='order'){
  e.nextOrder=t+9.5;
  const a=hypot(p.vx,p.vy)>1?atan2(p.vy,p.vx):e.dir+PI/2;
  e.salvo=[0,-1,1].map(i=>({x:p.x+i*2.04*cos(a),y:p.y+i*2.04*sin(a)}))
    .filter(o=>!blocked(o.x,o.y,.02));
  cue('Resolve',.23,e,.765)
 }else if(id==='toll'){
  e.nextBell=t+(e.tier===3?6.1:7.2);
  cue('Chain',.219,e,.827);
  if(e.tier<3)announce('首响　·　贴身青圈内安全，也可借掩体',1.51)
 }else if(id==='sundering'){
  e.lock={...e.origin};cue('Cleave',.223,e,.763)
 }
}
function bossEnemy(e,dt){
 bossData(e);
 e.moving=false;e.hit=max(0,e.hit-dt);
 if(e.wind){
  e.wind=max(0,e.wind-dt);
  if(e.plan)advanceStep(e);
  if(e.intent==='leap'){
   const u=clamp((1-e.wind/e.told-.4)/.6,0,1);
   e.x=e.origin.x+(e.lock.x-e.origin.x)*u;
   e.y=e.origin.y+(e.lock.y-e.origin.y)*u
  }
  if(!e.wind)resolveBossMove(e);
  return
 }
 if(e.cd>0){
  e.cd=max(0,e.cd-dt);
  if(!e.cd)e.stagger=0;
  return
 }
 e.opening=false;e.fired=false;
 const next=nextBossMove(e);
 if(next)beginBossMove(e,next);
 else if(!e.cd)bossPursue(e,dt)
}
// The centre of a fault goes dark before the two outer lanes light up.
// Keep these shapes fixed in the world so the second hit never follows a retreat.
function crackLanes(e,outer){
 const {x,y,dir}=e,dx=cos(dir),dy=sin(dir);
 const lanes=[];
 for(const shift of outer?[-2.02,2.02]:[0]){
  const start={x:x-dy*shift,y:y+dx*shift};
  if(!clear(e,start,.035))continue;
  const width=outer?1.22:.79;
  let end=0;
  for(let d=.12;d<bossMoves.fault.range;d+=.08){
   if(blocked(start.x+d*dx,start.y+d*dy,.035))break;
   end=d
  }
  if(end>.14)lanes.push({...start,dir,end,width});
 }
 return lanes
}
function inLane(q,point){
 const x=point.x-q.x,y=point.y-q.y,along=x*cos(q.dir)+y*sin(q.dir);
 return along>=0&&along<=q.end&&abs(y*cos(q.dir)-x*sin(q.dir))<=q.width
}
function crackImpact(lanes){
 for(const q of lanes)for(let i=.34;i<q.end;i+=.77){
  effect('fissure',{x:q.x+i*cos(q.dir),y:q.y+i*sin(q.dir)},.38)
 }
 shake=.13;cue('Rubble',.293)
}
function exposeBoss(e,seconds){
 e.link=null;e.opening=true;e.cd=e.stagger=seconds;
 stats.duel.openings++;effect('opening',e,.4)
}
function smashStatue(e,wall){
 if(wall.id!==19||!terrain.includes(wall))return false;
 stats.duel.statues++;
 terrain=terrain.filter(o=>o!==wall);
 corners=makeCorners();links=null;e.goal=null;e.routeAt=0;
 (e.ruins??=[]).push({x:wall.x,y:wall.y});
 effect('rubble',wall,.68);cue('Rubble',.31,wall);shake=.22;
 exposeBoss(e,2.12);
 announce('石像碎裂　·　窃钟王失衡',1.94);
 return true
}
function bossSwingHits(e,spec){
 const inside=at=>distance(at,p)<=spec.range&&cos(atan2(p.y-at.y,p.x-at.x)-e.dir)>=cos(spec.arc*PI/360);
 return clear(e,p)&&(e.plan.contact||inside(e)&&inside(e.plan))
}
function resolveBossMove(e){
 const id=e.intent,spec=bossMoves[id],damage=bossPower(e)*(spec.power||1);
 e.fired=true;e.swingAt=t;e.cd=.94;
 const chain=(next,gap)=>{e.link=next;e.cd=gap};
 const strike=()=>bossHit(e.k,id,damage,e);
 if(id==='breakFlag'){
  e.forceFault=true;e.cd=.12;shake=.126;cue('Chain',.257,e,.747);effect('banner',e,.58);return
 }
 if(id==='fault'){
  if(e.lanes.some(q=>inLane(q,p))&&clear(e,p))strike();
  crackImpact(e.lanes);
  if(e.tier===2){
   e.followCrack=true;
   const lanes=crackLanes(e,true);
   if(lanes.length)hazards.push({source:e,kind:'split',age:0,duration:bossMoves.split.time,lanes,
    x:e.x,y:e.y,damage:bossPower(e)*bossMoves.split.power})
  }
  exposeBoss(e,e.tier===2?1.47:1.14);
  return
 }
 if(id==='toll'){
  for(let i=0;i<(e.tier===3?2:1);i++){
   hazards.push({source:e,kind:'wave',x:e.x,y:e.y,age:-i*waveRules.interval,duration:waveRules.life,
    damage,split:!!i,dir:e.dir,core:i?0:waveRules.core})
  }
  e.cd=e.tier===3?1.57:1.03;
  return
 }
 if(id==='order'){
  hazards.push({source:e,kind:'spears',age:0,duration:bossMoves.spearRain.time,points:e.salvo,damage});
  cue('Spear',.222,e,.832);chain('ram',.26);return
 }
 if(id==='leap'||id==='sundering'){
  if(distance(e,p)<=spec.radius&&clear(e,p))strike();
  effect('dustRing',e,.36,{r:spec.radius});
  if(id==='leap'&&e.dropHammer){e.dropHammer=false;chain('sundering',.29)}
  else if(id==='leap')chain('returnHammer',.2);
  else exposeBoss(e,1.48)
 }else if(spec.arc){
  if(bossSwingHits(e,spec))strike();
  effect('edge',e,.25,{r:spec.range,dir:e.dir,span:spec.arc*PI/360});
  if(id==='chop')chain('hook',.205);
  else if(id==='hammer')chain('returnHammer',.2);
  else if(id==='returnHammer'&&e.tier===3)chain('sundering',.19);
  else e.cd=id==='hook'?1.03:.97
 }else{
  const s=e.plan;
  if(s.contact){
   strike();
   if(p.hp&&!artActive(arts.fury))p.push={x:cos(e.dir),y:sin(e.dir),left:id==='ram'?1.28:.74,time:.14}
  }
  if(!s.contact&&s.wall&&distance(s,e)<.08){
   if(id==='ram'&&smashStatue(e,s.wall)){e.plan=null;return}
   exposeBoss(e,id==='chase'?1.47:1.13);
   effect('dustRing',e,.32,{r:.86});cue('Stone',.156,e)
  }else chain(id==='ram'?'returnHammer':'hook',.205)
 }
 e.plan=null;shake=id==='sundering'?.22:.132;cue(id==='leap'||id==='sundering'||!spec.arc?'Crush':'Cleave',id==='sundering'?.329:.253,e,e.k===10?.833:1)
}
function waveGap(h,point){
 if(!h.split)return false;
 const x=point.x-h.x,y=point.y-h.y,d=hypot(x,y);
 return d<.12||abs(x*cos(h.dir)+y*sin(h.dir))<=d*sin(waveRules.gap)
}
// Consume the leading edge once even if it crossed a moving player between frames.
function stepWave(h){
 const old=h.r||0;
 if(!old)bellNote(h.split?.69:.92);
 h.r=waveRules.speed*h.age;
 const d=distance(h,p),before=h.lastRange??d;h.lastRange=d;
 if(h.r<(h.core||0))return;
 if(h.core&&old<h.core&&d<h.core){h.spent=true;return}
 if(h.spent||before<old-waveRules.band||d>h.r+waveRules.band)return;
 h.spent=true;
 if(d>=(h.core||0)&&!waveGap(h,p)&&clear(h,p,.02))bossHit(10,'toll',h.damage,h.source)
}
function finishBossZone(h){
 if(h.kind==='split'){
  if(h.lanes.some(q=>inLane(q,p))&&clear(h,p))bossHit(8,'split',h.damage,h.source);
  crackImpact(h.lanes)
 }else if(h.kind==='spears'){
  if(h.points.some(q=>distance(q,p)<=bossMoves.spearRain.radius&&clear(q,p)))bossHit(10,'spearRain',h.damage,h.source);
  for(const point of h.points)effect('stake',point,.72);
  cue('Shaft',.215,null,.787);shake=.085
 }
}
