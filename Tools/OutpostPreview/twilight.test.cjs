// Check the same sprite indices, HUD and camera math embedded in the standalone page.
function check(){
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const near=(a,b)=>assert(abs(a-b)<1e-5,a+' vs '+b);
 const step=()=>tick(1/60);
 growing=true;
 Math.random=()=>.61;
 assert.deepEqual(imgs.slice(groveArt,groveArt+3).map(i=>[i.width,i.height]),[[1774,887],[1536,1024],[1536,1024]]);
 for(const who of [0,1,2]){
  toMenu();key('Digit'+(who+1));key('KeyJ');
  assert.equal(phase,'reward');pickEcho(0);pickEcho(0);assert.equal(phase,'camp');
  render();key('Enter');render();
  assert.equal(stage,2);assert.equal(forestDusk(),0);assert.equal(terrain.length,6);
  assert.deepEqual(terrain.map(a=>a.name),['破车','石祠','倒木','老树桩','骨旗','木拒马']);
  for(const a of terrain){
   assert(blocked(a.x,a.y,.01,0));assert.equal(blocked(a.x,a.y,.01,.76),a.id!==12);
   assert(a.top<a.y&&a.top+a.artHeight>a.y)
  }
  started=true;
  const [cart,shrine]=terrain;
  for(const a of [cart,shrine]){
   p.x=a.x;p.y=a.y-.91;fadeScenery(.3);near(a.opacity,.37);render();
   p.x=0;p.y=0;fadeScenery(.3);near(a.opacity,1)
  }
  key('KeyM');render();near(z,40);near(camX,0);near(camY,0);
  key('KeyH');assert(showFeet);render();key('KeyH');key('KeyM');assert(!showFeet&&!map);
  for(const x of [-14.3,0,14])for(const y of [-5.1,0,5.25]){
   p.x=x;p.y=y;render();
   assert(abs(camX)+640/z<=16.00001&&abs(camY)+360/z<=8.00001)
  }
  p.x=13.6;p.y=-4.9;render();assert(panelOpacity(1032,119,230,48)<.5);
  assert.equal(panelOpacity(1032,15,230,44),1);
  waveWait=2.2;near(forestDusk(),0);waveWait=1.1;near(forestDusk(),.25);
  forestWave=2;waveWait=0;near(forestDusk(),.5);forestWave=3;near(forestDusk(),1);
  toMenu();key('Digit'+(who+1));key('Digit6');render();key('Enter');render();
  assert.equal(job,who);assert.equal(foes.length,1);assert.equal(forestDusk(),1);
  const chief=foes[0];assert.equal(chief.k,8);
  near(distance(p,chief),6.25);assert(p.x<chief.x&&p.y>chief.y);
  assert(!blocked(p.x,p.y)&&!blocked(chief.x,chief.y));
  started=true;
  for(let n=0;n<95&&!chief.wind;n++)step();
  assert.equal(chief.intent,'chase');assert(chief.wind>0);
  render();
  // Repeated paints cannot spend any draw rolls, move actors or allocate more surfaces.
  const state=()=>JSON.stringify([p,foes,t,waveWait,terrain,arrows]);
  const before=state(),count=surfaceCount(),rng=Math.random;
  Math.random=()=>{throw Error('render consumed gameplay RNG')};
  render();render();Math.random=rng;
  assert.equal(surfaceCount(),count);assert.equal(state(),before);
  key('KeyR');assert.equal(stage,2);assert.equal(checkpoint.duel,8);
  near(distance(p,foes[0]),6.25);near(forestDusk(),1)
 }
 for(const id of [groveArt,groveArt+1,groveArt+2])assert(seen.has(id));
 assert.equal(leafPatches.length,3);
 assert(forestMasks.size>10);
}
require('./check-page.cjs')(require('./build.cjs'),check);
console.log('PASS forest layers, three classes, cover heights, camera bounds, charge, restart, cache and render purity');
