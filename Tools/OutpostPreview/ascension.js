// Baseline routes, also used by the encounter lab. Copies of an upgraded family remain in the
// collection, but only one rank contributes to the three equipped slots.
const paths=[
 {title:'魔剑士',school:'烬火 · 剑技',seed:'ember',partner:'blade',passive:['剑气与灼烧伤害各提高 20%','剑气射程提高 15%，灼烧延长 25%']},
 {title:'风行者',school:'疾射',seed:'string',partner:'twin',passive:['攻速上限提高至 2.8，主动期间 3.3','第七支主箭增伤 50%，断攻 3 秒重置']},
 {title:'咒术师',school:'诅咒',seed:'curse',partner:'rot',passive:['诅咒伤害和持续时间提高 20%','三种诅咒并存时，法术伤害提高 10%']}
];
const rare=(id,role,name,crest,...detail)=>({id,role,name,grade:2,crest,detail});
const rares=[
 rare('ember',0,'余烬之刃 II',2,'灼烧每秒 20% 攻击，持续 4 秒','最多 3 层，替换余烬之刃 I'),
 rare('string',1,'风语者之弦 II',6,'命中叠加 5% 攻速，持续 3 秒','最多 6 层，替换风语者之弦 I'),
 rare('curse',2,'衰弱之印 II',11,'普攻挂印 5 秒，最多 4 敌','首击减伤 35%，平时 15%'),
 rare('blade',0,'无形锋刃',1,'剑气造成 50% 伤害，穿过 2 敌','不会重复击中本次近战目标'),
 rare('twin',1,'双生箭矢',5,'主箭命中后追射 45% 伤害副箭','目标须存活，可被掩体阻挡'),
 rare('rot',2,'腐朽诅咒',9,'立即首跳，共 6 次 × 60%','减防 20% 持续 6 秒，30 MP'),
 rare('slow',2,'迟暮之咒',10,'减速 25%，攻速降低 15%','持续 5 秒，消耗 25 魔力'),
 rare('blood',0,'鲜血渴望 II',3,'按损失生命比例的平方增伤','最高 90%，替换鲜血渴望 I'),
 rare('distance',1,'远境之眼 II',7,'距离 2 至 7 线性增加伤害','主箭最高增伤 40%')
];
const chapterExtras=[
 {id:'hunt',role:0,grade:1,name:'狩猎本能',sigil:4,detail:['击杀后移速 +15%，持续 3 秒','再次击杀刷新，不叠加']},
 {id:'walker',role:1,grade:1,name:'林地行者',sigil:3,detail:['移动射击每次移速 +3%','最多 5 层，停射 2 秒失效']},
 rare('overdraft',2,'魔力透支',8,'Shift 强化，+15 MP 换 +25% 伤害','缺蓝时改用生命补足，最多 25 MP')
];
const echoSlots=()=>[p.echo,p.second,p.third];
const equipped=id=>echoSlots().find(e=>e?.id===id);
const echoRank=id=>(equipped(id)?.grade||0);
const itemKey=e=>e.id+':'+e.grade;
function catalog(){
 const all=[...(p.owned||[]),checkpoint?.echo,checkpoint?.second,...echoSlots()].filter(Boolean);
 return [...new Map(all.map(e=>[itemKey(e),e])).values()]
}
function affinity(e){
 if(trip)return bond(e,pathFor(e));
 const r=paths[job];
 return e&&e.role===job&&(e.id===r.seed||e.id===r.partner||e.id==='slow')?max(1,e.grade):0
}
function alignment(level,slots){
 const unique=[...new Map(slots.filter(affinity).map(e=>[e.id,e])).values()];
 const score=unique.reduce((s,e)=>s+affinity(e),0);
 return {score,count:unique.length,legal:level>=12&&unique.length>=2&&score>=4}
}
function award(item){
 p.owned=[...catalog(),item];
 const slots=echoSlots(),same=slots.findIndex(e=>e?.id===item.id);
 const idx=same<0?slots.findIndex(e=>!e):same;
 if(idx<0)return false;
 slots[idx]=item;
 if(trip&&!fitsMagic(p.level,slots))return false;
 if(p.promotion&&!mastery(p.level,slots,prestige(p.promotion)).legal)return false;
 [p.echo,p.second,p.third]=slots;return true
}
const optionalCommon=[
 ['ward','守护者庇佑',4,'直接减伤',[4,7,10]],
 ['boots','疾行者之靴',3,'闪避冷却缩减',[5,10,15]],
 ['reach','延伸之息',0,'攻击范围提高',[10,20,30]]
].flatMap(([id,name,sigil,attr,a])=>a.map((value,grade)=>({id,name:name+' '+['I','II','III'][grade],
 sigil,grade,amount:value/100,detail:[attr+' '+value+'%','装备后生效'],role:-1})));
const findRare=id=>rares.find(e=>e.id===id);
function laterDraft(level){
 const r=paths[job],owned=catalog();
 const has=(id,n=1)=>owned.some(e=>e.id===id&&e.grade>=n);
 const options=[],used=new Set();
 const push=e=>{
  if(!e||used.has(e.id)||options.length>=5||owned.some(o=>itemKey(e)===itemKey(o)))return;
  options.push(e);used.add(e.id)
 };
 // Lv 9 supplies a legal progression slot. A new rare family at 12 can
 // complete a path but choosing it or confirming a class is always optional.
 if(has(r.seed)&&!has(r.seed,2))push(findRare(r.seed));
 if(!has(r.partner))push(findRare(r.partner));
 if(!has(r.seed))push(specialEchoes[job].find(e=>e.id===r.seed));
 if(job===2&&level>=12)push(findRare('slow'));
 if(job===2||!has(chapterExtras[job].id))push(chapterExtras[job]);
 for(const e of specialEchoes[job])if(e.id!==r.seed&&has(e.id))push(findRare(e.id));
 const pool=[...rules.echoes,...optionalCommon].filter(e=>e.role===-1||job===2&&e.role===-2);
 // If the path is complete, a rare universal card takes the guarantee.
 if(level===12&&!options.some(e=>e.grade===2))push(pool.find(e=>e.grade===2&&!has(e.id,2)));
 if(options.length<2)push(specialEchoes[job].find(e=>!has(e.id)));
 const ids=[...new Set(pool.filter(e=>!owned.some(b=>b.id===e.id)).map(e=>e.id))];
 while(ids.length&&options.length<5){
  const id=ids.splice(Math.floor(Math.random()*ids.length),1)[0],draw=Math.random();
  const grade=level===15?(draw<.45?0:draw<.87?1:2):draw<.6?0:draw<.95?1:2;
  push(pool.find(e=>e.id===id&&e.grade===grade))
 }
 return options
}
function offerLater(level){
 if(p.rewardLevel){p.nextRewards.push(level);return}
 p.rewardLevel=level;thirdDraw=level===9;secondDraw=false;
 echoDraft=expedition()?chapterOffer(level):laterDraft(level);phase='reward';showResonance();clearInput();map=paused=false;
 if(trip)replayDecision(level)
}
function takeLater(chosen){
 if(trip){recordDecision(p.rewardLevel,chosen);learnEcho(chosen)}
 const automatic=award(chosen),level=p.rewardLevel;
 p.rewardLevel=0;draft=null;thirdDraw=false;echoDraft=[];phase='play';
 clearInput();recalc();cue('Chime');
 if(p.nextRewards.length){offerLater(p.nextRewards.shift());return}
 announce((automatic?'装备　':'已收藏　')+chosen.name+(level===12?'　·　关后整备可查看转职':''),2.2);
 recordRun()
}
function weaken(e){return e.weak>t?(e.weakFactor||.92):1}
function markWeak(e){
 const rank=echoRank('curse');
 if(!rank)return;
 const active=foes.filter(o=>o!==e&&o.weak>t).sort((a,b)=>b.weak-a.weak);
 for(const old of active.slice(rank===2?3:1))old.weak=0;
 e.weakRank=rank;e.weak=t+(rank===2?5:3)*(p.promotion===true?1.2:1);e.weakFactor=rank===2?.85:.92
}
const spellList=()=>echoSlots().filter(isSorcery);
function curseSlot(extra){
 if(job!==2)return;
 const spells=spellList();
 if(extra)return p.level>=12?spells[0]:null;
 return p.level<12?spells[0]:spells[1]
}
const spellInfo=spell=>spell.id==='fireball'?{cost:20,cd:7,r:1.6,wind:.25}:spell.id==='frost'?{cost:25,cd:12,r:3,wind:.15}:spell.id==='rot'?{cost:30,cd:11,r:2.3}:{cost:25,cd:14,r:2.5};
function requestCurse(extra=true,modified=false,world=null){
 const spell=curseSlot(extra);
 if(!spell||p.cast||p.dash||paused||phase!=='play'||!p.hp||!foes.length)return;
 if((extra?p.extraCD:p.skillCD)>0||p.sharedCD>0){announce('法术冷却中',.62);return}
 const info=spellInfo(spell);
 const payment=paymentPlan(spell,modified);if(!castBudget(payment))return;
 skillQueue={point:world||mouseGround(),until:t+.65,spell,extra,payment};started=true
}
function releaseCurse(spell,extra,center,payment=paymentPlan(spell,false)){
 const info=spellInfo(spell);
 if(!validBurst(center)||!castBudget(payment,true)){announce('施法中断　未消耗魔力');return}
 p.sharedCD=.35;p.lastSchool=null;
 p[extra?'extraCD':'skillCD']=info.cd*heroStats.cooldown/profile.cooldown;
 p.skillPose=p.recover=rules.burstRecovery;stats.casts++;
 const rot=spell.id==='rot',length=(rot?6:5)*(p.promotion===true?1.2:1);
 for(const e of foes)if(canHit(e)&&distance(e,center)<=info.r&&clear(center,e)){
  if(rot){
   // First tick on impact, five more at 1 s intervals. Promotion adds a seventh tick.
   e.rot={until:t+length,next:t+1,left:Math.floor(length)-1,
    power:currentPower()*.6*(p.promotion===true?1.2:1)*(payment.mode==='boost'?1.25:1)};
   strike(e,e.rot.power,false,true)
  }
  else e.slowUntil=t+length;
  stats.skillsHit++
 }
 effect('hexSeal',center,.53,{r:info.r});cue('Curse',.223,center,rot?.84:1.12)
}
function stepEchoes(dt){
 p.extraCD=max(0,p.extraCD-dt);p.sharedCD=max(0,p.sharedCD-dt);
 for(const e of foes)if(e.rot){
  const h=e.rot;
  while(h.left>0&&h.next<=t&&h.next<=h.until+.0001){
   h.left--;
   h.next+=1;strike(e,h.power,false,true)
  }
  if(t>h.until)e.rot=null
 }
 for(const f of p.pending)if(t>=f.at&&canHit(f.target)){
  const a=atan2(f.target.y-p.y,f.target.x-p.x);
  bolts.push({x:p.x,y:p.y,origin:{x:p.x,y:p.y},dx:cos(a),dy:sin(a),travel:0,limit:f.limit,power:f.power,speed:18,twin:f.target})
 }
 p.pending=p.pending.filter(f=>f.at>t)
}
function jobBar(){
 const spell=curseSlot(true);
 if(spell){
  g.save();g.globalAlpha=panelOpacity(877,633,148,68);
  plate(877,633,148,68,gold,'#110e11ed');echoIcon(spell,910,667,52);
  if(p.extraCD>0){
   g.fillStyle='#100e16bb';g.fillRect(884,640,53,54);label(910,667,p.extraCD.toFixed(1),17,ivory,'center','title')
  }
  label(974,656,spell.name,15,ivory,'center','title');label(974,679,'Q  '+manaPrice(spell)+'MP',13,gold);g.restore()
 }
 if(trip)callingHud();
 if(p.promotion===true&&job===1){
  for(let i=0;i<6;i++)sparkle(111+i*20,73,4,p.volley>i&&t-p.lastArrow<=3?'#9bffb4':'#575153')
 }
}
function sealArt(){
 for(const h of fx)if(h.type==='hexSeal'){
  const u=1-h.life/h.total;
  pool(h.x,h.y,h.r,h.r,'#8524b778');
  for(let i=0;i<8;i++)sparkle(h.x+h.r*cos(i*PI/4),h.y+h.r*sin(i*PI/4),.15*(1-u),'#dcadff');
  circle(h.x,h.y,h.r,'#ddacff',.041*(1-u));
  circle(h.x,h.y,h.r*(1-u),'#b680ff',.025)
 }
}
