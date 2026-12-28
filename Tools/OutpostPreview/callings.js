// The original three routes stay available to the earlier balance harness.
// true is the pre-existing primary promotion. Secondary paths have explicit IDs.
const wayArt=atlasArt+1;
const professions=[
 {id:'fury',title:'狂战士',school:'狂血',sigil:0,seed:'blood',partner:'will',extra:'pact',
  passive:['战斗中每秒失去 1% 最大生命，10% 停止','失血越多攻速越快，按平方增长，上限 +30%','生命 ≤20% 时吸血 +10 个百分点，独立减伤 10%']},
 {id:'stars',title:'逐星猎手',school:'狙击 · 猎魔',sigil:4,seed:'distance',partner:'quarry',extra:'wisp',
  passive:['主箭伤害 +15%，普攻间隔延长 10%','主箭飞行 ≥5 米，暴击率 +10 个百分点','攻击满印记的猎物，无视 10% 防御']},
 {id:'elements',title:'元素使',school:'元素',sigil:8,seed:'fireball',partner:'frost',extra:'accord',
  passive:['火球与寒霜伤害 +15%，交替施法耗魔 −10%','装备元素共鸣后，反应冷却缩短 15%','仅装备两种法术时不会触发热裂']}
];
const sealCard=(id,role,name,stamp,grade,...detail)=>({id,role,name,stamp,grade,detail});
const hallCards=[
 sealCard('will',0,'濒死意志',1,2,'受击前生命不高于 20%','本次伤害独立降低 30%'),
 sealCard('pact',0,'血之契约',2,2,'生命不高于 20% 时','普攻吸血 +20 个百分点'),
 sealCard('quarry',1,'猎物印记 I',5,1,'主箭叠印，转火清除','每层增伤 3%，4 层，持续 5 秒'),
 sealCard('quarry',1,'猎物印记 II',5,2,'主箭叠印，转火清除','每层增伤 4%，5 层，持续 6 秒'),
 sealCard('wisp',1,'灵魂追猎',7,2,'主箭接近目标 1.5 米内','优先猎物，最多修正 35°'),
 sealCard('fireball',2,'火球术',9,2,'命中炸开，造成 220% 伤害','灼烧 3 秒，20 MP，冷却 7 秒'),
 sealCard('frost',2,'寒霜新星',10,2,'自身周围 3 米，伤害 120%','冻结 1.5 秒，首领免控，25 MP'),
 sealCard('accord',2,'元素共鸣',11,3,'冰火交替命中引发热裂','解除冰冻，基础冷却 8 秒')
];
const rankNames=['普通','优秀','稀有','史诗'];
const mageActives=['rot','slow','fireball','frost'];
const isSorcery=e=>mageActives.includes(e?.id);
const isElement=e=>e?.id==='fireball'||e?.id==='frost';
const prestige=(id,who=job)=>professions[who].id===id?professions[who]:paths[who];
const lockedTo=id=>p.promotion===id;
const teach=(role,alt)=>alt?professions[role]:paths[role];
function pathFor(e){
 if(!e||e.role<0)return null;
 const a=paths[e.role],b=professions[e.role];
 if([a.seed,a.partner,'slow'].includes(e.id))return a;
 if([b.seed,b.partner,b.extra].includes(e.id))return b;
 return null
}
function bond(e,r){
 return r&&e&&e.role===job&&pathFor(e)===r?max(1,e.grade):0
}
function mastery(level,slots,path){
 const kinds=new Map();
 for(const e of slots)if(bond(e,path))kinds.set(e.id,max(bond(e,path),kinds.get(e.id)||0));
 const score=[...kinds.values()].reduce((a,b)=>a+b,0),count=kinds.size;
 return {score,count,legal:level>=12&&count>=2&&score>=4}
}
function fitsMagic(level,slots){
 return slots.filter(isSorcery).length<=(level>=12?2:1)
}
function callingCard(id,grade=2){
 return chapterCatalog().find(e=>e.id===id&&e.grade===grade)
}
function sealFor(e){
 return e.stamp??(e.id==='hunt'?3:e.id==='walker'?6:null)
}
function cardText(e){
 if(!trip)return e.detail;
 if(e.id==='string')return e.grade===2?['主箭出手叠 5% 攻速，最多 6 层','停射 3 秒清除，替换 I 阶']:['每次主箭出手叠 3% 攻速','最多 5 层，停射 2 秒清除'];
 if(e.id==='twin')return ['命中后 0.12 秒追射 45% 副箭','不暴击，原目标死亡则消失'];
 return e.detail
}
function cardFootnote(e){
 const extra={
  fireball:'飞行 7 米，撞墙也会引爆。半径 1.6 米，每秒灼烧 20%。',
  frost:'冷却 12 秒。精英冻结 0.75 秒，首领只受伤害和寒意标记。',
  accord:'同一目标先后受到冰火作用，触发一次小范围爆炸并解冻。',
  will:'和其他减伤分别相乘。高于 20% 时受到致命一击仍会倒下。',
  pact:'一次挥砍命中多个敌人共享上限，不能靠持续伤害吸血。',
  wisp:'不改变射程，不会穿墙、绕墙或掉头。',
  quarry:'主箭先结算已有层数再加一层。副箭不能叠印。',
  twin:'副箭从射手当时的位置发出，其他敌人或掩体可拦截。',
  curse:'首击替代常规减伤。同一个敌人每 6 秒一次，闪避不消耗。'
 };
 return extra[e.id]||''
}
function promotionCaption(e){
 const path=pathFor(e);
 return path?path.title+'  +'+bond(e,path):e.role>=0?identities[e.role].title+'专属':e.role===-2?'法师适用':'通用'
}
function studyNote(e){
 const r=pathFor(e),same=equipped(e.id),full=!echoSlots().includes(null);
 const busy=isSorcery(e)&&!fitsMagic(p.level,[...echoSlots().filter(o=>o?.id!==e.id),e]);
 const action=busy?'法术槽已满，先收藏':same?'替换已装备的同系低阶':full?'先收藏，备战可换装':'立即装备';
 return action+(r?'　·　'+r.title+'　契合 +'+bond(e,r):'')+'　·　'+(cardFootnote(e)||cardText(e)[0])
}
// A campaign draft is sampled once, including before the player has made a choice.
// Returning to the checkpoint can neither reroll it nor turn the same reward into another unlock.
function optionsAt(role,owned,level,random=Math.random){
 const all=chapterCatalog(),items=all.filter(e=>e.role===role);
 const has=(id,grade=0)=>owned.some(e=>e.id===id&&e.grade>=grade);
 const offerable=e=>e&&!has(e.id,e.grade)&&(!['ember','blood','string','distance','curse','quarry'].includes(e.id)||e.grade<2||has(e.id,1))&&
  (e.id!=='accord'||has('fireball')&&has('frost')&&level>=12);
 const count=level==='flag'?3:5,draw=[];
 const put=e=>{
  if(draw.length>=count||!offerable(e)||draw.some(x=>x.id===e.id))return;
  draw.push(e)
 };
 const putId=(id,grade)=>put(items.find(e=>e.id===id&&(grade===undefined||grade===e.grade)&&offerable(e)));
 const a=paths[role],b=professions[role];
 const focus=x=>owned.reduce((n,e)=>n+(pathFor(e)===x?e.grade:0),0);
 const order=focus(b)>focus(a)?[b,a]:[a,b];
 const common=all.filter(e=>e.role===-1||e.role===-2&&role===2);
 const generic=()=>{
  const ids=common.filter(e=>!e.grade&&!has(e.id));
  while(ids.length&&draw.length<count){
   const id=ids.splice(Math.floor(random()*ids.length),1)[0].id,v=random();
   const grade=level===15?(v<.45?0:v<.87?1:2):level===3||level===6?echoGrade(v):v<.6?0:v<.95?1:2;
   put(common.find(e=>e.id===id&&e.grade===grade))
  }
 };
 if(level===3){
  putId(a.seed,1);
  if(role!==2)putId(b.seed,1);
  if(role===1)putId('quarry',1);
  generic()
 }else if(level===6){
  for(const path of order)putId(path.seed,role===2&&path===b?2:1);
  if(role===1)putId('quarry',1);
  if(role!==2)put(chapterExtras[role]);
  if(role===2&&!has('curse'))putId('curse',1);
  generic()
 }else{
  // The first seat per school follows any invested family, then fills its partner.
  const progress=r=>{
   const ids=[r.seed,r.partner,r.extra,r===a&&role===2?'slow':null].filter(Boolean);
   return ids.map(id=>items.find(e=>e.id===id&&offerable(e))).filter(Boolean)
    .sort((x,y)=>Number(has(y.id))-Number(has(x.id))||Number(y.id==='wisp')-Number(x.id==='wisp'))
  };
  const schools=order.map(progress);
  for(const list of schools)put(list[0]);
  if(level==='flag'){
   for(const list of schools)put(list[1]);
   put(chapterExtras[role]);for(const e of items)put(e)
  }else{
   if(role===2&&level>=12)putId('accord');
   for(const list of schools)put(list[1]);
   if(level===12&&!draw.some(e=>e.grade>=2))put(common.find(e=>e.grade===2&&!has(e.id)));
   if(draw.length<4)put(chapterExtras[role]);
   generic()
  }
 }
 if(draw.length!==count)throw Error('职业候选不足 '+role+' / '+level);
 return draw
}
function chapterOffer(level){
 const cache=trip.record.camp?.draws;
 const entry=cache?.[level],count=level==='flag'?3:5;
 const options=Array.isArray(entry?.options)?entry.options.map(resolveItem):null;
 if(Array.isArray(options)&&options.length===count&&options.every(e=>e&&(e.role===job||e.role===-1||e.role===-2&&job===2))&&
  new Set(options.map(e=>e.id)).size===count)return options;
 const sampled=optionsAt(job,catalog(),level);
 if(cache){cache[level]={options:sampled.map(itemKey)};persistTrip()}
 return sampled
}
function recordDecision(level,e){
 if(!expedition())return;
 const slot=trip.record.camp?.draws?.[level];
 if(slot){slot.choice=itemKey(e);persistTrip()}
}
function replayDecision(level){
 if(!expedition())return;
 const decision=trip.record.camp?.draws?.[level]?.choice;
 if(!decision)return;
 const index=echoDraft.findIndex(e=>itemKey(e)===decision);
 if(index>=0){pickEcho(index);announce('已取回　'+resolveItem(decision).name,1.6)}
}
function standardLevel(){
 return p.rewardLevel||(thirdDraw?9:secondDraw?6:3)
}
function flagReward(){
 if(!expedition()||stage!==2||!growing||!p.hp||p.claimedBanner)return;
 p.claimedBanner=true;offerLater('flag')
}
function roleAdvice(){
 if(p.rewardLevel==='flag')return '折旗者留下的战利品　·　任选一枚职业残响，独立于等级奖励';
 return paths[job].title+'　 /　 '+professions[job].title+'　　 两个同流派系列、契合度 4，满 12 级可在备战时转职'
}
