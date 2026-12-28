// Same armory and promotion logic in a campaign and in the self-contained trial.
// Trial gear never enters a campaign save or the player's collection.
const professionTab=i=>[826+i*196,146,184,44];
const readySet=[836,532,167,49],takePath=[1017,532,186,49],trialWardrobe=[467,642,346,49];
function pathID(path){return path.id||true}
function chosenPath(){return teach(job,trip.route===1)}
function strongestPair(cp,r){
 const family=new Map();
 for(const e of cp.owned){
  if(bond(e,r)<1)continue;
  const old=family.get(e.id);
  if(!old||e.grade>old.grade)family.set(e.id,e)
 }
 const order=[r.seed,r.partner,r.extra];
 const keys=Array.from(family.values()).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 // Two elemental spells are the heart of the kit. Resonance is the optional third slot.
 if(r.id!=='elements')keys.sort((a,b)=>b.grade-a.grade);
 return keys
}
function selectRoute(cp){
 if(cp.promoted)return Number(cp.promoted!==true);
 const value=r=>{
  const {score,legal}=mastery(cp.level,strongestPair(cp,r),r);
  return (legal?100:0)+score+mastery(cp.level,cp.slots,r).score*.1
 };
 return value(professions[job])>value(paths[job])?1:0
}
function enterLoadout(){
 trip.route=selectRoute(checkpoint);screenAt('camp')
}
function tryClasses(){
 trip.trial=4;trip.witnessed=true;chapterAudio();duelCamp(10);
 const cp=checkpoint;
 const sample=[
  ['ember','blade','blood','will','pact','heart'],
  ['string','twin','distance','quarry','wisp','eye'],
  ['curse','rot','slow','fireball','frost','accord']
 ][job];
 cp.owned=sample.map(id=>callingCard(id,id==='walker'?1:id==='accord'?3:2));
 cp.slots=[cp.owned[0],cp.owned[1],cp.owned[job===2?2:5]];
 cp.promoted=false;armNote='试装不影响旅程。先看两条路线，再按 E 装备、F 转职。';enterLoadout();trip.route=0
}
function toggleComparison(){
 if(trip.trial!==4)return;
 const cp=checkpoint;
 if(cp.matched){
  const route=trip.route;tryClasses();trip.route=route;suitUp();armNote='已切回完整试装。按 F 确认转职。';return
 }
 cp.matched=true;cp.promoted=false;
 cp.owned=[...([paths[job],professions[job]].flatMap(r=>[callingCard(r.seed),callingCard(r.partner)])),callingCard('heart',1)];
 suitUp();armNote='同装对比　·　两枚对应流派残响与生命圣印 II。按 F 确认转职。'
}
function suitUp(){
 const cp=checkpoint,path=chosenPath();
 const slots=[];
 const add=e=>{
  if(!e||slots.length===3||slots.some(o=>o.id===e.id)||!fitsMagic(cp.level,[...slots,e]))return;
  slots.push(e)
 };
 const kit=strongestPair(cp,path);
 if(!kit.length){armNote='还没有收下这条路线的职业残响';return}
 kit.forEach(add);
 if(cp.matched)add(cp.owned[4]);else if(trip.trial===4&&job!==2)add(cp.owned[5]);
 cp.slots.forEach(add);[...cp.owned].reverse().forEach(add);
 cp.slots=[...slots,null,null,null].slice(0,3);slotIndex=0;reconcileClass();
 armNote='已装备「'+path.title+'」相关残响'+(mastery(cp.level,cp.slots,path).legal&&!cp.promoted?'，按 F 确认转职':'')
}
function takeProfession(){
 const cp=checkpoint,r=chosenPath(),id=pathID(r);
 if(cp.promoted===id){cp.promoted=false;armNote='已解除转职，装备保留';return}
 if(!mastery(cp.level,cp.slots,r).legal){
  armNote=cp.level<12?'12 级起，可在关前整备时确认转职。':'请先装备两个不同系列，且契合度达到 4 点。';return
 }
 cp.promoted=id;armNote='已转为'+r.title+'。离开整备后，本关职业锁定。';chooseCue(job)
}
function loadoutKey(code){
 if(code==='KeyG'){toggleComparison();return}
 if(code==='ArrowLeft'||code==='ArrowRight'||code==='Tab'){
  trip.route=code==='Tab'?1-trip.route:Number(code==='ArrowRight');armNote='';return
 }
 if(code==='KeyE'){suitUp();return}
 if(code==='KeyF'){takeProfession();return}
 if(code==='Digit9'){swapItem(5);return}
 armoryKey(code)
}
function loadoutClick(){
 for(const i of [0,1])if(inside(...professionTab(i))){trip.route=i;armNote='';return}
 if(inside(...readySet)){suitUp();return}
 if(inside(...takePath)){takeProfession();return}
 if(inside(...removeSlot)){armoryKey('KeyX');return}
 for(let i=0;i<3;i++)if(inside(...slotRect(i))){armoryKey('Digit'+(i+1));return}
 const idx=checkpoint.owned.findIndex((e,i)=>inside(...ownedRect(i)));
 if(idx>=0)swapItem(idx)
}
function loadoutInfo(cp){
 const spells=cp.slots.filter(isSorcery);
 if(job!==2)return '右键　'+(routeArt(cp.promoted)?.name||profile.skill)+'　　 1 – 3 选槽　　4 – 9 装备　　X 卸下';
 if(!spells.length)return '右键　奥术爆发　　 1 – 3 选槽　　4 – 9 装备　　X 卸下';
 if(cp.level<12)return '右键　'+spells[0].name+'　　　12 级起可带两种法术';
 return 'Q　'+spells[0].name+'　　　右键　'+(spells[1]?.name||'奥术爆发')+'　　　按装备顺序分配'
}
function drawLoadout(){
 const cp=checkpoint,bell=cp.destination===4,id=identities[job],col=id.accent,trial=cp.duel;
 const r=chosenPath(),stats=mastery(cp.level,cp.slots,r),bound=cp.promoted===pathID(r);
 const kit=strongestPair(cp,r),possible=mastery(cp.level,kit,r);
 const on=inside(...takePath),learned=cp.promoted?prestige(cp.promoted).title:id.title;
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(imgs[bell?courtArt:streetArt],0,0,1280,720);
 shade(0,0,1280,720,'#0c0a10bb','#0b090cf8');
 textAction(returnRect,trial?'‹　返回演练':'‹　行路图');
 if(!trial)textAction([1054,15,183,48],'K　残响图鉴');
 if(trip.trial===4)textAction([1054,15,183,48],cp.matched?'G　完整试装':'G　同装对比');
 headingLine(36,cp.rematch?'章 末 再 战':trial?'钟 庭 试 装':bell?'暮 钟 庭 院':'余 烬 长 街',trial?'演 练　　 /　　 L V .  '+cp.level:'关 前 整 备　　 /　　 0 '+(cp.destination+1));
 plate(54,139,745,470,'#8e6b48','#120f13f1',12);
 portrait(job,78,151,43,43,true);
 label(137,173,learned+'　Lv. '+cp.level,20,col,'left','title');
 label(766,174,cp.rematch?'章末配装　/　 无奖励':cp.matched?'同装对比　/　 生命圣印 II':trial?'演练装备　 /　 不计入图鉴':'已装备　 /　 '+cp.slots.filter(Boolean).length+' 枚',14,muted,'right');
 function slot(e,i,bag){
  const r=bag?ownedRect(i):slotRect(i),[x,y,w,h]=r,cy=y+h/2,active=!bag&&slotIndex===i;
  const wearing=e&&cp.slots.some(o=>o===e),hot=inside(...r);
  plate(...r,hot?ivory:active?gold:wearing?col:'#654e39',active?'#3c2a1e':wearing?id.tone+'42':'#100d11',7);
  if(!e){label(x+w/2,cy,(i+1)+'　空槽',16,muted);return}
  echoIcon(e,x+(bag?36:40),cy,bag?53:66);
  const l=x+(bag?71:81);
  label(l,cy-12,e.name,16,e.grade===3?'#dca8ff':e.grade===2?'#bbdcff':ivory,'left','title');
  const path=pathFor(e);
  label(l,cy+14,(bag?i+4:i+1)+'　'+(bag&&wearing?'已装备':path?path.title+' +'+bond(e,path):e.role>=0?'职业专属':'通用'),13,path?col:muted,'left')
 }
 cp.slots.forEach((e,i)=>slot(e,i,false));cp.owned.forEach((e,i)=>slot(e,i,true));
 label(79,325,'旅途收藏　　先选上方槽位，再选一枚残响',15,gold,'left','title');
 if(cp.slots[slotIndex])button(removeSlot,'X　卸下所选');
 const hover=cp.owned.find((e,i)=>inside(...ownedRect(i)))||cp.slots.find((e,i)=>inside(...slotRect(i)));
 const item=hover||cp.slots[slotIndex];
 thinRule(81,509,683,'#785937');
 if(item)echoDetail(item,cp);
 else label(425,557,'将鼠标移到残响上查看能力，或按 1 – 3 查看已装备的残响。',15,muted);
 label(76,629,armNote||loadoutInfo(cp),16,armNote?col:ivory,'left');
 label(76,663,armNote?loadoutInfo(cp):trial?'← → 查看路线　　E 搭配装备　　F 确认转职　　Enter 出战':'整备时恢复生命与魔力。职业和装备在出发后锁定。',14,muted,'left');
 for(let i=0;i<2;i++){
  const rect=professionTab(i),on=i===trip.route,r=teach(job,i),chosen=cp.promoted===pathID(r);
  plate(...rect,on?gold:inside(...rect)?ivory:'#76583b',on?'#682720':'#171319');
  label(rect[0]+92,168,(chosen?'◆　':'')+r.title,18,on?ivory:muted,'center','title')
 }
 plate(816,201,402,398,'#9e7851','#120f14f6',12);
 pool(866,244,86,64,id.tone+'79');squareIcon(r.id?r.sigil:4*job,864,241,62,r.id?wayArt:crestArt);
 label(908,230,r.title+'　·　'+r.school,18,col,'left','title');
 label(908,255,bound?'当前转职':job===2?'预览　·　可装备两种主动法术':'转职后替换「'+rules.profiles[job].skill+'」',14,gold,'left');
 r.passive.forEach((s,i)=>label(1017,283+20*i,s,14,ivory));
 thinRule(847,343,339,'#7f5c3d');previewTechnique(r,cp,bound);
 thinRule(847,432,339,'#7f5c3d');
 label(1017,456,'等级 '+cp.level+'/12　　 系列 '+stats.count+'/2　　 契合 '+stats.score+'/4',15,stats.legal?'#b8e1aa':gold);
 const pair=r.id==='fury'?'鲜血渴望 II ＋ 濒死意志 或 血之契约':r.id==='elements'?'火球术 ＋ 寒霜新星':r.id==='stars'?'远境之眼 II、猎物印记 II、灵魂追猎　任选二':rarePairHint();
 label(1017,482,pair,14,muted);
 label(1017,508,cp.level<12?'12 级起可在备战时转职':stats.legal?'←  →　切换路线　　F　确认或解除':possible.legal?'收藏已满足条件，按 E 搭配':'继续收集同流派残响',13,possible.legal?col:muted);
 button(readySet,'E　搭配装备');
 if(stats.legal)button(takePath,bound?'F　解除转职':'F　确认转职',!bound);
 else{plate(...takePath,on?gold:'#6b5038','#191317');label(1110,557,'F　尚未满足',16,muted)}
 button(cityDepart,trial?'开始演练　↵':bell?'走入钟庭　↵':'进入长街　↵',true);g.restore()
}
