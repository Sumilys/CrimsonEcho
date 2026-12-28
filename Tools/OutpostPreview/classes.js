// 关卡试玩只使用内存角色，角色模板由 Unity 的 ClassDefinition 构建。
const {classes,rules,frames}=config;
const identities=[
 {title:'战士',name:'WARRIOR',trait:'近战 · 续航',accent:'#ec9376',tone:'#9c3732',desc:'扇形斩击，命中回复生命',hint:'5 秒内减伤 25%，吸血升至 20%'},
 {title:'弓箭手',name:'ARCHER',trait:'远射 · 机动',accent:'#b4dcaa',tone:'#496e5a',desc:'移动射击，近身伤害不衰减',hint:'4 秒内攻速提升 20%，上限提高至 3 倍'},
 {title:'法师',name:'MAGE',trait:'范围 · 爆发',accent:'#9fd4ff',tone:'#425781',desc:'普攻不耗魔力，每秒回魔 3 点',get hint(){return roundB>=4?'爆心 300% 攻击力，边缘 140%':'对目标区域造成 400% 攻击力伤害'}}
];
const commonEchoes=rules.echoes.filter(e=>e.role<0&&e.grade===0);
rules.echoes.find(e=>e.id==='curse').detail=['普攻挂印 3 秒，最多 2 敌','首击减伤 25%，平时 8%'];
const specialEchoes=classes.map((_,i)=>rules.echoes.filter(e=>e.role===i));
function echoGrade(roll){return roll<.75?0:roll<.99?1:2}
let selected=0,job=0,growing=false,phase='play',echoDraft=[],profile,heroStats;
let bolts=[],fx=[],skillQueue=null,notice='',noticeEnd=0,runSaved=false,results=[];
const experienceGoal=level=>200+40*(level-1)+3*(level-1)**2;
function heroInit(){
 job=selected;profile={...rules.profiles[job],stride:runningStride[job]};phase='play';echoDraft=[];bolts=[];fx=[];
 notice='';noticeEnd=0;skillQueue=null;runSaved=false;
 Object.assign(stats,{kills:0,casts:0,skillsHit:0,damageDone:0,healed:0,shots:0,connected:0,avoided:0,mpSpent:0,dashes:0});
 stats.byEnemy=enemies.map(()=>({hits:0,avoided:0,damage:0}));
 stats.novaDamage=stats.burnDamage=0;
 Object.assign(stats,{novaKills:0,novaMulti:0,novaCore:0,novaFull:0,novaSweep:0,guards:0,blocks:0,breaks:0,bashes:0,cleaves:0,returns:0,sidestep:0});
 Object.assign(p,{hp:classes[job].maxHealth,mp:classes[job].maxMana,level:1,xp:0,echo:null,second:null,third:null,skillCD:0,buff:0,
  owned:[],promotion:false,rewardLevel:0,nextRewards:[],pending:[],volley:0,lastArrow:-10,extraCD:0,sharedCD:0,cast:0,skillPose:0,lock:null,lastDrain:-10,drains:[],haste:0,hasteUntil:0,charge:0});
 recalc();
}
function recalc(){
 const b=classes[job],l=p.level,s=(min(l,50)-1)/49,k=.55*s+.45*s*s+.004*max(0,l-50);
 const bonus=id=>p.echo?.id===id?p.echo.amount:p.second?.id===id?p.second.amount:p.third?.id===id?p.third.amount:0;
 const next={...b,
  maxHealth:(b.maxHealth+(b.level50Health-b.maxHealth)*k)*(1+bonus('heart')),
  maxMana:b.maxMana+(b.level50Mana-b.maxMana)*k,
  defense:(b.defense+(b.level50Defense-b.defense)*k)*(1+bonus('steel')),
  attackPower:(b.attackPower+(b.level50Attack-b.attackPower)*k)*(1+bonus('edge')),
  damageReduction:min(.25,b.damageReduction+bonus('ward')),dashCooldown:b.dashCooldown*(1-bonus('boots')),attackRange:b.attackRange*(1+bonus('reach')),
  attackSpeed:b.attackSpeed+b.level50AttackSpeedBonus*s+bonus('wind'),
  criticalChance:min(.75,b.criticalChance+bonus('eye')),
  manaRegeneration:(b.manaRegeneration+Math.floor(min(50,l)/10)*b.manaRegenPer10Levels)*(1+bonus('mana')),
  cooldown:profile.cooldown*(1-bonus('sand')),moveSpeed:roundB?4.5:b.moveSpeed};
 if(heroStats&&heroStats.characterClass===job&&p.initialized){
  p.hp=min(next.maxHealth,p.hp+max(0,next.maxHealth-heroStats.maxHealth));
  p.mp=min(next.maxMana,p.mp+max(0,next.maxMana-heroStats.maxMana));
  p.skillCD*=next.cooldown/heroStats.cooldown;p.extraCD*=next.cooldown/heroStats.cooldown;
 }
 heroStats=next;p.initialized=true;
}
function announce(message,duration=1.35){
 notice=message;noticeEnd=t+duration
}
function clearInput(){
 queued=buffer=0;held=false;skillQueue=null;keys.clear()
}
function roleEcho(){
 return [p.echo,p.second,p.third].find(e=>e&&e.role===job)?.id
}
function offerEcho(second=false,third=false){
 if(expedition()&&!viaCamp&&!third){
  secondDraw=second;thirdDraw=false;const level=second?6:3;
  echoDraft=chapterOffer(level);phase='reward';showResonance();clearInput();map=paused=false;replayDecision(level);return
 }
 if(third&&roundB>=4){offerLater(9);return}
 secondDraw=second;thirdDraw=third;
 const used=[p.echo,p.second,checkpoint?.echo,checkpoint?.second].filter(Boolean).map(e=>e.id);
 const basics=roundB>=4?[...commonEchoes,...optionalCommon.filter(e=>!e.grade)]:commonEchoes;
 const pool=basics.filter(e=>(e.role===-1||job===2)&&!used.includes(e.id)),unique=specialEchoes[job];
 // 两个通用系列均已持有时，剩余不足五种才补职业候选。
 echoDraft=second||third?[]:[unique[Math.floor(Math.random()*unique.length)]];
 if(pool.length<5&&!echoDraft.length)echoDraft.push(unique[Math.floor(Math.random()*unique.length)]);
 while(echoDraft.length<5){
  const item=pool.splice(Math.floor(Math.random()*pool.length),1)[0],grade=echoGrade(Math.random());
  echoDraft.push((optionalCommon.includes(item)?optionalCommon:rules.echoes).find(e=>item.id===e.id&&e.grade===grade))
 }
 if(roundB>=4){
  const base=unique.find(e=>e.id===paths[job].seed);
  if(!second&&!third){
   echoDraft[0]=base;
   if(unique.length>1)echoDraft[4]=unique.find(e=>e!==base)
  }
  if(second&&!used.includes(base.id))echoDraft[1]=base;
  else if(second&&unique.length>1)echoDraft[1]=unique.find(e=>e!==base)
  if(second&&job!==2)echoDraft[3]=chapterExtras[job]
 }
 phase='reward';showResonance();clearInput();map=paused=false
}
function pickEcho(i){
 if(p.rewardLevel&&phase==='reward'&&echoDraft[i])return takeLater(echoDraft[i]);
 if(phase!=='reward'||!echoDraft[i]||(thirdDraw?p.third:secondDraw?p.second:p.echo))return;
 const chosen=echoDraft[i];draft=null;if(trip){recordDecision(standardLevel(),chosen);learnEcho(chosen)}
 if(thirdDraw)p.third=chosen;else if(secondDraw)p.second=chosen;else p.echo=chosen;
 if(viaCamp){
  if(secondDraw)checkpoint.second=chosen;
  else{
   checkpoint.echo=chosen;
   if(checkpoint.forest){recalc();offerEcho(true);return}
  }
 }
 echoDraft=[];secondDraw=thirdDraw=false;phase=viaCamp?'camp':'play';clearInput();recalc();cue('Chime');
 viaCamp=false;
 announce('已装备　'+chosen.name,2);
 recordRun()
}
function takeExperience(unit){
 if(!growing||practice||checkpoint?.rematch||checkpoint?.duel)return;
 const enemyData=enemies[unit.k],delta=(unit.enemyLevel??enemyData.enemyLevel)-p.level;
 const boost=[1,1.05,1.1,1.15,1.25,1.35,1.5,1.65,1.8,1.9,2];
 const penalty=[1,1,1,1,.9,.8,.65,.5,.35,.25,.15,.1,.05];
 p.xp+=(unit.xp??enemyData.baseExperience)*(delta<=0?penalty[min(12,-delta)]:boost[min(10,delta)]);
 while(p.xp>=experienceGoal(p.level)){
  p.xp-=experienceGoal(p.level);p.level++;recalc();
  effect('rise',p,.72);cue('Resolve',.149,null,1.13);announce('等级提升　Lv. '+p.level);
  if(p.level===3&&!p.echo)offerEcho();
  if(p.level===6&&!p.second)offerEcho(true);
  if(p.level===9&&!p.third)offerEcho(false,true);
  if(trip&&job===2&&p.level===12&&spellList().length){p.extraCD=p.skillCD;p.skillCD=0}
  if(p.level===12||p.level===15)offerLater(p.level)
 }
}
function effect(type,pos,life,extra={}){
 fx.push({type,x:pos.x,y:pos.y,life,total:life,...extra})
}
function finishKills(){
 const fallen=foes.filter(e=>e.hp<=0);
 if(!fallen.length)return;
 foes=foes.filter(e=>e.hp>0);
 for(const e of fallen){
  if(e.wind)e.chant?.stop();stats.kills++;if(equipped('hunt'))p.huntUntil=t+3;rememberDeath(e);effect('ashes',e,.46);takeExperience(e)
 }
 if(trip&&stage===2&&fallen.some(e=>e.k===8)&&!foes.length)flagReward();
 if(trip&&stage===4&&!foes.length)watchCourt(true,fallen.find(e=>e.k===10));
 if(stage>=3)cityReinforcements();
 else if(stage===2)stageForestWave();
 else if(!practice&&!open&&foes.every(e=>e.side)){
  open=true;
  if(stage)beginReinforcements();
  else{gateAt=t;cue('Gate',.18);announce('外营肃清　·　东侧关门已开启',2.4)}
 }
 if(!foes.length){hazards=[];p.pending=[];p.spell=null;bolts=[];arrows=[];p.wind=p.cast=p.dash=0;walk=false;clearInput()}
}
function canHit(e){return e.hp>0&&(e.wave?e.wave===forestWave:!e.side||p.entered)}
function currentPower(){
 return heroStats.attackPower*(equipped('blood')?1+(echoRank('blood')===2?.9:.5)*(1-p.hp/heroStats.maxHealth)**2:1)
}
function rate(){
 const fast=job===1&&p.buff>0;
 return rhythm(min(p.promotion===true&&job===1?(fast?3.3:2.8):fast?rules.hasteCap:heroStats.attackSpeedCap,
  (heroStats.attackSpeed+(echoRank('string')===2?.05:.03)*p.haste)*(fast?artActive(arts.gale)?1.35:rules.hasteFactor:1)))
}
function strike(e,raw,critical=false,periodic=false,armor=1){
 if(!canHit(e))return 0;
 const vulnerable=job===2&&p.promotion===true&&e.rot&&e.slowUntil>t&&e.weak>t;
 const tagged=1+quarryStacks(e)*(echoRank('quarry')===2?.04:.03);
 const amount=min(e.hp,raw*tagged*(vulnerable?1.1:1)*100/(100+enemies[e.k].defense*armor*(e.rot?.8:1)));
 e.hp-=amount;stats.damageDone+=amount;
 if(!periodic){
  e.hit=.115;shake=critical?.1:.052;
  effect(critical?'critical':'hit',e,.19);
  if(critical)stats.crits++;

 }
 floating(e,amount,critical);return amount
}
function drain(total){
 // 同次挥砍的多目标共用单次上限，滚动窗口按有效治疗统计。
 if(!total||t-p.lastDrain+1e-7<rules.stealInterval||p.hp<=0||p.hp>=heroStats.maxHealth)return;
 const active=unyielding()||artActive(arts.fury);
 p.drains=p.drains.filter(o=>t-o.time<1-1e-7);
 const remaining=heroStats.maxHealth*rules.stealWindowCap-p.drains.reduce((s,x)=>s+x.amount,0);
 const value=min(total*stealRate(unyielding()?rules.warriorSteal:heroStats.lifeSteal),remaining,
  heroStats.maxHealth*(active?rules.activeStealCap:rules.hitStealCap),heroStats.maxHealth-p.hp);
 if(value<=0)return;
 p.lastDrain=t;p.drains.push({time:t,amount:value});p.hp+=value;stats.healed+=value;
 floats.push({x:p.x-.32,y:p.y-1.22,life:.62,label:'+'+value.toFixed(1),color:'#a6ebb5'})
}
function melee(){
 let total=0;
 const hit=new Set(),brand=artActive(arts.brand);
 const power=currentPower(),chance=heroStats.criticalChance,mult=heroStats.criticalDamage;
 for(const e of foes){
  if(!canHit(e))continue;
  const x=e.x-p.x,y=e.y-p.y,d=hypot(x,y);
  if(d>heroStats.attackRange||x*cos(p.cut)+y*sin(p.cut)<d*cos(heroStats.attackAngle*PI/360)||!clear(p,e))continue;
  hit.add(e);
  const crit=Math.random()<chance;
  const guard=roundB>=4?checkGuard(e,x,y):e.k===6?guardBolt(e,{dx:x,dy:y}):1;
  if(!guard)continue;
  total+=strike(e,power*guard*(crit?mult:1)*(brand?1.5:1),crit);
  if(e.hp>0&&equipped('ember')){
   const high=echoRank('ember')===2;
   e.burn??=[];if(e.burn.length>=(high?3:2))e.burn.shift();
   e.burn.push({power:(high?.2:.15)*power*(p.promotion===true?1.2:1),next:t+1,count:(high?4:3)*(p.promotion===true?1.25:1)})
  }
 }
 if(equipped('blade')){
  bolts.push({x:p.x,y:p.y,origin:{x:p.x,y:p.y},dx:cos(p.cut),dy:sin(p.cut),travel:0,
   limit:brand?6:p.promotion===true?4.6:4,power:power*(brand?1:p.promotion===true?.6:.5),speed:12,blade:true,brand,hit,pierce:brand?3:2})
 }
 if(total){stats.connected++;if([...hit].some(e=>!e.blockedBlade))cue('Contact',.246);drain(total)}
}
function burning(){
 for(const e of foes)if(e.burn?.length){
  for(const layer of e.burn)if(layer.next<=t&&e.hp>0){
   layer.next+=1;stats.burnDamage+=strike(e,layer.power*min(1,layer.count),false,true);layer.count-=1
  }
  e.burn=e.burn.filter(x=>x.count>0)
 }
}
function shoot(){
 if(job===1)movingShot();
 if(t-p.lastArrow>3)p.volley=0;
 const seventh=p.promotion===true&&job===1&&p.volley===6;
 if(job===1){p.lastArrow=t;p.volley=seventh?0:p.volley+1}
 const roll=Math.random(),crit=roll<heroStats.criticalChance;
 if(trip&&job===1)takeWindStack();
 bolts.push({x:p.x,y:p.y,origin:{x:p.x,y:p.y},dx:cos(p.cut),dy:sin(p.cut),
  travel:0,limit:heroStats.attackRange,crit,roll,chance:heroStats.criticalChance,multi:heroStats.criticalDamage,base:currentPower(),star:lockedTo('stars'),power:currentPower()*(crit?heroStats.criticalDamage:1)*(seventh?1.5:1),seventh,
  mage:job===2,echo:roleEcho(),speed:profile.projectileSpeed});
 cue(job===1?'Bow':'Bolt',seventh?.265:.216,null,seventh?.84:1)
}
function advanceBolt(b,dt){
 if(b.fire)return advanceFlame(b,dt);
 if(trip&&b.twin&&!canHit(b.twin))return false;
 if(job===1&&!b.twin&&!b.piercing&&!b.steered&&equipped('wisp'))guideArrow(b);
 if(b.twin&&canHit(b.twin)){
  const a=atan2(b.twin.y-b.y,b.twin.x-b.x);b.dx=cos(a);b.dy=sin(a)
 }
 // 扫过完整飞行距离，近身也从脚底碰撞中心开始，阻挡优先。
 const dist=min(b.limit-b.travel,b.speed*dt),steps=max(1,Math.ceil(dist/.045));
 for(let step=0;step<steps;step++){
  b.x+=dist*b.dx/steps;b.y+=dist*b.dy/steps;b.travel+=dist/steps;
  if(blocked(b.x,b.y,rules.projectileRadius,.73)){effect('wall',b,.2);cue(b.mage?'ArcHit':'Stone',.14,b);return false}
  let target=null,near=Infinity;
  for(const e of foes){
   if(!canHit(e)||b.hit?.has(e))continue;
   const r=distance(e,b);
   if(r<=.4+rules.projectileRadius&&r<near&&clear(b,e,0,.73)){target=e;near=r}
  }
  if(!target)continue;
  if(b.piercing){if(pierceImpact(b,target))continue;return false}
  const primary=!b.twin&&!b.blade;
  const bonus=primary&&equipped('distance')?1+(echoRank('distance')===2?.4:.25)*clamp((distance(target,b.origin)-2)/5,0,1):1;
  arrowImpact(b,target,bonus,primary);
  if(b.blade){
   b.hit.add(target);if(--b.pierce>0)continue
  }
  if(primary&&equipped('twin')&&target.hp>0)
   p.pending.push({target,at:t+.12,limit:b.limit,power:.45*(trip&&b.base!=null?b.base:b.power/(b.crit?heroStats.criticalDamage:1))});
  if(!trip&&primary&&equipped('string')){const rank=echoRank('string');p.haste=min(4+rank,p.haste+1);p.hasteUntil=t+1+rank}
  return false
 }
 return b.travel<b.limit-1e-6
}

function mouseGround(point=mouse){
 if(!point||!z)return {x:p.x+cos(aim)*heroStats.attackRange,y:p.y+sin(aim)*heroStats.attackRange};
 const world={x:camX+(point.x-640)/z,y:camY+(point.y-360)/z};
 // Click on a sprite's torso to target its foot instead of shooting over it.
 let best=Infinity,at=world;
 for(const e of foes){
  const chief=isChief(e),w=chief?.69:.42,h=chief?(e.k===10?2.17:1.87):1.21;
  const lift=chief?leapLift(e):0;
  if(!canHit(e)||abs(world.x-e.x)>w||world.y>e.y+.13||world.y<e.y-h-lift)continue;
  const d=hypot(world.x-e.x,world.y-e.y+.48);
  if(d<best){best=d;at={x:e.x,y:e.y}}
 }
 return at
}
function burstPoint(world){
 const ratio=min(1,heroStats.attackRange/max(.001,distance(world,p)));
 return {x:p.x+(world.x-p.x)*ratio,y:p.y+(world.y-p.y)*ratio}
}
function validBurst(point){return !blocked(point.x,point.y,.025)&&clear(p,point)&&distance(p,point)<=heroStats.attackRange+.01}
function requestSkill(world,modified=false){
 if(!p.hp||!foes.length||p.cast||phase!=='play'||map||paused)return;
 if(curseSlot(false))return requestCurse(false,modified,world);
 if(p.sharedCD>0)return;
 if(p.skillCD>0){announce('技能冷却　'+p.skillCD.toFixed(1)+' 秒',.75);return}
 const payment=job===2?paymentPlan(null,modified):null;
 if(job===2&&!castBudget(payment))return;
 skillQueue={point:world||mouseGround(),until:t+.65,payment};
 started=true
}
function skillStart(){
 if(!skillQueue)return;
 if(t>skillQueue.until){skillQueue=null;return}
 if(p.dash||p.cast||(skillQueue.extra?p.extraCD:p.skillCD)||p.sharedCD||p.wind||p.recover)return;
 p.payment=skillQueue.payment;p.spell=skillQueue.spell;p.extra=skillQueue.extra;
 const target=skillQueue.point;skillQueue=null;
 if(job===2){
  if(isElement(p.spell))return beginElement(p.spell,target);
  const center=burstPoint(target);
  if(!validBurst(center)){p.payment=p.spell=null;announce('目标被遮挡，请靠近或换个角度');return}
  p.cast=rules.burstWindup;p.lock=center;p.cut=atan2(center.y-p.y,center.x-p.x);
  return
 }
 const art=mainTechnique();
 if(art)return useTechnique(art,target);
 const old=rate();p.buff=profile.duration;p.skillCD=heroStats.cooldown;stats.casts++;
 slash*=old/rate();
 effect(job===0?'resolve':'feather',p,.58);cue(job===0?'Resolve':'Gale',.22);announce(profile.skill,1)
}
function releaseBurst(){
 const center=p.lock,payment=p.payment||paymentPlan(p.spell,false);p.lock=p.payment=null;
 if(p.spell){const spell=p.spell;p.spell=null;if(isElement(spell))return unleash(spell,p.extra,payment);return releaseCurse(spell,p.extra,center,payment)}
 if(!validBurst(center)||!castBudget(payment,true)){
  announce('施法中断　未消耗魔力',1);return
 }
 if(spellList().length)p.sharedCD=.35;
 p.lastSchool=null;
 
 p.skillCD=heroStats.cooldown;stats.casts++;
 p.skillPose=p.recover=rules.burstRecovery;
 cue('Nova',.24);effect('nova',center,.58);
 const power=currentPower();
 let kills=0,fresh=0;const before=stats.novaDamage,hitsBefore=stats.skillsHit;
 for(const e of foes)if(canHit(e)&&distance(e,center)<=rules.burstRadius&&clear(center,e)&&clear(p,e)){
  const d=distance(e,center),full=e.hp===e.max;
  stats.novaDamage+=strike(e,power*burstMultiplier(d)*(payment.mode==='boost'?1.25:1));stats.skillsHit++;
  if(d<=rules.counter.coreRadius)stats.novaCore++;
  if(e.hp<=0){kills++;if(full)fresh++}
 }
 stats.lastBurst={kills,hits:stats.skillsHit-hitsBefore,dealt:stats.novaDamage-before};
 stats.novaKills+=kills;stats.novaFull+=fresh;
 if(kills>1)stats.novaMulti++;
 if(fresh>1)stats.novaSweep++;
 shake=.115
}
function stepHero(dt){
 const oldRate=rate();
 // The chapter has precise expiry at frame boundaries. Preserve the old
 // level-one simulator's original clock so its fixed input replay is stable.
 const expires=trip?dt+1e-9:dt;
 for(const k of ['hit','dash','cd','recover','skillCD','buff','skillPose'])p[k]=p[k]<=expires?0:p[k]-dt;
 if(p.hasteUntil<=t)p.haste=0;
 if(p.mp<heroStats.maxMana&&!(p.noRegenUntil>t))p.mp=min(heroStats.maxMana,p.mp+heroStats.manaRegeneration*dt);
 slash=max(0,slash-dt)*oldRate/rate();
 const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
 walk=!!(dx||dy);if(walk)heading=atan2(dy,dx);
 if(mouse){
  const point=mouseGround();
  if(distance(point,p)>.02)aim=atan2(point.y-p.y,point.x-p.x)
 }else aim=heading;
 if(queued&&!p.cd){
  cue(['Dash','Gale','Bolt'][job],.206,null,[.89,1.13,.69][job]);p.dash=heroStats.dashDuration;p.cd=heroStats.dashCooldown;p.dir=walk?heading:aim;
  p.stepFx={x:p.x,y:p.y,endX:p.x,endY:p.y,at:t,dir:p.dir};
  stats.dashes++;p.wind=p.recover=p.cast=p.skillPose=queued=buffer=0;
  p.payment=p.spell=p.lock=skillQueue=null
 }
 queued=max(0,queued-dt);
 skillStart();
 const prevX=p.x,prevY=p.y;
 if(p.dash||artActive(arts.fury))p.push=null;
 if(p.push){
  const q=p.push,step=q.left*min(1,dt/q.time);
  for(let n=0,N=Math.ceil(step/.04);n<N;n++){
   const x=p.x+q.x*step/N,y=p.y+q.y*step/N;
   if(blocked(x,y)||foes.some(o=>canHit(o)&&hypot(x-o.x,y-o.y)<.54&&hypot(x-o.x,y-o.y)<distance(o,p))){p.push=null;break}
   p.x=x;p.y=y
  }
  q.left-=step;q.time-=dt;
  if(q.time<=1e-6)p.push=null
 }else if(p.dash||walk){
  const a=p.dash?p.dir:heading;
  const fraction=artActive(arts.gale)?1:drawingStar()?.42:p.cast?rules.burstMove:p.wind?profile.windMove:p.recover?profile.recoverMove:1;
  const v=p.dash?heroStats.dashSpeed*min(dt,p.dash):heroStats.moveSpeed*(1+mobility())*dt*fraction;
  move(p,v*cos(a),v*sin(a))
 }
 if(p.cast&&p.spell?.id==='frost')p.lock={x:p.x,y:p.y};
 p.vx=p.dash||!dt?0:(p.x-prevX)/dt;p.vy=p.dash||!dt?0:(p.y-prevY)/dt;
 if(!trip&&!stage&&!practice&&abs(p.x)<1.25&&abs(p.y-3)<1.25&&!found){found=true;announce('发现了 C 区　·　侧门遗迹',2)}
 if(!stage&&!practice&&open&&p.x>0)p.entered=true;
 if(p.cast){
  const star=drawingStar();
  if(star&&mouse)p.cut=aim;
  p.cast=p.cast<=expires?0:p.cast-dt;
  if(!p.cast){if(star)fireStar();else releaseBurst()}
 }else if(!p.dash){
  if((held||buffer||artActive(arts.gale))&&!slash&&!p.recover&&!p.wind&&!skillQueue){
   const speed=rate();
   slash=heroStats.baseAttackInterval/speed;
   p.charge=p.wind=profile.windup/speed;p.rest=profile.recovery/speed;buffer=0
  }
  if(p.wind){
   p.wind=max(0,p.wind-dt);
   if(!p.wind){
    p.cut=aim;p.recover=p.rest;stats.shots++;
    if(job===0){cue('Slash',.186);melee()}else shoot()
   }
  }
 }
 buffer=max(0,buffer-dt)
}
function recordRun(){
 if(watching||checkpoint?.rematch||checkpoint?.duel||runSaved||practice||phase!=='play'||(p.hp>0&&foes.length))return;
 runSaved=true;results.unshift({stage,direct:!!checkpoint?.direct,job,growing,roundB,level:p.level,won:!!p.hp,hp:p.hp,maxHp:heroStats.maxHealth,echo:[p.echo?.name,p.second?.name,p.third?.name].filter(Boolean).join(" · "),...stats});
 if(results.length>48)results.pop()
}
