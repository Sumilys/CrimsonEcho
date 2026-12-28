// Separate entrance. Use the shipped actor, dash solver, fixed update, foot
// shadows, camera and map. There is no AI, reward roll, save or encounter here.
function startWalkthrough(){
 const currentPose=heroPose;
 let legacy=false,point=1,hover=null;
 const spots=[[-12.22,-1.58,0],[17.97,6.42,PI/4]];
 function place(index,role=job){
  const [x,y,dir]=index==null?[p.x,p.y,heading]:spots[index];
  if(index!=null)point=index;
  const halfSpeed=slow,overview=map;
  selected=role;reset();foes=[];started=open=true;
  slow=halfSpeed;map=overview;accumulated=0;prev=0;
  p.x=x;p.y=y;p.entered=x>0;heading=aim=dir;p.facing=octant(dir);
  profile.stride=legacy?rules.profiles[job].stride:runningStride[job];
  fadeScenery(1);dirty=true
 }
 // Keep B7's eight cells and stride length for direct comparison at equal speed.
 heroPose=()=>legacy&&p.moving&&!p.dash&&!p.landing
  ?[pose(heroFamily[job]+'Pace',motionRow[p.facing],phaseCell(p.stride,8)),motionLeft(p.facing)]
  :currentPose();
 const tabs=[
  [18,17,98,'Digit1','1  战士',()=>job===0],
  [121,17,112,'Digit2','2  弓箭手',()=>job===1],
  [238,17,98,'Digit3','3  法师',()=>job===2],
  [487,17,141,'KeyQ','Q  外营帐篷'],
  [633,17,160,'KeyE','E  右下塔楼'],
  [944,17,185,'KeyV',()=>legacy?'V  步态 · B7':'V  步态 · B8.1',()=>legacy],
  [1134,17,128,'KeyF',()=>slow?'F  0.3 倍':'F  1 倍',()=>slow],
  [906,657,103,'KeyM',()=>map?'M  返回':'M  全图',()=>map],
  [1014,657,111,'KeyH','H  占地',()=>showFeet],
  [1130,657,132,'Escape',()=>paused?'Esc  继续':'Esc  暂停',()=>paused]
 ];
 const target=(x,y)=>tabs.find(([l,b,w])=>x>=l&&x<l+w&&y>=b&&y<b+46);
 const activate=code=>{
  if(code.startsWith('Digit'))place(null,Number(code.slice(-1))-1);
  if(code==='KeyQ'||code==='KeyE')place(+(code==='KeyE'));
  if(code==='KeyV'){
   legacy=!legacy;
   profile.stride=legacy?rules.profiles[job].stride:runningStride[job]
  }
  if(code==='KeyH')showFeet=!showFeet;
  if(code==='KeyF')slow=!slow;
  if(code==='KeyM'||code==='Escape'){
   if(code==='KeyM')map=!map;
   else if(map)map=false;else paused=!paused;
   clearInput();accumulated=0;previousPositions.length=0
  }
  dirty=true
 };
 hud=()=>{
  g.save();
  c.style.cursor=hover?'pointer':'default';
  const sx=640+(p.x-camX)*z,sy=360+(p.y-camY)*z;
  for(const tab of tabs){
   const [x,y,w,,name,active]=tab,on=active?.(),lit=hover===tab;
   const obscured=sy-z*1.5<y+46&&sy>y&&sx>x-42&&sx<x+w+42;
   g.globalAlpha=obscured&&!lit?.27:1;
   plate(x,y,w,46,lit?'#ffdf9c':on?'#dca95d':'#896744',on?'#69231eef':lit?'#3c2b20':'#161314eb');
   label(x+w/2,y+23,typeof name==='string'?name:name(),17,lit?'#ffe2a1':ivory,'center','title')
  }
  g.globalAlpha=1;
  plate(18,657,371,46);
  label(203,680,'WASD  移动　　空格  '+profile.dodgeName+(p.cd>0?'  '+p.cd.toFixed(1)+'s':''),16,p.cd>0?muted:ivory);
  if(map){
   circle(sx,sy,19,'#ffdb8d',2);
   for(const [x,y,tag] of [[-10.5,-6.05,'A　外营地'],[11,-6.6,'B　石砌内庭'],[0,3.07,'C']]){
    const w=tag==='C'?40:138;
    plate(640+x*z-w/2,342+y*z,w,36);label(640+x*z,360+y*z,tag)
   }
  }
  if(paused&&!map){
   plate(506,151,268,50);label(640,176,'试走已暂停　·　Esc 继续',16,gold)
  }
  g.restore()
 };
 onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(tabs.some(tab=>tab[3]===e.code)){
   e.preventDefault();if(!e.repeat)activate(e.code);return
  }
  if(['KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)){
   e.preventDefault();if(map||paused||e.repeat)return;
   keys.add(e.code);if(e.code==='Space')queued=.1
  }
 };
 onkeyup=e=>keys.delete(e.code);
 onblur=()=>{focused=false;hover=null;clearInput();prev=0;accumulated=0;dirty=true};
 onfocus=()=>{focused=true;prev=0;dirty=true};
 c.onpointermove=e=>{
  const r=c.getBoundingClientRect();
  hover=target((e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height);dirty=true
 };
 c.onpointerleave=()=>{hover=null;dirty=true};
 c.onpointerdown=e=>{if(!e.button){c.onpointermove(e);if(hover)activate(hover[3])}};
 function walkFrame(ms){
  const dt=prev?clamp((ms-prev)/1000,0,.1):0;prev=ms;
  const moving=focused&&!paused&&!map;
  if(moving){
   accumulated+=slow?dt*.3:dt;
   while(accumulated+1e-10>=1/60){
    samplePositions();advanceCosmetics(1/60);stepHero(1/60);updateGait(1/60);fadeScenery(1/60);
    accumulated-=1/60
   }
  }
  if((moving||dirty)&&ms-lastFrame>=1000/180-.5){
   if(moving)drawBetweenSteps(accumulated*60);else render();
   lastFrame=ms;dirty=false
  }
  requestAnimationFrame(walkFrame)
 }
 growing=false;roundB=4;place(point,0);render();requestAnimationFrame(walkFrame)
}
window.addEventListener("load",startWalkthrough);
