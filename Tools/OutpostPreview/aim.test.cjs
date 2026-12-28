// Reproduce the cold start in the screenshot as well as a held primary attack.
// Observe the actual page's canvas calls, including practice and replacement spells.
function check(){
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const hover=(x=771,y=316)=>c.onpointermove({clientX:x,clientY:y});
 const press=(button,x=600,y=360)=>c.onpointerdown({button,clientX:x,clientY:y});
 const edges=[],glows=[],inkDots=[],rawArc=g.arc,rawGrad=g.createRadialGradient,rawRect=g.fillRect;
 g.arc=(...a)=>{edges.push(a.slice(0,3));return rawArc(...a)};
 g.createRadialGradient=(...a)=>{glows.push(a);return rawGrad(...a)};
 g.fillRect=(...a)=>{inkDots.push(a);return rawRect(...a)};
 const clearLog=()=>{edges.length=glows.length=inkDots.length=0};
 function idle(label){
  clearLog();drawAim();
  assert.equal(edges.length,0,label+' hover circle');assert.equal(glows.length,0,label+' hover fill');
  if(started)assert(inkDots.length>0,label+' primary trajectory');
  pointerMark();assert.deepEqual(edges,[[mouse.x,mouse.y,2]],label+' crosshair');
  clearLog();playerFloor();
  // Dodge leaves a small sigil in local coordinates under the mage.
  assert(edges.every(([x,y,r])=>r===.56||p.stepFx&&x===0&&y===0&&r<.8),label+' floor preview')
 }
 boot();key('Digit3');key('Enter');render();hover();idle('spawn');
 for(const version of [0,1,2,3,4]){
  roundB=version;reset();render();hover();idle('mode '+version);started=true;
  p.mp=0;idle('no MP');p.mp=100;
  p.skillCD=.01;idle('cooldown');stepHero(1/60);assert.equal(p.skillCD,0);idle('ready again');
  press(0);stepHero(1/60);assert(p.wind||p.recover);idle('primary');
  press(2);assert(skillQueue);idle('queued behind primary');onmouseup({button:0});
 }
 roundB=4;
 const rot=rares.find(e=>e.id==='rot'),slow=rares.find(e=>e.id==='slow');
 for(const [rank,main,second,extra,radius,cost] of [
  [1,null,null,false,rules.burstRadius,rules.burstCost],[9,rot,null,false,2.3,30],
  [9,slow,null,false,2.5,25],[12,rot,slow,true,2.3,30],[12,rot,slow,false,2.5,25]
 ]){
  reset();p.level=rank;p.echo=main;p.second=second;render();hover(600,360);idle('spell ready');
  const mp=p.mp;
  if(extra)key('KeyQ');else press(2);
  assert(skillQueue);idle('waiting on next tick');
  stepHero(1/60);assert(p.cast>0);
  const {x,y}=p.lock;hover(450,269);clearLog();playerFloor();drawAim();
  assert(edges.some(a=>a[0]===x&&a[1]===y&&a[2]===radius),'fixed cast area');
  assert(edges.every(a=>a[2]===.56||a[0]===x&&a[1]===y),'area followed cursor');
  for(let n=0;n<60&&p.cast;n++)stepHero(1/60);
  assert.equal(stats.casts,1);assert(!p.lock);assert.equal(p.mp,mp-cost);
  idle('released');p.skillCD=p.sharedCD=p.extraCD=0;idle('off cooldown')
 }
 spar(6);render();hover(600,360);idle('practice');press(2);stepHero(1/60);assert(p.cast);
 key('Space');stepHero(1/60);assert(!p.cast&&!p.lock);idle('dash cancel');
 for(const who of [0,1]){
  selected=who;reset();render();hover();started=true;clearLog();drawAim();pointerMark();
  assert.deepEqual(edges,[[mouse.x,mouse.y,2]]);assert.equal(inkDots.length>0,who===1)
 }
}
require('./check-page.cjs')(require('./build.cjs'),check);
console.log('PASS mage hover, primary, mana, queued skill, right-click and Q curses, locked casts, dodge, practice and other classes');
