// 世界坐标为脚底平面。弹道投影与命中共用位置，发光主体绘制在武器高度。
function line(x,y,x2,y2,color,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function circle(x,y,r,color,w,start=0,end=2*PI){
 g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function sparkle(x,y,size,color){
 g.fillStyle=color;g.beginPath();
 for(let i=0;i<8;i++){
  const a=i*PI/4,l=size*(i%2?.27:1);
  g.lineTo(x+cos(a)*l,y+sin(a)*l)
 }
 g.closePath();g.fill()
}
function playerFloor(){
 // Two short strokes remain visible against dark paving without filling the feet.
 if(!p.buff&&!map){
  g.save();g.translate(p.x,p.y);g.scale(1,.48);
  circle(0,0,.56,identities[job].accent+'c5',.04,.24,1.03);
  circle(0,0,.56,identities[job].accent+'c5',.04,PI-1.03,PI-.24);
  g.restore()
 }
 if(job===2&&p.cast&&p.lock&&p.spell?.id!=='fireball'){
  const {x,y}=p.lock,ok=validBurst(p.lock),r=p.spell?spellInfo(p.spell).r:rules.burstRadius,u=1-p.cast/(isElement(p.spell)?spellInfo(p.spell).wind:rules.burstWindup);
  const color=ok?(p.spell?.id==='frost'?'#98e8ff':p.spell?'#d2a2ff':'#88e5ff'):'#fc907d';
  pool(x,y,r,r,color+'54');circle(x,y,r,color,.036);
  if(roundB>=4&&!p.spell){
   const core=combatRules.coreRadius;
   pool(x,y,core*1.4,core*1.4,color+'c2');
   circle(x,y,core,ok?'#e5ffff':color,.035);
   circle(x,y,r-(r-core)*u,color,.018)
  }else circle(x,y,r*(1-u),color,.018);
  for(let i=0;i<6;i++){
   let a=i*PI/3+u*.55;
   line(x+r*cos(a),y+r*sin(a),x+r*cos(a+2.094),y+r*sin(a+2.094),color+'a8',.017)
  }
 }
 if(p.buff>0){
  const col=mainTechnique()?.color||(job===0?'#ffc067':'#8cffe0'),rad=job===0?.84:.72;
  g.save();g.translate(p.x,p.y);g.scale(1,.59);circle(0,0,rad,col+'84',.023);
  for(let k=0;k<6;k++){
   const a=t*1.8+k*PI/3;circle(0,0,rad-.065,col,.037,a,a+.65)
  }
  g.restore()
 }
 if(p.stepFx&&t-p.stepFx.at<.47)drawDodge(job,p.stepFx,t-p.stepFx.at,heroStats.dashDuration)
}
function playerAura(){
 if(p.buff){
  const col=mainTechnique()?.color||(job===0?'#ffaa57':'#7affb5');
  for(let i=0;i<8;i++){
   const h=(t*1.2+i*.37)%1,x=p.x+cos(i*1.77+t)*.6;
   line(x,p.y-h*1.4,x-.03,p.y-h*1.4+.08,col+'bb',.025)
  }
 }
 if(drawingStar())return drawStarCharge();
 if(p.cast){
  const f=1-p.cast/(isElement(p.spell)?spellInfo(p.spell).wind:rules.burstWindup);
  pool(p.x,p.y-1.36,.68,.68,p.spell?.id==='fireball'?'#ff803f9d':'#69cdff88');sparkle(p.x,p.y-1.36,f*.23,'#e7ffff')
 }
}
function drawShots(){
 for(const b of bolts){
  pool(b.x,b.y,.25,.11,'#120f14a8');
  g.save();g.translate(b.x,b.y-.73);g.rotate(atan2(b.dy,b.dx));
  if(b.fire){paintFlame();g.restore();continue}
  if(b.piercing){drawStarShot();g.restore();continue}
  if(b.blade){
   if(b.brand){pool(-.19,0,1,1,'#ff6c1177');g.scale(1.24,1.24)}
   
   for(let j=0;j<3;j++)circle(-.72-j*.11,0,.84,['#fff6da','#ffc375','#ff6228aa'][j],.045,-.79,.79);
   g.restore();continue
  }
  if(b.mage){
   pool(-.15,0,.63,.29,'#4d9fffdb');pool(0,0,.28,.19,'#95fcff');
   line(-.61,0,.05,0,'#9feaff',.039);sparkle(0,0,.145,'#f5ffff');
   for(let i=0;i<6;i++)g.fillStyle='#bcffff',g.fillRect(-i*.11,.09*sin(i*2+t*20),.025,.026)
  }else{
   if(b.steered){pool(-.4,0,.82,.26,'#73e0c090');sparkle(-.21,0,.088,'#defacc')}
   line(-1,0,-.44,0,'#91ebbd78',.046);
   line(-.61,0,.02,0,'#192b21',.073);line(-.61,0,.02,0,'#dbf5d5',.029);
   for(let s of [-1,1]){
    line(.04,0,-.09,.049*s,'#f3fff4',.04);
    line(-.44,0,-.63,.065*s,'#96d592',.055)
   }
  }
  g.restore()
 }
}
function impacts(){
 for(const b of fx){
  const u=1-b.life/b.total,a=1-u;
  g.save();g.translate(b.x,b.y);g.globalAlpha=min(1,a*1.6);
  if(b.type==='nova'){
   const r=rules.burstRadius;
   if(roundB>=4){
    pool(0,0,combatRules.coreRadius*1.6,combatRules.coreRadius*1.6,'#e3ffff');
    circle(0,0,combatRules.coreRadius,'#f0ffff',.049*a)
   }
   pool(0,0,r,r,'#76d9ffaf');circle(0,0,r*(1-a**4),'#bafaff',.075*a);
   circle(0,0,r,'#76adff',.026);
   for(let j=0;j<12;j++){
    const angle=j*PI/6+.17,dist=r*(.46+.54*u);
    let x=cos(angle)*dist,y=sin(angle)*dist;
    line(x*.41,y*.41,x,y,j%2?'#95d5ff':'#e2fcff',.025*a);
    sparkle(x,y-u*.32,.12*a,j%3?'#b4f5ff':'#ffffff')
   }
   sparkle(0,0,.84*a,'#e6ffff');circle(0,0,.56+u,'#d2faff',.04*a)
  }else if(['resolve','feather','rise'].includes(b.type)){
   const shade=b.art?.color||(b.type==='feather'?'#9ef1b0':'#ffca71');
   for(let j=0;j<10;j++){
    let x=cos(j*.628)*(.56+u*.36),y=sin(j*.628)*.38;
    line(x,y-u*1.4,x,y-u*1.4-.4*a,shade,.036*a)
   }
   g.scale(1,.52);circle(0,0,.45+u,shade,.047*a)
  }else{
   const ash=b.type==='ashes',crit=b.type==='critical';
   const col=ash?'#bf7938':crit?'#ffd274':b.type==='wall'?'#ccc0ad':identities[job].accent;
   g.translate(0,-.7);
   if(!ash)sparkle(0,0,a*(crit?.51:.22),'#fff2cf');
   for(let j=0;j<(ash?14:7);j++){
    const angle=j*2.4,r=.1+(.26+(j%3)*.17)*u;
    let x=cos(angle)*r,y=sin(angle)*r-(ash?u*.43:0);
    line(x,y,x+a*cos(angle)*.13,y+a*sin(angle)*.13,col,ash?.05:.028)
   }
  }
  g.restore()
 }
}
// Hover and primary attacks only trace the projectile. A committed spell's
// footprint belongs to playerFloor, anchored to p.lock until release or dodge.
function drawAim(){
 if(!mouse||!started||!job||map||paused||phase!=='play'||!foes.length||!p.hp)return;
 const target=mouseGround(),len=min(distance(p,target),heroStats.attackRange);
 const col=clear(p,burstPoint(target),.08,.73)?identities[job].accent:'#ff806a';
 for(let d=.84;d<len;d+=.29){
  const x=p.x+d*cos(aim),y=p.y+d*sin(aim);
  if(blocked(x,y,.08,.73)){sparkle(x,y,.09,'#ff815f');break}
  g.fillStyle=col+'98';g.fillRect(x-.013,y-.013,.036,.036)
 }
}
function pointerMark(){
 if(!mouse||map||paused||phase!=='play'||!foes.length||!p.hp)return;
 const {x,y}=mouse;
 const col=job!==0&&!clear(p,burstPoint(mouseGround()),.08,.73)?'#ff806a':identities[job].accent;
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  line(x+cos(a)*6,y+sin(a)*6,x+cos(a)*13,y+sin(a)*13,'#1a1012',4);
  line(x+cos(a)*6,y+sin(a)*6,x+cos(a)*13,y+sin(a)*13,col,2)
 }
 circle(x,y,2,'#fff4d3',1.8)
}
