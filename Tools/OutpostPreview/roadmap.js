// Image space in ValleyRoad. The old forest road fords the stream inside the pass.
const roadOnMap=([x,y])=>[x*35/64-16,y*35/64+52];
const roadNodes=[[1362,217],[1115,427],[898,684],[453,661],[192,554]].map(roadOnMap);
const roadBends=[
 [[1331,242],[1338,263],[1314,282],[1268,302],[1198,350],[1154,391]],
 [[1074,451],[1048,486],[1064,516],[1045,541],[979,576],[962,598],[980,641],[950,663]],
 [[814,717],[749,722],[676,761],[619,767],[563,760],[518,746],[487,728],[500,690]],
 [[421,641],[352,646],[293,614],[228,590]]
].map(path=>path.map(roadOnMap));
const roadLabels=[[645,132],[510,233],[476,482],[182,464],[91,400]];
function inkTrail(points,col,thick,dash=[]){
 g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();
 for(let i=0;i<points.length;i++)g[i?'lineTo':'moveTo'](...points[i]);
 g.setLineDash(dash);g.lineWidth=thick;g.strokeStyle=col;g.stroke();g.restore()
}
function drawRegion(){
 const d=trip.dest;
 g.fillStyle='#110f11';g.fillRect(0,0,1280,720);
 g.drawImage(imgs[atlasArt],-16,52,840,560);
 shade(0,52,825,78,'#110f11','#110f1100');shade(0,508,825,104,'#110f1100','#110f11');
 taper(768,52,57,561,'#110f1100','#110f11');
 // Trace the whole path on departure, without marking a way across the fallen bridge.
 for(const [i,mid] of roadBends.entries()){
  const path=[roadNodes[i],...mid,roadNodes[i+1]],done=i<d;
  inkTrail(path,'#1b120fbc',6);
  inkTrail(path,done?'#f1c276':'#e4cc9fda',done?2.65:2.05,done?[]:[3.2,5.4])
 }
 if(d>=2){
  const [bx,by]=roadOnMap([751,445]);
  pool(bx,by,21,21,'#380e08df');
  for(const s of [-1,1]){
   line(bx-8,by-s*8,bx+8,by+s*8,'#321a12',5);
   line(bx-8,by-s*8,bx+8,by+s*8,'#ef9371',2.5)
  }
  label(bx,by-24,'断桥',15,'#ffc09c','center','title');
  label(297,495,'浅滩',14,'#ddceac','center','title')
 }
 for(const [i,[x,y]] of roadNodes.entries()){
  const hot=d===i,lit=i<d,color=hot?'#ffdda0':lit?'#e3ba7b':'#9d8668';
  if(hot){pool(x,y,60,60,'#e47d28ba');circle(x,y,31+(trip.record.reduced?0:2*sin(trip.clock*2.8)),color,1)}
  const [cx,cy]=roadLabels[i];
  plate(cx-57,cy-15,114,30,hot?gold:'#685242','#150f12ec',5);
  label(cx,cy,sites[i].name,hot?16:14,hot?ivory:'#dfc8a8','center','title');
  g.save();g.translate(x,y);g.rotate(PI*.25);plate(-15,-15,30,30,color,hot?'#7a251d':'#191318',3);g.restore();
  label(x,y+1,['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'][i],14,color,'center','title')
 }
 label(49,48,'第 一 章　　 暮 钟 之 下',20,ivory,'left','title');
 thinRule(47,81,274,'#8c6843');
 moonSeal(99,158,27,'#c3a372',true);label(99,116,'北',14,gold,'center','title');
 label(99,202,'北境山谷',14,muted,'center','title');
 if(trip.notes.has('ledger'))label(417,539,'哨兵手记　　「回钟要轻，孩子们睡得早。」',16,'#f0d9ae','center','title');
 thinRule(47,576,687,'#8c6843');
 label(49,609,sites[d].place,17,gold,'left','title');
 label(49,649,sites[d].task,20,ivory,'left','title')
}
function drawChart(){
 drawRegion();
 const dest=trip.dest,s=sites[dest],id=identities[job],cp=checkpoint;
 textAction(chartShelf,'K　残响图鉴　›');
 label(837,103,'行 路 记　　 /　　 0 '+(dest+1),15,gold,'left','title');
 label(835,156,s.name,41,ivory,'left','title');thinRule(838,202,359,'#a47e4e');
 label(838,240,s.lead,21,'#edbf87','left','title');
 s.lines.forEach((l,i)=>label(838,284+i*32,l,17,'#d8cbb6','left'));
 if(dest===1||dest===2){
  [cp.echo,cp.second].forEach((e,i)=>{
   if(!e)return;
   const rect=earlySlot(i),[x,y]=rect,wear=i?cp.wear2:cp.wear;
   plate(...rect,inside(...rect)?gold:wear?'#866941':'#4d4039');
   echoIcon(e,x+28,y+24,42);label(x+57,y+14,(i+1)+'　'+e.name,15,wear?ivory:muted,'left','title');
   const [how,what]=inscription(e);
   label(x+57,y+34,how,13,wear?gold:muted,'left');
   if(inside(...rect)){
    plate(265,403,551,110,'#b38e62','#130f13fa');
    label(285,429,e.name+'　·　'+how,16,gold,'left','title');
    label(285,461,what,15,ivory,'left');label(285,489,inscription(e)[2],14,muted,'left')
   }
   label(x+339,y+24,wear?'已装备':'未装备',14,wear?id.accent:muted,'right')
  })
 }else if(!dest){
  moonSeal(862,459,22,'#ca9764',true);
  label(908,443,'暮钟两声，哨钟一声。',18,ivory,'left','title');label(908,476,'城里的人把这叫作「问安」。',15,muted,'left')
 }else{
  label(837,434,'本次携带',14,gold,'left','title');
  cp.slots.forEach((e,i)=>{if(e)echoIcon(e,868+i*72,479,58)});
  label(1199,478,'可在整备时更换',14,muted,'right')
 }
 label(838,549,id.title+'   Lv. '+p.level,17,id.accent,'left','title');
 label(1198,549,dest?'休整后恢复生命与魔力':'第一节　 /　 五节',14,muted,'right');
 button(chartDepart,dest>=3?'检查配装　↵':dest?'启 程　↵':'前往外营　↵',true);
 textAction([894,657,248,39],dest?'Esc　返回主菜单':'Esc　重选职业')
}
