// Foot anchors use the world coordinates of the bronze lip in BellCourt.
// The first active combat frame reads the same actor and camera as the film.
const {steps:courtSteps,tolls,exit:riteExit}=courtCues;
const riteButtons={skip:[1098,2,170,44],sound:[944,2,150,44],replay:[818,2,124,44]};
const smoothBeat=(at,a,b)=>{const u=clamp((at-a)/(b-a),0,1);return u*u*(3-2*u)};
const between=(a,b,k)=>a+(b-a)*k;
function standAtBell(king){
 king.court=true;
 king.x=p.x>0?-2.66:2.66;
 king.y=-3.25
}
function faceAtBell(king){
 king.cd=.92;king.moving=false;
 king.dir=atan2(p.y-king.y,p.x-king.x);
 bossData(king)
}
function courtView(king){
 const top=min(p.y-1.66,king.y-2.5),base=max(p.y,king.y)+.22;
 // Keep both sets of feet and both heads clear of the HUD, including a
 // hero who killed the last guard at the other edge of the courtyard.
 const scale=clamp(min(1040/(abs(king.x-p.x)+1.7),480/(base-top)),40,61);
 const reach=524/scale;
 const px=clamp(p.x+clamp((king.x-p.x)*.24,-2.12,2.12),king.x-reach,king.x+reach);
 const py=clamp(p.y-.48,base-240/scale,top+240/scale);
 return [clamp(px,-16+640/scale,16-640/scale),clamp(py,-8+360/scale,8-360/scale),scale]
}
function watchCourt(ending,body=null){
 if(!trip||trip.trial||stage!==4||checkpoint?.duel||checkpoint?.rematch||!p.hp||!started||!expedition())return false;
 if(!ending&&(trip.witnessed||forestWave!==1||!foes.length||foes.some(canHit)))return false;
 if(phase==='reward')trip.afterPick={ending,body};
 else beginRite(ending,body);
 return true
}
function beginRite(ending,body=null){
 const king=ending?body:foes.find(e=>e.k===10);
 if(!king)return;
 positionCamera();
 const entry=[camX,camY,z];
 if(!ending)standAtBell(king);
 trip.scene={ending,king,age:0,entry};
 screenAt('telling');trip.afterPick=null;
 hazards=[];arrows=[];bolts=[];bursts=[];fx=[];floats=[];p.pending=[];p.spell=null;
 p.wind=p.dash=p.cast=p.skillPose=p.hit=p.stepWeight=p.recover=shake=waveWait=0;walk=p.moving=false;noticeEnd=0;
 p.vx=p.vy=0;p.facing=octant(atan2(king.y-p.y,king.x-p.x));accumulated=0;
 for(const sound of voices)sound.stop();
 if(ending){trip.record.finished=true;persistTrip()}
 else playCourtMix(trip.scene)
}
function stepRite(dt){
 const scene=trip.scene,prev=scene.age,at=scene.age=courtTime(scene,dt);
 const pass=s=>prev<s&&at>=s;
 p.idle+=at-prev;
 if(prev<1)fallen=fallen.filter(d=>t-d.at+at<.92);
 if(scene.ending){
  if(pass(.36))cue('Gate',.14);
  if(pass(5.14))bellNote(.21,384);
  if(at>=7.8)endRite();
  return
 }
 if(at>=riteExit)endRite()
}
function endRite(){
 const {king,ending,age}=trip.scene;
 if(age<riteExit)stopCourtMix(trip.scene);
 trip.scene=null;screenAt('play');clearInput();shake=0;fallen=[];
 if(ending){
  settling=1;recordRun();return
 }
 trip.witnessed=true;
 if(expedition())departureSave(4);
 forestWave=2;faceAtBell(king);
 p.facing=octant(atan2(king.y-p.y,king.x-p.x));aim=heading=atan2(king.y-p.y,king.x-p.x);
 frameDuel(2);started=!trip.trial;dirty=true;
 if(!trip.trial)announce('窃钟王 · 戈铎',1.4)
}
function riteCamera(){
 const {entry,age:a,ending,king}=trip.scene,steady=trip.record.reduced;
 const go=steady?1:smoothBeat(a,.35,ending?2.6:3.22);
 const out=ending?0:smoothBeat(a,14.08,riteExit-.04),focus=ending?smoothBeat(a,3.46,5.7):0;
 const [tx,ty,tz]=ending?entry:courtView(king),side=Math.sign(king.x);
 const approach=smoothBeat(a,2.55,6.63),hush=smoothBeat(a,9.73,11.92),answer=smoothBeat(a,11.93,12.72);
 const zoom=ending?82:78+28*approach+11*hush+5*answer;
 const cx=ending?between(king.x,0,focus):side*(steady?.84:3.14-2.44*approach+.28*answer);
 const cy=ending?between(king.y-1,1.44,focus):-4.31-.34*approach-.13*answer;
 z=between(between(entry[2],steady?76:zoom,go),tz,out);
 camX=between(between(entry[0],cx,go),tx,out);
 camY=between(between(entry[1],cy,go),ty,out);
 if(!steady&&!ending){
  // A little vertical compression at the boot. The bronze answers laterally.
  for(let i=0;i<courtSteps.length;i++){
   const s=a-courtSteps[i];
   if(s>=0&&s<.31)camY+=(.025+i*.005)*cos(s*42)*Math.exp(-s*11)
  }
  for(let i=0;i<2;i++){
   const s=a-tolls[i];
   if(s<0||s>.54)continue;
   const force=(1+i*.23)*Math.exp(-s*7.6);
   camX+=side*.091*force*cos(s*53);camY+=.063*force*cos(s*70-.6);
   z+=2.2*force
  }
 }
 camX=clamp(camX,-16+640/z,16-640/z);
 camY=clamp(camY,-8+360/z,8-360/z)
}
function crackReply(power){
 if(power<=0)return;
 g.save();g.globalAlpha=clamp(power,0,1);g.globalCompositeOperation='lighter';
 pool(.04,-5.28,1.24,1.84,'#911014ac');
 const scar=[[-.16,-4.87],[-.08,-4.99],[.014,-5.16],[.053,-5.29],[.186,-5.49],[.234,-5.63],[.157,-5.79]];
 inkTrail(scar,'#b5241b',.095);inkTrail(scar,'#ff976d',.024);
 inkTrail([[.053,-5.29],[-.11,-5.36],[-.22,-5.5]],'#d34634',.03);
 for(let j=0;j<21;j++){
  const u=(j*.218+trip.clock*.5)%1;g.fillStyle=j%2?'#f74f28':'#ffa36c';
  g.fillRect(.06+(j%2?-1:1)*u*.65,-4.85-1.53*u-.16*cos(j),.024,.034)
 }
 g.restore()
}
function kingStride(scene){
 const {age:a,king}=scene,side=Math.sign(king.x),flip=side<0;
 const {x,y}=king;
 const stop=courtSteps.at(-1);
 if(a<stop+.29)return {march:true,...marchAt(king,a)};
 if(a<tolls[0]-1.04)return {x,y,row:2,cell:0,flip};
 for(let k=0;k<2;k++){
  const d=a-tolls[k];
  if(d< -1.04||d>.65)continue;
  // Frame 3 is the raised mallet. Frame 2 brings its head to the bronze
  // rim, unlike the floor slam on frames 4–6. Hold through first contact.
  const cell=d<-.85?0:d<-.69?1:d<-.57?2:d<0?3:d<.176?2:d<.41?1:0;
  return {x,y,row:1,cell,flip}
 }
 const reply=a-tolls[2];
 if(reply>=.14&&reply<1.99){
  const cell=reply<.27?4:reply<.42?5:reply<1.22?6:reply<1.61?7:reply<1.8?5:4;
  return {x,y,row:2,cell,flip}
 }
 const cell=a>=14?idleLoop[Math.floor(8*t+abs(x)*1.7)%8]:idleLoop[Math.floor(a*4)%8];
 return {x,y,row:2,cell,flip}
}
function stoneFall(a,king){
 const side=Math.sign(king.x);
 // All landing points are fixed when the boots come down. Dust doesn't
 // travel with the next stride, and sampling a frame never advances the RNG.
 for(let i=0;i<courtSteps.length;i++){
  const d=a-courtSteps[i];
  if(d<0||d>.61)continue;
  const print=bootPrint(king,i),x=print.x-.083*side,y=print.y;
  g.save();g.globalAlpha=(1-d/.61)**2;
  pool(x,y,.35+.93*d,.07+.28*d,'#d4a3797b');
  for(let j=0;j<15;j++){
   const dir=2.4*j+.63*i,span=d*(.56+.24*(j%5)),v=d/(.22+.043*(j%6));
   const xx=x+cos(dir)*(.1+span),yy=y+span*sin(dir)*.42;
   const h=v<1?.69*v*(1-v):0;
   g.fillStyle='#120f15a1';g.fillRect(xx,yy,.031,.017);
   g.fillStyle=j%3?'#a58869':'#e7c39c';g.fillRect(xx,yy-h,.037,.023)
  }
  g.restore()
 }
}
function impactLight(age,side,front){
 for(let i=0;i<2;i++){
  const d=age-tolls[i];
  if(d<0||d>1.56)continue;
  const x=side*1.302,y=-4.57;
  g.save();
  if(!front){
   g.globalCompositeOperation='lighter';
   g.globalAlpha=Math.exp(-4.8*d);
   pool(x,y-.11,1.7,1.38,'#ffa450a6');
   const rim=[[.32,-4.791],[.66,-4.742],[.96,-4.687],[1.21,-4.587],[1.34,-4.473]].map(([u,v])=>[u*side,v]);
   inkTrail(rim,'#ef892d',.055);inkTrail(rim,'#ffe5a7',.02);
   pool(0,-5.24,2.75,2.34,'#b46c274d');
   pool(0,-3.36,3.37,1,'#ee843b77');
   for(const s of [-1,1])pool(s*4.63,-4.62,1.65,2.1,'#d25c194a')
  }else{
   g.globalAlpha=Math.exp(-8*d);g.globalCompositeOperation='lighter';
   pool(x,y,.67,.63,'#fff1c4');pool(x,y,.25,.24,'#fff0ba');
   // Short embers rebound down from the lip. Dust falls off the arch next.
   for(let j=0;j<28;j++){
    const f=d/(.18+.062*(j%7));if(f>1)continue;
    const dx=side*(cos(j*17)*1.98-.66),dy=.68+2.86*sin(j*37+i);
    const xx=x+d*dx,yy=y+d*dy+3.63*d*d;
    g.globalAlpha=1-f;line(xx,yy,xx+.027*dx,yy+.027*(dy+7.26*d),j%3?'#ffae4f':'#ffedbc',.012+j%3*.006)
   }
   for(let j=0;j<38;j++){
    const u=d-.06-.061*(j%7);if(u<0||u>1.06)continue;
    const xx=cos(j*12.9)*(1.46+.22*(j%9))+.12*sin(5*u+j);
    const yy=-6.99+.24*(j%5)+3.55*u*u;
    g.globalAlpha=.72*sin(u*PI/1.06);
    g.fillStyle=j%4?'#bc9a79':'#e2c29b';g.fillRect(xx,yy,.015+.008*(j%4),.018+.025*u)
   }
  }
  g.restore()
 }
}
function walkToBell(queue,scene){
 const {age:a,king}=scene,side=Math.sign(king.x);
 if(a<.32)return;
 const body=kingStride(scene),{x,y,row,cell,flip}=body;
 const lit=smoothBeat(a,1.92,4.83),reply=a-tolls[2];
 const power=smoothBeat(reply,.025,.39)*(.93+.07*cos(5*a))*(1-.74*smoothBeat(a,14.12,riteExit));
 if(power>0)crackReply(power);
 impactLight(a,side,false);
 queue.push([y,()=>{
  const shadow=1.2+.35*lit;
  g.save();
  g.globalAlpha=smoothBeat(a,.34,.79);
  pool(x,y,shadow,.35,'#070407f4');pool(x+.21*side,y+.085,1.82,.5,'#0a0609ce');
  // Shade only the silhouette, never the masonry behind a moving actor.
  if(lit<1)g.filter='brightness('+(.19+.81*lit)+')';
  if(body.march)paintMarch(body);
  else blit(pose('RegentMotion',row,cell),x,y,flip,officerScale(king.k));
  g.filter='none';
  if(power>0){
   g.globalAlpha=power;g.globalCompositeOperation='lighter';
   pool(x-side*.64,y-1.38,.99,1.28,'#ab30294b');
   pool(side*.27,-3.34,1.37,.45,'#a0232147')
  }
  g.restore();stoneFall(a,king);impactLight(a,side,true)
 }])
}
function riteActors(queue){
 const scene=trip.scene,{age:a,ending,king}=scene;
 if(ending){
  if(a>.85)queue.push([king.y,()=>{
   g.save();g.globalAlpha=1-smoothBeat(a,1.46,3.32);
   pool(king.x,king.y,1.12,.37,'#070608b3');blit(pose('RegentMotion',3,7),king.x,king.y,king.x<p.x,1.14);g.restore()
  }]);
  const moon=smoothBeat(a,3.72,5.84);
  if(moon>0){
   g.save();g.globalAlpha=moon;pool(0,1.53,3.2,1.02,'#0b1123df');pool(0,1.53,1.9,.8,'#a1303654');
   for(let j=-17;j<=17;j++){
    const v=j/18,w=.86*Math.sqrt(1-v*v),x=.076*sin(j*7+2*a);
    g.fillStyle=j%3?'#cc52448a':'#e366528a';
    g.fillRect(x-w,1.5+v*.47,2*w,.019)
   }
   for(let j=0;j<3;j++){
    g.save();g.translate(.12,1.61);g.scale(1,.34);const u=(a*.43+j/3)%1;
    g.globalAlpha=moon*(1-u)*.65;circle(0,0,.15+u*1.9,'#cf9777',.021);g.restore()
   }
   g.restore()
  }
  return
 }
 walkToBell(queue,scene)
}
function riteLetterbox(){
 const {age:a,ending}=trip.scene;
 g.save();c.style.cursor='pointer';
 const release=ending?0:smoothBeat(a,15.43,riteExit-.02);
 g.globalAlpha=1-release;
 const v=g.createRadialGradient(640,310,156,640,310,763);
 v.addColorStop(0,'transparent');v.addColorStop(1,'#05040add');g.fillStyle=v;g.fillRect(0,0,1280,720);
 shade(0,0,1280,136,'#08070ac9','#08070a00');shade(0,501,1280,219,'#08070a00','#08070a');
 g.fillStyle='#08070b';g.fillRect(0,0,1280,46);g.fillRect(0,674,1280,46);
 label(55,25,'暮 钟 庭 院',14,'#d2ad80','left','title');
 if(!ending)textAction(riteButtons.sound,'N　音效'+(enabled?'开':'关'));
 if(trip.trial===1)textAction(riteButtons.replay,'R　重播');
 textAction(riteButtons.skip,'Esc　跳过　›');
 const lines=ending?[[.68,4.42,'戈铎','我们……已经逃了很远了……'],[4.7,7.75,'','水面上，月亮红得像血。']]:
  [[.41,2.59,'','亲卫倒下后，院子里静了。'],
   ...(!enabled?[[2.71,5.68,'','沉重的脚步声越来越近。'],[tolls[0],8.17,'','第一声钟响。'],[tolls[1],10.46,'','第二声钟响。']]:[]),
   [tolls[2]+.08,13.54,'','山口传来一声回钟。'],[13.58,15.86,'窃钟王　·　戈铎','……你也听见了？']];
 for(const [from,to,who,words] of lines){
  if(a<from||a>to)continue;
  g.globalAlpha=min(1,(a-from)*5,(to-a)*5);g.shadowColor='#0a080c';g.shadowBlur=8;
  if(who){thinRule(392,567,116);thinRule(772,567,116);label(640,567,who,19,gold,'center','title')}
  label(640,616,words,who?30:24,ivory,'center','title')
 }
 g.restore()
}
