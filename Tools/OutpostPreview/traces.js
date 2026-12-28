// Physical evidence shares the existing occlusion, projectile and feet layers.
// Only the fallen watch bell is an extra solid. Small objects lie on the floor.
const ledgerSite={x:-2.36,y:3.32};
function prepareEvidence(){
 if(!trip)return;
 trip.afterPick=null;
 if(stage===0){
  terrain=footprints(campProps);
  terrain.push(...footprints([[2.27,2.97,1.62,1.51,20]]));
  terrain.at(-1).name='哨钟';dressStage();corners=makeCorners();links=null
 }
}
function followTrail(){
 if(!expedition())return;
 const observe=(id,line,seconds=3)=>{
  if(trip.notes.has(id))return;
  trip.notes.add(id);announce(line,seconds)
 };
 if(!stage){
  if(!found&&distance(ledgerSite,p)<1.52){
   found=true;cue('Chime',.1);observe('ledger','哨兵手记　「回钟要轻，孩子们睡得早。」',3.72)
  }
  if(p.x>.27&&open)observe('watch','那是哨钟。钟舌去哪儿了？');
 }else if(stage===1&&p.entered)observe('pass','桥头塌了。路牌上还认得出「暮林」二字。');
 else if(stage===2&&p.x>-10.8)observe('cart','车轮边上，还有一双很小的脚印。');
 else if(stage===3&&forestWave===2)observe('street','粮仓没动过。这些脚印全往教堂去了。');
 else if(stage===4&&p.x>-8)observe('clapper','是那道月牙。哨站丢的钟舌在这里。')
}
function scatterTracks(x,y,angle,pairs){
 g.save();g.translate(x,y);g.rotate(angle);
 for(let i=0;i<pairs;i++){
  const s=i%2?1:-1;g.save();g.translate(.23*i,s*.094+.047*sin(1+i));g.rotate(.07*s);
  g.fillStyle='#35241fde';g.fillRect(-.086,-.04,.052,.082);g.fillRect(-.014,-.048,.106,.096);
  g.fillStyle='#c1a27a38';g.fillRect(.08,-.043,.016,.082);g.restore()
 }
 g.restore()
}
const watchArt=wayArt+1;
const witnessFrames=[[29,115,450,325],[534,62,452,388],[1042,84,466,366],[66,531,402,458],[528,574,461,381],[1082,540,396,436]];
const evidence=[
 ['watch',1,'空掉的哨钟','绳子磨断了，钟里却没有断掉的钟舌。'],
 ['pass',3,'关内的旧路牌','桥板塌进了河里。木牌上刻着松树和下游的浅滩。'],
 ['cart',2,'一只小皮靴','靴底还粘着泥。旁边是补过好几回的毯子。'],
 ['street',4,'原封未动的粮袋','粮袋上没有刀口，面包还在。脚印都朝着教堂。'],
 ['clapper',5,'失踪的钟舌','铜上刻着一弯月牙，和哨钟上的一样。']
];
function groundObject(i,x,y,width,angle=0){
 const r=witnessFrames[i],height=width*r[3]/r[2];
 g.save();g.translate(x,y-height*.5);g.rotate(angle);draw(watchArt,r,0,0,width,height);g.restore()
}
function evidenceArt(o,atlas,frame,width=o.artWidth){
 const bottom=o.top+o.artHeight;
 o.paint=[atlas,frame];o.artWidth=width;
 o.artHeight=width*frame[3]/frame[2];o.top=bottom-o.artHeight
}
function dressStage(){
 if(!trip)return;
 for(const o of terrain){
  if(!stage&&o.id===1)evidenceArt(o,cityProps,P[15]);
  if(!stage&&o.id===20)evidenceArt(o,watchArt,witnessFrames[1]);
  if(stage===2&&o.id===9)evidenceArt(o,watchArt,witnessFrames[2]);
  if(stage===3&&o.id===17&&o.x<0)evidenceArt(o,watchArt,witnessFrames[4]);
  if(stage===4&&o.id===20){
   if(o.x<0){o.name='哨钟的钟舌';evidenceArt(o,watchArt,witnessFrames[5],1.91)}
   else{o.name='祭坛残基';evidenceArt(o,cityProps,P[18],2.67)}
  }
 }
}
function drawFoundEvidence(){
 if(!trip||trip.trial||!map)return;
 const [id,index,title,line]=evidence[stage];
 const page=!stage&&found&&(!trip.notes.has('watch')||p.x<0);
 if(!page&&!trip.notes.has(id))return;
 const card=page?[0,'哨兵手记','「回钟要轻，孩子们睡得早。」']:[index,title,line];
 const y=558;
 plate(355,y,570,88,'#9e7649','#110d12f1');
 groundObject(card[0],407,y+76,card[0]===5||card[0]===3?56:76,-.06);
 label(469,y+24,card[1]+'　　 /　　 M　合起地图',15,gold,'left','title');
 label(469,y+57,card[2],16,ivory,'left')
}
function traceFloor(){
 if(!stage){
  const {x,y}=ledgerSite;
  pool(x,y,.71,.39,'#0b090beb');groundObject(0,x,y+.31,.91,-.27);
  if(!found){
   pool(x,y,.74,.59,'#ffc86b57');sparkle(x+.13,y-.08,.07+.03*cos(t*4),gold)
  }
  for(const j of [-1,1])for(let q=0;q<9;q++){
   const x=2.84+.166*q,y=2.95-.108*q+j*.092;
   line(x,y,x+.13,y-.088,q%3?'#b390653e':'#b390651c',q%3?.028:.056)
  }
 }else if(stage===1){
  for(const [x,y,w,h] of [[3.14,-4.96,3.55,1.46],[6.33,-4.96,3.53,1.42],[9.68,-4.98,3.69,1.51]]){
   pool(x,y+.49,w*.65,.47,'#06060adc');draw(groveArt+1,P[14],x,y,w,h,x<5)
  }
  pool(11.72,-4.65,1,.3,'#06060ad3');groundObject(3,11.72,-4.54,1.68);
  scatterTracks(7.2,-3.49,.14,19)
 }else if(stage===2){
  scatterTracks(-12.27,-2.08,.1,17);scatterTracks(-11.27,-1.4,-.019,10)
 }else if(stage===3){
  groundObject(4,-12.5,-4.25,1.78);scatterTracks(-11.45,-3.16,.3,18)
 }else if(stage===4){
  moonSeal(-.005,-6.07,.246,'#f0c273bb',true);
  if(trip.witnessed&&!trip.scene)crackReply(.24)
 }
}
function fieldLabels(){
 const labels=[
  [[-12,-6,'A　外营地'],[11,-7,'B　石砌内庭'],[ledgerSite.x,ledgerSite.y+1.31,found?'C　哨兵手记':'C　侧门遗迹'],[2.85,1.79,'破损哨钟']],
  [[6,-5.35,'桥头封锁'],[12,-2.85,'暮林旧路']],
  [[-10.4,-2.25,'弃车'],[0,-2.5,'古道石环']],[[0,-5.2,'余烬长街']],[[0,-4.8,'教堂暮钟']]
 ];
 return labels[stage]
}
