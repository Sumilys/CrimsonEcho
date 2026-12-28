// B4 shares all timings with the Unity preview. Damage is sampled at release
// on the ground plane. A burst never gets a separate hit for its inner ring.
const combatRules=rules.counter;
function burstMultiplier(d){
 if(d>rules.burstRadius)return 0;
 if(roundB<4)return rules.burstPower;
 const {coreRadius,corePower,edgePower}=combatRules;
 return corePower+(edgePower-corePower)*clamp((d-coreRadius)/(rules.burstRadius-coreRadius),0,1)
}
function inGuardArc(dir,from){
 return cos(dir-from)>=cos(combatRules.guardArc*PI/360)
}
function shieldUp(e){
 if(!e.brace||e.brace.triggered)return false;
 const age=t-e.brace.at;
 return age>=combatRules.raiseTime&&age<=(e.k===4?combatRules.heavyWalk:combatRules.braceTime)
}
function lowerShield(e,delay){
 e.brace=null;e.reaction=0;e.routeAt=0;e.cd=delay;e.dropAt=t;e.fired=false;
 e.guardReady=t+combatRules.guardCooldown
}
function pushFromShield(e){
 if(artActive(arts.fury))return;
 const d=distance(p,e),left=combatRules.pushReach-d;
 if(left<=0)return;
 const a=d>.001?atan2(p.y-e.y,p.x-e.x):e.dir;
 p.push={x:cos(a),y:sin(a),left,time:.16};
 p.wind=buffer=0;slash=max(slash,.34)
}
function catchBlade(e,dir){
 e.blockedBlade=true;stats.blocks++;effect('parry',e,.26,{dir});cue('Guard',.278,e);
 floats.push({x:e.x,y:e.y-1.8,label:'格挡',life:.65,color:'#bceaff'});
 slash=max(slash,combatRules.rebound);buffer=0;
 return combatRules.guardFraction
}
function guardWind(e){
 return roundB>=4&&e.wind&&(e.moveType==='bash'||e.moveType==='heavy'&&e.wind>.12)
}
function checkGuard(e,dx,dy){
 if(e.k!==2&&e.k!==4&&e.k!==6)return 1;
 const from=atan2(-dy,-dx);
 if(guardWind(e))return inGuardArc(e.dir,from)?catchBlade(e,e.dir):1;
 if(e.brace?.triggered)return inGuardArc(e.dir,from)?catchBlade(e,e.dir):1;
 if(!e.brace&&shielded(e)&&Number.isFinite(e.bearing)&&cos(e.bearing-from)>=.52){
  if(e.k===2&&!(e.guardReady>t))e.reaction=t+1.67;
  return catchBlade(e,e.bearing)
 }
 if(!shieldUp(e)){
  // Finish any committed swing and its recovery. A hit cannot cancel a tell.
  if(e.k===2&&!e.brace&&!(e.guardReady>t))e.reaction=t+1.67;
  return 1
 }
 if(!inGuardArc(e.dir,from)){
  lowerShield(e,.76);stats.breaks++;
  effect('opening',e,.34);return 1
 }
 if(e.k===2)e.brace.triggered=t||Number.EPSILON;
 return catchBlade(e,e.dir)
}
function raiseShield(e,a,d){
 e.dir=a;e.reaction=0;e.fired=false;e.moveType=null;e.moving=false;
 e.brace={at:t,triggered:0,advance:e.k===4?min(.46,max(0,d-1.25)):0,walked:0};
 stats.guards++
}
function meleeShape(e){
 const spec=enemies[e.k],q=combatRules;
 const angle=e.moveType==='bash'?q.bashArc:e.moveType==='heavy'?q.heavyArc:
   e.moveType==='second'?q.secondArc:spec.attackAngle;
 return {attackRange:spec.attackRange,attackAngle:angle}
}
function beginTechnique(e,kind,d,dir){
 const q=combatRules;
 const delay=kind==='heavy'?q.heavyWind:windupFor(e.k);
 if(!admitAttack(e,delay))return false;
 e.dir=dir;e.wind=e.told=delay;e.moveType=kind;e.fired=false;e.lock={x:p.x,y:p.y};
 e.follow=null;e.brace=null;e.guardReady=t+q.guardCooldown;e.routeAt=0;
 const length=kind==='bash'?q.bashStep:kind==='heavy'?q.heavyStep:q.secondStep;
 lockStep(e,min(length,max(0,d-.65)),delay);
 if(kind==='bash')stats.bashes++;else if(kind==='heavy')stats.cleaves++;else stats.returns++;
 return true
}
function braced(e,d,a,dt){
 const g=e.brace,age=t-g.at,heavy=e.k===4;
 if(heavy&&g.walked<g.advance){
  // Advance in the same direction as the shield. Never swivel through the player.
  const step=min(g.advance-g.walked,dt*1.4);
  const x=e.x+step*cos(e.dir),y=e.y+step*sin(e.dir);
  if(hypot(x-p.x,y-p.y)>.68&&!blocked(x,y)&&!foes.some(o=>o!==e&&canHit(o)&&hypot(x-o.x,y-o.y)<.66)){
   g.walked+=step;e.x=x;e.y=y;d=distance(e,p)
  }
 }
 if(!heavy&&!g.triggered){
  if(age>=combatRules.braceTime)lowerShield(e,.55);
  return true
 }
 if(heavy&&age<combatRules.heavyWalk)return true;
 const expiry=(heavy?g.at+combatRules.heavyWalk:g.triggered)+.42;
 if(t>expiry||!inGuardArc(e.dir,a)||!clear(e,p)||d>(heavy?2.46:2.18)){
  lowerShield(e,.72);return true
 }
 // The axe is aimed once, as it goes up. The bash follows the original shield.
 beginTechnique(e,heavy?'heavy':'bash',d,heavy?a:e.dir);
 return true
}
function closeChoice(e,d,a,dt){
 if(e.brace)return braced(e,d,a,dt);
 if(e.follow!=null){
  if(t>e.followEnd||d>enemies[0].attackRange+.44||cos(a-e.follow)<.62||!clear(e,p)){
   e.follow=null;e.cd=.52;return true
  }
  beginTechnique(e,'second',d,e.follow);return true
 }
 if(e.guardReady>t||!clear(e,p,.04))return false;
 if((e.k===2&&e.reaction>=t&&d<=combatRules.guardReach)||
    (e.k===4&&d<=combatRules.heavyReach&&!stepRange(e))){
  raiseShield(e,a,d);return true
 }
 return false
}
function closeResult(e,spec,connected){
 const special=e.moveType;
 if(!special&&e.k!==0&&e.k!==2&&e.k!==4)return false;
 effect('edge',e,.2,{dir:e.dir,r:spec.attackRange,span:spec.attackAngle*PI/360,kind:special});
 e.plan=null;e.routeAt=0;
 if(special){
  // No endless chain. A missed heavy swing gives the largest opening.
  e.cd=special==='heavy'?1.28:special==='bash'?1.08:.97;
  if(!connected)e.cd+=combatRules.missWindow;
  return true
 }
 if(!connected){e.cd+=combatRules.whiffDelay;return true}
 if(e.k===0){
  e.landed=(e.landed||0)+1;
  if(e.landed%2===1&&(stage||p.entered||e.pair||practice===5)){
   e.follow=e.dir;e.cd=combatRules.secondDelay;e.followEnd=t+e.cd+.41
  }
 }
 return true
}
function counterPose(e){
 if(e.brace){
  const u=(t-e.brace.at)/combatRules.raiseTime;
  return pose('GoblinCounters',0,u<1?phaseCell(u,5):e.brace.triggered?7:5+phaseCell((u-1)*.34,3))
 }
 if(e.dropAt!=null&&e.cd>0&&t-e.dropAt<.29)
  return pose('GoblinCounters',0,6-phaseCell((t-e.dropAt)/.29,7));
 if(!e.moveType||!(e.wind||e.cd))return null;
 const row=e.moveType==='second'?3:e.moveType==='heavy'?2:1;
 const elapsed=t-e.swingAt;
 if(!e.wind&&elapsed>.67)return null;
 return pose('GoblinCounters',row,e.wind?phaseCell(1-e.wind/e.told,4):4+phaseCell(elapsed/.38,4))
}
// If a melee ally has pinned the player, a free archer can take a short step
// toward open ground before drawing. No rotation or reposition during the draw.
function crossfireStep(e,d,a,dt){
 const spec=enemies[e.k];
 if(e.retreat||d<spec.retreatTriggerDistance||d>spec.attackRange+.1){e.shift=null;return false}
 if(e.shift&&t>=e.shift.end)e.shift=null;
 if(!e.shift){
  if(e.nextShift>t)return false;
  const ally=foes.find(o=>o!==e&&canHit(o)&&[0,2,4,6,7].includes(o.k)&&distance(o,p)<2.05);
  if(!ally)return false;
  const axis=atan2(ally.y-p.y,ally.x-p.x);
  // Require six degrees of useful separation, even when directly in line.
  const spread=dir=>Math.acos(abs(cos(axis-dir)));
  let best=spread(a),goal=null;
  for(const s of [1,-1]){
   const x=e.x-.92*s*sin(a)+.16*cos(a),y=e.y+.92*s*cos(a)+.16*sin(a);
   const point={x,y},score=spread(atan2(y-p.y,x-p.x));
   if(score<=best+PI/30||distance(point,p)>spec.attackRange||!clear(e,point,.3)||!clear(point,p,.08,.68))continue;
   best=score;goal=point
  }
  e.nextShift=t+4.4;
  if(!goal)return false;
  e.shift={...goal,end:t+.41};stats.sidestep++
 }
 const r=distance(e,e.shift),dir=atan2(e.shift.y-e.y,e.shift.x-e.x);
 if(r<.05||!moveThrower(e,dir,min(r,spec.moveSpeed*dt),false)){e.shift=null;return false}
 return true
}
