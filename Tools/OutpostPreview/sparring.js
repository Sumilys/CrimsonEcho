// Rehearsals use the actual hero and live combat step. They never award XP or record wins.
const sparButton=[339,661,127,40];
const practiceNames=['','弓箭手　·　锁定方向','萨满　·　锁定落点','持盾老兵　·　架盾反击','精英卫兵　·　举盾重劈','短刀兵　·　回刀','奥术爆发　·　满血靶阵'];
const testCenter={x:-13.65,y:0};
function spar(which=[3,4,6][selected]){
 // Preserve the menu choice when switching to the mage's target drill.
 const saved=selected;
 if(which===6)selected=2;
 reset();selected=saved;
 practice=which;
 if(which===6){
  foes=[[0,0],[-1.23,-.77],[1.23,.77],[1.28,-1.41],[-1.28,1.41]].map(([x,y])=>
    makeEnemy([testCenter.x+x,testCenter.y+y,0]));
 }else{
  p.x=-13.4;
  const k=which===3?2:which===4?4:0;
  foes=[makeEnemy([p.x+2.62,0,k])]
 }
}
function lesson(){
 if(practice===6){
  if(!stats.casts)return '右键瞄准中央短刀兵　·　五个目标均有 65 点生命';
  return '上次爆发命中 '+stats.lastBurst.hits+' 个　·　消灭 '+stats.lastBurst.kills+' 个　·　有效伤害 '+Math.round(stats.lastBurst.dealt)
 }
 if(roundB<4)return '旧版对照　·　按 T 回到 B4';
 const e=foes[0];
 if(!started)return practice===3?'按 D 靠近再从正面出刀　·　看老兵何时抬盾':practice===4?'靠近精英　·　看清重劈方向再绕到身侧':'靠近短刀兵　·　当心第二刀';
 if(!e)return '演练完成';
 if(e.brace?.triggered||e.wind&&e.moveType==='bash')return '盾击会击退　·　向侧面走出冲撞路径';
 if(e.brace)return e.k===4?'准备重劈　·　拉开或绕到身后':'正面会被完全挡住　·　停刀，或绕到侧后方';
 if(e.moveType==='heavy'&&e.wind)return '斧头已举起　·　横移离开扇形';
 if(e.follow!=null||e.wind&&e.moveType==='second')return '当心回刀　·　离开正面';
 if(e.cd>.42)return '收招中　·　现在可以还击';
 if(practice===5)return '靠近短刀兵　·　首刀命中后可能接第二刀';
 if(practice===4)return '靠近精英　·　等他举斧再闪到侧面';
 return '贴近后从正面出第一刀　·　观察老兵的盾'
}
function trainingHint(){
 g.save();g.globalAlpha=panelOpacity(361,542,558,74);
 plate(361,542,558,74,gold,'#151114ee');
 label(640,564,lesson(),16,ivory,'center','title');
 label(640,592,'E 重练　 T 对照　 ·　 3 老兵　 4 精英　 5 短刀兵　 6 爆心',14,gold);
 g.restore()
}
function techniqueMark(e,end,spec){
 const u=clamp(1-e.wind/e.told,0,1),angle=spec.attackAngle*PI/360,r=spec.attackRange;
 g.save();g.translate(end.x,end.y);g.rotate(e.dir);
 const col=e.moveType==='heavy'?'#ffba8c':'#ffe4a3';
 circle(0,0,r-.06,col,.048,-angle,-angle+2*angle*u);
 if(e.moveType==='bash'){
  for(const k of [.35,.62])for(const s of [1,-1])line(k*r,-s*.26,(k+.16)*r,0,col,.04)
 }else if(e.moveType==='heavy'){
  line(.18,0,r,0,'#ffc58aab',.036);
  for(const s of [1,-1])line(r-.29,s*.15,r,0,col,.04)
 }else{
  for(const h of [.62,.8])circle(0,0,r*h,col,.025,-angle*.68,angle*.68)
 }
 g.restore()
}
function drawCombatCue(e,h){
 const up=shieldUp(e),pair=e.follow!=null||e.wind&&e.moveType==='second';
 if(!up&&!pair&&!e.wind)return;
 g.save();g.translate(e.x,e.y-h-.44);
 if(up){
  g.beginPath();g.moveTo(-.115,-.095);g.lineTo(0,-.13);g.lineTo(.115,-.095);g.lineTo(.095,.045);g.lineTo(0,.13);g.lineTo(-.095,.045);g.closePath();
  g.fillStyle='#224059';g.fill();g.lineWidth=.023;g.strokeStyle='#cfecff';g.stroke();
  line(0,-.085,0,.077,'#fff8e1',.022)
 }else if(pair){
  for(const x of [-.095,.015])line(x,.09,x+.096,-.1,'#ffe996',.034)
 }else if(e.moveType==='heavy'){
  line(0,-.17,0,.01,'#ffad83',.062);sparkle(0,.09,.066,'#fff3ba')
 }
 g.restore()
}
