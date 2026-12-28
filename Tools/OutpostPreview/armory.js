// The two late-stage shortcuts load a sample character into a new in-memory run.
// A campaign route always uses the actual rewards and slots of the previous fight.
const cityDepart=[850,609,340,62],turnButton=[861,511,313,54],removeSlot=[586,310,184,31];
const slotRect=i=>[78+i*235,206,223,91];
const ownedRect=i=>[78+(i%3)*235,352+Math.floor(i/3)*78,223,68];
let slotIndex=0,armNote='';
function cityCamp(destination,direct){
 const carried=direct?null:{level:p.level,xp:p.xp,slots:echoSlots(),owned:catalog(),promoted:p.promotion};
 const test=direct||!!checkpoint?.direct;
 reset();
 const r=paths[job],base=specialEchoes[job].find(e=>e.id===r.seed);
 const perk=rules.echoes.find(e=>e.id==='heart'&&e.grade===1);
 const high=findRare(r.seed),pair=findRare(r.partner),atBell=destination===4;
 const kit=growing?[base,perk,high,...(atBell?[pair]:[])]:[];
 const save=carried||{level:growing?(atBell?12:9):1,xp:growing?245:0,owned:kit,
  slots:growing?[high,perk,atBell?pair:null]:[null,null,null],promoted:false};
 checkpoint={...save,direct:test,destination,sample:direct};
 slotIndex=max(0,save.slots.indexOf(null));armNote='';
 p.level=save.level;p.xp=save.xp;phase='camp';clearInput();cue('Gate',.09)
}
function swapItem(i){
 const cp=checkpoint,item=cp.owned[i];
 if(!item)return;
 const old=cp.slots.findIndex(e=>e?.id===item.id);
 if(old>=0)slotIndex=old;
 if(trip&&!fitsMagic(cp.level,cp.slots.map((e,j)=>j===slotIndex?item:e))){
  armNote='当前法术槽已满，请先选择想替换的法术。';return
 }
 cp.slots[slotIndex]=item;
 armNote=item.name+'　已装备在第 '+(slotIndex+1)+' 格';
 reconcileClass()
}
function reconcileClass(){
 const cp=checkpoint;
 if(cp.promoted&&(![true,professions[job].id].includes(cp.promoted)||!mastery(cp.level,cp.slots,prestige(cp.promoted)).legal)){
  cp.promoted=false;armNote='契合度不足，已恢复基础职业'
 }
}
function armoryKey(code){
 const cp=checkpoint;
 if(/^Digit[1-3]$/.test(code)){slotIndex=Number(code.slice(-1))-1;armNote=''}
 if(/^Digit[4-8]$/.test(code))swapItem(Number(code.slice(-1))-4);
 if(code==='KeyX'){cp.slots[slotIndex]=null;armNote='已卸下，残响保留在收藏中';reconcileClass()}
 if(code==='KeyF'&&alignment(cp.level,cp.slots).legal){
  cp.promoted=!cp.promoted;armNote=cp.promoted?'已转为'+paths[job].title+'，出发后锁定职业':'已解除转职，装备保留';cue('Chime',.14)
 }
 if(code==='Enter'||code==='NumpadEnter')startKeep();
 dirty=true
}
function armoryClick(){
 if(inside(...cityDepart)){startKeep();return}
 if(inside(...turnButton))return armoryKey('KeyF');
 if(inside(...removeSlot))return armoryKey('KeyX');
 for(let i=0;i<3;i++)if(inside(...slotRect(i)))return armoryKey('Digit'+(i+1));
 const idx=checkpoint.owned.findIndex((e,i)=>inside(...ownedRect(i)));
 if(idx>=0)swapItem(idx)
}
function drawArmory(){
 if(trip)return drawLoadout();
 const cp=checkpoint,bell=cp.destination===4,r=paths[job],who=identities[job],col=who.accent;
 const {score,count,legal}=alignment(cp.level,cp.slots);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(imgs[bell?courtArt:streetArt],0,0,1280,720);
 shade(0,0,1280,720,'#130e1499','#09080cf5');
 pool(640,46,590,160,'#0d090dc9');
 if(trip){textAction(returnRect,'‹　行路图');textAction([1054,15,183,48],'K　残响图鉴')}
 label(640,31,'C H A P T E R    I      /      0 '+(cp.destination+1),14,gold,'center','title');
 thinRule(75,66,380);thinRule(825,66,380);
 label(640,71,bell?'暮 钟 庭 院':'余 烬 长 街',34,ivory,'center','title');
 label(640,115,trip?sites[cp.destination].task:cp.duel?'单挑窃钟王　·　撞碎石像可让它失衡，但碎石挡不住钟波。演练中不获得经验或残响。':bell?'教堂里传来一声闷响。窃钟王正用夺来的钟槌召集最后的亲卫。':'铁匠铺已经起火。沿长街打穿三道封锁，别让纵火者切断通往钟楼的路。',17,ivory);
 plate(52,153,745,426,'#9f7650','#141114f7',13);
 portrait(job,78,164,34,34,true);
 label(127,181,(cp.promoted?r.title:who.title)+'　Lv. '+cp.level,19,col,'left','title');
 label(767,181,(cp.rematch?'章末演练':cp.sample?'试训配装':cp.direct?'试训 · 延续进度':'延续上一关')+'　 /　 '+(growing?'成长模式':'固定一级'),14,muted,'right');
 let inspect=cp.slots[slotIndex];
 for(const [items,shelf] of [[cp.slots,false],[cp.owned,true]]){
  items.forEach((e,i)=>{
   const rect=(shelf?ownedRect:slotRect)(i),[x,y,w,h]=rect,hot=inside(...rect);
   const inUse=shelf&&cp.slots.includes(e),active=!shelf&&slotIndex===i;
   if(hot&&e)inspect=e;
   const color=active?gold:hot?ivory:inUse?col:'#6c5140';
   plate(x,y,w,h,color,active?'#423021':inUse?who.tone+'60':'#100d11');
   if(!e){label(x+w/2,y+h/2,(i+1)+'　空槽',16,active?ivory:muted);return}
   echoIcon(e,x+(shelf?33:39),y+h/2,shelf?48:62);
   label(x+(shelf?63:75),y+h/2-12,e.name,16,e.grade===2?'#acd8ff':ivory,'left','title');
   const state=shelf?(inUse?'已装备':'收藏'):'槽位 '+(i+1);
   label(x+(shelf?63:75),y+h/2+14,(shelf?(i+4)+'  ':'')+state+(affinity(e)?'　契合 +'+affinity(e):''),13,affinity(e)?col:muted,'left')
  })
 }
 label(79,325,'残响收藏　·　先选槽位，再选下方残响',15,gold,'left','title');
 if(cp.slots[slotIndex])button(removeSlot,'X　卸下选中槽位');
 thinRule(79,515,684);
 if(inspect){
  label(79,548,inspect.name,16,col,'left','title');
  inspect.detail.forEach((s,i)=>label(271,537+22*i,s,14,ivory,'left'))
 }else label(79,547,'同系列只能装备一枚。更换时旧的残响仍会保留。',15,muted,'left');
 plate(824,153,389,426,gold,'#130e12f5',13);
 pool(1019,237,170,122,who.tone+'7a');squareIcon(job*4,1019,234,127,crestArt);
 label(1019,320,r.title,27,cp.promoted?col:ivory,'center','title');label(1019,351,r.school+'　·　'+(cp.promoted?'已转职':'可选进阶'),15,col);
 r.passive.forEach((s,i)=>label(1019,384+i*23,s,15,ivory));
 thinRule(853,432,331);
 label(1019,455,'等级 '+cp.level+'/12　 系列 '+count+'/2　 契合 '+score+'/4',16,legal?'#a8dcad':gold);
 label(1019,485,legal?'出发后职业锁定，下次整备可以解除':rarePairHint(),14,muted);
 if(legal)button(turnButton,cp.promoted?'F　解除转职':'F　确认转职',!cp.promoted);
 else {plate(...turnButton,'#614c42','#181315');label(1017,538,cp.level<12?'达到 12 级后开放':'需要两枚同流派稀有残响',16,muted)}
 label(67,614,armNote||(bell?'看准跃锤落点。钟波能用闪避穿过，也能借石像躲开。':'橙圈是燃烧瓶的落点。离开火场后，从侧面逼近纵火者。'),16,armNote?col:ivory,'left');
 label(67,650,(trip?'Esc 行路图　 ·　 K 图鉴　 ·　 ':'C 返回选职　 ·　 P 观战　 ·　 ')+(job===2&&cp.slots.some(e=>e?.id==='rot'||e?.id==='slow')?(cp.level>=12?'Q '+cp.slots.find(e=>e?.id==='rot'||e?.id==='slow').name+'　右键 '+(cp.slots.filter(e=>e?.id==='rot'||e?.id==='slow')[1]?.name||'奥术爆发'):'诅咒暂代右键法术'):'出发时补满生命与魔力，重置冷却'),14,muted,'left');
 button(cityDepart,cp.duel?'单挑窃钟王　↵':bell?'走入钟庭　↵':'进入长街　↵',true);g.restore()
}
function rarePairHint(){
 const r=paths[job];
 return findRare(r.seed).name+'　＋　'+findRare(r.partner).name
}
