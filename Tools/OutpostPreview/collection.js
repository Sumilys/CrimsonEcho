// Never enumerate a planning document or a development archive in a player's UI.
// The chosen rank is the only name, effect and art admitted to the bookshelf.
const shelfCats=['全部','通用','战士','弓箭手','法师'];
const shelfTab=i=>[86+129*i,147,118,43];
const shelfCell=i=>[85+i%3*215,218+Math.floor(i/3)*90,205,78];
const turnLeaf=i=>[233+i*235,611,112,43];
function learned(){
 const items=trip.record.unlocked.map(resolveItem).filter(Boolean);
 return items.filter(e=>!trip.filter||(e.role===-2?2:e.role)+2===trip.filter)
}
function collectionKey(code,n){
 if(code==='Escape'||code==='KeyK'){
  const target=trip.returnTo;
  if(target==='paused'){screenAt('play');paused=true}
  else screenAt(target);
  return
 }
 if(/^Digit[1-5]$/.test(code)){trip.filter=Number(code.at(-1))-1;trip.cursor=0}
 const count=learned().length;
 if(!count)return;
 if(n)trip.cursor=clamp(trip.cursor+n*(code==='ArrowUp'||code==='ArrowDown'?3:1),0,count-1);
 if(code==='PageUp'||code==='PageDown')trip.cursor=clamp(trip.cursor+(code==='PageUp'?-12:12),0,count-1);
 trip.page=Math.floor(trip.cursor/12)
}
function collectionClick(){
 if(inside(...returnRect)||!trip.record.unlocked.length&&inside(550,586,180,53))return collectionKey('Escape',0);
 for(let i=0;i<5;i++)if(inside(...shelfTab(i)))return collectionKey('Digit'+(i+1),0);
 const count=learned().length;
 for(let i=0;i<12;i++)if(inside(...shelfCell(i))&&12*trip.page+i<count)trip.cursor=trip.page*12+i;
 if(inside(...turnLeaf(0))&&trip.page>0)collectionKey('PageUp',0);
 if(inside(...turnLeaf(1))&&(trip.page+1)*12<count)collectionKey('PageDown',0)
}
function drawCollection(){
 titleGround(true);textAction(returnRect,'‹　返回');
 headingLine(37,'残 响 图 鉴','第 一 章　　 /　　 旅 人 收 藏');
 const list=learned(),e=list[trip.cursor],count=trip.record.unlocked.length;
 label(1181,50,'已收录　'+count+' 枚',16,gold,'right','title');
 if(!count){
  pool(640,297,283,228,'#a3652e34');
  moonSeal(640,289,89,'#c0935a',true);
  label(640,439,'还没有收下第一枚残响',25,ivory,'center','title');
  label(640,492,'在旅途中升到 3 级，选中一枚残响并确认，就会在这里留下记录。',17,muted);
  label(640,533,'演练用的装备不会收录。',15,muted);
  textAction([550,586,180,53],'Esc　返回');return
 }
 shelfCats.forEach((name,i)=>{
  const on=i===trip.filter,r=shelfTab(i);
  plate(...r,on||inside(...r)?gold:'#5e4937',on?'#612621':'#151215',5);
  label(r[0]+59,r[1]+22,(i+1)+'　'+name,16,on?ivory:muted,'center','title')
 });
 if(!e){label(640,376,'这一路还没有收下此类残响。',20,muted);return}
 list.slice(trip.page*12,trip.page*12+12).forEach((v,i)=>{
  const r=shelfCell(i),[x,y]=r,on=trip.cursor===trip.page*12+i;
  plate(...r,on?gold:inside(...r)?ivory:'#654f3b',on?'#38251f':'#121014',7);
  echoIcon(v,x+37,y+39,60);
  label(x+73,y+29,v.name,16,ivory,'left','title');
  label(x+73,y+54,v.role===-2?'法师':v.role<0?'通用':identities[v.role].title,14,muted,'left')
 });
 const n=Math.ceil(list.length/12);
 if(trip.page>0)textAction(turnLeaf(0),'‹　前页');
 label(409,632,(trip.page+1)+'　/　'+n,15,gold);
 if(trip.page+1<n)textAction(turnLeaf(1),'后页　›');
 const col=e.role>=0?identities[e.role].accent:e.role===-2?'#9fd4ff':gold;
 plate(775,147,422,455,'#93704a','#141015e9',12);
 pool(986,278,200,150,'#bf753332');moonSeal(986,275,101,'#926e435f');
 echoIcon(e,986,273,152);label(986,390,e.name,27,ivory,'center','title');
 label(986,432,(e.role===-2?'法师':e.role<0?'通用':identities[e.role].title)+'　·　'+rankNames[e.grade],16,col);
 thinRule(824,465,324,'#90724b');
 const desc=inscription(e);let row=0;
 const wrap=s=>{const lines=[];let line='',w=0;for(const ch of s){const n=ch.charCodeAt(0)<128?.57:1;if(n+w>24){lines.push(line);line='';w=0}line+=ch;w+=n}return [...lines,line]};
 desc.forEach((s,i)=>wrap(s).forEach(l=>label(986,484+23*row++,l,i===2?14:15,i===2?muted:ivory)));
 label(986,638,trip.temp?'本次浏览有效':'记录保存在本机',14,muted);
 label(640,688,'1 – 5　筛选　　 方向键　查看　　 PgUp / PgDn　翻页　　 Esc　返回',14,muted)
}
