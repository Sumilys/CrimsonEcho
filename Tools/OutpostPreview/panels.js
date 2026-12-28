// Fixed reference canvas. Menus and hit areas share the same 1280 × 720 coordinates.
const ivory='#f5e5c7',gold='#d5ac71',muted='#b9a991',ink='#130f10';
const versions=['原版','B','B2','B3','B8.3'];
let breakdown=false;
const watchButton=[205,661,125,40];
function label(x,y,s,size=16,color=ivory,align='center',style='body'){
 g.textAlign=align;g.textBaseline='middle';
 g.font=(style==='body'?'':'bold ')+size+'px '+(style==='body'?'"Microsoft YaHei",sans-serif':'Georgia,"Songti SC",SimSun,serif');
 g.fillStyle=color;g.fillText(s,x,y)
}
function cutRect(x,y,w,h,d=8){
 g.beginPath();g.moveTo(x+d,y);g.lineTo(x+w-d,y);g.lineTo(x+w,y+d);g.lineTo(x+w,y+h-d);
 g.lineTo(x+w-d,y+h);g.lineTo(x+d,y+h);g.lineTo(x,y+h-d);g.lineTo(x,y+d);g.closePath()
}
function plate(x,y,w,h,edge='#976f47',fill='#161113ed',d=8){
 cutRect(x+.5,y+.5,w-1,h-1,d);g.fillStyle=fill;g.fill();g.lineWidth=1;g.strokeStyle=edge;g.stroke();
 cutRect(x+4.5,y+4.5,w-9,h-9,max(1,d-2));g.strokeStyle=edge+'57';g.stroke()
}
function thinRule(x,y,w,col=gold){
 line(x,y+.5,x+w,y+.5,col+'75',1);
 for(let i of [x,x+w])sparkle(i,y,4,col)
}
function shade(x,y,w,h,top,bottom){
 const a=g.createLinearGradient(0,y,0,y+h);a.addColorStop(0,top);a.addColorStop(1,bottom);
 g.fillStyle=a;g.fillRect(x,y,w,h)
}
function squareIcon(i,x,y,size,image=2){
 const s=362;g.drawImage(imgs[image],i%4*s,Math.floor(i/4)*s,s,s,x-size/2,y-size/2,size,size)
}
function echoIcon(e,x,y,size){if(trip&&sealFor(e)!=null)return squareIcon(sealFor(e),x,y,size,wayArt);if(e.crest!=null)return squareIcon(e.crest,x,y,size,crestArt);squareIcon(e.sigil??e.icon,x,y,size,e.sigil==null?3:2)}
function portrait(i,x,y,w,h,small=false){
 g.save();cutRect(x,y,w,h,5);g.clip();g.imageSmoothingEnabled=true;
 const sw=small?530:960;
 g.drawImage(imgs[4+i],543-sw/2,small?35:0,sw,sw*h/w,x,y,w,h);g.restore()
}
function inside(x,y,w,h){return mouse&&mouse.x>=x&&mouse.y>=y&&mouse.x<x+w&&mouse.y<y+h}
const jobRect=i=>[128+i*348,109,328,401];
const echoRect=i=>[50+(i+(5-echoDraft.length)*.5)*238,194,228,332];
const modeRect=[214,550,265,57],startRect=[502,550,276,57],modeSwitch=[801,550,265,57];
function button(rect,caption,on=false){
 const [x,y,w,h]=rect,hover=inside(...rect);
 plate(x,y,w,h,hover?'#ffdf9c':on?'#dca95d':'#926a44',on?(hover?'#9d342c':'#70221e'):hover?'#3c2b20':'#1c1718');
 label(x+w/2,y+h/2,caption,on?22:17,hover?'#fff5d9':ivory,'center','title')
}
function banner(y,sub,name){
 thinRule(153,y+27,272);thinRule(855,y+27,272);
 label(640,y,sub,13,gold,'center','title');
 label(640,y+35,name,32,ivory,'center','title')
}
function drawSelection(){
 g.save();g.drawImage(imgs[0],0,0,1280,720);
 g.fillStyle='#0d090dea';g.fillRect(0,0,1280,720);
 pool(640,350,760,460,'#68251abb');g.imageSmoothingEnabled=true;
 banner(31,'C R I M S O N    E C H O    /    I','绯 月 回 响');
 for(let i=0;i<3;i++){
  const id=identities[i],active=i===selected,b=classes[i],pr=rules.profiles[i];
  const rect=jobRect(i),[x,y,w,h]=rect,cx=x+w/2,col=id.accent;
  if(active)pool(cx,y+164,268,336,id.tone+'96');
  plate(x,y,w,h,active?col:inside(...rect)?gold:'#765438','#161315',13);
  portrait(i,x+7,y+7,w-14,226);
  if(!active){g.fillStyle='#100d1438';g.fillRect(x+7,y+13,w-14,208)}
  shade(x+7,y+109,w-14,125,'#110d1300','#161315');
  plate(x+19,y+18,36,36,active?col:gold,active?id.tone:ink,5);
  label(x+37,y+36,i+1,18,ivory,'center','title');
  label(x+22,y+174,id.name.split('').join(' '),13,col,'left','title');
  label(x+20,y+204,id.title,30,ivory,'left','title');label(x+w-21,y+205,id.trait,15,col,'right');
  thinRule(x+22,y+231,w-44,'#b48656');
  label(cx,y+254,'生命 '+b.maxHealth+'　 攻击 '+b.attackPower+'　 射程 '+b.attackRange,16,ivory,'center','title');
  label(cx,y+282,id.desc,15,muted);
  g.fillStyle=active?id.tone+'4a':'#0c090caa';g.fillRect(x+8,y+305,w-16,87);
  squareIcon(4+i,x+48,y+348,62);
  label(x+85,y+331,pr.skill,19,col,'left','title');
  label(x+w-22,y+331,pr.cooldown+' 秒',13,muted,'right');
  const notes=[['减伤 25%，吸血升至 20%','持续 5 秒'],['攻速提升 20%，持续 4 秒','攻速上限提高至 3 倍'],roundB>=4?['消耗 35 魔力，爆心 300%','向外衰减至 140% 攻击力']:['消耗 35 魔力，范围打击','造成 400% 攻击力伤害']][i];
  notes.forEach((s,j)=>label(x+86,y+356+j*19,s,14,ivory,'left'));
  if(active){sparkle(cx,y+1,11,col);sparkle(cx,y+h,10,col)}
 }
 button(modeRect,'G　'+(growing?'成长模式 · 每三级共鸣':'固定一级 · 无残响'));
 button(startRect,'进入哨站　↵',true);
 drawDuelEntry(0);drawDuelEntry(1);
 button(modeSwitch,'T　'+['原版 · 初始节奏','B · 包抄战术','B2 · 短前摇','B3 · 迎击步法','B8.3 · 边境哨站'][roundB]);
 label(640,640,'1 / 2 / 3 选职　　WASD 移动　　左键按住普攻　　右键主动　　空格闪避',16,ivory);
 button(galleryButton,'K 动作');
 button(watchButton,'P 观战');
 button(sparButton,'E '+['老兵对练','精英对练','爆心演练'][selected]);
 button(gateButton,'B　破碎城门');
 button(forestButton,'J　森林外围');
 button(roadButton,'4　余烬长街');button(bellButton,'5　暮钟庭院');
 g.restore()
}
function gauge(x,y,w,current,cap,col){
 g.fillStyle='#080609';g.fillRect(x-1,y-1,w+2,11);
 g.fillStyle='#3f2d29';g.fillRect(x,y,w,9);g.fillStyle=col;g.fillRect(x,y,w*clamp(current/cap,0,1),9);
 g.fillStyle='#ffefd957';g.fillRect(x,y,w*clamp(current/cap,0,1),2)
}
function action(x,icon,key,title,timer,duration,active){
 const col=active?identities[job].accent:'#b68956';
 plate(x,633,148,68,col,active?'#2f2523f5':'#110e11ed');
 const art=x===722&&mainTechnique();
 if(art)squareIcon(art.icon,x+36,667,54,art===arts.stars?wayArt:crestArt);
 else squareIcon(icon,x+36,667,54);
 if(timer>0){
  g.fillStyle='#100e16c9';g.fillRect(x+9,694-54*clamp(timer/duration,0,1),54,54*clamp(timer/duration,0,1));
  label(x+36,668,timer.toFixed(1),18,ivory,'center','title')
 }
 label(x+100,656,title,15,ivory,'center','title');label(x+100,679,key,13,active?col:gold)
}
// Fade only the panel covering a live actor or target. Keep the rest of the HUD readable.
function panelOpacity(x,y,w,h){
 if(map||paused||!started||phase!=='play'||!p.hp||!foes.length)return 1;
 function overlaps(o,height=1.5){
  const sx=640+z*(o.x-camX),sy=360+z*(o.y-camY);
  const wide=o.k===10||o.k===8,half=wide?84:45;
  if(wide)height=(o.k===10?2.52:2.1)+leapLift(o);
  return sx>x-half&&sx<x+w+half&&sy>y-6&&sy-height*z<y+h
 }
 if(overlaps(p)||foes.some(e=>canHit(e)&&overlaps(e,1.85))||
    arrows.some(b=>overlaps(b,.9))||p.cast&&p.lock&&overlaps(p.lock))return .17;
 return 1
}
function incoming(){
 if(map||paused||phase!=='play'||!p.hp||!foes.length)return;
 for(const e of foes){
  if(!e.wind||!canHit(e)||![1,3,5,8,9,10].includes(e.k))continue;
  const x=(e.x-camX)*z,y=(e.y-camY-.65)*z;
  if(abs(x)<625&&abs(y)<340)continue;
  const scale=min(610/max(1,abs(x)),326/max(1,abs(y)));
  const color=e.k===1?'#ffe08b':e.k===3?'#e6b2ff':'#ff8e77';
  g.save();g.translate(640+x*scale,360+y*scale);g.rotate(atan2(y,x));
  g.beginPath();g.moveTo(12,0);g.lineTo(-9,-9);g.lineTo(-5,0);g.lineTo(-9,9);g.closePath();
  g.strokeStyle=ink;g.lineWidth=4;g.stroke();g.fillStyle=color;g.fill();g.restore()
 }
}
function hud(){
 let v=g.createRadialGradient(640,350,240,640,350,762);v.addColorStop(0,'transparent');v.addColorStop(1,p.hit?'#830c08bb':!stage?(map?'#060d1214':'#060b134c'):stage===2?'#050b1754':'#08050ace');g.fillStyle=v;g.fillRect(0,0,1280,720);
 const id=identities[job],mh=heroStats.maxHealth,mm=heroStats.maxMana;
 g.save();g.imageSmoothingEnabled=true;
 g.globalAlpha=panelOpacity(17,15,306,job===2?112:88);
 plate(17,15,306,job===2?112:88);portrait(job,25,23,69,71,true);
 label(106,36,(p.promotion?prestige(p.promotion).title:id.title)+'  Lv. '+p.level,17,id.accent,'left','title');
 label(306,36,Math.ceil(p.hp)+' / '+Math.ceil(mh),16,ivory,'right','title');
 gauge(106,53,199,p.hp,mh,'#b2342f');
 if(job===2){
  gauge(106,73,199,p.mp,mm,'#31679c');
  label(306,96,Math.floor(p.mp)+' / '+Math.floor(mm)+' MP',13,id.accent,'right','title')
 }
 const expY=job===2?109:81;
 if(checkpoint?.duel)label(106,expY+2,trip?.trial===1?'钟庭试演　·　R 重看出场':slow?'单挑演练　·　慢放 ×0.3':'单挑演练　·　R 重试',13,muted,'left');
 else if(growing&&!practice)gauge(106,expY,199,p.xp,experienceGoal(p.level),'#c49544');
 else label(106,expY+2,'固定一级　·　无成长',13,muted,'left');
 const boss=activeChief();
 const arriving=waveWait&&foes.find(e=>isChief(e)&&e.wave===forestWave+1);
 if(!map&&arriving)entranceBanner(arriving);
 else if(!map&&boss)bossBar(boss);
 else if(!map&&stage===2&&forestWave===3&&foes[0]?.k===8){
  const e=foes[0];
  plate(456,15,368,64);label(640,36,'折旗者　·　'+(e.fault?'裂地':e.wind?'重斩':'林地头目'),17,ivory);
  gauge(478,54,324,e.hp,e.max,'#b73237')
 }
 else{
  g.globalAlpha=panelOpacity(456,15,368,64);
  plate(456,15,368,64);
  label(640,35,watching?'观战演示　·　'+id.title:slow?'慢 放　× 0.3':checkpoint?.duel?'头目演练':chapterNames(stage),20,ivory,'center','title');
  label(640,60,practice?practiceNames[practice]:checkpoint?.duel?checkpoint.duel===8?'折旗者':'窃钟王':
   (stage>=3?cityTitle():stage===2?forestTitle():stage?(waveWait?'援军　'+waveWait.toFixed(1)+' 秒':p.entered?'第二波　城门守军':'第一波　投矛前哨'):p.entered?'B　石砌内庭':open?'向东穿过关门':'A　外营地')+'　 ·　'+stats.kills+' / '+mobCount(),14,gold)
 }
 g.globalAlpha=panelOpacity(1032,15,230,44);
 plate(1032,15,230,44);label(1147,37,trip?'M　战场地图　　 Esc　暂停':versions[roundB]+'　M 地图　H 占地　Esc 暂停',13);
 for(const [i,e] of echoSlots().entries()){
  if(!e&&(i||!found))continue;
  const y=65+54*i;
  g.globalAlpha=panelOpacity(1032,y,230,48);
  plate(1032,y,230,48);
  if(e){echoIcon(e,1060,y+24,38);label(1088,y+24,e.name,14,id.accent,'left')}
  if(!i&&found)label(1230,y+24,'C ✓',14,gold)
 }
 g.globalAlpha=1;
 if(map){
  for(let [x,y,name] of trip?fieldLabels():stage>=3?[[0,-6,chapters[stage]]]:stage===2?[[0,-6,'森林外围']]:stage?[[6.4,-6,"破碎城门"]]:[[-12,-6,'A　外营地'],[11,-7,'B　内庭'],[0,3,'C']]){
   let w=name==='C'?40:126;plate(640+z*x-w/2,360+z*y-17,w,34);label(640+z*x,360+z*y,name)
  }
  circle(640+z*p.x,360+z*p.y,20,'#ffdc86',2)
 }
 if(practice>=3&&!map&&p.hp&&foes.length){trainingHint()}
 else if(trip&&map&&expedition()&&(trip.notes.has(evidence[stage][0])||!stage&&found))drawFoundEvidence();
 else if(!started||t<noticeEnd||map){
  const s=map?'M　关闭地图':!started&&trip?.trial===1?'WASD 接战　 ·　 R 重看出场':!started&&checkpoint?.duel?(stage===2?'压肩就侧移　·　留神下一刀　·　WASD 开始':'借石像挡钟波，或引它撞碎石像　·　WASD 开始'):!started&&stage>=3?(stage===3?'躲开火场　·　先解决后排纵火者':'窃钟王　·　钟波可借石像遮挡'):!started?'WASD 移动　·　左键按住普攻　·　右键 '+activeName():notice;
  g.globalAlpha=panelOpacity(416,570,448,40);
  plate(416,570,448,40);label(640,590,s,15,id.accent)
 }
 if(mobility()||equipped('overdraft')){
  const hint=job!==2?'移速 +'+Math.round(mobility()*100)+'%':p.noRegenUntil>t?'停回魔 '+(p.noRegenUntil-t).toFixed(1)+' 秒':'Shift + 攻击法术　强化 / 透支';
  const y=job===2?184:158;
  plate(17,y,250,34);label(142,y+17,hint,14,id.accent)
 }
 if(p.haste||p.buff||p.cast||skillQueue){
  g.globalAlpha=panelOpacity(17,job===2?133:109,250,38);
  plate(17,job===2?133:109,250,38);
  label(142,job===2?152:128,(p.haste?'风语 × '+p.haste+'　':'')+(p.buff?activeName()+' '+p.buff.toFixed(1)+' 秒':p.cast?(p.spell?.name||activeName())+'　蓄力中':skillQueue?'已准备施放':''),14,id.accent)
 }
 g.globalAlpha=panelOpacity(410,633,460,68);
 action(410,job,'左键',profile.primary,0,1);
 action(566,3,'空格',profile.dodgeName,p.cd,heroStats.dashCooldown);
 const main=curseSlot(false);
 action(722,4+job,job===2?'右键 '+(main?manaPrice(main):35)+'MP':'右键',main?.name||activeName(),p.skillCD,main?spellInfo(main).cd*heroStats.cooldown/profile.cooldown:mainCooldown(),p.buff||p.cast);
 if(main&&!p.skillCD)echoIcon(main,758,667,54);
 jobBar();
 g.globalAlpha=panelOpacity(17,657,250,44);
 plate(17,657,250,44);label(142,679,trip?'Esc　暂停　 ·　 N　音效'+(enabled?'开':'关'):watching?'C 退出演示　 ·　 R 自己试试':practice>=3?'C 选职　 E 重练　 N 音效'+(enabled?'开':'关'):'C 选职　 R 重来　 N 音效'+(enabled?'开':'关'),14);
 g.globalAlpha=panelOpacity(1037,657,225,44);
 plate(1037,657,225,44);label(1149,679,practice?'R 返回哨站　 F 慢放':found?'侧门遗迹　·　已探索':!stage&&open&&!p.entered?'向东行进　 › ›':'受击 '+stats.hits+'　 ·　 闪避 '+stats.dashes,14,gold);
 g.restore();
 incoming();
 if(phase==='reward')drawDraft();
 else if(paused||settling>=.76&&(!p.hp||!foes.length))drawReport()
}
function drawReport(){
 if(trip){drawTripReport();return}
 const over=!p.hp||!foes.length;
 g.fillStyle='#09060ac9';g.fillRect(0,0,1280,720);plate(279,80,722,560,gold,'#171213f7',14);
 label(640,119,(watching?'演示　·　':'')+versions[roundB]+'　·　'+(practice?'演练':growing?'成长模式':'固定一级')+'　/　'+identities[job].title+'　Lv. '+p.level,15,gold);
 label(640,161,over?!p.hp?'战 败':practice||checkpoint?.duel?'演 练 完 成':stage===4?'第 一 章　·　钟 声 止 息':stage===3?'长 街 肃 清':stage===2?'林 地 肃 清':stage?'城 门 肃 清':'哨 站 肃 清':'战 斗 暂 停',29,ivory,'center','title');
 thinRule(337,197,606);
 label(640,230,'用时 '+stats.time.toFixed(1)+' 秒　　 受击 '+stats.hits+' 次　　 承伤 '+Math.round(stats.damage)+'　　 回复 '+Math.round(stats.healed),16);
 label(640,267,'普攻命中 '+stats.connected+' / '+stats.shots+'　　 暴击 '+stats.crits+'　　 主动 '+stats.casts+' 次　　 闪避避伤 '+stats.avoided,15,muted);
 label(640,301,'剩余生命 '+Math.ceil(p.hp)+' / '+Math.ceil(heroStats.maxHealth)+'　　 '+([p.echo?.name,p.second?.name,p.third?.name].filter(Boolean).join(' · ')||'未装备残响')+(job===2?'　　 爆发命中 '+stats.skillsHit:''),15,identities[job].accent);
 thinRule(337,329,606);
 if(breakdown)damageReport();
 else if(stats.duel)drawDuelReport();
 else if(practice>=3){
  label(640,358,practiceNames[practice]+'　·　V 受击详情',16,gold);
  const result=practice===6?'爆心命中 '+stats.novaCore+' 个　　击杀 '+stats.novaKills+' 个　　满血击杀 '+stats.novaFull+' 个':
    '正面被挡 '+stats.blocks+' 次　　绕背破防 '+stats.breaks+' 次　　盾击 '+stats.bashes+' 次';
  label(640,399,practice===5?'敌人接刀 '+stats.returns+' 次':practice===4?'精英重劈 '+stats.cleaves+' 次　　正面被挡 '+stats.blocks+' 次':result,17,ivory);
  label(640,449,'T 切换 B3 / B8.3　 ·　 演练不计入关卡记录',14,muted)
 }
 else{
 label(640,359,'本关同模式最近一局　 ·　 V 查看受击来源',15,gold);
 identities.forEach((id,i)=>{
  const row=results.find(r=>r.stage===stage&&r.direct===!!checkpoint?.direct&&r.roundB===roundB&&r.growing===growing&&r.job===i),y=396+33*i;
  label(371,y,id.title,16,id.accent,'left','title');
  if(!row){label(494,y,'尚无记录',14,muted,'left');return}
  label(494,y,row.won?'肃清':'战败',15,row.won?ivory:'#e38a73','left');
  label(615,y,row.time.toFixed(1)+' 秒',15);label(739,y,'受击 '+row.hits,15);label(863,y,'余血 '+Math.ceil(100*row.hp/row.maxHp)+'%',15)
 });
 }
 thinRule(337,492,606);
 const hint=stats.duel?.last&&bossHints[stats.duel.last];
 label(640,523,!watching&&hint&&(!p.hp||!over)?hint:checkpoint?.duel&&!watching?'单挑演练　·　不消耗进度，随时可重试':watching?'演示不计入个人战报　 ·　 R 自己试试　 ·　 C 重新选职':canContinue()?'备战时恢复生命与魔力，保留等级、经验和残响':stage===4?(p.hp?'街巷里传来了开门声。人们终于可以回家了。':'跃锤锁定后横移，钟波扩散时闪避或借石像掩护'):stage===3?'先解决纵火者，别在火场里和盾卫纠缠':stage===2?'斜移避开突刺　 ·　 看到裂地预警时向两侧让开':stage?'红线为投矛预警　　投矛手停步后再向侧面走开':practice>=3?'E 重试当前对练　 ·　 3 老兵　 4 精英　 5 短刀兵　 6 爆心':'1 弓箭手演练　　2 萨满演练　　F 慢放　　T 切换难度并重开',14,muted);
 label(640,554,rematchAvailable()?'保留本章残响，可重新配装　 ·　 演练无经验　 ·　 C 返回选职':canContinue()?'R 重打本关　　C 重新选职':!stage&&!practice&&!watching?'离开本局进入对练　 ·　 3 老兵　 4 精英　 5 短刀兵　 6 爆心':'左键普攻　 ·　 右键主动　 ·　 空格闪避　 ·　 N 音效',14,muted);
 if(rematchAvailable())button([482,567,316,50],'章末整备 · 再战　↵',true);
 else if(canContinue())button([482,567,316,50],'前往'+chapters[stage+1]+'　↵',true);
 else label(640,598,(over?'':'Esc 继续　　')+'R 重来　　C 重新选职',18,ivory,'center','title')
}
function damageReport(){
 const damage=Math.round(stats.damageDone);
 const extra=job===2?'爆发 '+Math.round(stats.novaDamage)+'　满血击杀 '+stats.novaFull+'　群杀 '+stats.novaMulti+' 次':
  job===1?'主箭命中率 '+(stats.shots?Math.round(100*stats.connected/stats.shots)+'%':'—'):
  roundB>=4?'被挡 '+stats.blocks+'　绕背 '+stats.breaks+'　净失血 '+Math.round(stats.damage-stats.healed):'灼烧 '+Math.round(stats.burnDamage)+'　净失血 '+Math.round(stats.damage-stats.healed);
 label(640,352,'总输出 '+damage+'　 ·　 '+extra+'　 ·　 V 返回战报',15,gold);
 const names=['短刀兵','弓箭手','老兵','萨满','精英','投矛手','盾卫','潜袭者','折旗者','纵火者','窃钟王'];
 const roster=stage===4?[6,7,9,10]:stage===3?[4,5,6,7,9]:stage===2?[0,3,5,6,7,8]:[0,1,2,3,4,5];
 roster.forEach((i,j)=>{
  const r=stats.byEnemy[i],x=354+(j%2)*307,y=391+34*Math.floor(j/2);
  const color=r.hits?'#ffbc98':r.avoided?'#b7dcc0':muted;
  g.fillStyle='#0d0a0c';g.fillRect(x,y-12,267,25);
  g.fillStyle='#73342488';g.fillRect(x,y-12,267*r.damage/max(1,stats.damage),25);
  label(x+9,y,names[i],14,color,'left');
  label(x+255,y,'中 '+r.hits+'　闪 '+r.avoided+'　承伤 '+Math.round(r.damage),14,color,'right')
 })
}
