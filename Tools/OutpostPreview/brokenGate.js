// Chapter 1-2 encounter prototype. Isolated from campaign progress and from Stage_01.
let stage=0,checkpoint=null,waveWait=0,viaCamp=false,secondDraw=false;
const keepProps=[[-7,-2.55,2.5,1.6,2],[-2,4.85,3,1.8,1],[2,-2,2.3,2.1,4],[7,3.7,2,1.8,3],[12,-2,2.2,1.6,5]];
const keepSpawn=[[-6,2,0],[-3,.2,0],[-.7,-3.4,5],[3,1,2],[7,-2,5],[12,2,4],[10,4.9,0],[13.7,.6,1],[6,1.2,0]];
const thrower={maxHealth:90,defense:5,moveSpeed:3.5,attackRange:6,detectionRange:32,attackDamage:22,
 enemyLevel:4,baseExperience:140,retreatTriggerDistance:2.5,retreatLimit:2.5,retreatSpeed:3,retreatCooldown:4,
 preferredRange:4.5,windupDuration:.65,recoveryDuration:.8,cooldown:2.5,projectileSpeed:13,projectileMaxDistance:9};
enemies.push(thrower);
function field(i){
 stage=i;props=i===4?courtCover:i===3?streetCover:i===2?groveProps:i?keepProps:campProps;terrain=footprints(props);if(trip)dressStage();corners=makeCorners();links=null
}
function gateCamp(direct){
 const saved=direct?{level:growing?4:1,xp:growing?45:0,echo:null,direct:true,wear:true}:
  {level:p.level,xp:p.xp,echo:p.echo,direct:false,wear:true};
 reset();checkpoint=saved;
 p.level=saved.level;p.xp=saved.xp;p.echo=saved.echo;recalc();clearInput();
 if(direct&&growing){viaCamp=true;offerEcho()}
 else phase='camp'
}
function startKeep(){
 const save=checkpoint;
 if(save.destination){startCity(save);return}
 if(save.forest){startForest(save);return}
 reset();field(1);checkpoint=save;
 p.x=-13;p.y=1.35;p.level=save.level;p.xp=save.xp;p.echo=save.wear?save.echo:null;
 recalc();p.hp=heroStats.maxHealth;p.mp=heroStats.maxMana;
 foes=keepSpawn.map(([x,y,k],i)=>({
  // 让第一名投矛手靠近前排，起手时和短刀兵形成斜向夹击。
  ...makeEnemy([x,roundB>=3&&i===2?-2.2:y,k]),side:i>=4,flank:y<1?-1:1,enemyLevel:i<4?4:5
 }));
 cue('Gate',.16);
}
function retry(){
 if(stage)startKeep();
 else reset()
}
function toMenu(){reset();phase='choose'}
function isVictory(){return !!p.hp&&!foes.length&&!practice}
function canContinue(){return !checkpoint?.duel&&!watching&&stage<4&&isVictory()&&phase==='play'}
function beginReinforcements(){
 waveWait=2.2;
 // Keep the entrance clear of the player. If they pushed to the portcullis,
 // another squad marches in from the western breach, with different cover.
 if(p.x>2){
  const west=[[-11,-2.6],[-10,1.8],[-6,4.3],[-13,3.4],[-8,0]];
  foes.forEach((e,i)=>{[e.x,e.y]=west[i]})
 }
 announce('援军接近　·　留意地上的红色记号',2.2);cue('Gate',.18)
}
function stepReinforcements(dt){
 if(!waveWait)return;
 waveWait=max(0,waveWait-dt);
 if(!waveWait){
  if(stage>=2)forestWave++;else p.entered=true;
  for(const e of foes){
   if(!canHit(e))continue;
   if(e.court){
    // The hero can move during the rematch warning. Keep the king on his
    // own side of the bell unless the player has taken that exact spot.
    if(distance(e,p)<1.65)standAtBell(e);
    faceAtBell(e);continue
   }
   if(distance(e,p)<1.65){
    for(let j=0;j<16;j++){
     const x=e.x+2*cos(j*PI/8),y=e.y+2*sin(j*PI/8);
     if(!blocked(x,y)&&hypot(p.x-x,p.y-y)>1.65&&foes.every(o=>o===e||hypot(o.x-x,o.y-y)>.75)){
      e.x=x;e.y=y;break
     }
    }
   }
   e.cd=.38;effect('ashes',e,.36)
  }
  announce(stage>=3?(stage===4?'窃钟王　·　躲开落锤，再防一记横扫':cityTitle()+'　·　当心燃烧瓶'):stage===2?(forestWave===3?roundB>=4?'折旗者　·　压肩起跑，侧身让路':'折旗者　·　避开直线裂地':'潜袭者来袭　·　当心侧翼'):'第二波　·　守住城门',1.4)
 }
}
function spawnMarks(){
 if(!waveWait)return;
 for(const e of foes){
  if(stage>=2&&e.wave!==forestWave+1)continue;
  if(isChief(e))continue;
  pool(e.x,e.y,.79,.6,'#f55c3b77');
  circle(e.x,e.y,.48,'#ffa081',.035,0,PI*2*(1-waveWait/2.2));
  sparkle(e.x,e.y,.25,'#ffcf99')
 }
}
function moveThrower(e,a,length,flee){
 for(const rot of [0,.34,-.34,.71,-.71,1.25,-1.25]){
  const x=e.x+cos(a+rot)*length,y=e.y+sin(a+rot)*length;
  if(blocked(x,y)||foes.some(o=>o!==e&&canHit(o)&&hypot(o.x-x,o.y-y)<.66))continue;
  if(flee&&hypot(p.x-x,p.y-y)<=distance(e,p))continue;
  e.x=x;e.y=y;e.stride+=length;e.moving=true;return true
 }
 return false
}
function throwSpear(e,dt){
 const spec=thrower;
 e.hit=max(0,e.hit-dt);e.moving=false;
 e.retry=max(0,e.retry-dt);e.cool=max(0,(e.cool||0)-dt);
 if(e.wind){
  e.wind=max(0,e.wind-dt);
  if(e.wind)return;
  e.cd=spec.recoveryDuration;e.cool=spec.cooldown;e.fired=true;
  arrows.push({x:e.x,y:e.y,dx:cos(e.dir),dy:sin(e.dir),left:spec.projectileMaxDistance,
   damage:spec.attackDamage,source:e,spear:true});
  cue('Spear',.222,e);return
 }
 if(e.cd){e.cd=max(0,e.cd-dt);return}
 const d=distance(e,p),a=atan2(p.y-e.y,p.x-e.x);
 if(!e.retry&&d<spec.retreatTriggerDistance){e.retreat=spec.retreatLimit;e.retry=spec.retreatCooldown}
 if(e.retreat){
  const step=min(e.retreat,dt*spec.retreatSpeed);
  e.retreat=d<spec.preferredRange&&moveThrower(e,a+PI,step,true)?max(0,e.retreat-step):0;
  if(e.retreat)return
 }
 if(d<=spec.attackRange&&clear(e,p,.09,.76)){
  if(!e.cool&&admitAttack(e,spec.windupDuration)){e.wind=spec.windupDuration;e.dir=a}
  return
 }
 if(!e.routeAt||t>=e.routeAt||e.corner&&distance(e,e.corner)<.16){
  e.corner=clear(e,p,.28)?null:waypoint(e,p);e.routeAt=t+.2
 }
 const goal=e.corner||p;
 moveThrower(e,atan2(goal.y-e.y,goal.x-e.x),dt*spec.moveSpeed,false)
}
function spearArt(e,queue){
 const {x,y,wind}=e,progress=1-wind/thrower.windupDuration;
 const flip=spriteFacesRight(e);
 if(stage!==2)pool(x,y,.86,.28,'#070409ef');
 if(wind){
  let len=0;
  while(len<thrower.projectileMaxDistance&&!blocked(x+cos(e.dir)*len,y+sin(e.dir)*len,.09,.76))len+=.05;
  g.save();g.translate(x,y);g.rotate(e.dir);
  g.fillStyle='#dc3f2f4c';g.fillRect(0,-.17,len,.34);
  line(0,-.17,len,-.17,'#ff9677',.022);line(0,.17,len,.17,'#ff9677',.022);
  line(0,0,progress*len,0,'#ffd1a4',.04);
  for(let j=.9;j<len;j+=.94){
   line(j-.15,-.09,j,0,'#ffe6bf',.023);line(j-.15,.09,j,0,'#ffe6bf',.023)
  }
  g.restore()
 }
 queue.push([y,()=>{
  if(e.hit)g.filter='brightness(2)';
  motionEnemy(e,flip);g.filter='none';
  g.fillStyle=ink;g.fillRect(x-.4,y-1.58,.8,.11);
  g.fillStyle='#df5941';g.fillRect(x-.37,y-1.55,.74*e.hp/e.max,.05);
  drawSeal(e,x,y-1.82);
  if(e.burn?.length)sparkle(x,y-.45,.11,'#ffad5f')
 }])
}
function flyingSpear(b){
 pool(b.x,b.y,.61,.1,'#1c0b0ca8');
 g.save();g.translate(b.x,b.y-.76);g.rotate(atan2(b.dy,b.dx));
 line(-1.62,0,-.12,0,'#ff694080',.09);line(-1.1,0,0,0,'#20110f',.11);line(-1.1,0,0,0,'#d9ac73',.045);
 line(-.24,0,-.35,.13,'#ff4532',.073);
 g.fillStyle='#fff5d7';g.beginPath();g.moveTo(.1,0);g.lineTo(-.22,-.095);g.lineTo(-.17,0);g.lineTo(-.22,.095);g.fill();g.restore()
}
const gateButton=[477,661,155,40],campSlot=[268,421,229,75],departButton=[502,557,276,57];
function campClick(){
 if(checkpoint.destination)return armoryClick();
 if(inside(...secondSlot)&&checkpoint.second)checkpoint.wear2=!checkpoint.wear2;
 if(inside(...campSlot)&&checkpoint.echo)checkpoint.wear=!checkpoint.wear;
 if(inside(...departButton))startKeep()
}
function drawCamp(){
 if(checkpoint.destination)return drawArmory();
 g.save();g.imageSmoothingEnabled=true;
 const forest=checkpoint.forest;
 if(forest)forestCampView();else g.drawImage(imgs[8],0,0,1280,720);
 shade(0,0,1280,720,'#100d10b8','#0b090bf9');
 banner(46,'C H A P T E R    I    /    0 '+(forest?'3':'2'),forest?'森 林 外 围':'破 碎 城 门');
 plate(235,166,810,359,gold,'#151115ee',14);
 const id=identities[job];
 portrait(job,250,181,212,197);
 label(356,397,id.title+'　·　Lv. '+checkpoint.level,17,id.accent,'center','title');
 if(checkpoint.duel){
  label(501,207,'折旗者　·　单挑',25,ivory,'left','title');
  label(501,252,'森林外围　 /　 林地头目',16,gold,'left');
  label(501,290,'它会低头压肩，发力之后便刹不住脚。',16,ivory,'left');
  label(501,322,'战旗折断后，先避中线，再折返躲开两侧崩裂。',16,ivory,'left');
  label(501,363,'独立演练　·　不获得经验或残响　·　R 重试',15,muted,'left')
 }else{
  label(501,207,forest?'林口整备':'城门前整备',25,ivory,'left','title');
  label(501,252,forest?'盾卫　 /　潜袭者　 /　林地头目  ·  折旗者':'两波守军　 /　九名敌人　 /　新兵种  ·  投矛手',16,gold,'left');
  label(501,290,forest?'盾卫正面格挡刀箭，盾撞后会露出破绽。':'看见细长的红色预警就横向走开。',16,ivory,'left');
  label(501,322,forest?'折旗者的刀能劈开地面。站在树桩后面可以躲过。':'投矛手后撤有限，出手后有 0.8 秒破绽。',16,ivory,'left');
  label(501,363,'出发时补满生命和魔力，重置冷却。波次间不恢复。',15,muted,'left')
 }
 thinRule(268,411,744);
 for(let i=0;i<3;i++){
  const echo=[checkpoint.echo,checkpoint.second][i],wear=i?checkpoint.wear2:checkpoint.wear;
  const x=268+256*i;
  plate(x,421,229,75,wear&&echo?id.accent:'#775b43');
  if(echo){
   echoIcon(echo,x+39,458,58);
   label(x+140,447,echo.name,15,id.accent,'center','title');
   label(x+140,474,(i+1)+(wear?'　卸下':'　装备'),14,gold)
  }else label(x+114,459,'空槽　'+(i+1),15,muted)
 }
 button(departButton,checkpoint.duel?'单挑折旗者　↵':forest?'进入林地　↵':'进入城门　↵',true);
 label(640,649,'P　观战演示　 ·　 C 返回选职　 ·　 '+(checkpoint.direct?'独立试训':'沿用上一关等级、经验与残响')+'　 ·　 仅本次试玩',15,gold);
 g.restore()
}
