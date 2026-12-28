// Actor poses are sampled from live combat state. No animation may advance a hit or extend a lock.
const sheets=Object.fromEntries(config.motion.map((s,i)=>[s.name,{...s,image:i+9}]));
const heroFamily=['Sword','Bow','Staff'];
const enemyFamily=['Raider','Fletcher','Guard','Hexer','Guard','Spear','Shield','Shade','Chief'];
const motionRow=[0,1,2,1,0,3,4,3];
const motionLeft=d=>d>=3&&d<=5;
const octant=a=>(Math.round(a*4/PI)+8)%8;
const phaseCell=(fraction,n)=>min(n-1,max(0,Math.floor(fraction*n)));
const idleLoop=[0,1,2,3,3,2,1,0];
let fallen=[],settling=0;
function resetAnimation(){
 fallen=[];settling=0;previousPositions.length=0;
 Object.assign(p,{stride:0,stepFx:null,facing:0,moving:false,landing:0,idle:0,stepWeight:0});
}
function pose(sheet,row,col){
 const s=sheets[sheet];
 return {image:s.image,...s.frames[row*s.cols+col]}
}
function blit(frame,x,y,flip,scale=1){
 const {image,px,py,w,h}=frame,k=scale/frame.ppu;
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);
 // A few neighboring stretched poses share a column of empty space at opposite corners.
 if(frame.trim){
  const gap=abs(frame.trim),left=frame.trim<0;
  g.beginPath();
  g.rect(((left?gap:0)-px)*k,-py*k,(w-(left?gap:0))*k,h*.5*k);
  g.rect(-px*k,(h*.5-py)*k,(w-(left?0:gap))*k,h*.5*k);
  g.clip()
 }
 g.drawImage(frame.live||imgs[image],frame.x,frame.y,w,h,-px*k,-py*k,w*k,h*k);g.restore()
}
// Smooth changes at the 22.5° boundaries while retaining exact mouse aim for combat.
function followFacing(previous,a){
 return cos(a-previous*PI/4)>cos(PI*.153)?previous:octant(a)
}
function updateGait(dt){
 const dist=hypot(p.vx,p.vy)*dt;
 p.moving=dist>.0001;
 const run=p.moving&& !p.dash;
 p.stepWeight=p.dash||p.push||p.hit>.02?0:clamp(p.stepWeight+(run?dt/.09:-dt/.105),0,1);
 const keepAim=job&&held&&!p.dash;
 const a=p.dash?p.dir:p.recover||p.cast?p.cut:p.wind||keepAim?aim:run?atan2(p.vy,p.vx):p.stepWeight?p.facing*PI/4:aim;
 p.facing=p.dash||p.recover||p.cast?octant(a):followFacing(p.facing,a);
 if(run){
  const back=keepAim&&p.vx*cos(a)+p.vy*sin(a)<0;
  p.stride=(p.stride+(back?-1:1)*dist/profile.stride+1)%1;
 }
 p.idle=run||p.dash||p.recover||p.wind||p.cast||p.hit||p.landing?0:p.idle+dt;
 if(p.dash){
  p.landing=profile.landing;p.dodgeFacing=p.facing;
  if(p.stepFx){p.stepFx.endX=p.x;p.stepFx.endY=p.y}
 }
 else p.landing=max(0,p.landing-dt)
}
function attackCell(){
 if(p.wind||p.cast)return phaseCell(1-(p.wind||p.cast)/(p.cast?castTime():p.charge),4);
 return 4+phaseCell(1-p.recover/(p.skillPose?rules.burstRecovery:p.rest),4)
}
function heroPose(){
 const family=heroFamily[job];
 const active=p.wind||p.recover||p.cast;
 if(!p.hp)return [pose('LastStand',job,phaseCell(settling/.59,8)),motionLeft(p.facing)];
 const dodge=p.dash||(!active&&p.landing);
 const d=dodge?p.dodgeFacing:p.facing,row=motionRow[d],flip=motionLeft(d);
 if(dodge){
  const cell=p.dash?phaseCell(1-p.dash/heroStats.dashDuration,6):6+phaseCell(1-p.landing/profile.landing,2);
  return [pose(profile.dodgeSheet,row,cell),flip]
 }
 if(active){
  const moving=p.moving&&job>0&&sheets[family+'Moving'];
  return [pose(family+(moving?'Moving':'Motion'),row,attackCell()),flip]
 }
 if(p.hit>.02)return [pose(family+'Ready',row,4+phaseCell((.19-p.hit)/.17,4)),flip];
 if(p.moving||p.stepWeight>0)return [runningFrame(job,row,p.stride,p.stepWeight),flip];
 // In the ambush keep the sword low. The last two idle cells lift the chin and chest.
 const cell=stage===2&&job===0?Math.floor(2.5*p.idle)%2:idleLoop[Math.floor(5*p.idle)%8];
 return [pose(family+'Ready',row,cell),flip]
}
function heroBody(){
 const [frame,flip]=heroPose();
 if(job===2&&p.dash)g.globalAlpha=blinkOpacity(1-p.dash/heroStats.dashDuration);
 blit(frame,p.x,p.y,flip)
}
// Readability holds are visual only. The lock and impact always come from the combat simulation.
function enemyChargeCell(k,progress){
 if(k===1)return progress<.16?phaseCell(progress/.16,2):progress<.32?2:3;
 if(k===3)return progress<.28?phaseCell(progress/.28,3):3;
 return phaseCell(progress/windupFor(k),4)
}
function enemyPose(e){
 if(roundB>=4){const cell=counterPose(e);if(cell)return cell}
 const {k,wind,cd}=e,spec=enemies[k],name=enemyFamily[k]+'Motion';
 if(wind)return pose(name,1,e.fault?phaseCell(1-wind/.92,4):enemyChargeCell(k,windupFor(k)-wind));
 const elapsed=e.swingAt==null?spec.recoveryDuration-cd:t-e.swingAt;
 if(e.fired&&elapsed<.34)return pose(name,1,4+phaseCell(elapsed/.34,4));
 if(e.hit>0)return pose(name,2,4+phaseCell(1-e.hit/.115,4));
 if(e.moving){
  const step=Math.floor(e.stride*8/(k===0?1.95:k===7?2.08:2.22))%8;
  return pose(name,0,e.retreat||e.withdraw?(8-step)%8:step)
 }
 return pose(name,2,idleLoop[Math.floor(8*t+abs(e.x)*1.7)%8])
}
function spriteFacesRight(e){
 const committed=e.k===5?e.cd>thrower.recoveryDuration-.24:e.cd||e.brace;
 return e.wind||committed?cos(e.dir)>0:e.x<p.x
}
function motionEnemy(e,flip){
 blit(enemyPose(e),e.x,e.y,flip,e.k===4?1.25:1)
}
function rememberDeath(e){
 const name=enemyFamily[e.k]+'Motion';
 if(!sheets[name])return;
 fallen.push({name,x:e.x,y:e.y,at:t,flip:e.wind||e.cd?cos(e.dir)>0:e.x<p.x,scale:e.k===4?1.25:officerScale(e.k)})
}
// On the last hit, finish the art without another AI, damage, or XP step.
function settleBattle(dt){
 if(phase!=='play'||paused||map||!focused)return;
 if(!started){p.idle+=dt;t+=dt;dirty=true;return}
 if((p.hp>0&&foes.length)||settling>=.96)return;
 settling+=dt;dirty=true;advanceCosmetics(dt);
 for(const key of ['recover','skillPose','hit','landing'])p[key]=max(0,p[key]-dt);
 p.moving=false;p.stepWeight=max(0,p.stepWeight-dt/.105);
 for(const e of foes){e.moving=false;e.hit=max(0,e.hit-dt)}
}
// The fixed simulation still commits one 1/60 s step at a time. Sample the two last
// positions only while painting, so high refresh displays and slow motion don't stutter.
let previousPositions=[],priorStep=0,priorWeight=0;
function samplePositions(){
 previousPositions.length=0;
 priorStep=p.stride;priorWeight=p.stepWeight;
 for(const obj of [p,...foes,...arrows,...bolts])previousPositions.push([obj,obj.x,obj.y])
}
function drawBetweenSteps(fraction){
 if(!previousPositions.length){render();return}
 const alpha=clamp(fraction,0,1);
 for(const item of previousPositions){
  const [obj,x,y]=item;
  item[3]=obj.x;item[4]=obj.y;
  obj.x=x+(obj.x-x)*alpha;obj.y=y+(obj.y-y)*alpha
 }
 const actual=p.stride,weight=p.stepWeight;
 if(previousPositions[0]?.[0]===p){
  p.stepWeight=priorWeight+(weight-priorWeight)*alpha;
  const increment=(actual-priorStep+1.5)%1-.5;
  p.stride=(priorStep+alpha*increment+1)%1
 }
 try{render()}finally{
  p.stride=actual;p.stepWeight=weight;
  for(const [obj,,,x,y] of previousPositions){obj.x=x;obj.y=y}
 }
}
function bodies(queue){
 for(const d of fallen){
  const age=t-d.at+(trip?.scene?.age||0);
  if(age>=.93)continue;
  queue.push([d.y-.05,()=>{
   g.save();g.globalAlpha=clamp((.93-age)/.36,0,1);
   pool(d.x,d.y,.8,.21,'#0a0609cb');
   blit(pose(d.name,3,phaseCell(age/.56,8)),d.x,d.y,d.flip,d.scale);g.restore()
  }])
 }
}
