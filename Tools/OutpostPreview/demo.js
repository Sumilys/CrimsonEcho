const c=document.querySelector('canvas'),g=c.getContext('2d'),imgs=[...document.images],keys=new Set;
const {hypot,sin,cos,atan2,PI,abs,min,max}=Math,clamp=(n,l,h)=>min(h,max(l,n));
let p,foes,camX,camY,z,t=0,prev=0,paused,map,started,found,open,held,mouse,walk,slash,heading,shake,aim;
const campProps=[[-14,-4,3,2,0],[6,-5,4,2,2],[-7,4,3,2,1],[9,5,4,2,3],[14,-3,2,4,4],[17,4,2,3,5]];
let arrows,bursts,queued,buffer,practice,slow;
let props=campProps,terrain=footprints(props),showFeet=false;
function makeEnemy([x,y,k]){
 return {x,y,k,hp:enemies[k].maxHealth,max:enemies[k].maxHealth,side:x>0,hit:0,cd:0,wind:0,retreat:0,retry:0,stride:0,flank:y<0?-1:1}
}
function reset(){
 hazards=[];nextBurn=0;gateAt=-Infinity;
 if(stage)field(0);
 draft=null;watching=false;checkpoint=null;waveWait=0;forestWave=0;viaCamp=secondDraw=thirdDraw=false;
 resetCadence();for(const o of terrain)o.opacity=1;
 for(const voice of voices)voice.stop();
 floats=[];stats={time:0,hits:0,damage:0,crits:0};
 p={x:-18,y:0,vx:0,vy:0,hp:warrior.maxHealth,hit:0,dash:0,cd:0,wind:0,recover:0,cut:0};
 // 内庭由精英守门，短刀兵与萨满分守两翼。旧版仍使用场景初始位置。
 const court={1:[11,-1,0],3:[5,2,4],4:[10,-3,3],7:[4,3,0]};
 foes=spawn.map((s,i)=>makeEnemy(roundB>=3?court[i]||s:s));
 if(roundB>=4)foes[2].pair=foes[6].pair=true;
 practice=0;slow=false;arrows=[];bursts=[];queued=buffer=0;
 paused=map=started=found=open=held=walk=breakdown=false;slash=heading=shake=aim=0;mouse=null;keys.clear();
 heroInit();resetAnimation();if(trip)prepareEvidence()
}
reset();
function blocked(x,y,r=.28,height=0){
 if(stage)return abs(x)>15.45-r||y<(stage===4?-3.55:stage===3?-4.24:stage===2?-5.55:-4.55)+r||y>(stage===4?6.67:stage===3?5.85:stage===2?5.75:6.86)-r||terrain.some(o=>height<=o.height&&abs(x-o.x)<o.w/2+r&&abs(y-o.y)<o.h/2+r);
 return outpostBoundary(x,y,r)||barredOutpost(x,y,r)||terrain.some(o=>height<=o.height&&abs(x-o.x)<o.w/2+r&&abs(y-o.y)<o.h/2+r)
}
function clear(a,b,padding=0,height=0){
 let n=Math.ceil(hypot(b.x-a.x,b.y-a.y)*12);
 for(let i=0;i<=n;i++){
  let u=i/(n||1);
  if(blocked(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,padding,height))return false
 }
 return true
}
// 在障碍角点间找最短通路，给碰撞体留出空间。关门后不跨区寻路。
function makeCorners(){return terrain.flatMap(({x,y,w,h})=>[-1,1].flatMap(i=>[-1,1].map(j=>
 ({x:x+i*(w/2+.4),y:y+j*(h/2+.4)})))).concat(stage?[]:
 [-1,1].flatMap(x=>[-1,1].map(y=>({x:x*1.27,y:y*2.05}))),stage?[]:[{x:0,y:0}]);}
let corners=makeCorners();
let links,gateState;
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function waypoint(start,goal){
 if(!links||gateState!==open){
  gateState=open;
  links=corners.map(a=>corners.map(b=>clear(a,b,.28)?distance(a,b):Infinity))
 }
 const cost=corners.map(c=>clear(start,c,.28)?distance(start,c):Infinity);
 const first=corners.slice(),done=new Set();
 let best=Infinity,next=goal;
 while(done.size<corners.length){
  let i=-1;
  for(let j=0;j<cost.length;j++)if(!done.has(j)&&cost[j]<best&&(i<0||cost[j]<cost[i]))i=j;
  if(i===-1)break;
  done.add(i);
  const tail=distance(corners[i],goal);
  if(cost[i]+tail<best&&clear(corners[i],goal,.28)){best=cost[i]+tail;next=first[i]}
  for(let j=0;j<cost.length;j++){
   const step=cost[i]+links[i][j];
   if(step<cost[j]){cost[j]=step;first[j]=first[i]}
  }
 }
 return next
}
function move(o,x,y){
 if(!blocked(o.x+x,o.y))o.x+=x;
 if(!blocked(o.x,o.y+y))o.y+=y
}
function hurt(n,kind=0,attacker=null,ongoing=false){
 if(!p.hp)return;
 const source=stats.byEnemy[kind];
 if(p.dash){stats.avoided++;source.avoided++;return}
 n=weakenedDamage(n,attacker,ongoing)*lowGuard();
 const reduction=unyielding()?rules.warriorReduction:0;
 const amount=min(p.hp,n*100/(100+heroStats.defense)*max(.15,(1-heroStats.damageReduction)*(1-reduction)));
 source.hits++;source.damage+=amount;
 p.hp-=amount;stats.hits++;stats.damage+=amount;floating(p,amount);cue('Hurt',ongoing?.144:.304,null,kind===10?.84:1);p.hit=.19;shake=.13
}
function advanceArrow(b,dt){
 const dist=min(b.left,(b.spear?thrower:enemies[1]).projectileSpeed*dt),steps=Math.ceil(dist/.05);
 for(let i=0;i<steps;i++){
  b.x+=b.dx*dist/steps;b.y+=b.dy*dist/steps;
  if(blocked(b.x,b.y,.08,b.spear?.76:.68)){cue('Stone',.119,b);return false}
  if(hypot(b.x-p.x,b.y-p.y)<=.48){hurt(b.damage,b.spear?5:1,b.source);return false}
 }
 b.left-=dist;return b.left>0
}
function enemy(e,dt){
 if(e.frozenUntil>t){e.moving=false;e.hit=max(0,e.hit-dt);return}
 if(practice===6){e.hit=max(0,e.hit-dt);return}
 if(e.slowUntil>t)dt*=.85;
 if(e.k===8&&isChief(e))return bossEnemy(e,dt);
 if(e.k>=9){cityEnemy(e,dt);return}
 if(e.k===5){throwSpear(e,dt);return}
 const spec=enemies[e.k],bow=e.k===1,mage=e.k===3;
 const {attackRange:range,recoveryDuration:recovery,moveSpeed:speed}=spec;
 const damage=spec.attackDamage;
 const windup=windupFor(e.k);
 const dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy),a=atan2(dy,dx);
 e.moving=false;
 e.hit=max(0,e.hit-dt);e.retry=max(0,e.retry-dt);
 if(e.wind){
  e.wind=max(0,e.wind-dt);advanceStep(e);
  if(e.wind)return;
  e.cd=recovery;e.fired=true;e.swingAt=t;
  if(e.fault){chiefBlow(e,damage);return}
  if(bow){
   const dx=cos(e.dir),dy=sin(e.dir);
   cue('Shortbow',.192,e);
   arrows.push({x:e.x+spec.projectileSpawnOffset*dx,y:e.y+spec.projectileSpawnOffset*dy,dx,dy,left:spec.projectileMaxDistance,source:e,damage});
  }else if(mage){
   bursts.push({...e.lock,life:.32,radius:spec.areaRadius});cue('Burst',.257,e.lock);
   if(hypot(p.x-e.lock.x,p.y-e.lock.y)<=spec.areaRadius&&clear(e,e.lock)&&clear(e.lock,p))hurt(damage,e.k,e)
  }else resolveSwing(e,e.moveType?meleeShape(e):spec,damage);
  return
 }
 if(e.cd){
  e.cd=max(0,e.cd-dt);
  if(e.withdraw>0&&t-e.swingAt>.31){
   e.withdraw=max(0,e.withdraw-dt);
   moveThrower(e,e.dir+PI+.36*e.flank,3.8*dt,true)
  }
  return
 }
 if(roundB>=4&&[0,2,4].includes(e.k)&&closeChoice(e,d,a,dt))return;
 if(chiefIntent(e,d,a))return;
 if((bow||mage)&&d<spec.retreatTriggerDistance&&!e.retry){
  e.retreat=spec.retreatDuration;e.retry=e.retreat+spec.retreatCooldown
 }
 if(e.retreat){
  e.retreat=max(0,e.retreat-dt);
  if(d>=range*spec.preferredRangeFraction)e.retreat=0
 }
 if(roundB>=4&&bow&&!practice&&crossfireStep(e,d,a,dt))return;
 if(e.follow!=null){if(d<=range+.38&&cos(a-e.follow)>.6)e.cd=0;else e.cd=.5;e.follow=null;if(e.cd)return}
 if(!e.retreat&&d<=range+stepRange(e)-(stepRange(e)>1?.68:0)&&clear(e,p,bow?.08:0,bow?.68:0)){
  if(!admitAttack(e,windup))return;
  e.dir=a;e.moveType=null;
  if(stepRange(e)>1&&d>1.85){
   const lead=windup*.83;e.dir=atan2(dy+p.vy*lead,dx+p.vx*lead)
  }
  e.wind=windup;e.lock={x:p.x,y:p.y};
  if(e.k===6&&roundB>=4)e.bearing=e.dir;
  prepareStep(e,d);
  if(mage)e.chant=cue('Hex',.155,e);
  return
 }
 if(!stage&&d>spec.detectionRange)return;
 let v=(roundB&&e.k===0?3.2:speed)*dt*(e.slowUntil>t?.75/.85:1),dir=e.retreat?a+PI:a;
 if(!e.retreat){
  if(!e.routeAt||t>=e.routeAt||e.corner&&distance(e,e.corner)<.1){
   e.goal=approach(e,d);
   e.corner=clear(e,e.goal,.28)?null:waypoint(e,e.goal);
   e.routeAt=t+.26
  }
  const target=e.corner||e.goal;
  dir=atan2(target.y-e.y,target.x-e.x)
 }
 for(let turn of [0,.48,-.48,1,-1,1.53,-1.53]){
  let x=e.x+v*cos(dir+turn),y=e.y+v*sin(dir+turn);
  if(blocked(x,y)||foes.some(o=>o!==e&&canHit(o)&&hypot(o.x-x,o.y-y)<.66))continue;
  e.x=x;e.y=y;e.moving=true;e.stride+=v;e.bearing=dir+turn;return
 }
 e.retreat=0
}
function tick(dt){
 if(phase!=='play'||map||paused)return;
 advanceCosmetics(dt);
 if(!started||!p.hp||!foes.length){recordRun();return}
 stats.time+=dt;
 if(waveWait)stepReinforcements(dt);
 if(stage===2||stage===4)frameDuel(dt);
 bleedOut(dt);stepEchoes(dt);
 stepHero(dt);updateGait(dt);fadeScenery(dt);if(trip)followTrail();
 bolts=bolts.filter(b=>advanceBolt(b,dt));
 burning();finishKills();
 if(phase!=='play'||!foes.length){recordRun();return}
 arrows=arrows.filter(b=>advanceArrow(b,dt));
 if(hazards.length)cityHazards(dt);
 // When the front line is engaged, let the shaman claim the next available
 // cast slot. The mark remains fixed for the full original ritual.
 const shaman=roundB>=4&&!practice&&foes.some(o=>canHit(o)&&[0,2,4,6,7].includes(o.k)&&distance(o,p)<2.05)
  &&foes.find(o=>o.k===3&&canHit(o)&&!o.wind&&!o.cd&&distance(o,p)<=enemies[3].attackRange);
 if(shaman&&p.hp)enemy(shaman,dt);
 for(const e of foes)if(e!==shaman&&p.hp&&canHit(e))enemy(e,dt);
 recordRun()
}
function advanceCosmetics(dt){
 t+=dt;shake=max(0,shake-dt);
 floats=floats.filter(f=>(f.life-=dt)>0);
 bursts=bursts.filter(b=>(b.life-=dt)>0);
 fx=fx.filter(b=>(b.life-=dt)>0);
 if(fallen.length)fallen=fallen.filter(d=>t-d.at<.93)
}
function draw(i,r,x,y,w,h,flip=false){
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(imgs[i],...r,-w/2,-h/2,w,h);g.restore()
}
function pool(x,y,w,h,color){
 g.save();g.translate(x,y);g.scale(w,h);
 let a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,color);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
function arc(x,y,r,a,span,fill,stroke){
 g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a-span,a+span);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=.022;g.stroke()
}
function frameDuel(dt){
 const e=foes.find(o=>isChief(o)&&(canHit(o)||waveWait&&o.wave===forestWave+1));
 if(!e)return;
 const k=1-Math.exp(-dt*4.4);
 p.wide=(p.wide||0)+(1-(p.wide||0))*k;
 p.look=(p.look||0)+(clamp((e.x-p.x)*.2,-1.68,1.68)-(p.look||0))*k
}
function positionCamera(){
 const hw=stage?16:22,hh=hw/2;
 z=map?640/hw:practice===6?78:practice>=3?91:70-(p.wide||0)*(stage===2?5:9);
 const lead=practice===6?3.6:practice>=3?1.1:(p.look||0)*(stage===2?.32:1);
 camX=map?0:clamp(p.x+lead,-hw+640/z,hw-640/z);
 camY=map?0:clamp(p.y-(stage===2?1.16:0),-hh+360/z,hh-360/z);
 if(stage===4&&!map){
  const king=foes.find(e=>e.court&&(canHit(e)||waveWait));
  if(king)[camX,camY,z]=courtView(king)
 }
}
function render(){
 if(trip&&chapterPage())return;
 if(phase==='gallery'){c.style.cursor='pointer';drawGallery();return}
 if(phase==='choose'||phase==='camp'){c.style.cursor='pointer';phase==='camp'?drawCamp():drawSelection();return}
 c.style.cursor=phase==='reward'?'pointer':paused||map||!p.hp||!foes.length?'default':'none';
 const hw=stage?16:22,hh=hw/2;
 if(phase==='telling')riteCamera();else positionCamera();
 g.fillStyle='#100f13';g.fillRect(0,0,1280,720);g.save();g.translate(640+(trip?.record.reduced?0:shake*25*sin(t*103)),360);g.scale(z,z);g.translate(-camX,-camY);g.imageSmoothingEnabled=false;
 if(!stage||stage===2)g.imageSmoothingEnabled=true;
 g.drawImage(imgs[stage===4?courtArt:stage===3?streetArt:stage===2?groveArt:stage?7:0],-hw,-hh,2*hw,2*hh);
 if(!stage&&map){g.beginPath();g.rect(-hw,-hh,2*hw,2*hh);g.clip()}
 if(stage===2){
  if(map){g.beginPath();g.rect(-hw,-hh,2*hw,2*hh);g.clip()}
  woodlandFloor()
 }
 let queue=[];bodies(queue);
 function piece(x,y,w,h,i,base){
  let foot=base?base.y:y+h*.35;
  if(!stage&&i<9)outpostBase(base);
  else if(stage===2)woodlandBase(base);
  pool(x,foot,w*.68,base?base.h*.75:h*.3,'#080510dd');
  queue.push([foot,()=>{
   g.globalAlpha=base.opacity;
   if(base.paint)draw(...base.paint,x,y,w,h);
   else draw(i>=15?cityProps:!stage?rampartArt:i>=9?groveArt+1:1,!stage&&i<9?rampartRects[i]:P[i],x,y,w,h);
   g.globalAlpha=1
  }])
 }
 for(const o of terrain)piece(o.x,o.top+o.artHeight/2,o.artWidth,o.artHeight,o.id,o)
 if(!stage){
  outpostDressing();
  outpostWall(queue)
 }else{
  spawnMarks();
  if(waveWait)bossArrival(queue)
 }
 if(trip)traceFloor();
 if(stage>=2)cityFloor();
 if(phase==='telling')riteActors(queue);
 for(let e of foes){
  if(stage?!canHit(e):!map&&e.side&&!p.entered)continue;
  if(e.k===5){spearArt(e,queue);continue}
  let {x,y,k,wind}=e,h=[1.02,1.26,1.26,1.26,1.58,1.3,1.43,1.22,1.93,1.33,2.13][k];
  const spec=enemies[k],windup=windupFor(k),flip=spriteFacesRight(e);
  if(stage&&stage!==2)pool(x,y,.77,.26,'#080509ef');
  if(wind){
   if(k===8&&isChief(e))bossWarning(e);
   else if(k>=9)cityWarning(e);
   else if(e.fault)fissure(e);
   else if(k===3)rune(e.lock.x,e.lock.y,spec.areaRadius,1-wind/windup);
   else if(k===1)arc(x,y,spec.projectileMaxDistance,e.dir,spec.projectileWarningAngle*PI/360,colors.gold,'#ffe29c');
   else footWarning(e,e.moveType?meleeShape(e):spec)
  }
  queue.push([y,()=>{
   if(e.hit>.06)g.filter='brightness(1.56)';
   cityBody(e,flip);
   g.filter='none';
   if(!isChief(e)||map){
    g.fillStyle='#180e0c';g.fillRect(x-.4,y-h-.24,.8,.105);g.fillStyle='#c14639';g.fillRect(x-.375,y-h-.215,.75*e.hp/e.max,.055)
   }
   if(shielded(e)||guardWind(e)||e.brace?.triggered){
    const a=e.brace||guardWind(e)?e.dir:e.bearing,span=e.brace||guardWind(e)?combatRules.guardArc*PI/360:1.02;
    g.beginPath();g.arc(x,y,.56,a-span,a+span);g.strokeStyle='#bcd6ea';g.lineWidth=.038;g.stroke()
   }
   if(roundB>=4)drawCombatCue(e,h);
   if(e.rot)circle(x,y,.47,'#ce88fd',.032);
   if(e.slowUntil>t)circle(x,y,.54,'#96e6ff',.026);
   drawSeal(e,x,y-h-.42);
   if(trip)callingEffects(e,h);
   if(e.burn?.length)for(let i=0;i<3;i++)sparkle(x+.24*sin(2.1*i),y-.65*((t*2+i*.33)%1),.065,'#ff9b55')
  }])
 }
 for(let b of bursts)detonation(b);
 if(stage===2)forestCombatArt();
 if(trip)fieldMagic();
 if(phase!=='telling'){sealArt();playerFloor();drawAim()}
 if(stage&&stage!==2)pool(p.x,p.y,.74,.27,'#09060cef');
 else woodlandContacts();
 queue.push([p.y,()=>{
  g.save();if(p.hit>.09)g.filter='brightness(1.75) sepia(.6)';
  heroBody();
  g.restore();
  if(phase!=='telling')playerAura();
  if(job===0&&p.recover>p.rest*.35){
   let f=clamp((1-p.recover/p.rest)/.65,0,1);
   g.save();g.translate(p.x,p.y-.58+.26*f);g.rotate(p.cut);g.scale(1,.86);
   g.beginPath();g.arc(0,0,1.8,-.88,.1+.78*f);g.arc(0,0,1.68,.1+.78*f,-.88,true);
   g.fillStyle='rgba(255,238,194,'+(1-f)+')';g.fill();g.restore()
  }
 }]);
 queue.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
 drawShots();impacts();footEffects();
 if(showFeet)inspectFootprints();
 for(let b of arrows){
  if(b.spear){flyingSpear(b);continue}
  // The hit test follows the ground plane. Draw the shaft at bow height.
  pool(b.x,b.y,.38,.08,'#140d16aa');
  g.save();g.translate(b.x,b.y-.68);g.rotate(atan2(b.dy,b.dx));
  g.fillStyle='#ffeac24d';g.fillRect(-1.13,-.018,.65,.036);
  g.fillStyle='#311e15';g.fillRect(-.69,-.033,.73,.066);
  g.fillStyle='#ebbc79';g.fillRect(-.66,-.015,.69,.03);
  g.fillStyle='#f6e7ca';g.beginPath();g.moveTo(.06,0);g.lineTo(-.1,-.055);g.lineTo(-.07,0);g.lineTo(-.1,.055);g.fill();
  g.fillStyle='#d37052';g.beginPath();g.moveTo(-.48,0);g.lineTo(-.68,-.065);g.lineTo(-.64,0);g.lineTo(-.68,.065);g.fill();g.restore()
 }
 g.globalCompositeOperation='lighter';
 if(stage&&stage!==2)for(let [x,y] of [[3.84,-5.4],[9.4,-5.4]])pool(x,y,1.8+sin(t*9)*.1,1.6,'#ec72174f');
 g.globalCompositeOperation='source-over';
 if(!stage)outpostLighting();
 else if(stage>=3)cityEmbers();
 else if(stage===2)forestAtmosphere();
 else for(let i=0;i<64;i++){g.fillStyle=i%2?'#c46a32bb':'#b02d1bdd';g.fillRect((i*13+t*.7)%44-22,(i*7.7+t*.38)%22-11,.096,.054)}
 g.restore();
 if(phase==='telling'){riteLetterbox();return}
 indicators();hud();pointerMark()
}
function duel(k){
 reset();practice=k;
 let unit=foes.find(e=>e.k===k);
 unit.side=false;unit.x=-13.6;unit.y=0;
 foes=[unit];started=true;
}
function selectClass(i){
 if(i===selected)return;
 selected=i;chooseCue(i)
}
function enterStage(){reset();cue('Gate',.11);render()}
function changeMode(){
 if(practice>=3){roundB=roundB===4?3:4;spar(practice);return}
 roundB=(roundB+4)%5;if(phase!=='choose')retry()
}
let dirty=true,lastFrame=0,accumulated=0;
onkeydown=e=>{
 if(e.repeat)return;
 if(trip&&e.code!=='KeyN')startInterfaceAudio();
 if(isDraftKey(e.code))physical.add(e.code);
 dirty=true;
 if(trip&&chapterKey(e.code)){e.preventDefault();return}
 const digit=Number(e.code.slice(-1));
 if(phase==='gallery'){e.preventDefault();galleryKey(e.code);return}
 if(e.code==='KeyK'&&phase==='choose'){openGallery();return}
 if(e.code==='KeyN'){toggleSound();return}
 if(e.code==='KeyP'&&(phase==='choose'||phase==='camp')){spectate();return}
 if(watching){
  if(e.code==='KeyC'){toMenu();return}
  if(e.code==='KeyR'){retry();return}
  if(!['Escape','KeyF','KeyV'].includes(e.code))return
 }
 if(phase==='reward'){
  if(/^Digit[1-5]$/.test(e.code))draftAction(digit-1);
  if(e.code==='Enter'||e.code==='NumpadEnter')draftAction(5);
  return
 }
 if(phase==='camp'){
  if(e.code==='KeyC'){toMenu();return}
  if(checkpoint.destination){armoryKey(e.code);return}
  if(e.code==='Digit1'&&checkpoint.echo)checkpoint.wear=!checkpoint.wear;
  if(e.code==='Digit2'&&checkpoint.second)checkpoint.wear2=!checkpoint.wear2;
  if(e.code==='Enter')startKeep();
  return
 }
 if(e.code==='KeyT'){changeMode();return}
 if(e.code==='Enter'&&rematchAvailable()){rematchCamp();return}
 if(e.code==='Enter'&&canContinue()){continueStage();return}
 if(phase==='choose'){
  if(/^Digit[123]$/.test(e.code))selectClass(digit-1);
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')selectClass((selected+(e.code==='ArrowLeft'?2:1))%3);
  if(e.code==='KeyE'){spar();return}
  if(e.code==='Digit6'||e.code==='Digit7'){duelCamp(e.code==='Digit6'?8:10);return}
  if(['Digit4','Digit5','KeyL','KeyI'].includes(e.code)){cityCamp(['KeyL','Digit4'].includes(e.code)?3:4,true);return}
  if(e.code==='KeyJ'){forestCamp(true);return}
  if(e.code==='KeyB'){gateCamp(true);return}
  if(e.code==='KeyG')growing=!growing;
  if(e.code==='Enter'||e.code==='Space'){e.preventDefault();enterStage()}
  return
 }
 if(e.code==='KeyC'){toMenu();return}
 // E sits next to movement and 3–5 are also reward keys. A stray press
 // during combat must never replace a live run with a training drill.
 if(!stage&&(practice||paused||!started||!p.hp)){
  if(e.code==='KeyE'){spar(practice>=3?practice:undefined);return}
  if(/^Digit[3-6]$/.test(e.code)){spar(digit);return}
 }
 if(!stage&&(e.code==='Digit1'||e.code==='Digit2')){duel(digit===1?1:3);return}
 if(e.code==='KeyH')showFeet=!showFeet;
 if(e.code==='KeyF')slow=!slow;
 if(e.code==='KeyR'){retry();return}
 if(e.code==='KeyV'&&(paused||!p.hp||!foes.length)){breakdown=!breakdown;return}
 if(!p.hp||!foes.length)return;
 if(e.code==='Escape'){if(map)map=false;else paused=!paused;clearInput();return}
 if(e.code==='KeyM'&&!paused){map=!map;clearInput();return}
 if(paused||map)return;
 if(e.code==='KeyQ'&&job===2){requestCurse(true,e.shiftKey);return}
 if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code)){e.preventDefault();keys.add(e.code);if(e.code==='Space')queued=.1;started=true}
};
onkeyup=e=>{physical.delete(e.code);if(!watching)keys.delete(e.code)};
onblur=()=>{
 focused=false;syncScore();physical.clear();dirty=true;clearInput();
 stopCourtMix(trip?.scene);
 if(draft){draft.click=null;draft.armed=false;draft.quiet=0}
 if(started&&phase==='play'&&(!trip||foes.length&&p.hp))paused=true
};
onfocus=()=>{focused=true;dirty=true;prev=0;resumeCourtMix();syncScore()};
if(document.addEventListener)document.addEventListener('visibilitychange',()=>{
 syncScore();
 if(document.hidden)stopCourtMix(trip?.scene);
 else{prev=0;resumeCourtMix()}
});
c.oncontextmenu=e=>e.preventDefault();
c.onpointermove=e=>{if(watching)return;dirty=true;let r=c.getBoundingClientRect();mouse={x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}};
c.onpointerdown=e=>{
 if(watching)return;
 if(trip)startInterfaceAudio();
 physical.add('pointer'+e.button);c.onpointermove(e);
 if(trip&&chapterClick(e.button))return;
 if(phase==='gallery'){if(!e.button)clickGallery();return}
 if(phase==='camp'){if(!e.button)campClick();return}
 if(!e.button&&rematchAvailable()&&inside(482,567,316,50)){rematchCamp();return}
 if(!e.button&&canContinue()&&inside(482,567,316,50)){continueStage();return}
 if(phase==='choose'){
  if(e.button)return;
  for(let i=0;i<3;i++)if(inside(...jobRect(i)))selectClass(i);
  if(inside(...sparButton)){spar();return}
  if(inside(...galleryButton)){openGallery();return}
  if(inside(...watchButton)){spectate();return}
  if(inside(...duelRect(0))){duelCamp(8);return}
  if(inside(...duelRect(1))){duelCamp(10);return}
  if(inside(...roadButton)){cityCamp(3,true);return}
  if(inside(...bellButton)){cityCamp(4,true);return}
  if(inside(...forestButton)){forestCamp(true);return}
  if(inside(...gateButton)){gateCamp(true);return}
  if(inside(...modeRect))growing=!growing;
  if(inside(...modeSwitch))changeMode();
  if(inside(...startRect))enterStage();
  return
 }
 if(phase==='reward'){
  if(!e.button)draft.click=draftTarget();
  return
 }
 if(paused||map||!p.hp||!foes.length)return;
 if(e.button===2)requestSkill(null,e.shiftKey);
 if(!e.button){buffer=.15;held=started=true}
};
onpointerup=e=>{
 if(e&&Number.isFinite(e.clientX))c.onpointermove(e);
 released(e?.button||0)
};
onpointercancel=()=>{if(draft)draft.click=null;physical.clear();clearInput()};
// A mouse with LMB held sends a second mousedown, not a second pointerdown.
c.onmousedown=e=>{
 if(!watching&&e.button===2&&(e.buttons&1)){
  physical.add('pointer2');
  if(phase==='play'&&!paused&&!map)requestSkill(null,e.shiftKey)
 }
};
onmouseup=e=>{if(!watching){physical.delete('pointer'+e.button);if(!e.button)held=false}};
function loop(ms){
 // The same 60 Hz combat step as the balance runs, independent of display refresh.
 // A background tab never accumulates several seconds of attacks on return.
 const dt=prev?clamp((ms-prev)/1000,0,.1):0;prev=ms;
 if(trip)chapterStep(dt);
 const playing=()=>phase==='play'&&started&&p.hp>0&&foes.length&&!paused&&!map;
 if(phase==='gallery'&&focused&&gallery.playing){
  gallery.elapsed+=dt*gallery.speed;dirty=true
 }
 if(phase==='reward')updateDraft(dt);
 if(playing()){
  accumulated+=slow?dt*.3:dt;
  while(accumulated+1e-10>=1/60&&playing()){
   samplePositions();advanceFrame();accumulated-=1/60;dirty=true
  }
 }
 if(!playing()){accumulated=0;previousPositions.length=0;settleBattle(dt)}
 if((dirty||playing())&&ms-lastFrame>=1000/180-.5){
  if(playing())drawBetweenSteps(accumulated*60);else render();
  lastFrame=ms;dirty=false
 }
 requestAnimationFrame(loop)
}
