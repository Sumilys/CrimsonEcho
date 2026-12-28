// Independent factors rather than additions to the base class. Values not fixed by
// the design yet (long shot threshold and thermal shock potency) are isolated here.
const fieldTrials={far:5,shockDamage:.8,shockRadius:1.65,shockWindow:3};
const bloodLine=()=>p.hp<=heroStats.maxHealth*.2+1e-8;
function bleedOut(dt){
 if(!lockedTo('fury')||!started||p.hp<=0||!foes.length||map||paused||phase!=='play')return;
 dt=max(0,dt-p.buff);
 const floor=.1*heroStats.maxHealth;
 if(p.hp>floor)p.hp=max(floor,p.hp-heroStats.maxHealth*.01*dt)
}
function lowGuard(){
 if(job!==0||!bloodLine())return 1;
 return (equipped('will')?.7:1)*(lockedTo('fury')?.9:1)
}
function stealRate(normal){
 if(artActive(arts.fury))normal+=p.hp<=.3*heroStats.maxHealth?.2:.12;
 return min(.5,normal+(job===0&&bloodLine()?((equipped('pact')?.2:0)+(lockedTo('fury')?.1:0)):0))
}
function rhythm(base){
 if(lockedTo('fury'))return min(heroStats.attackSpeedCap,base*(artActive(arts.fury)?1.25:1)*(1+.3*(1-p.hp/heroStats.maxHealth)**2));
 return lockedTo('stars')?base/1.1:base
}
function quarryStacks(e){
 return echoRank('quarry')&&p.prey===e&&e.tagUntil>t?e.marks:0
}
function markQuarry(e){
 const rank=echoRank('quarry');
 if(!rank||e.hp<=0)return;
 if(p.prey!==e&&p.prey){p.prey.marks=0;p.prey.tagUntil=0}
 p.prey=e;e.marks=min(3+rank,quarryStacks(e)+1);e.tagUntil=t+4+rank
}
function arrowImpact(b,e,bonus,primary){
 const range=distance(e,b.origin),main=primary&&!b.mage,wasMarked=quarryStacks(e);
 const star=main&&b.star;
 const far=star&&range>=fieldTrials.far;
 const crit=b.crit||!!(far&&b.roll<min(.75,b.chance+.1));
 const raw=b.power*bonus*(star?1.15:1)*(crit&&!b.crit?b.multi:1);
 const armor=star&&wasMarked>=3+echoRank('quarry')?.9:1;
 const guard=guardBolt(e,b);
 strike(e,raw*guard,crit,false,armor);
 if(primary){
  stats.connected++;
  if(main)markQuarry(e);
  if(b.mage&&e.hp>0)markWeak(e)
 }
 cue(guard<1?'Guard':b.mage?'ArcHit':b.blade?'Contact':'Shaft',guard<1?.221:crit?.238:.181,e,crit?.892:1)
}
// One correction, measured from the launch vector. No frame-by-frame cumulative turn.
function guideArrow(b){
 let best=null,score=Infinity;
 for(const e of foes){
  if(!canHit(e))continue;
  const v=distance(e,b);
  if(v>1.5||v<.01||v>b.limit-b.travel+.48)continue;
  const dx=(e.x-b.x)/v,dy=(e.y-b.y)/v;
  if(dx*b.dx+dy*b.dy<cos(35*PI/180)||!clear(b,e,rules.projectileRadius,.73))continue;
  const weight=v-(quarryStacks(e)?2:0);
  if(weight<score){score=weight;best={dx,dy}}
 }
 if(best){b.dx=best.dx;b.dy=best.dy;b.steered=true}
}
function takeWindStack(){
 const rank=echoRank('string');
 if(!rank)return;
 p.haste=min(4+rank,(p.hasteUntil>t?p.haste:0)+1);p.hasteUntil=t+1+rank
}
function manaPrice(spell,previous=p.lastSchool){
 const cost=spellInfo(spell).cost;
 return isElement(spell)&&lockedTo('elements')&&previous&&previous!==spell.id?cost*.9:cost
}
function beginElement(spell,target){
 // Only aim the direction of the fireball. The first swept collision decides
 // where it bursts. The nova follows the caster all the way to release.
 const dir=distance(target,p)<.01?aim:atan2(target.y-p.y,target.x-p.x);
 p.cut=dir;p.cast=spellInfo(spell).wind;
 p.lock=spell.id==='frost'?{x:p.x,y:p.y}:{x:p.x+cos(dir)*7,y:p.y+sin(dir)*7}
}
function unleash(spell,extra,payment){
 if(!castBudget(payment,true)){announce('施法中断　未消耗魔力');return}
 const spec=spellInfo(spell),power=currentPower()*(lockedTo('elements')?1.15:1)*(payment.mode==='boost'?1.25:1);
 const chain=equipped('accord')&&p.lastSchool&&p.lastSchool!==spell.id&&!(p.shockReady>t);
 p.lastSchool=spell.id;p.sharedCD=.35;
 p[extra?'extraCD':'skillCD']=spec.cd*heroStats.cooldown/profile.cooldown;
 p.skillPose=p.recover=rules.burstRecovery;stats.casts++;
 if(spell.id==='fireball'){
  bolts.push({fire:true,power,chain:!!chain,x:p.x,y:p.y,dx:cos(p.cut),dy:sin(p.cut),speed:12,travel:0,limit:7});
  cue('Bolt',.202,null,.735)
 }else{
  pulseElement(p,power,false,chain);cue('Frost',.264)
 }
}
function pulseElement(center,power,fire,chain){
 const r=fire?1.6:3;
 let react=null;
 effect(fire?'fireBloom':'winter',center,fire?.48:.57,{r});
 if(fire)cue('Fire',.277,center);
 for(const e of foes){
  if(!canHit(e)||distance(e,center)>r||!clear(center,e,0,fire?.73:0))continue;
  const previous=fire?e.coldUntil:e.heatUntil;
  if(chain&&!react&&previous>t&&!(p.shockReady>t))react={x:e.x,y:e.y};
  stats.skillsHit++;
  strike(e,power*(fire?2.2:1.2));
  if(e.hp<=0)continue;
  if(fire){
   e.heatUntil=t+fieldTrials.shockWindow;
   e.burn=[{power:power*.2,next:t+1,count:3}]
  }else{
   e.coldUntil=t+fieldTrials.shockWindow;
   if(!isChief(e)){
    e.frozenUntil=t+(e.k===4?.75:1.5);
    e.moving=false
   }
  }
 }
 if(!react)return;
 p.shockReady=t+8*(lockedTo('elements')?.85:1);
 effect('rupture',react,.56,{r:fieldTrials.shockRadius});cue('Rubble',.207,react,1.31);
 floatingWord(react,'热裂','#ffcc8f');
 for(const e of foes){
  if(!canHit(e)||distance(e,react)>fieldTrials.shockRadius||!clear(react,e))continue;
  e.frozenUntil=e.coldUntil=e.heatUntil=0;
  strike(e,power*fieldTrials.shockDamage)
 }
}
function floatingWord(at,label,color){
 floats.push({x:at.x-.34,y:at.y-1.46,label,color,life:.75})
}
function advanceFlame(b,dt){
 const dist=min(b.limit-b.travel,b.speed*dt),n=max(1,Math.ceil(dist/.04));
 for(let i=0;i<n;i++){
  const x=b.x+dist/n*b.dx,y=b.y+dist/n*b.dy;
  if(blocked(x,y,rules.projectileRadius,.73)){pulseElement(b,b.power,true,b.chain);return false}
  b.x=x;b.y=y;b.travel+=dist/n;
  if(foes.some(e=>canHit(e)&&distance(e,b)<=.48&&clear(b,e,0,.73))){
   pulseElement(b,b.power,true,b.chain);return false
  }
 }
 // A missed projectile leaves the field without hitting an arbitrary ground target.
 if(b.travel>=b.limit-1e-7){effect('wall',b,.19);return false}
 return true
}
function paintFlame(){
 pool(-.22,0,.66,.39,'#d73505e9');pool(-.07,0,.31,.26,'#ff9b19');
 for(let i=0;i<12;i++){
  const v=(t*2.7+i*.24)%1,s=.19*(1-v);
  g.fillStyle=i%2?'#ffb040':'#ec561f';g.fillRect(-v*.87,sin(8*v+i)*.14-s*.4,s,s*.87)
 }
 sparkle(.02,0,.206,'#fff3a2')
}
function fieldMagic(){
 for(const f of fx){
  if(!['fireBloom','winter','rupture'].includes(f.type))continue;
  const u=1-f.life/f.total,ice=f.type==='winter',reaction=f.type==='rupture';
  const {x,y,r}=f;
  g.save();g.translate(x,y);g.globalAlpha=(1-u)**.75;
  const bright=ice?'#b2f1ff':'#ffc67e';
  pool(0,0,r*1.24,r*1.26,ice?'#358edeac':'#ed540eac');
  circle(0,0,r*(1-(1-u)**4),bright,.033);
  for(let j=0;j<24;j++){
   const a=j*PI/12,v=(1-(1-u)**3)*(j%2?.88:.98),d=r*v;
   const dx=cos(a)*d,dy=sin(a)*d;
   if(ice||reaction&&j%2){
    line(dx*.63,dy*.63,dx,dy,'#5dadec',.057);line(dx*.7,dy*.7,dx,dy,'#e0fbff',.025);
    for(const side of [-1,1])line(dx*.82,dy*.82,dx*.74-.069*dy*side,dy*.74+.069*dx*side,'#c6faff',.037)
   }else{
    line(dx*.27,dy*.27,dx*.88,dy*.88-.21,'#f47718',.069);line(dx*.39,dy*.39,dx*.86,dy*.86-.27,'#ffcf6e',.04)
   }
   if(!(j%3))sparkle(dx,dy,.104,bright)
  }
  g.restore()
 }
}
function callingEffects(e,height){
 const m=quarryStacks(e),x=e.x,y=e.y;
 if(m){
  const n=3+echoRank('quarry'),c=m===n?'#fff2b2':'#edae57',h=y-height-.48;
  for(let j=0;j<n;j++){
   const cx=x+(j-(n-1)*.5)*.158;
   sparkle(cx,h,.082,'#21141a');sparkle(cx,h,.055,j<m?c:'#675148')
  }
  if(m===n)circle(x,h,.49,c,.021,.3,PI-.3)
 }
 if(e.frozenUntil>t){
  pool(x,y-.55,.88,1.12,'#5ccfffbc');
  for(let j=-2;j<=2;j++){
   const cx=x+.19*j,h=.39+.45*abs(sin(j+1.75));g.beginPath();
   g.moveTo(cx-.14,y);g.lineTo(cx+.047*j,y-h);g.lineTo(cx+.089,y-.21);g.lineTo(cx+.05,y+.044);g.closePath();
   g.fillStyle='#619fd7c0';g.fill();g.strokeStyle='#c2fbff';g.lineWidth=.018;g.stroke()
  }
 }else if(e.coldUntil>t&&equipped('accord'))sparkle(x+.35,y-.72,.1,'#88dfff')
}
function callingHud(){
 if(!p.promotion)return;
 const fury=lockedTo('fury'),hunter=lockedTo('stars'),caster=lockedTo('elements');
 let s;
 if(fury)s='永燃之血　攻速 +'+Math.round(30*(1-p.hp/heroStats.maxHealth)**2)+'%'+(bloodLine()?'　血战':'');
 if(artActive(arts.fury))s='停流血　·　吸血 '+Math.round(stealRate(heroStats.lifeSteal)*100)+'%　·　免击退';
 if(hunter)s=quarryStacks(p.prey||{})?'猎物印记　'+quarryStacks(p.prey)+' 层':'致命凝视　5 米起远射';
 if(caster&&p.lastSchool)s=(p.lastSchool==='frost'?'下一发火球':'下次寒霜')+'　耗魔 −10%';
 if(!s)return;
 const y=caster?230:mobility()?198:157;
 g.save();g.globalAlpha=panelOpacity(17,y,251,34);plate(17,y,251,34);label(142,y+17,s,14,identities[job].accent);g.restore()
}
