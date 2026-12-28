// Real time for the presentation only. The combat clock and attack timers stay paused.
const physical=new Set(),echoConfirm=[488,602,304,56];
let draft=null,focused=true;
function isDraftKey(code){return /^(Digit[1-5]|Enter|NumpadEnter|Space)$/.test(code)}
function showResonance(){
 draft={age:0,index:-1,armed:false,quiet:0,closing:0,click:null};
 if(held&&!watching)physical.add('pointer0')
}
function released(pointer){
 physical.delete('pointer'+pointer);
 if(!pointer&&!watching)held=false;
 if(draft&&draft.click!=null&&!pointer){
  const index=draft.click;draft.click=null;
  if(draftTarget()===index)draftAction(index)
 }
}
function draftTarget(){
 if(!draft||!draft.armed||draft.closing)return null;
 if(inside(...echoConfirm)&&draft.index>=0)return 5;
 const index=echoDraft.findIndex((_,i)=>inside(...echoRect(i)));
 return index<0?null:index
}
function draftAction(index){
 if(phase!=='reward'||!draft?.armed||draft.closing||watching||!focused)return;
 if(index===5){
  if(draft.index<0||draft.click!=null)return;
  draft.closing=.001;draft.click=null;
 }else if(echoDraft[index]){
  if(index!==draft.index)cue('Chime',.055);
  draft.index=index;
 }
 dirty=true
}
function updateDraft(dt){
 if(!draft||phase!=='reward'||!focused)return;
 const d=draft;
 d.age+=dt;
 if(d.closing){
  d.closing+=dt;
  if(d.closing>=.36&&physical.size===0){
   pickEcho(d.index);dirty=true;return
  }
 }else if(!d.armed){
  d.quiet=physical.size?0:d.quiet+dt;
  d.armed=d.age>=.78&&d.quiet>=.1
 }
 if(watching){
  if(d.age>.95)d.index=0;
  if((watchDelay-=dt)<=0)pickEcho(0)
 }
 dirty=true
}
function benefit(e){
 if(trip&&e.role>=0)return studyNote(e);
 if(e.id==='curse')return '普通魔法弹挂印　·　首次受击替代常规削弱，每个敌人冷却 6 秒　·　闪避不消耗';
 if(e.id==='overdraft')return 'Shift + 右键或 Q　·　攻击法术缺蓝时每点换 0.4% 最大生命，至少留 15%，停回魔 3 秒';
 if(e.id==='walker'||e.id==='hunt')return e.detail.join('　·　')+'　·　不改变闪避距离';
 if(e.crest!=null||['ward','boots','reach'].includes(e.id)){
  const auto=equipped(e.id)||echoSlots().includes(null);
  return (auto?'自动装备':'先收藏，备战可换装')+(affinity(e)?'　·　'+paths[job].school+'　契合 +'+affinity(e):'')+'　·　'+e.detail[0]
 }
 const b=heroStats,n=e.amount,fast=job===1&&p.buff>0;
 const frequency=(bonus,stacks=p.haste)=>min(fast?rules.hasteCap:b.attackSpeedCap,(b.attackSpeed+bonus+.03*stacks)*(fast?rules.hasteFactor:1));
 const diff=(what,w,v,suffix='')=>what+'　'+w.toFixed(1)+suffix+'　→　'+v.toFixed(1)+suffix;
 switch(e.id){
  case 'edge':return diff('攻击力',currentPower(),currentPower()*(1+n));
  case 'wind':return diff('普攻频率',rate()*100,frequency(n)*100,'%');
  case 'heart':return diff('最大生命',b.maxHealth,b.maxHealth*(1+n));
  case 'steel':return diff('防御力',b.defense,b.defense*(1+n));
  case 'eye':return diff('暴击率',100*b.criticalChance,100*(b.criticalChance+n),'%');
  case 'mana':return diff('每秒回魔',b.manaRegeneration,b.manaRegeneration*(1+n));
  case 'sand':return diff('主动冷却',b.cooldown,b.cooldown*(1-n),' 秒');
  case 'blood':return diff('当前攻击力',currentPower(),currentPower()*(1+.5*(1-p.hp/b.maxHealth)**2))+'　·　负伤越重增益越高';
  case 'ember':return '附加灼烧　每层每秒 '+(currentPower()*.15).toFixed(1)+' 点基础伤害　·　持续 3 秒';
  case 'distance':return '满射程主箭　'+currentPower().toFixed(1)+'　→　'+(currentPower()*1.25).toFixed(1)+' 点基础伤害';
  case 'string':return diff('满层攻速',100*rate(),100*frequency(0,5),'%');
  default:return e.detail.join('　·　')
 }
}
function draftAdvice(){
 if(trip)return roleAdvice();
 const r=paths[job],name=specialEchoes[job].find(o=>o.id===r.seed).name;
 if(roundB<4)return '点击卡片或按 1 – 5 预选，确认前可随时改选';
 if(p.rewardLevel>=9)return '转职搭配　'+rarePairHint()+'　·　12 级起在备战页确认';
 if(!catalog().some(e=>e.id===r.seed))
  return (secondDraw?'最后一次基础选择':'推荐起点')+'　·　想走'+r.title+'路线，可先选「'+name+'」';
 return '已拥有「'+name+'」　·　9 级共鸣可以选择进阶';
}
function drawDraft(){
 if(!draft)return;
 const {age,index,armed,closing}=draft,chosen=echoDraft[index];
 const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const depart=smooth(closing/.36);
 const ox=viaCamp?640:640+(p.x-camX)*z,oy=viaCamp?360:360+(p.y-camY-.7)*z;
 g.save();g.imageSmoothingEnabled=true;
 g.globalAlpha=(1-depart)*smooth(age/.38);
 g.fillStyle='#0e090bf5';g.fillRect(0,0,1280,720);
 pool(640,280,785,650,'#631d1c86');
 if(age<.6){
  g.globalAlpha=(1-smooth(age/.6))*.92;
  for(let i=0;i<22;i++){
   const angle=2*PI*i/22+age,r=(45+i%5*15)*(age*3+.1);
   sparkle(ox+cos(angle)*r,oy+sin(angle)*r-90*age,3+i%4,i%3?'#ef5045':'#ffdbad')
  }
 }
 g.globalAlpha=(1-depart)*smooth((age-.1)/.24);
 const title=p.rewardLevel|| (thirdDraw?'9':secondDraw?'6':'3');
 if(title==='flag')banner(63,'折 旗 者　　/　　职 业 战 利 品','折 旗 余 响');
 else banner(63,'L E V E L    '+String(title).padStart(2,'0')+'     /     E C H O','残 响 共 鸣');
 label(640,151,viaCamp?(checkpoint.forest?'林地试训':'城门试训')+'　 ·　 补领 '+title+' 级残响':'已击败 '+stats.kills+' / '+mobCount()+'　 ·　 战斗暂停',15,muted);
 for(let j=0;j<echoDraft.length;j++){
  const e=echoDraft[j],rect=echoRect(j),[x,y,w,h]=rect,selected=j===index;
  const hot=armed&&inside(...rect),cx=x+w/2,special=e.role>=0;
  const color=special?identities[job].accent:[gold,'#b4dcaa','#9fd4ff'][e.grade];
  const u=smooth((age-.21-.063*j)/.265);
  if(!u)continue;
  g.save();g.globalAlpha=u*(1-depart)*(chosen&&!selected&&!hot?.7:1);
  g.translate(0,26*(1-u));
  if(selected)pool(cx,y+h/2,164,290,color+'6e');
  plate(x,y,w,h,selected||hot?ivory:color,selected?'#36221e':special?'#201a19':'#1b1616',14);
  pool(cx,y+120,110,125,(special?identities[job].tone:'#ac8140')+(hot||selected?'bf':'60'));
  label(cx,y+33,rankNames[e.grade]+'　·　'+(trip?promotionCaption(e):affinity(e)?paths[job].title+(e.grade===1?'前置':' +2'):special?identities[job].title+'专属':'通用'),15,color,'center','title');
  if(!(closing&&selected))echoIcon(e,cx,y+117,122);
  thinRule(x+25,y+183,w-50,color);
  label(cx,y+209,e.name,19,ivory,'center','title');
  cardText(e).forEach((s,k)=>label(cx,y+242+k*21,s,13,k?muted:ivory));
  if(selected){
   sparkle(cx,y,12,ivory);sparkle(cx,y+h,12,ivory);
   plate(cx-36,y+283,72,35,color,'#6d2c25',6);label(cx,y+301,'已选中',14,ivory)
  }else{
   plate(cx-19,y+283,38,35,color,hot?'#794127':ink,6);label(cx,y+301,j+1,18,color,'center','title')
  }
  g.restore()
 }
 g.globalAlpha=smooth((age-.44)/.2)*(1-depart);
 if(!armed&&!watching){
  label(640,601,physical.size?'松开鼠标或按键后再选择':'残响正在凝聚',18,gold,'center','title')
 }else{
  const note=chosen?benefit(chosen):draftAdvice();
  label(640,565,note,17,chosen?ivory:gold);
  if(watching)label(640,629,'观战演示　·　将自动选择第一枚',15,muted);
  else if(chosen)button(echoConfirm,'确认共鸣　 Enter',true);
  else label(640,623,'点击卡片或按 1 – '+echoDraft.length+' 预选　·　按 Enter 或点击确认共鸣',15,muted)
 }
 if(closing&&chosen){
  const a=echoRect(index),x=(a[0]+a[2]/2)*(1-depart)+ox*depart,y=(a[1]+117)*(1-depart)+oy*depart-68*sin(PI*depart);
  g.globalAlpha=1-depart;pool(x,y,140,140,'#ee6b56ab');echoIcon(chosen,x,y,122*(1-depart)+8)
 }
 g.restore()
}
