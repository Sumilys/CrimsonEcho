// Reuse the painted title plate, portraits and atlas from this project at their original aspect ratio.
const homeArt=rampartDress+1,atlasArt=homeArt+1;
const returnRect=[35,23,150,44],soundRect=[1097,655,143,45];
const homeLine=i=>[112,319+i*54,334,50];
const vowCard=i=>[135+i*344,120,322,409];
const chartDepart=[835,587,364,58],chartShelf=[1042,23,195,44];
const earlySlot=i=>[838,407+i*54,361,48];
function taper(x,y,w,h,a,b){
 const gradient=g.createLinearGradient(x,0,x+w,0);gradient.addColorStop(0,a);gradient.addColorStop(1,b);
 g.fillStyle=gradient;g.fillRect(x,y,w,h)
}
function moonSeal(x,y,r,col,full=false){
 g.save();g.translate(x,y);g.scale(r,r);
 circle(0,0,.84,col,.033);circle(0,0,.68,col,.019);
 for(let j=0;j<8;j++){g.rotate(PI/4);line(0,-.52,0,-(j%2?1.13:.96),col,.047)}
 g.beginPath();g.arc(0,0,.475,-PI*.6,PI*.7);g.bezierCurveTo(.31,.2,.22,-.24,-.147,-.45);g.fillStyle=col;g.fill();
 if(full)sparkle(-.12,.03,.16,col);g.restore()
}
function textAction(r,title){
 const [x,y,w,h]=r,hover=inside(...r);
 if(hover)taper(x,y,w,h,'#e3ad6434','#cc863400');
 label(x+w/2,y+h/2,title,16,hover?ivory:gold,'center','title')
}
function headingLine(y,title,tag){
 label(640,y,tag,13,gold,'center','title');label(640,y+37,title,32,ivory,'center','title');
 thinRule(273,y+36,214,'#b58a5a');thinRule(793,y+36,214,'#b58a5a')
}
function titleGround(dark=false){
 const u=trip.record.reduced?0:trip.clock;
 g.drawImage(imgs[homeArt],0,0,1280,720);
 if(dark){g.fillStyle='#09090de7';g.fillRect(0,0,1280,720);return}
 g.save();g.globalCompositeOperation='lighter';
 for(const [x,y] of [[728,469],[986,376],[1104,356]]){
  g.globalAlpha=.51+.075*sin(u*10+x)+.072*cos(18*u);
  pool(x,y,73,83,'#ff7b1268');pool(x,y-6,22,26,'#ffac4b7c')
 }
 for(let i=0;i<47;i++){
  const k=(i*.613+u*.072)%1;
  g.globalAlpha=Math.sin(k*PI)*.65;g.fillStyle=i%4?'#da753e':'#ffcd84';
  g.fillRect(410+(i*79)%852+Math.floor(51*sin(k*4+i)),725-Math.floor(k*(i%2?343:226)),i%3?2:3,2)
 }
 g.restore();taper(0,0,730,720,'#0b090dc0','#0a0a0d00');shade(0,554,1280,166,'#09080d00','#08070baf')
}
function drawHome(){
 titleGround();
 g.save();g.shadowColor='#10070b';g.shadowBlur=7;
 moonSeal(275,116,32,'#d6ae72',true);
 thinRule(133,116,92,'#b8925b');thinRule(326,116,92,'#b8925b');
 for(let i=0;i<4;i++)label(143+89*i,202,'绯月回响'[i],76,i?'#f2e4c9':'#e29377','center','title');
 label(276,264,'C  R  I  M  S  O  N      E  C  H  O',16,gold,'center','title');g.restore();
 const rows=homeItems(),hit=rows.findIndex((_,i)=>inside(...homeLine(i)));
 rows.forEach(([s],i)=>{
  const [x,y,w,h]=homeLine(i),hot=(hit<0?trip.cursor:hit)===i;
  if(hot){
   taper(x-17,y,w+60,h,'#862e22cb','#a2402200');
   for(const j of [y+.5,y+h-.5])taper(x-17,j,w+45,1,'#f2c88dbe','#f2c88d00');
   sparkle(x+18,y+25,9,'#ffdb96')
  }else circle(x+18,y+25,2.6,'#b09469',1.2);
  label(x+47,y+25,s.split('').join(' '),hot?23:20,hot?'#fff0cf':'#d5c6ad','left','title');
  if(s==='继续旅程')label(x+196,y+26,sites[trip.record.camp.dest].name,14,gold,'left')
 });
 label(122,633,'第一章　·　暮钟之下',16,'#d5b17f','left','title');
 label(122,678,trip.temp?'当前仅保留本次进度':'↑ ↓  选择　　 Enter  确认　　 B9.5  试玩版',13,muted,'left');
 textAction(soundRect,'N　声音 '+(trip.record.sound?'开':'关'))
}
function drawVows(){
 const trial=phase==='trial';titleGround(true);
 textAction(returnRect,'‹　返回主菜单');headingLine(36,trial?'钟 庭 试 演':'选 择 职 业',trial?'P R A C T I C E':'第 一 章　 /　暮 钟 之 下');
 identities.forEach((id,i)=>{
  const [x,y,w,h]=vowCard(i),active=selected===i,col=id.accent,b=classes[i],pr=rules.profiles[i];
  const edge=active?gold:inside(...vowCard(i))?ivory:'#71573e';
  plate(x,y,w,h,edge,'#171419',10);
  portrait(i,x+6,y+6,w-12,251);
  if(!active){g.fillStyle='#0e0b1447';g.fillRect(x+6,y+6,w-12,251)}
  shade(x+6,y+114,w-12,146,'#17141900','#171419');
  label(x+27,y+187,id.name.split('').join(' '),12,col,'left','title');
  label(x+26,y+218,id.title,30,ivory,'left','title');label(x+w-26,y+219,id.trait,15,col,'right');
  plate(x+19,y+16,34,36,edge,active?id.tone:ink,4);label(x+36,y+34,1+i,18,ivory,'center','title');
  thinRule(x+26,y+252,w-52,edge);if(active)sparkle(x+w/2,y+252,9,gold);
  label(x+w/2,y+279,paths[i].title+'　 /　 '+professions[i].title,17,ivory,'center','title');
  label(x+w/2,y+307,id.desc,15,muted);
  taper(x+8,y+329,w-15,71,id.tone+'70','#16141800');
  squareIcon(4+i,x+47,y+364,58);label(x+82,y+352,pr.skill,18,col,'left','title');
  label(x+82,y+379,['减伤 25%，吸血升至 20%','4 秒内攻速提升 20%','35 魔力，越近爆心伤害越高'][i],14,ivory,'left')
 });
 if(trial){
  button(trialWardrobe,'T　六职业转职试装');
  button([173,569,269,61],'6　单挑折旗者');button([840,569,269,61],'7　单挑窃钟王')
 }
 button([465,569,350,61],trial?'观看出场并接战　↵':'前往哨站　↵',true);
 label(640,trial?548:667,trial?'含章末剧情　 ·　 演练不影响进度与图鉴　 ·　 N 音效'+(trip.record.sound?'开':'关'):trip.record.camp?'在行路图上确认出发后，会替换原有旅程。图鉴保留。':'1 / 2 / 3　选择职业　　 Enter　确认选择　　 Esc　返回',15,muted)
}
function drawPreferences(){
 titleGround(true);headingLine(67,'游 戏 设 置','绯 月 回 响');textAction(returnRect,'‹　返回主菜单');
 for(const [i,s,on] of [[0,'N　全部声音',trip.record.sound],[1,'V　减少镜头运动',trip.record.reduced]]){
  const rect=[370,205+i*81,540,68],y=rect[1]+34;
  plate(...rect,inside(...rect)?ivory:'#906d4b');label(402,y,s,19,ivory,'left','title');label(875,y,on?'开启':'关闭',17,on?'#c1d7ad':muted,'right')
 }
 drawLevels();
 label(640,553,'点击音量条调整　　 ↑ ↓ 选择　　 ← → 调节　　 N 静音',15,muted);
 thinRule(385,579,510,'#876746');
 label(640,612,'WASD 移动　　左键普攻　　右键主动　　空格闪避　　Esc 暂停',16);
 label(640,650,trip.temp?'本地存储不可用，退出后将丢失本次进度。':'进度保存在本机。继续旅程将回到最近一次关前整备。',15,muted);
}
function drawTripReport(){
 const alive=p.hp>0,win=isVictory(),end=win&&stage===4,stop=paused;
 const id=identities[job],boss=stage===2||stage===4;
 g.fillStyle='#08070ac6';g.fillRect(0,0,1280,720);
 plate(293,67,694,605,'#a98153','#110f13ef',13);
 pool(640,144,340,120,alive?'#9d612138':'#98292242');
 moonSeal(640,127,30,gold,true);
 label(640,185,(trip.trial?'演 练':'第 一 章')+'　 /　'+sites[stage].name,15,gold,'center','title');
 label(640,234,stop?'暂 停 旅 程':!alive?'倒 在 途 中':trip.trial?'演 练 完 成':end?'暮 钟 之 下':'前 路 已 开',35,ivory,'center','title');
 thinRule(367,278,546,'#a27d52');
 label(640,318,(p.promotion?prestige(p.promotion).title:id.title)+'　Lv. '+p.level+'　　　用时 '+stats.time.toFixed(1)+' 秒　　　受击 '+stats.hits+' 次',17,id.accent);
 label(640,361,'造成伤害 '+Math.round(stats.damageDone)+'　　　承伤 '+Math.round(stats.damage)+'　　　回复 '+Math.round(stats.healed),16,muted);
 const note=stop?'按 Esc 回到战场。回到主菜单会保留出发前的进度。':!alive?boss?'留心抬肩和落锤的时机，闪避时可以穿过攻击。':'先绕过盾牌，打断后排的投射。':trip.trial?'本次演练未写入旅程或图鉴。':end?'街巷里，第一扇紧闭的窗户打开了。':[
  '空荡荡的钟架下，一道拖痕往山口去了。','桥断了。关内还有条林道，通往下游。','折旗者倒下了。车里传出一声轻响。','教堂院门前，一队亲卫正背对着街口。'][stage];
 label(640,421,note,17,ivory);
 if(stop){
  button([375,465,220,48],'R　重试本关');button([685,465,220,48],'K　残响图鉴')
 }else if(!trip.trial&&end)button([465,460,350,54],'B　用本章配装再战戈铎');
 else if(!trip.trial&&trip.notes.has('ledger'))label(640,481,'已读哨兵手记　·　「回钟要轻，孩子们睡得早。」',14,gold);
 button([465,536,350,56],(stop?'继续旅程':!alive?'再试一次':trip.trial||end?'返回主菜单':'前往'+sites[stage+1].name)+'　↵',true);
 if(stop||!alive||!end&&!trip.trial)textAction([458,605,364,47],'C　返回主菜单');
 else label(640,627,trip.trial?'演练　 /　 暮钟之下':'第一章完　 ·　 感谢游玩',15,gold)
}
