// Atlas bounds are measured at the transparent gutters. Feet, not capes, set the pivot.
function registerBossSheet(name,image,ppu,rows,bounds,base){
 const frames=[];
 for(let row=0;row<4;row++)for(let col=0;col<8;col++){
  const x=bounds[row][col],y=rows[row],w=bounds[row][col+1]-x,h=rows[row+1]-y;
  const px=Math.round(w*(row===3&&name==='RegentMotion'?.51:.547));
  frames.push({x,y,w,h,px,py:base[row][col]-2,ppu})
 }
 sheets[name]={image,cols:8,frames}
}
registerBossSheet('RegentMotion',groveArt+8,96,
 [0,222,445,665,887],
 [[0,222,444,665,887,1109,1331,1566,1774],
  [0,222,444,669,880,1109,1331,1552,1774],
  [0,222,444,665,887,1109,1331,1552,1774],
  [0,222,443,658,879,1103,1327,1552,1774]],
 [[209,209,209,210,208,210,209,210],
  [218,217,217,217,218,221,219,218],
  [213,211,214,214,214,213,214,214],
  [210,210,210,212,210,209,209,207]]);
registerBossSheet('ChiefAssault',groveArt+9,102,
 [0,222,443,663,887],
 [[0,222,444,665,887,1109,1330,1548,1774],
  [0,222,445,665,887,1091,1331,1552,1774],
  [0,222,444,667,887,1109,1331,1552,1774],
  [0,222,444,665,887,1109,1328,1552,1774]],
 [[208,208,207,206,208,209,211,206],
  [208,209,209,211,209,208,209,209],
  [217,211,211,214,214,212,213,211],
  [211,211,211,211,213,213,211,214]]);
registerBossSheet('RegentAssault',groveArt+10,96,
 [0,222,444,659,887],
 [[0,222,444,680,897,1109,1331,1556,1774],
  [0,222,444,667,887,1109,1331,1556,1774],
  [0,222,444,665,887,1119,1339,1552,1774],
  [0,222,444,665,876,1096,1331,1556,1774]],
 [[212,212,212,211,210,211,210,211],
  [214,216,213,212,213,213,213,214],
  [213,213,213,213,213,213,213,213],
  [221,222,221,221,223,222,221,222]]);
const officerScale=k=>k===10?1.14:k===8?1.05:1;
// Use the existing inter-wave pause for the entrance. The player can still move.
function bossArrival(queue){
 const e=foes.find(o=>isChief(o)&&o.wave===forestWave+1);
 if(!e)return;
 const u=clamp(1-waveWait/2.2,0,1),king=e.k===10;
 const {x,y}=e,flip=x<p.x;
 const k=clamp(u*4,0,1),fade=k*k*(3-2*k);
 pool(x,y,1.74,.78,'#180b0ce0');
 for(let i=0;i<23;i++){
  const a=i*2.42,r=(1-u)*.88+.82+.09*sin(i);
  const c=king?'#e2b475':'#cb7050';
  line(x+r*cos(a),y+r*sin(a),x+(r+.09)*cos(a),y+(r+.09)*sin(a),c,.027)
 }
 queue.push([y,()=>{
  g.save();g.globalAlpha=fade;
  const cell=phaseCell(clamp((u-.18)*1.53,0,1),8);
  const frame=king?pose('RegentMotion',2,cell):pose('ChiefMotion',2,cell);
  blit(frame,x,y,flip,officerScale(e.k));
  g.restore()
 }])
}
function entranceBanner(e){
 const king=e.k===10,age=2.2-waveWait;
 const extent=clamp(age*3.5,0,1);
 g.save();
 g.globalAlpha=extent*panelOpacity(379,16,522,82);
 plate(379,16,522,82,gold,'#1c0f12ee',13);
 label(640,39,king?'暮钟庭院   /   哥布林之王':'森林外围   /   哥布林头目',14,gold,'center','title');
 label(640,72,king?'窃钟王　·　戈铎':'折 旗 者',25,ivory,'center','title');
 for(const s of [-1,1]){
  const x=640+130*s,n=108*s*extent;
  line(x,72,x+n,72,'#c29a65',1);sparkle(x+n,72,5,gold)
 }
 g.restore()
}
const chiefGallery=[
 {title:'压肩',sheet:'ChiefAssault',row:0,wind:bossMoves.chase.time,info:'锁向后才发力　·　可诱它撞上树桩'},
 {title:'回砍',sheet:'ChiefAssault',row:1,wind:bossMoves.hook.time,info:'回砍另有一次抬手　·　锁定后不追踪'},
 {title:'折旗',sheet:'ChiefAssault',row:2,wind:bossMoves.breakFlag.time,info:'生命 55%　·　裂地会在两侧崩开'},
 {title:'拔刀',sheet:'ChiefAssault',row:3,wind:1.14,info:'刀刃卡住　·　可以反击'}
];
const kingGallery=[
 {title:'回扫',sheet:'RegentAssault',row:0,wind:bossMoves.returnHammer.time,info:'落地后横扫　·　重新看准方向'},
 {title:'破阵',sheet:'RegentAssault',row:1,wind:bossMoves.ram.time,info:'引它撞碎石像　·　失去掩体换取反击'},
 {title:'号令',sheet:'RegentAssault',row:2,wind:bossMoves.order.time,info:'生命 70%　·　号角召来投矛齐射'},
 {title:'碎钟',sheet:'RegentAssault',row:3,wind:bossMoves.sundering.time,info:'生命 35%　·　回扫后追加碎钟重锤'}
];
function bossPose(e){
 const king=e.k===10,id=e.intent,fallenTime=t-e.swingAt;
 if(!id||!e.wind&&(!e.cd||!e.fired))return enemyPose(e);
 const u=clamp(1-e.wind/e.told,0,1),ret=clamp(fallenTime/.39,0,1);
 const sheet=king?'RegentAssault':'ChiefAssault';
 if(e.stagger&&e.cd){
  if(king)return pose('RegentAssault',3,5+phaseCell(1-e.cd/e.stagger,3));
  return pose('ChiefAssault',3,phaseCell(1-e.cd/e.stagger,8))
 }
 if(!e.wind&&ret>=1)return enemyPose(e);
 const cell=e.wind?phaseCell(u,4):4+phaseCell(ret,4);
 if(id==='chase'||id==='ram'){
  const slide=bossMoves[id].travel;
  const c=e.wind>slide?phaseCell((e.told-e.wind)/(e.told-slide),3):3+phaseCell(1-e.wind/slide,5);
  return pose(sheet,king?1:0,c)
 }
 if(id==='order'||id==='breakFlag')return pose(sheet,2,phaseCell(u,8));
 if(id==='hook')return pose(sheet,1,e.wind?phaseCell(u,5):5+phaseCell(ret,3));
 if(id==='hammer'||id==='returnHammer')return pose(sheet,0,cell);
 if(id==='toll')return pose('RegentMotion',2,e.wind?4+phaseCell(u,3):7);
 if(king&&e.tier===3)return pose(sheet,3,cell);
 return pose(king?'RegentMotion':'ChiefMotion',1,cell)
}
function leapLift(e){
 const rise=e.intent==='leap'&&e.wind?clamp((1-e.wind/e.told-.4)/.6,0,1):0;
 return 5.7*rise*(1-rise)
}
function drawBoss(e,flip){
 const lift=leapLift(e);
 if(e.wind&&(e.intent==='chase'||e.intent==='ram')&&e.wind<e.plan.duration){
  const a=e.dir;
  for(let i=0;i<7;i++){
   const u=(t*4+i*.19)%1,x=e.x-cos(a)*(.36+u*1.23)+sin(a)*sin(i*4)*.29;
   const y=e.y-sin(a)*(.36+u*1.23)-cos(a)*sin(i*4)*.29;
   pool(x,y,.17+u*.17,.11,'#c3a37a60')
  }
 }
 if(e.k===10&&e.tier===3)pool(e.x,e.y-.86,1.47,1.64,'#ff542065');
 // A tall foreground actor can completely hide a warrior directly behind the hammer.
 const dy=e.y-p.y-lift;
 const hide=p.y>e.y?0:clamp((1.37-abs(e.x-p.x))/.67,0,1)*clamp((2.28-dy)/.64,0,1)*clamp((dy+1.22)/.7,0,1);
 g.save();g.globalAlpha*=1-hide*.53;
 blit(bossPose(e),e.x,e.y-lift,flip,officerScale(e.k));g.restore();
 if(hide>.18){
  g.save();g.globalAlpha*=hide;
  circle(p.x,p.y,.31,'#151119',.062);circle(p.x,p.y,.31,'#fff1b8',.026);
  g.restore()
 }
 if(e.stagger>0&&e.cd&&!e.wind){
  const y=e.y-(e.k===10?1.86:1.66);
  const fraction=e.cd/e.stagger;
  line(e.x-.43,y,e.x+.43,y,'#0d1017',.087);
  line(e.x-.43,y,e.x-.43+.86*fraction,y,'#9be8d5',.044);
  sparkle(e.x-.43+.86*fraction,y,.084,'#fff3c7')
 }
}

// The warning uses the committed sweep base, never the live player position.
function bossWarning(e){
 const id=e.intent,m=bossMoves[id],u=clamp(1-e.wind/e.told,0,1);
 if(id==='fault')return drawCracks(e.lanes,u,false);
 if(id==='breakFlag'){
  const r=1.24+.25*sin(PI*u);
  for(let j=0;j<8;j++){
   const a=PI*j/4;
   line(e.x+r*cos(a),e.y+r*sin(a),e.x+(r+.16)*cos(a),e.y+(r+.16)*sin(a),'#ffd49c',.035)
  }
  return
 }
 if(id==='order')return drawSalvo(e.salvo,0,u);
 if(id==='toll'){
  for(let i=0;i<3;i++)circle(e.x,e.y,1.04+(1-u)*(1.25+i),'#ffe08e',.031);
  circle(e.x,e.y,waveRules.core,'#86f0d4',.053);
  pool(e.x,e.y,waveRules.core,waveRules.core,'#68e7c86a');
  return
 }
 if(m.radius){
  cityMark(e.lock,m.radius,u,id==='leap'?'#ff8265':'#ff6850');
  if(id==='leap')line(e.x,e.y,e.lock.x,e.lock.y,'#ff9477a0',.036);
  else circle(e.x,e.y,m.radius*(1-u),'#ffcc7a',.045);
  return
 }
 const {x,y,ox,oy,wall}=e.plan,dist=hypot(x-ox,y-oy);
 const a=e.dir,hot=id==='ram'||id==='hook'||id==='returnHammer';
 const ink=hot?'#ff996a':'#ffbe74',r=e.plan.radius;
 if(dist>.015){
  g.save();g.translate(ox,oy);g.rotate(a);
  g.fillStyle=hot?'#d446336d':'#db662e5e';
  g.beginPath();g.moveTo(0,-r);g.lineTo(dist,-r);
  if(m.arc)g.lineTo(dist,r);
  else g.arc(dist,0,r,-PI/2,PI/2);
  g.lineTo(0,r);g.closePath();g.fill();
  for(const s of [-1,1]){
   line(0,s*r,dist,s*r,ink,.03);
   line(0,s*(r-.06),dist*u,s*(r-.06),'#ffedb6',.027)
  }
  if(!m.arc){
   for(let j=.64;j<dist;j+=.72){
    for(const s of [-1,1])line(j-.17,.2*s,j,0,j<dist*u?'#ffe7bb':'#ffd7a280',.042)
   }
   circle(dist,0,r,ink,.032,-PI/2,PI/2)
  }
  g.restore()
 }
 if(m.arc){
  const span=m.arc*PI/360;
  arc(x,y,m.range,a,span,hot?'#dc3a2e61':'#da602a5f',ink);
  circle(x,y,m.range*u,hot?'#ffac7c':'#ffdeb0',.045,a-span,a+span);
  for(const s of [-1,1]){
   const end=a+s*span;
   line(x,y,x+m.range*cos(end),y+m.range*sin(end),ink,.023)
  }
 }else if(wall){
  const col=id==='ram'&&wall.id===19?'#9be9da':'#ffe5ab';
  circle(wall.x,wall.y,wall.w*.62+.09*sin(t*15),col,.034);
  sparkle(x,y,.13,col)
 }
}
function drawCracks(lanes,u,outer){
 for(const lane of lanes){
  const {x,y,dir,width:w,end:d}=lane;
  g.save();g.translate(x,y);g.rotate(dir);
  g.fillStyle=outer?'#de392b59':'#d74f2968';g.fillRect(0,-w,d,w*2);
  g.strokeStyle=outer?'#ff9564':'#ffb579';g.lineWidth=.028;
  g.strokeRect(0,-w,d,w*2);
  for(const s of [-1,1]){
   line(0,s*(w-.07),d*u,s*(w-.07),'#ffdda4',.035);
   for(let j=.45;j<d;j+=.77){
    line(j-.13,s*(w-.11),j,s*(w-.26),'#ffd297c4',.028);
    line(j,s*(w-.26),j+.13,s*(w-.11),'#ffd297c4',.028)
   }
  }
  const jag=n=>.28*sin(n*9.21+x*1.3)*cos(5.2*n+y);
  for(let n=0;n<d/.2;n++){
   const a=n*.2,b=min(d,a+.2),v=jag(n),ny=jag(n+1);
   line(a,v,b,ny,'#36231d',.115);
   const glow=a<d*u?'#ffdea2':'#b25e35';
   line(a,v,b,ny,glow,.046);
   if(n%4===1)line(a,v,b-.08,(n%8>4?-1:1)*w*.61,glow,.031)
  }
  g.restore()
 }
}
function paintStake(x,y,angle){
 g.save();g.translate(x,y);g.rotate(angle);
 line(0,-1.22,0,0,'#1e161c',.096);
 line(.01,-1.21,.01,-.11,'#dba472',.041);
 line(0,-1.03,-.15,-1.17,'#eb5442',.077);
 line(0,-1.03,.12,-1.24,'#9c3c2f',.072);
 g.fillStyle='#ffe6bb';g.beginPath();g.moveTo(0,.07);g.lineTo(-.091,-.25);g.lineTo(.092,-.25);g.fill();
 g.restore()
}
function drawSalvo(points,fall,u=1){
 for(const point of points){
  const {x,y}=point,r=bossMoves.spearRain.radius;
  cityMark(point,r,u*.66+fall*.34,'#ff9376');
  for(const k of [-1,1]){
   line(x-.24,y-.24*k,x+.24,y+.24*k,'#ffe1bc',.038)
  }
  if(fall)paintStake(x+(1-fall)*1.55,y-(1-fall)*3.84,.37)
 }
}
function drawWave(h){
 const {x,y,r=0}=h;
 if(r<(h.core||0)){
  circle(x,y,h.core,'#9ffbdd',.054);
  return
 }
 g.save();
 g.globalAlpha=clamp((1-h.age/h.duration)*9,0,1);
 const count=148,span=PI/count;
 const glow=h.split?'#ff884476':'#ffbd537b',core=h.split?'#ffcf98':'#fff5b0';
 for(let i=0;i<count;i++){
  const a=i*span*2,at={x:x+cos(a)*r,y:y+sin(a)*r};
  if(waveGap(h,at)||!clear(h,at,.02))continue;
  circle(x,y,r,glow,waveRules.band*2,a-span,a+span);
  circle(x,y,r,core,.05,a-span-.003,a+span+.003);
  if(i%8===0)sparkle(at.x,at.y,.093,core)
 }
 g.restore()
}
function drawBellGaps(h){
 // The cool guide exists only for the broken second wave, never for the intact first one.
 const r=max(1.2,(h.r||0)+.42),end=min(10.6,max(r+1.5,distance(h,p)+1.3));
 if(end<=r)return;
 g.save();
 for(const side of [-1,1]){
  const a=h.dir+side*PI/2,b=waveRules.gap;
  g.beginPath();g.arc(h.x,h.y,end,a-b,a+b);g.arc(h.x,h.y,r,a+b,a-b,true);g.closePath();
  g.fillStyle='#68e6ce18';g.fill();
  for(const k of [-1,1]){
   const theta=a+k*b,dx=cos(theta),dy=sin(theta);
   for(let i=r;i<end;i+=.33){
    line(h.x+dx*i,h.y+dy*i,h.x+dx*(i+.19),h.y+dy*(i+.19),'#96e8d2c0',.024)
   }
  }
  for(const sign of [-1,1])line(h.x+cos(a)*r,h.y+sin(a)*r,h.x+cos(a+.12*sign)*(r+.31),h.y+sin(a+.12*sign)*(r+.31),'#b1ffdb',.048)
 }
 g.restore()
}
function bossGround(){
 for(const h of hazards){
  if(h.kind==='wave'&&h.split&&!h.spent)drawBellGaps(h)
 }
 const e=activeChief();
 if(e?.ruins)for(const o of e.ruins){
  pool(o.x,o.y,1.22,.56,'#0a0910a0');
  for(let i=0;i<23;i++){
   const x=o.x+sin(i*5.3)*.73,y=o.y+.35*cos(i*8.45),s=.073+.058*(1+cos(i*3.7));
   g.fillStyle='#322c38';g.fillRect(x,y,s*1.1,s*.66);
   g.fillStyle=i%2?'#655f67':'#736d75';g.fillRect(x,y-.05,s,s*.58);
   line(x,y-.05,x+s,y-.05,'#999090',.019)
  }
 }
 for(const f of fx){
  if(!['rubble','stake','banner'].includes(f.type))continue;
  const u=1-f.life/f.total;
  g.save();g.globalAlpha=min(1,(1-u)*3);
  if(f.type==='stake'){
   pool(f.x,f.y,.4,.092,'#120f10bc');paintStake(f.x,f.y,.37)
  }else if(f.type==='rubble'){
   pool(f.x,f.y-.2,u*1.57,u*.78,'#f4d3a077');
   for(let i=0;i<23;i++){
    const x=f.x+1.56*u*cos(i*4.3),y=f.y+.71*u*sin(i*4.3)-u*(1-u)*(1+i%6);
    g.fillStyle='#898591';g.fillRect(x,y,.124,.13);line(x,y,x+.11,y,'#ffdbb6',.024)
   }
  }else for(let i=0;i<14;i++){
   const x=f.x+(1.2+i%4*.22)*u*sin(i*2.4),y=f.y-1.37+u*u*1.52-u*sin(i*47);
   line(x,y,x+.16*cos(i+u*12),y+.12*sin(i+u*12),i%3?'#b63831':'#ffc982',.055)
  }
  g.restore()
 }
}
function bossText(e){
 if(e.wind){
  if(e.intent==='toll'&&e.tier===3)return '裂钟双鸣';
  if(e.intent==='fault'&&e.tier===2)return '裂地 · 两段';
  return bossMoves[e.intent].name
 }
 if(hazards.some(h=>h.kind==='split'))return '两侧崩裂';
 if(e.stagger&&e.cd)return e.intent==='fault'?'刀刃受困':e.intent==='sundering'?'力竭':'失衡';
 if(e.link)return e.link==='ram'?'蓄势':e.link==='sundering'?'举锤':'未收势';
 if(hazards.some(h=>h.kind==='wave'&&h.split&&!h.spent))return '二响 · 青隙';
 return e.cd&&e.fired?'收势':e.k===8?e.tier===2?'断旗':'伏猎':e.tier===3?'碎钟':e.tier===2?'号令':'守钟'
}
function bossBar(e){
 const king=e.k===10,opening=e.stagger&&e.cd;
 const x=king?366:388,w=1280-2*x,y=16;
 const edge=opening?'#91c8b5':king?'#c39a62':'#ba8b58';
 const accent=king?'#f6ce84':'#dfb07e';
 const labelText=king?'窃钟王 · 戈铎':'折旗者';
 const current=e.tier||1,fill=opening?'#488578':current>1?'#cd5433':'#a92935';
 g.save();g.globalAlpha=panelOpacity(x,y,w,73);
 plate(x,y,w,73,edge,'#160f12f5',11);
 const left=x+22,width=w-44;
 label(left,y+23,labelText,21,ivory,'left','title');
 label(640,y+24,king?['','I   守钟','II   号令','III   碎钟'][current]:current===1?'I   林地伏猎':'II   断旗',14,accent,'center','title');
 label(x+w-22,y+24,bossText(e),16,opening?'#a6edce':e.wind?'#ffba8e':ivory,'right','title');
 gauge(left,y+45,width,e.hp,e.max,fill);
 for(const percent of bossCuts[e.k]){
  const mx=left+width*percent;
  line(mx,y+42,mx,y+57,'#1d1211',3);line(mx,y+42,mx,y+57,edge,1);
  sparkle(mx,y+43,3.8,edge)
 }
 const fraction=e.wind?1-e.wind/e.told:opening?e.cd/e.stagger:0;
 if(fraction){
  line(left,y+61,left+width,y+61,'#392a26',2.6);
  line(left,y+61,left+fraction*width,y+61,opening?'#a8ebd8':'#ffcc88',2.6)
 }
 for(const sx of [x+10,x+w-10])sparkle(sx,y+48,6.3,accent);
 g.restore()
}
