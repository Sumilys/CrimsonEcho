// The optional spectator and offline comparisons share movement and aim.
let watching=false,watchFrame=0,watchDelay=0;
function spectate(){
 if(phase==='camp')startKeep();
 else if(phase==='choose')reset();
 else return;
 watching=started=breakdown=true;
 watchFrame=watchDelay=0;
 clearInput()
}
function advanceFrame(){
 if(watching){
  drive(2,watchFrame++);
 }
 tick(1/60);
 if(watching&&phase==='reward')watchDelay=1.9
}
// No stat changes or repositioning. Reconsider inputs every 100 ms.
function drive(style,frame) {
 const readsTells=style===3||watching;
 if(style===3)style=2;
 if (phase==='reward')pickEcho(0);
 if (frame%6!==0)return;
 keys.clear();
 if(waveWait){held=false;return}
 const gate=!stage&&open&&!p.entered;
 const alive=foes.filter(canHit).sort((a,b)=>distance(p,a)-distance(p,b));
 const target=gate?{x:1.5,y:0}:alive.find(e=>clear(p,e,.08))||alive[0];
 const d=distance(target,p);
 let angleTo=o=>atan2(o.y-p.y,o.x-p.x);
 let moveAngle=angleTo(target),go=false;
 const corner=!clear(p,target,.28)&&waypoint(p,target);
 if(corner){moveAngle=angleTo(corner);go=true}
 if(!stage&&(gate||p.entered&&p.x<0)&&p.x>-1.5&&abs(p.y)>1.85){
  moveAngle=-Math.sign(p.y)*PI/2;go=true
 }
 const range=heroStats.attackRange;
 const threat=alive.find(e=>e.wind>0&&e.wind<=.29&&
  (e.k===3?distance(e.lock,p)<enemies[3].areaRadius:e.k!==1&&e.k!==5&&distance(p,e)<enemies[e.k].attackRange+.05));
 const wave=style&&hazards.find(h=>h.kind==='wave'&&!h.spent&&h.age>0&&Math.abs(distance(h,p)-h.r)<.89&&clear(h,p));
 const danger=wave||threat||arrows.find(b=>distance(b,p)<1.8&&(p.x-b.x)*b.dx+(p.y-b.y)*b.dy>0);
 positionCamera();
 mouse={x:clamp(640+(target.x-camX)*z,0,1279),y:clamp(360+(target.y-.48-camY)*z,0,719)};
 held=!gate&&d<=range+.27&&clear(p,target,.08);
 if(!gate&&d<(job?range-.24:2.2)&&!p.skillCD&&!p.cast&&!skillQueue&&clear(p,target,.08))requestSkill();
 if(style&&stage>=3&&!p.cast&&!skillQueue&&job===2&&curseSlot(true)&&d<range-.15&&!p.extraCD&&p.mp>=spellInfo(curseSlot(true)).cost&&clear(p,target))requestCurse();
 if(gate||d>range-(job?.85:.31))go=true;
 else if(style&&danger&&!p.dash){
  if(style===2&&!p.cd)queued=.1;
  moveAngle=angleTo(danger)+PI/2;go=true
 }else if(job&&style&&d<3.65&&!p.cast){
  // Retreat diagonally if there is space. Reverse the orbit at the margins.
  const base=angleTo(target);
  for(const delta of [2.36,-2.36,1.57,-1.57,0]){
   const a=base+delta,step={x:p.x+cos(a)*1.55,y:p.y+sin(a)*1.55};
   if(!clear(p,step,.31))continue;
   moveAngle=a;go=true;break
  }
 }
 if(stage>=3&&style&&!p.dash){
  const burn=hazards.find(h=>(h.kind==='fire'||h.kind==='pot')&&distance(h,p)<1.59);
  const mark=alive.find(e=>e.wind&&['flask','leap'].includes(e.intent)&&distance(e.lock,p)<1.87);
  if((burn||mark)&&(job||stage!==3||t-p.contactAt<3.2)){
   const center=burn||mark.lock;
   moveAngle=distance(center,p)>.12?angleTo(center)+PI:angleTo(target)+PI/2;go=true;
   if(blocked(p.x+cos(moveAngle)*.7,p.y+sin(moveAngle)*.7))moveAngle+=PI/2;
   if(mark?.intent==='leap'&&mark.wind<=.17&&style===2&&!p.cd)queued=.1
  }
  if(wave&&style===2&&!p.cd){queued=.1;moveAngle=angleTo(wave);go=true}
 }
 if(readsTells&&style===2&&!p.dash&&activeChief()){
  const response=readOfficer(target);
  if(response){
   queued=response.dash&&!p.cd?.1:0;
   go=response.walk;moveAngle=response.a;
   if(response.pause)held=false
  }
 }
 if(go){
  if(abs(cos(moveAngle))>.38)keys.add(cos(moveAngle)>0?'KeyD':'KeyA');
  if(abs(sin(moveAngle))>.38)keys.add(sin(moveAngle)>0?'KeyS':'KeyW');
  // Rounding an unobstructed diagonal to a single key can push straight into
  // the corner of a crate. Step along the other axis for one decision instead.
  if(keys.size===1){
   const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
   if(blocked(p.x+.08*dx,p.y+.08*dy)){
    keys.clear();
    keys.add(dx?(sin(moveAngle)>0?'KeyS':'KeyW'):(cos(moveAngle)>0?'KeyD':'KeyA'))
   }
  }
 }
}

// The spectator gets the same controls, costs, collisions and 100 ms decisions as before.
// It can react to a visible warning after 180 ms. No destination or damage is forced.
function readOfficer(e){
 const d=distance(e,p),a=atan2(e.y-p.y,e.x-p.x),kind=e.intent;
 const walk=(angle,dash=false,pause=false)=>({a:angle,dash,pause,walk:true});
 const hold=()=>({a,walk:false});
 const room=(angle,n=1.33)=>{
  const keyAngle=octant(angle)*PI/4;
  return clear(p,{x:p.x+cos(keyAngle)*n,y:p.y+sin(keyAngle)*n},.28)
 };
 const side=normal=>room(normal)?normal:room(normal+PI)?normal+PI:a;
 // Pick one reachable WASD direction. Never round a diagonal through the base of a bell.
 function leave(circles){
  let best=-Infinity,angle=a;
  for(let i=0;i<8;i++){
   const step=i*PI/4;
   if(!room(step,.94))continue;
   const point={x:p.x+1.54*cos(step),y:p.y+1.54*sin(step)};
   const margin=min(...circles.map(q=>distance(point,q)))+.09*cos(step-a)+(room(step,1.54)?.23:0);
   if(margin>best){best=margin;angle=step}
  }
  return angle
 }
 const marked=hazards.find(h=>h.kind==='spears');
 const spears=marked?.points||(kind==='order'&&e.wind&&e.told-e.wind>=.18?e.salvo:null);
 if(spears?.some(q=>distance(q,p)<1.43)){
  return walk(leave(spears),!!marked&&marked.duration-marked.age<.13,true)
 }
 const split=hazards.find(h=>h.kind==='split');
 if(split){
  const lane=split.lanes.find(q=>inLane(q,p));
  if(lane){
   const n=lane.dir+PI/2,cross=(p.x-split.x)*cos(n)+(p.y-split.y)*sin(n);
   return walk(n+(cross>0?PI:0),false,true)
  }
  return job?hold():walk(a)
 }
 const wave=hazards.find(h=>h.kind==='wave'&&!h.spent);
 if(wave&&clear(wave,p,.02)){
  const away=atan2(p.y-wave.y,p.x-wave.x),r=distance(wave,p);
  if(!wave.split&&r<wave.core)return hold();
  if(wave.split){
   if(waveGap(wave,p))return hold();
   const n=wave.dir+(sin(away-wave.dir)>0?PI/2:-PI/2);
   if(wave.age<0||r>(wave.r||0)+1.6)return walk(side(n),false,true)
  }
  if(wave.age>=0&&r<(wave.r||0)+1.11)return walk(away+PI,true)
  return hold()
 }
 if(!e.wind||e.told-e.wind<.18)return;
 if(kind==='toll'){
  if(d<.77)return hold();
  if(d<2.45&&room(a,.5))return walk(a);
  return hold()
 }
 if(kind==='fault'){
  const q=e.lanes[0];
  if(!q||!inLane({...q,width:q.width+.18},p))return hold();
  return walk(side(e.dir+PI/2),false,true)
 }
 if(kind==='chase'||kind==='ram'){
  const rel=(p.y-e.origin.y)*cos(e.dir)-(p.x-e.origin.x)*sin(e.dir);
  if(abs(rel)>.94)return hold();
  return walk(side(e.dir+(rel<0?-PI/2:PI/2)),false,true)
 }
 if(kind==='sundering'||kind==='leap'){
  if(distance(p,e.lock)>bossMoves[kind].radius+.24)return hold();
  return walk(leave([e.lock]),e.wind<=.135,true)
 }
 const spec=bossMoves[kind];
 if(spec.arc){
  if(d>spec.range+spec.step+.1)return hold();
  if(cos(a+PI-e.dir)<cos(spec.arc*PI/360)&&d>1.02)return hold();
  if(!p.cd&&d<2.18&&e.wind<.33&&room(a,2.35))return walk(a,true);
  if(d>1.8&&room(a+PI))return walk(a+PI,e.wind<.21&&distance(e.plan,p)<spec.range+.26,true);
  const angle=side(a+PI/2);
  return walk(angle,e.wind<=.2,true)
 }
}
