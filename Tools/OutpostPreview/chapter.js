// The prototype keeps new textures after the original motion bank, so its
// Unity scene and previous web texture indices are stable.
const streetArt=groveArt+3,courtArt=groveArt+4,cityProps=groveArt+5,crestArt=groveArt+6;
{
 const rows=[0,217,446,666,887];
 const bounds=[[0,224,449,666,887,1116,1335,1557,1774],[0,219,443,672,876,1110,1335,1554,1774],[0,220,438,665,883,1115,1333,1556,1774],[0,226,438,655,876,1097,1318,1551,1774]];
 const frames=[];
 for(let row=0;row<4;row++)for(let col=0;col<8;col++){
  const edge=bounds[row],w=edge[col+1]-edge[col],h=rows[row+1]-rows[row];
  frames.push({x:edge[col],y:rows[row],w,h,px:Math.round(w*(row===3?.5:.555)),py:h-(row===3?9:6),ppu:162})
 }
 sheets.TorchMotion={image:groveArt+7,cols:8,frames}
}
enemyFamily.push('Torch','Regent');
const cityCover=[
 ['货车',.86,.85,1.22,.22],['水井',.75,.99,2.3,.18],['铁匠木箱',.9,.78,1.1,.18],
 ['石阶',.93,.54,.43,.15],['守夜人',.64,.72,2.86,.1],['残钟',.8,.75,1.44,.19]
].map(([name,widthScale,depth,height,inset])=>({name,widthScale,depth,height,inset}));
P.push([30,146,472,298],[581,18,371,474],[1069,128,390,323],[26,750,482,177],[638,515,242,486],[1032,556,471,411]);
const streetCover=[[-9,-2.65,2.65,2,15],[-6.3,3.06,2.2,2.7,16],[-1,-2.5,1.96,1.6,17],[2.5,3.4,2.7,1.5,18],[6.45,-2.1,2.6,2.35,15],[11.3,2.6,2.1,1.4,17]];
const courtCover=[[-9.1,-2.45,1.74,3.14,19],[9.1,-2.45,1.74,3.14,19],[-7,4.1,2.45,1.68,20],[7,4.1,2.45,1.68,20]];
const roadButton=[814,661,181,40],bellButton=[1009,661,182,40];
const chapters=['边境哨站','破碎城门','森林外围','余烬长街','暮钟庭院'];
const sections=[
 {title:'铁匠铺',group:[[-6,.2,6],[-3,-2.4,9],[1,1.4,5]]},
 {title:'井边伏击',group:[[-10,3.3,7],[5,-.6,7],[10,2,9]]},
 {title:'钟楼卫队',group:[[4,.3,4],[7,3.9,6],[11,-2,9],[-11,-.5,7]]}
];
const finalSections=[
 {title:'破门亲卫',group:[[2,-.8,6],[5,3,7],[8,1,9]]},
 {title:'窃钟王',group:[[0,1.1,10]]}
];
const cityStage=()=>stage===3?sections:finalSections;
const mobCount=()=>stage>=3?cityStage().reduce((n,w)=>n+w.group.length,0):9;
enemies.push(woodsUnit(118,4,2.72,25,6.6,0,.72,1.12),woodsUnit(2320,14,3.89,48,2.68,154,.68,.97));
let hazards=[],nextBurn=0;
function rematchAvailable(){return !checkpoint?.duel&&!watching&&stage===4&&isVictory()&&phase==='play'&&settling>=.76}
function rematchCamp(){
 if(!rematchAvailable())return;
 cityCamp(4,false);
 checkpoint.rematch=true;
 armNote='章末演练　·　保留本章收藏，不再获得经验和残响'
}
function startCity(save){
 reset();field(save.destination);checkpoint=save;forestWave=1;
 Object.assign(p,{x:stage===4?-11.9:-13.6,y:1,level:save.level,xp:save.xp,
  owned:save.owned.slice(),promotion:save.promoted,echo:save.slots[0],second:save.slots[1],third:save.slots[2]});
 recalc();p.hp=heroStats.maxHealth;p.mp=heroStats.maxMana;
 foes=cityStage().flatMap(({group},i)=>group.map(a=>{
  const e=makeEnemy(a),boss=e.k===10;
  const scale=growing?(boss?1:stage===4?1.3:1.15):.72;
  e.hp=e.max=Math.round(e.max*scale);
  return Object.assign(e,{wave:i+1,side:false,enemyLevel:stage===3?9+i:boss?14:12,xp:stage===3?235:boss?2400:275})
 }));
 if(save.duel)startDuel(10);
 if(trip?.trial!==1)cue('Gate',.18)
}
function cityReinforcements(){
 if(waveWait||!foes.length||foes.some(canHit))return;
 if(trip&&watchCourt(false))return;
 if(stage===4&&trip?.witnessed&&expedition()){
  const king=foes.find(e=>e.k===10);
  if(king)standAtBell(king)
 }
 hazards=[];waveWait=2.2;
 for(const e of foes)if(!e.court&&e.wave===forestWave+1&&distance(e,p)<4){
  for(const x of [p.x<0?8:-8,-12,12,0]){
   const point={x,y:1};
   if(!blocked(x,1)&&distance(p,point)>4&&!foes.some(o=>o!==e&&distance(o,point)<.95)){
    e.x=x;e.y=1;break
   }
  }
 }
 announce(stage===4?'钟声停了。拿着钟槌的家伙在等你。':forestWave===1?'两侧有脚步声，别留在火里。':'守住通往钟楼的路！',2.2);cue('Gate',.15)
}
function cityTitle(){
 return waveWait?'增援　'+waveWait.toFixed(1)+' 秒':cityStage()[forestWave-1].title
}
function cityPursue(e,d,a,dt){
 const spec=enemies[e.k],flee=e.k===9&&d<2.5&&clear(e,p);
 if(flee&&!(e.nextFlee>t)){e.fleeEnd=t+.62;e.nextFlee=t+4}
 if(flee&&e.fleeEnd>t&&moveThrower(e,a+PI,2.8*dt,true))return;
 if(!e.routeAt||t>=e.routeAt){
  e.goal=clear(e,p,.29)?null:waypoint(e,p);e.routeAt=t+.2
 }
 const b=e.goal||p;
 moveThrower(e,atan2(b.y-e.y,b.x-e.x),dt*spec.moveSpeed*(e.slowUntil>t?.75/.85:1),false)
}
function cityEnemy(e,dt){
 if(e.k===10)return bossEnemy(e,dt);
 const spec=enemies[e.k],d=distance(e,p),a=atan2(p.y-e.y,p.x-e.x);
 e.hit=max(0,e.hit-dt);e.moving=false;
 if(e.wind){
  e.wind=max(0,e.wind-dt);
  if(!e.wind){
   e.fired=true;e.swingAt=t;e.routeAt=0;
   const damage=spec.attackDamage*(growing?1:.6);
   hazards.push({kind:'pot',source:e,x:e.lock.x,y:e.lock.y,ox:e.x,oy:e.y,age:0,duration:.42,damage});
   e.cd=1.12;e.cool=t+3.75;cue('Spear',.161,e,.79)
  }
  return
 }
 if(e.cd>0){e.cd=max(0,e.cd-dt);return}
 e.fired=false;
 if(d>spec.attackRange||!clear(e,p,.04)||d<2.5&&(!(e.nextFlee>t)||e.fleeEnd>t))return cityPursue(e,d,a,dt);
 if(e.cool>t||!admitAttack(e,1.14))return;
 e.intent='flask';e.wind=e.told=.72;e.dir=a;e.lock={x:p.x,y:p.y};cue('Chain',.095,e,1.15)
}
function cityHazards(dt){
 for(const h of hazards){
  h.age+=dt;
  if(h.age<0)continue;
  if(h.kind==='split'||h.kind==='spears'){
   if(h.age>=h.duration)finishBossZone(h);
   continue
  }
  const d=distance(h,p);
  if(h.kind==='pot'&&h.age>=h.duration){
   if(d<=1.33&&clear(h,p)&&clear({x:h.ox,y:h.oy},h))hurt(h.damage,9,h.source);
   Object.assign(h,{kind:'fire',age:0,duration:3.2,tick:.62});
   nextBurn=max(nextBurn,t+.55);cue('Fire',.24,h)
  }else if(h.kind==='fire'&&h.age>=h.tick){
   h.tick+=.62;
   if(t>=nextBurn&&d<=1.33&&clear(h,p)){hurt(h.damage*.38,9,h.source,true);nextBurn=t+.5}
  }else if(h.kind==='wave')stepWave(h)
 }
 hazards=hazards.filter(h=>h.age<h.duration)
}
function bellNote(power,pitch=147){
 return cue(pitch>250?'WatchReply':'BellWave',power*.405)
}
// Ground telegraphs always sample the same locked point and radius as the hit.
function cityMark(at,r,u,hot='#ffa05c'){
 const {x,y}=at;
 pool(x,y,r,r,hot+'6e');
 circle(x,y,r,hot+'aa',.028);
 circle(x,y,r*clamp(u,0,1),hot,.043);
 for(let i=0;i<4;i++)sparkle(x+r*cos(i*PI/2),y+r*sin(i*PI/2),.085,hot)
}
function cityWarning(e){
 if(e.k===10)return bossWarning(e);
 cityMark(e.lock,1.33,(1-e.wind/e.told)*.63)
}
function cityBody(e,flip){
 if(isChief(e))return drawBoss(e,flip);
 motionEnemy(e,flip)
}
function cityFloor(){
 bossGround();
 for(const h of hazards){
  const {x,y,age}=h,u=age/h.duration;
  if(age<0)continue;
  if(h.kind==='pot'){
   cityMark(h,1.33,.63+.37*u);
  }else if(h.kind==='fire'){
   g.save();g.globalAlpha=min(1,(1-u)*3);
   pool(x,y,1.48,1.45,'#cf3501d9');circle(x,y,1.33,'#ff7f36ca',.03);
   for(let i=0;i<23;i++){
    const a=i*2.4,d=1.23*Math.sqrt(i/23),cx=x+cos(a)*d,cy=y+sin(a)*d;
    const v=(age*1.57+i*.242)%1,dx=.095*sin(i+age*8);
    pool(cx,cy-.12,.38,.29,'#ff7116cc');
    g.fillStyle=i%2?'#ff9543':'#e85421';g.fillRect(cx-.075,cy-.37+.25*v,.14,.37-.25*v);
    g.fillStyle='#ffdc73';g.fillRect(cx-.03,cy-.21+.14*v,.085,.2-.14*v);
    g.fillRect(cx+dx,cy-.2-v*.53,.04,.06)
   }
   g.restore()
  }else if(h.kind==='wave')drawWave(h);
  else if(h.kind==='spears')drawSalvo(h.points,u);
  else if(h.kind==='split')drawCracks(h.lanes,u,true)
 }
 for(const f of fx)if(f.type==='dustRing')circle(f.x,f.y,f.r*(1-f.life/f.total),'#f2bd77',.09)
}
function cityEmbers(){
 for(const h of hazards)if(h.kind==='pot'){
  const u=h.age/h.duration,x=h.ox+(h.x-h.ox)*u,y=h.oy+(h.y-h.oy)*u;
  pool(x,y,.25,.11,'#00000099');g.save();g.translate(x,y-1.05*(1-u)-5.5*u*(1-u));g.rotate(8*u);
  pool(0,0,.41,.4,'#fc6618bb');g.fillStyle='#69301e';g.beginPath();g.arc(0,0,.126,0,PI*2);g.fill();g.strokeStyle='#ffa044';g.lineWidth=.027;g.stroke();
  line(0,-.1,0,-.23,'#e8bf79',.085);sparkle(0,-.25,.105,'#ffdc67');g.restore()
 }
 const film=phase==='telling'&&trip?.scene&&!trip.scene.ending;
 const age=film?trip.scene.age:0;
 // Combat time is paused while the torch flames and cinders still move.
 const clock=t+age;
 const draft=film?smoothBeat(age,tolls[2]-.81,tolls[2]-.12)*(1-smoothBeat(age,tolls[2],tolls[2]+1.61)):0;
 for(const [x,y] of stage===3?[[-7.9,-4.47],[7.54,-5.04],[-13.3,6.8],[11.6,6.9]]:[[-4.6,-4.47],[4.66,-4.38]]){
  pool(x-.4*draft,y,(1.3+.18*sin(clock*6+x))*(1-draft*.43),1.43-.46*draft,'#ff7b173f');
  for(let i=0;i<10;i++){
   const v=(clock*.57+i*.19)%1;
   g.fillStyle=i%2?'#ff9f55ad':'#f9ce8eca';
   g.fillRect(x+.32*sin(i*5+v*2)+.25*v+v*draft*Math.sign(trip?.scene?.king.x||1),y-v*(1.5-.58*draft),.027,.046)
  }
 }
}
