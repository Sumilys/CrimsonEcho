// 只在起手前读玩家已经走出的路线。锁定之后，预警落点不再移动。
const footwork={0:2.34,2:2.57,4:2.50,6:1.72,7:2.35,8:2.14};
// 追击只针对已发生的横移或后撤。对迎面冲来的敌人留在原地接战。
function stepRange(e){
 if(e.k>=6)return footwork[e.k];
 // Brandishing the knife up close uses a single planted step. The longer
 // pursuit is still reserved for an observed retreat.
 if(roundB>=4&&e.k===0&&distance(e,p)<=enemies[0].attackRange+combatRules.knifeStep)return combatRules.knifeStep;
 if(roundB<3||practice||!footwork[e.k])return 0;
 const d=distance(e,p),out=(p.x-e.x)*p.vx+(p.y-e.y)*p.vy;
 return d>1.85&&out>-.33*d&&hypot(p.vx,p.vy)>.7?footwork[e.k]:0
}
function intercept(e,d){
 if(d<.01)return p;
 const spec=enemies[e.k],toward=max(0,d-spec.attackRange-stepRange(e));
 const seconds=min(e.k===0?.44:e.k===7?.75:.57,toward/spec.moveSpeed);
 const leader=e.k===7||foes.some(o=>o!==e&&canHit(o)&&stepRange(o)&&distance(o,p)<d-.2);
 const offset=leader?e.flank*min(e.k===7?3:1.55,toward*.83):0;
 const lead={x:p.x+p.vx*seconds,y:p.y+p.vy*seconds};
 const point={x:lead.x-(e.y-p.y)/d*offset,y:lead.y+(e.x-p.x)/d*offset};
 return clear(p,point,.28)?point:clear(p,lead,.28)?lead:p
}
function shielded(e){
 if(roundB>=4&&e.k===6&&e.wind>.18)return true;
 if(e.brace)return shieldUp(e);
 return !e.wind&&!e.cd&&!e.retreat&&e.moving&&(e.k===6||roundB>=3&&(e.k===2||e.k===4))
}
function guardBolt(e,b){
 const bearing=e.brace?e.dir:e.bearing;
 if(!shielded(e)||!Number.isFinite(bearing)||cos(bearing-atan2(-b.dy,-b.dx))<.52)return 1;
 effect('parry',e,.19,{dir:bearing});return e.k===6?.35:e.k===4?.63:.74
}
function prepareStep(e,d){
 const reach=stepRange(e);
 if(!reach)return;
 const length=reach>1?min(reach,max(0,hypot(p.x-e.x+p.vx*windupFor(e.k)*.83,p.y-e.y+p.vy*windupFor(e.k)*.83)-.56)):min(reach,max(0,d-.66));
 lockStep(e,length,windupFor(e.k));
 e.swings=(e.swings||0)+1
}
function lockStep(e,length,delay){
 const dx=cos(e.dir),dy=sin(e.dir);
 let x=e.x,y=e.y;
 for(let n=1,N=Math.ceil(length/.05);n<=N;n++){
  const nx=e.x+dx*length*n/N,ny=e.y+dy*length*n/N;
  if(blocked(nx,ny)||foes.some(o=>o!==e&&canHit(o)&&hypot(nx-o.x,ny-o.y)<.57))break;
  x=nx;y=ny
 }
 e.plan={x,y,ox:e.x,oy:e.y,duration:min(delay*.64,.3)};
}
// Test each piece of real travel, before the final cone. A wall or another
// body stops the sweep. Ending windup here consumes this attack exactly once.
function advanceContact(e,s,x,y){
 const dx=x-e.x,dy=y-e.y,N=Math.ceil(hypot(dx,dy)/.045);
 const ux=cos(e.dir),uy=sin(e.dir),r=s.radius??combatRules.contactRadius;
 for(let i=0;i<N;i++){
  const nx=e.x+dx/N,ny=e.y+dy/N;
  if(blocked(nx,ny)||foes.some(o=>o!==e&&canHit(o)&&hypot(nx-o.x,ny-o.y)<.49)){
   s.stopped=true;return
  }
  const px=p.x-e.x,py=p.y-e.y;
  if(!p.dash&&px*ux+py*uy>=0&&hypot(p.x-nx,p.y-ny)<=r&&clear(e,p)){
   s.contact=true;e.wind=0;return
  }
  e.x=nx;e.y=ny
 }
}
function advanceStep(e){
 const s=e.plan;
 if(!s||s.stopped||e.wind>=s.duration)return;
 const u=1-e.wind/s.duration,f=u*u*(3-2*u),x=s.ox+(s.x-s.ox)*f,y=s.oy+(s.y-s.oy)*f;
 if(roundB>=4||s.raid)return advanceContact(e,s,x,y);
 // 身前有人就收步，不穿墙，也不穿过没有闪避的玩家。
 if(blocked(x,y)||!p.dash&&hypot(x-p.x,y-p.y)<.48&&hypot(x-p.x,y-p.y)<distance(e,p)||
    foes.some(o=>o!==e&&canHit(o)&&hypot(x-o.x,y-o.y)<.49))return;
 e.x=x;e.y=y
}
function resolveSwing(e,spec,damage){
 const heavy=e.k===4||e.k===6||e.moveType==='heavy';
 cue(heavy?'Cleave':'Knife',heavy?.164:.132,e,e.k===0?1.18:.944);
 const inFan=origin=>distance(origin,p)<=spec.attackRange&&cos(atan2(p.y-origin.y,p.x-origin.x)-e.dir)>=cos(spec.attackAngle*PI/360);
 // When another body cuts a step short, never hit outside the painted fan.
 const struck=clear(e,p)&&(roundB>=4&&e.plan?.contact||inFan(e)&&(roundB<4||!e.plan||inFan(e.plan)));
 if(struck){
  hurt(damage,e.k,e);
  if(roundB>=4&&!p.dash&&job===0&&(e.moveType==='bash'||e.k===6||e.moveType==='heavy'&&e.blockedBlade))pushFromShield(e)
 }
 e.blockedBlade=false;
 if(roundB>=4&&closeResult(e,spec,struck&&!p.dash))return;
 if(!e.plan)return;
 if(e.k===7)e.withdraw=.44;
 effect('edge',e,.2,{dir:e.dir,r:spec.attackRange,span:spec.attackAngle*PI/360});
 e.plan=null;e.routeAt=0;
 if(!struck||p.dash)e.cd+=.19;
 else if(e.k===0&&e.swings%3===2&&(stage||p.entered)){
  // 接刀也必须有自己的完整前摇，脱离正面就放弃连砍。
  e.follow=e.dir;e.cd=.36
 }
}
function footWarning(e,spec){
 const end=e.plan||e;
 if(e.plan){
  const {ox,oy,x,y}=end;
  if(roundB>=4&&hypot(x-ox,y-oy)>.01){
   const r=combatRules.contactRadius;
   g.save();g.translate(ox,oy);g.rotate(e.dir);
   g.fillStyle='#e0652740';g.fillRect(0,-r,hypot(x-ox,y-oy),2*r);
   for(const sign of [-1,1])line(0,sign*r,hypot(x-ox,y-oy),sign*r,'#ffae69cf',.024);
   g.restore()
  }
  line(ox,oy,x,y,'#ffa65c88',.1);
  const a=e.dir;
  for(const sign of [-1,1])line(x,y,x-.24*cos(a+.6*sign),y-.24*sin(a+.6*sign),'#ffe0a1',.038)
 }
 const heavy=e.moveType==='heavy';
 arc(end.x,end.y,spec.attackRange,e.dir,spec.attackAngle*PI/360,heavy?'#e34e224d':'#eb752b44',heavy?'#ff8860':'#f5ad5d');
 if(e.moveType)techniqueMark(e,end,spec)
}
function footEffects(){
 for(const f of fx){
  if(f.type!=='edge'&&f.type!=='parry')continue;
  const u=1-f.life/f.total,block=f.type==='parry';
  g.save();g.translate(f.x,f.y-(block?.68:.34));g.globalAlpha=1-u;
  if(block){
   for(let i=-2;i<=2;i++){
    const a=f.dir+i*.66;
    line(.38*cos(f.dir),.38*sin(f.dir),.38*cos(f.dir)+u*.51*cos(a),.38*sin(f.dir)+u*.51*sin(a),'#ffe0a0',.041)
   }
  }else{
   const angle=f.dir-f.span+2*f.span*min(1,u*1.6+.22);
   g.beginPath();g.arc(0,0,f.r*.93,f.dir-f.span,angle);
   g.strokeStyle='#ffcd98';g.lineWidth=.069;g.stroke()
  }
  g.restore()
 }
}
