// Standalone duels start at the officer's own wave and never grant campaign progress.
const duelRect=side=>[side?1181:15,182,84,250];
function duelCamp(kind){
 if(kind===10)cityCamp(4,true);
 else{
  reset();
  const echo=specialEchoes[job].find(e=>e.id===paths[job].seed);
  const second=rules.echoes.find(e=>e.id==='heart'&&e.grade===1);
  checkpoint={level:growing?8:1,xp:0,echo:growing?echo:null,second:growing?second:null,
   direct:true,forest:true,wear:true,wear2:true};
  Object.assign(p,{level:checkpoint.level,echo:checkpoint.echo,second:checkpoint.second});
  recalc();clearInput();phase='camp'
 }
 checkpoint.duel=kind
}
function startDuel(kind){
 const one=foes.find(o=>o.k===kind);
 forestWave=one.wave;foes=[one];one.cd=.42;
 p.x=kind===8?-5.42:-4.2;p.y=kind===8?.85:.82;one.x=2.55;one.y=.82;
 // In the isolated forest duel, rotate the original 6.25 m sight line around the player.
 // The campaign, aim calculation, sweep and travel distance use the same world space.
 if(kind===8){
   heading=aim=-.245;p.facing=7;
  one.x=p.x+6.25*cos(aim);one.y=p.y+6.25*sin(aim)
 }
 frameDuel(2);
 bossData(one);
}
function drawDuelEntry(side){
 const rect=duelRect(side),[x,y,w,h]=rect,cx=x+w/2,hot=inside(...rect);
 const col=hot?'#ffdda0':'#b68b58';
 const base=side?'#3f1f1b':'#2e181a';
 const name=side?'窃钟王':'折旗者';
 g.save();
 g.translate(0,hot?-3:0);
 g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h);
 g.lineTo(cx,y+h-20);g.lineTo(x,y+h);g.closePath();
 g.fillStyle=hot?'#782720':base;g.fill();g.strokeStyle=col;g.lineWidth=1;g.stroke();
 thinRule(x-5,y,w+10,col);
 label(cx,y+22,'单 挑',14,gold,'center','title');
 g.save();cutRect(x+7,y+39,w-14,70,6);g.clip();
 g.fillStyle='#100c0d';g.fillRect(x+7,y+39,w-14,70);
 const f=pose(side?'RegentMotion':'ChiefMotion',2,0);
 g.translate(cx+(side?14:-18),y+148);g.scale(side?64:-69,side?64:69);
 blit(f,0,0,false);
 g.restore();
 label(cx,y+133,name,18,ivory,'center','title');
 thinRule(x+14,y+155,w-28,col);label(cx,y+190,side?'7':'6',26,hot?ivory:gold,'center','title');
 g.restore()
}
const bossHints={
 chase:'看见压肩就让出直线，身后有树桩时可以诱它撞上去',
 chop:'第一刀抬手后绕到侧后方，留意反手',
 hook:'等它回砍完再贴身，或在回砍抬手后闪到它背后',
 fault:'举刀过头时离开中线，树桩也能截断裂地',
 split:'中线裂开后已经安全，往中间折返或绕到它背后',
 hammer:'避开横扫后还要留意下一锤',
 returnHammer:'它会朝新方向回扫，看到第二次抬手再闪',
 leap:'跃起时离开落点，落地后留意横扫',
 ram:'让石像留在你身后，等破阵方向锁定再向侧面撤开',
 toll:'首响可贴进青圈，二响请走两侧青色缺口，掩体始终有效',
 spearRain:'号角响时离开落矛标记，接着准备侧移躲破阵',
 sundering:'第二次横扫后别急着靠近，重锤落地后再反击'
};
function drawDuelReport(){
 const report=stats.duel,boss=foes.find(o=>o.k===report.kind);
 const rows=Object.entries(report.events).sort((a,b)=>b[1].damage-a[1].damage||b[1].dodges-a[1].dodges);
 const name=report.kind===8?'折旗者':'窃钟王';
 const state=boss?'余血 '+Math.ceil(100*boss.hp/boss.max)+'%':'已击败';
 label(640,356,name+'　·　'+state+'　　 '+(stats.time-report.started).toFixed(1)+' 秒　　 受击 '+stats.byEnemy[report.kind].hits+' 次　 ·　 V 查看详情',16,gold);
 if(!rows.length)label(640,420,'尚未被招式命中',17,muted);
 rows.slice(0,6).forEach(([id,r],j)=>{
  const x=355+j%2*302,y=392+34*Math.floor(j/2);
  g.fillStyle='#0d0a0c';g.fillRect(x,y-12,272,25);
  label(x+10,y,bossMoves[id].name,14,ivory,'left');
  label(x+263,y,'中 '+r.hits+'　闪 '+r.dodges+'　承伤 '+Math.round(r.damage),14,r.hits?'#ffbc98':'#b7dcc0','right')
 })
}
