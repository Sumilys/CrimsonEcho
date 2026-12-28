// Campaign lifetime is independent of reset(), the per-encounter reset used by tests.
// No globals survive an HTML reload except the explicitly serialised player record.
let trip=null;
const journeyStore='CrimsonEcho.Chapter1.v1';
const sites=[
 {name:'边境哨站',place:'山口以北　·　外营地',lead:'哨站没有回音',lines:['每到黄昏，城里敲两声暮钟。','山口的哨兵回一声，报个平安。','今晚，等到天黑也没人应。'],task:'穿过外营，在内庭找到哨钟。'},
 {name:'边境关隘',place:'山口　·　返城道',lead:'回城的路断了',lines:['哨钟倒在门后，钟舌被人卸了。','城那头，火光从山背后冒出来。','赶回去还来得及。'],task:'夺回关隘，查看桥头的火光。'},
 {name:'暮林古道',place:'关隘内侧　·　旧驿路',lead:'还有一条路',lines:['桥中间塌了两跨，马过不去。','泥脚印沿着关内的林道，往下游去了。','大脚印之间，夹着几行小的。'],task:'穿过暮林，从下游浅滩渡河进城。'},
 {name:'余烬长街',place:'城东　·　铁匠铺',lead:'车里没有兵器',lines:['折旗者身后那辆破车上，','一只小靴子裹在打了补丁的毯子里。','车辙一直通到城里。'],task:'穿过长街，截住奔向教堂的队伍。'},
 {name:'暮钟庭院',place:'旧城区　·　教堂',lead:'他们直奔钟楼',lines:['仓门大敞，粮袋一只也没动。','院门旁的石座上，搁着件熟悉的东西。','是哨站丢的那根钟舌。'],task:'击退亲卫，守住教堂的暮钟。'}
];
const chapterNames=i=>trip?sites[i].name:chapters[i];
const expedition=()=>!!trip&&!trip.trial&&!practice&&!watching&&!checkpoint?.direct&&!checkpoint?.duel&&!checkpoint?.rematch;
const chapterCatalog=()=>[...rules.echoes,...optionalCommon,...rares,...chapterExtras,...hallCards];
function resolveItem(key){
 return chapterCatalog().find(e=>itemKey(e)===key)||null
}
function departureSave(dest){
 if(!expedition())return;
 const cp=checkpoint;
 const keysOf=a=>a.map(e=>e?itemKey(e):null);
 const early=dest<3;
 const items=!dest?[]:early?[cp.echo,cp.second].filter(Boolean):cp.owned;
 const slots=!dest?[]:early?[cp.wear?cp.echo:null,cp.wear2?cp.second:null]:cp.slots;
 const draws=trip.keepDrafts&&trip.record.camp?.dest===dest&&trip.record.camp?.job===job?trip.record.camp.draws||{}:{};
 trip.keepDrafts=true;
 trip.record.camp={dest,job,draws,level:cp?.level||1,xp:cp?.xp||0,items:keysOf(items),slots:keysOf(slots),promoted:cp?.promoted||false,notes:[...trip.notes],witnessed:trip.witnessed};
 persistTrip()
}
function validCamp(s){
 if(!s||!Number.isInteger(s.dest)||!sites[s.dest]||!Number.isInteger(s.job)||!identities[s.job]||
   !Number.isInteger(s.level)||s.level<1||s.level>20||!Number.isFinite(s.xp)||s.xp<0||s.xp>=experienceGoal(s.level)||
   !Array.isArray(s.items)||s.items.length>8||!Array.isArray(s.slots)||s.slots.length!==(s.dest>2?3:s.dest?2:0)||
   (s.dest<3&&s.items.length>s.dest)||!Array.isArray(s.notes))return false;
 const items=s.items.map(resolveItem),worn=s.slots.filter(Boolean).map(resolveItem);
 return items.every(e=>e&&(e.role===s.job||e.role===-1||e.role===-2&&s.job===2))&&
  fitsMagic(s.level,worn)&&new Set(s.items).size===items.length&&worn.every(e=>items.includes(e))&&new Set(worn.map(e=>e.id)).size===worn.length
}
function persistTrip(){
 try{window.localStorage.setItem(journeyStore,JSON.stringify(trip.record));trip.temp=false}
 catch{trip.temp=true}
}
function openChapter(){
 let saved,temp=false;
 try{saved=JSON.parse(window.localStorage.getItem(journeyStore))}catch{temp=true}
 const record={camp:validCamp(saved?.camp)?saved.camp:null,unlocked:[...new Set((Array.isArray(saved?.unlocked)?saved.unlocked:[]).filter(resolveItem))],
  sound:saved?.sound!==false,levels:readLevels(saved?.levels),finished:saved?.finished===true,reduced:saved?.reduced===true};
 trip={record,temp,clock:0,age:0,notes:new Set(),cursor:0,trial:0,witnessed:false,dest:0,scene:null};
 selected=record.camp?.job||0;roundB=4;growing=true;homeChapter();
 if(window.navigator?.userAgent?.includes('Electron/'))startInterfaceAudio()
}
function learnEcho(e){
 if(!expedition()||!e||!chapterCatalog().includes(e))return;
 const key=itemKey(e);
 if(trip.record.unlocked.includes(key))return;
 trip.record.unlocked.push(key);persistTrip()
}
function screenAt(name,cursor=0){
 clearInput();mouse=null;dirty=true;paused=map=false;trip.cursor=cursor;trip.age=0;phase=name;syncScore()
}
function homeChapter(){
 trip.trial=0;trip.scene=null;trip.notes=new Set();trip.witnessed=false;
 reset();screenAt('home')
}
function soundSetting(){
 trip.record.sound=!trip.record.sound;
 if(trip.record.sound!==enabled)toggleSound();
 persistTrip()
}
function chapterAudio(){
 if(trip.record.sound&&!enabled)toggleSound()
}
function prepareOpening(){
 reset();trip.keepDrafts=false;trip.dest=0;trip.notes.clear();trip.witnessed=false;
 screenAt('chart');chapterAudio();cue('Gate',.09)
}
function resumeChapter(){
 const save=trip.record.camp;if(!validCamp(save))return;
 trip.keepDrafts=true;selected=save.job;reset();chapterAudio();trip.dest=save.dest;trip.witnessed=!!save.witnessed;trip.notes=new Set(save.notes);
 if(save.dest){
  const items=save.items.map(resolveItem),slots=save.slots.map(resolveItem);
  const base={level:save.level,xp:save.xp,direct:false};p.level=base.level;p.xp=base.xp;
  if(save.dest<=2){
   checkpoint={...base,forest:save.dest===2,echo:items[0]||null,second:items[1]||null,wear:!!slots[0],wear2:!!slots[1]};
   p.echo=checkpoint.echo;p.second=checkpoint.second;recalc()
  }else{
   checkpoint={...base,destination:save.dest,owned:items,slots,promoted:save.promoted};slotIndex=max(0,slots.indexOf(null));armNote='';reconcileClass()
  }
 }
 screenAt('chart')
}
function nextChapterCamp(){
 if(trip.trial){homeChapter();return}
 const dest=stage+1;
 continueStage();trip.dest=dest;departureSave(dest);screenAt('chart')
}
function fromChart(){
 if(trip.dest>=3){enterLoadout();return}
 departureSave(trip.dest);
 if(trip.dest)startKeep();else enterStage();
 dirty=true
}
function homeItems(){
 const list=[['新的旅程',()=>screenAt('vow',selected)],['残响图鉴',()=>enterCollection('home')],['钟庭试演',()=>screenAt('trial')],['游戏设置',()=>screenAt('settings')]];
 if(trip.record.camp)list.unshift(['继续旅程',resumeChapter]);
 return list
}
function enterCollection(back){
 trip.returnTo=back;trip.filter=0;trip.page=0;screenAt('shelf')
}
function openTrial(which){
 stopCourtMix(trip.scene);
 trip.trial=which+1;trip.witnessed=false;chapterAudio();
 if(which===2){duelCamp(8);startKeep();return}
 if(which===1){duelCamp(10);startKeep();return}
 duelCamp(10);startKeep();forestWave=1;p.x=-4.35;p.y=1.35;
 aim=heading=-.68;started=true;beginRite(false)
}
function chapterKey(code){
 const yes=code==='Enter'||code==='NumpadEnter',back=code==='Escape',i=Number(code.slice(-1))-1;
 const n=['KeyW','ArrowUp','ArrowLeft'].includes(code)?-1:['KeyS','ArrowDown','ArrowRight'].includes(code)?1:0;
 const step=count=>trip.cursor=(trip.cursor+n+count)%count;
 if(code==='KeyN'){soundSetting();return true}
 if(phase==='home'){
  const rows=homeItems();if(n)mouse=null;step(rows.length);
  if(yes||code==='Space')rows[trip.cursor][1]();
  if(code==='KeyK')enterCollection('home');
  return true
 }
 if(phase==='vow'||phase==='trial'){
  if(back){homeChapter();return true}
  if(n||/^Digit[123]$/.test(code))selectClass(n?(selected+n+3)%3:i);
  if(phase==='vow'&&yes)prepareOpening();
  if(phase==='trial'){
   if(code==='KeyT')tryClasses();
   if(yes)openTrial(0);if(code==='Digit6')openTrial(2);if(code==='Digit7')openTrial(1)
  }
  return true
 }
 if(phase==='settings'){
  if(back)homeChapter();
  levelKey(code);
  if(code==='KeyV'){trip.record.reduced=!trip.record.reduced;persistTrip()}
  return true
 }
 if(phase==='shelf'){collectionKey(code,n);return true}
 if(phase==='chart'){
  if(back){if(trip.dest)homeChapter();else screenAt('vow',selected)}
  else if(yes)fromChart();
  else if(i===0&&checkpoint?.echo)checkpoint.wear=!checkpoint.wear;
  else if(i===1&&checkpoint?.second)checkpoint.wear2=!checkpoint.wear2;
  else if(code==='KeyK')enterCollection('chart');
  return true
 }
 if(phase==='telling'){
  if(back&&trip.scene.age>.28)endRite();
  else if(code==='KeyR'&&trip.trial===1)openTrial(0);
  return true
 }
 if(phase==='camp'){
  if(back){if(trip.trial){trip.trial=0;reset();screenAt('trial')}else screenAt('chart')}
  else if(code==='KeyK'&&!trip.trial)enterCollection('camp');
  else if(yes){departureSave(trip.dest);startKeep()}
  else if(code!=='KeyC')loadoutKey(code);
  return true
 }
 if(phase==='reward')return false;
 if(phase==='play'){
  if(yes&&paused){paused=false;clearInput();return true}
  if(code==='KeyB'&&!trip.trial&&rematchAvailable()){
   rematchCamp();trip.trial=5;checkpoint.duel=10;enterLoadout();return true
  }
  if(code==='KeyC'){if(paused||!p.hp||!foes.length)homeChapter();return true}
  if(code==='KeyK'){if(paused)enterCollection('paused');return true}
  if(code==='KeyR'){
   if(trip.trial===1)openTrial(0);
   else if(paused||!p.hp||trip.trial)retry();
   return true
  }
  if(yes){
   if(settling>=.76&&isVictory()){if(stage===4||trip.trial)homeChapter();else nextChapterCamp()}
   else if(settling>=.76&&!p.hp){
    if(trip.trial===1){openTrial(0);endRite()}
    else retry()
   }
   return true
  }
  if(/^(Digit|Key[ETFHVGP])/.test(code))return true;
  if(back&&(!p.hp||!foes.length)){if(settling>=.76)homeChapter();return true}
 }
 return false
}
function chapterClick(which){
 const hit=(r,code)=>{if(inside(...r))return chapterKey(code);return false};
 if(phase==='telling'){
  if(!which){
   if(hit(riteButtons.skip,'Escape'))return true;
   if(!trip.scene.ending&&hit(riteButtons.sound,'KeyN'))return true;
   if(trip.trial===1)hit(riteButtons.replay,'KeyR')
  }
  return true
 }
 if(phase==='play'){
  if(!which&&(paused||settling>=.76&&(!p.hp||!foes.length))){
   if(!trip.trial&&rematchAvailable()&&hit([465,460,350,54],'KeyB'))return true;
   if(hit([465,536,350,56],paused?'Escape':'Enter')||hit([458,605,364,47],'KeyC'))return true;
   if(paused){if(hit([375,465,220,48],'KeyR')||hit([685,465,220,48],'KeyK'))return true}
   return true
  }
  if(!which&&inside(1032,15,230,44)&&!map&&p.hp&&foes.length)return chapterKey('Escape');
  return !!paused||!foes.length||!p.hp
 }
 if(phase==='reward')return false;
 if(which)return true;
 if(phase==='home'){
  homeItems().forEach(([,act],i)=>{if(inside(...homeLine(i)))act()});
  if(inside(...soundRect))soundSetting()
 }else if(phase==='shelf')collectionClick();
 else if(phase==='chart'&&hit([894,657,248,39],'Escape'))return true;
 else if(hit(returnRect,'Escape'))return true;
 else if(phase==='settings'){
  if(!hit([370,205,540,68],'KeyN')&&!hit([370,286,540,68],'KeyV'))levelClick()
 }else if(phase==='vow'||phase==='trial'){
  for(let i=0;i<3;i++)if(inside(...vowCard(i)))selectClass(i);
  if(phase==='trial'){
   if(hit(trialWardrobe,'KeyT')||hit([173,569,269,61],'Digit6')||hit([840,569,269,61],'Digit7'))return true;
  }
  hit([465,569,350,61],'Enter')
 }else if(phase==='chart'){
  if(hit(chartDepart,'Enter')||hit(chartShelf,'KeyK'))return true;
  for(let i=0;i<2;i++)hit(earlySlot(i),'Digit'+(i+1))
 }else if(phase==='camp'){
  if(hit(cityDepart,'Enter')||hit([1054,15,183,48],trip.trial===4?'KeyG':'KeyK'))return true;
  loadoutClick()
 }
 return true
}
function chapterStep(dt){
 if(!trip||!focused)return;
 syncScore();trip.clock+=dt;trip.age+=dt;
 if(phase==='play'&&!paused&&trip.afterPick&&p.hp){const {ending,body}=trip.afterPick;beginRite(ending,body)}
 if(phase==='telling'&&!document.hidden){stepRite(dt);dirty=true}
 if(['home','chart','vow','trial','settings','shelf'].includes(phase)){
  if(phase==='chart'&&!trip.dest&&trip.age-dt<.42&&trip.age>=.42)bellNote(.48);
  if(phase==='chart'&&!trip.dest&&trip.age-dt<1.63&&trip.age>=1.63)bellNote(.45);
  if(!trip.record.reduced||trip.age<.36)dirty=true
 }
}
function chapterPage(){
 const drawPage={home:drawHome,vow:drawVows,trial:drawVows,settings:drawPreferences,shelf:drawCollection,chart:drawChart}[phase];
 if(!drawPage)return false;
 c.style.cursor='pointer';g.save();g.imageSmoothingEnabled=true;drawPage();
 if(trip.age<.24&&!trip.record.reduced){g.fillStyle='rgba(9,8,12,'+.65*(1-trip.age/.24)+')';g.fillRect(0,0,1280,720)}
 g.restore();return true
}
