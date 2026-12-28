// A read-only loupe for the live combat art. No actor, combat clock, input queue or loadout is advanced.
const galleryButton=[89,661,105,40];
const galleryNames=['战士','弓箭手','法师','短刀兵','弓手','持盾老兵','萨满','精英卫兵','投矛手','盾卫','潜袭者','折旗者','纵火者','窃钟王'];
const galleryActions=['待机','跑步','普攻','闪避','受击','倒地'];
const actorTab=i=>[46+i*85,97,82,42],actionTab=i=>[834+(i%3)*124,221+Math.floor(i/3)*55,117,46];
const exitTab=[1081,32,145,40],turnTab=[834,345,365,42],timeTab=[834,445,175,44],playTab=[1022,445,177,44];
const cellTab=(i,n)=>[52+1176/n*i,545,1176/n-6,128];
const runningTab=[328,170,180,39];
const officerSequence=actor=>actor===11?chiefGallery:actor===13?kingGallery:null;
const selectedPose=actor=>officerSequence(actor)?.[gallery.extra||0];
const extraMove=actor=>selectedPose(actor)?.title||({3:'回刀',5:'盾击',7:'重劈'})[actor];
const moveLabel=(actor,id)=>id===3&&extraMove(actor)?actor===5&&gallery.showGuard?'架盾':extraMove(actor):galleryActions[id];
const canComparePace=()=>gallery.actor<3&&gallery.action===1;
const priorStride=[1.92,1.86,1.90];
const canShowSteps=()=>gallery.actor>0&&gallery.actor<3&&gallery.action===2&&sheets[heroFamily[gallery.actor]+'Moving'];
let gallery;
function openGallery(){
 clearInput();phase='gallery';dirty=true;
 gallery={actor:selected,action:2,dir:0,speed:1,elapsed:0,playing:true}
}
function sequence(){
 const {actor,action,dir}=gallery;
 const mob=actor>=3,k=actor-3,role=mob?enemyFamily[k]:heroFamily[actor];
 const special=mob&&action===3,raising=special&&k===2&&gallery.showGuard;
 const officer=special&&selectedPose(actor);
 const family=officer?officer.sheet:special?'GoblinCounters':canShowSteps()&&gallery.mobile?role+'Moving':mob?role+'Motion':action===3?rules.profiles[actor].dodgeSheet:action===5?'LastStand':role+['Ready',gallery.early?'Run':'Pace','Motion','Dodge','Ready'][action];
 const row=officer?officer.row:special?(k===0?3:k===4?2:raising?0:1):mob?[2,0,1,0,2,3][action]:action===5?actor:motionRow[dir];
 const first=action===4?4:0,n=action===4?4:8;
 const col=i=>action===0?idleLoop[i]:first+i;
 const scale=k===4?1.25:officerScale(k);
 const flip=mob?dir===4:motionLeft(dir);
 const wind=officer?officer.wind:special&&k===4?combatRules.heavyWind:mob?windupFor(k):rules.profiles[actor].windup;
 const follow=mob?.34:rules.profiles[actor].recovery;
 const speed=mob?(k===0&&roundB?3.2:enemies[k].moveSpeed):(roundB?4.5:classes[actor].moveSpeed);
 const walking=(mob?(k===0?1.95:k===7?2.08:2.22):gallery.early?priorStride[actor]:gallery.legacy?rules.profiles[actor].stride:runningStride[actor])/speed;
 function span(i){
  if(action===0)return mob?.125:.2;
  if(action===1)return walking/8;
  if(action===2){
   if(i>=4)return follow/4;
   if(k===1)return [.08,.08,.16,wind-.32][i];
   if(k===3)return i<3?.28/3:wind-.28;
   return wind/4
  }
  if(special){
   if(officer){
    const slot=gallery.extra||0;
    if(actor===11&&slot===0||actor===13&&slot===1){
     const travel=(actor===11?bossMoves.chase:bossMoves.ram).travel;
     return i<3?(wind-travel)/3:travel/5
    }
    if(slot===2||actor===11&&slot===3)return wind/8;
    const lead=actor===11?5:4;
    return i<lead?wind/lead:.39/(8-lead)
   }
   if(raising)return i<5?combatRules.raiseTime/5:(combatRules.braceTime-combatRules.raiseTime)/3;
   return i<4?wind/4:.38/4
  }
  if(action===3)return i<6?classes[actor].dashDuration/6:rules.profiles[actor].landing/2;
  if(action===4)return (mob?.115:.17)/4;
  return (mob?.56:.59)/8
 }
 let total=0;
 const frames=Array.from({length:n},(_,i)=>{
  const frame={start:total,cell:pose(family,row,col(i))};total+=span(i);return frame
 });
 const length=total+(action<2?0:action===5?.62:.24);
 const index=frames.findLastIndex(f=>f.start<=gallery.elapsed%length);
 return {mob,k,n,wind,length,frames,scale,flip,index:max(0,index),total,speed}
}
function gallerySelect(actor,action){
 if(actor!==gallery.actor)gallery.extra=0;
 Object.assign(gallery,{actor,action:actor>=3&&action===3&&!extraMove(actor)?2:action,elapsed:0,playing:true});
 if(actor>=3)gallery.dir=0
}
function inspectCell(i){
 const {frames}=sequence();gallery.elapsed=frames[(i+frames.length)%frames.length].start+.00001;gallery.playing=false
}
function galleryKey(code){
 const a=gallery;
 if(code==='Escape'||code==='KeyC'||code==='KeyK'){phase='choose';gallery=null;return}
 if(code==='KeyF')a.speed=a.speed===1?.3:1;
 if(code==='Space')a.playing=!a.playing;
 if((code==='KeyW'||code==='KeyV')&&canComparePace()){
  const phase=(a.elapsed%sequence().total)/sequence().total;
  if(code==='KeyV'){a.early=!a.early;a.legacy=false}
  else{a.legacy=!a.legacy&&!a.early;a.early=false}
  a.elapsed=phase*sequence().total
 }
 if(code==='KeyW'&&canShowSteps())a.mobile=!a.mobile;
 if(code==='KeyW'&&a.actor===5&&a.action===3){a.showGuard=!a.showGuard;a.elapsed=0;a.playing=true}
 if(code==='KeyW'&&a.action===3&&officerSequence(a.actor)){
  a.extra=((a.extra||0)+1)%officerSequence(a.actor).length;a.elapsed=0;a.playing=true
 }
 if(code==='KeyD')a.dir=(a.dir+(a.actor>=3?4:1))%8;
 if(code==='ArrowLeft'||code==='ArrowRight')inspectCell(sequence().index+(code==='ArrowLeft'?-1:1));
 if(code==='ArrowUp'||code==='ArrowDown')gallerySelect((a.actor+(code==='ArrowUp'?galleryNames.length-1:1))%galleryNames.length,a.action);
 if(/^Digit[1-9]$/.test(code))gallerySelect(Number(code.slice(-1))-1,a.action)
}
function clickGallery(){
 if(inside(...exitTab)){galleryKey('Escape');return}
 const a=gallery;
 for(let i=0;i<galleryNames.length;i++)if(inside(...actorTab(i)))gallerySelect(i,a.action);
 for(let i=0;i<6;i++)if(inside(...actionTab(i))&&!(a.actor>=3&&i===3&&!extraMove(a.actor)))gallerySelect(a.actor,i);
 if(inside(...runningTab))galleryKey('KeyW');
 if(inside(...turnTab))galleryKey('KeyD');
 if(inside(...timeTab))galleryKey('KeyF');
 if(inside(...playTab))galleryKey('Space');
 const {n}=sequence();for(let i=0;i<n;i++)if(inside(...cellTab(i,n)))inspectCell(i)
}
function drawGallery(){
 const a=gallery,{mob,k,n,wind,length,frames,scale,flip,index,total,speed}=sequence();
 const color=mob?'#efac7d':identities[a.actor].accent;
 g.save();g.fillStyle=ink;g.fillRect(0,0,1280,720);
 g.globalAlpha=.075;g.drawImage(imgs[0],0,0,1280,720);g.globalAlpha=1;
 pool(565,335,820,600,'#6a25194a');
 label(52,52,'动作预览',28,ivory,'left','title');
 label(202,54,'C R I M S O N    E C H O     /     M O T I O N',13,gold,'left','title');
 button(exitTab,'Esc　返回');
 for(let i=0;i<galleryNames.length;i++)button(actorTab(i),galleryNames[i],i===a.actor);
 plate(49,156,738,361,'#876345','#1e1919');
 g.save();cutRect(55,162,726,349,5);g.clip();
 g.globalAlpha=.23;g.drawImage(imgs[0],340,240,628,306,55,162,726,349);g.globalAlpha=1;
 shade(49,156,738,361,'#18142078','#110e12a6');
 pool(418,338,365,211,'#ab755266');
 g.imageSmoothingEnabled=false;
 const drawAt=(f,x,y,zoom)=>{
  const live=canComparePace()&&!a.legacy&&!a.early;
  const cell=live?runningFrame(a.actor,motionRow[a.dir],(zoom>100?a.elapsed%length:f.start)/total):f.cell;
  g.save();g.translate(x,y);g.scale(zoom,zoom);blit(cell,0,0,flip,scale);g.restore()
 };
 const zoom=min(167,287/max(...frames.map(f=>f.cell.py/f.cell.ppu*scale)));
 pool(418,467,zoom*.84,29,'#0a0508fe');
 line(96,467,742,467,'#daba813e',1);line(418,191,418,485,'#daba8122',1);
 if(canComparePace()){
  // Ground ticks move at the same world speed in both versions.
  const shift=(a.elapsed*speed*zoom)%(zoom*.5);
  for(let i=-6;i<=6;i++){
   const x=418+(flip?-1:1)*(i*zoom*.5-shift);
   if(x<92||x>742)continue;
   line(x,468,x,478,'#e3c5898c',2)
  }
  label(418,494,(a.early?'早期步态':a.legacy?'B7 步态':'B8.1 步态')+'　·　每秒 '+(2/total).toFixed(2)+' 步　·　移动速度 '+speed.toFixed(1),14,gold)
 }
 if(!mob&&a.action===3){
  const age=a.elapsed%length,duration=classes[a.actor].dashDuration;
  const d=a.dir*PI/4,trail=.95*min(1,age/duration);
  g.save();g.translate(418,467);g.scale(zoom,zoom);
  drawDodge(a.actor,{x:-cos(d)*trail,y:-sin(d)*trail,endX:0,endY:0,dir:d},age,duration);g.restore();
  if(a.actor===2)g.globalAlpha=blinkOpacity(age/duration)
 }
 drawAt(frames[index],418,467,zoom);g.globalAlpha=1;
 if(a.actor===5&&a.action===3)button(runningTab,a.showGuard?'W　查看盾击':'W　查看架盾');
 if(officerSequence(a.actor)&&a.action===3)button(runningTab,'W　切换招式　'+((a.extra||0)+1)+'/4');
 if(canComparePace())button(runningTab,a.legacy||a.early?'W　切回 B8.1':'W　对照 B7');
 if(canShowSteps())button(runningTab,a.mobile?'W　切回站定':'W　查看移动出手');
 label(80,189,('0'+(index+1)).slice(-2)+'  /  0'+n,17,ivory,'left','title');
 label(753,189,Math.round(min(a.elapsed%length,total)*1000)+' ms',15,gold,'right','title');
 g.restore();
 label(834,183,galleryNames[a.actor]+'   ·   '+moveLabel(a.actor,a.action),25,color,'left','title');
 for(let i=0;i<6;i++){
  if(mob&&i===3&&!extraMove(a.actor)){label(892,299,'—',16,'#715b50');continue}
  button(actionTab(i),moveLabel(a.actor,i),a.action===i)
 }
 const angle=mob?(flip?'向右':'向左'):['向右','右下','向下','左下','向左','左上','向上','右上'][a.dir];
 button(turnTab,'D　切换朝向　·　'+angle);
 const caption=mob&&a.action===3?(a.actor===5&&a.showGuard?'正面防御　·　侧后方露出破绽':'锁定后不追踪　·　前摇 '+Math.round(wind*1000)+' ms'):a.action===3?rules.profiles[a.actor].dodgeName+'　·　无敌 '+Math.round(classes[a.actor].dashDuration*1000)+' ms':a.action===2?'前摇 '+Math.round(wind*1000)+' ms　·　第 5 帧'+(k===1?'放箭':k===3?'落杖':k===5?'投矛':'出手'):
  ['呼吸循环','按当前移速演示一个步态周期','','前 6 帧位移 · 随后两帧落地','仅演示受击姿势，不改变硬直','最后一帧稍作停留'][a.action];
 label(1016,414,canComparePace()?'W 对照上版　·　V 查看早期步态':a.action===3&&selectedPose(a.actor)?selectedPose(a.actor).info:caption,16,gold);
 button(timeTab,'F　'+(a.speed===1?'慢放 ×0.3':'原速 ×1'));
 button(playTab,'空格　'+(a.playing?'暂停':'播放'),!a.playing);
 const step=1176/n;
 const footScale=min(58,100/max(...frames.map(f=>f.cell.py/f.cell.ppu*scale)),(step/2-10)/max(...frames.map(f=>max(f.cell.px,f.cell.w-f.cell.px)/f.cell.ppu*scale)));
 for(let i=0;i<n;i++){
  const rect=cellTab(i,n),[x,y,w,h]=rect,active=i===index;
  plate(...rect,active?color:inside(...rect)?ivory:'#705443',active?'#442724':'#171416',6);
  line(x+10,y+h-18,x+w-10,y+h-18,'#daba8133',1);
  drawAt(frames[i],x+w/2,y+h-18,footScale);
  if(active)sparkle(x+w/2,y,7,color);
  label(x+12,y+16,i+1,13,active?ivory:gold,'left','title')
 }
 label(640,696,'点击下方姿势或按 ← → 逐帧查看　　↑ ↓ 切换角色　　预览不影响战斗和残响',14,muted);
 g.restore()
}
