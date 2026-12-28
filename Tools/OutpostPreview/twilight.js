// Forest lighting is sampled from the simulation clock. Rendering never consumes combat RNG.
// Plants without collision stay outside the arena, or are shallow ground cover.
const foliageRects=[
 [17,62,481,418],[521,49,491,333],[1041,58,476,404],
 [16,600,482,328],[521,632,495,270],[1041,610,478,314]
];
function plant(n,x,bottom,w,flip=false,alpha=1,tilt=0){
 const r=foliageRects[n],h=w*r[3]/r[2];
 g.save();g.globalAlpha*=alpha;
 if(tilt){
  // A bough turns about its attachment to the trunk, keeping the joint stationary.
  const x0=x+(n===1?-1:1)*w*.5,y0=bottom-h*.86;
  g.translate(x0,y0);g.rotate(tilt);g.translate(-x0,-y0)
 }
 draw(groveArt+2,r,x,bottom-h/2,w,h,flip);g.restore()
}
const treeLine=[
 [0,-12.52,-3.42,6.86,true],[0,-3.98,-3.9,5.76],[0,6.9,-3.89,6.15,true],[0,15.75,-4.04,5.9],
 [4,-15.17,-2.79,2.56],[5,-9.28,-3.57,2.55],[4,-7.1,-4.32,2.9,true],
 [4,-4.84,-3.14,3.2],[5,-2.27,-3.23,1.78,true],[5,.57,-4.33,2.96],
 [4,5.52,-3.44,2.56,true],[5,9.22,-3.25,2.76,true],[4,12.67,-4.22,3.5],[5,15.26,-2.83,2.24],
 [3,-14.8,7.25,6.2,true],[3,14.98,7.35,6.6],
 [4,-11.3,5.83,2.6],[5,-8.7,5.76,3.4],[4,-6.8,5.96,2.85,true],
 [4,-4.3,6.53,2.8,true],[5,.25,6.38,3.4],[5,5.14,5.75,2.91,true],
 [5,8.3,6.31,2],[4,10.75,6.38,3.14,true],
 [4,-15.65,2.42,2.88,true],[5,-14.97,3.13,2.06],[5,15.45,3.47,3.07],
 [5,-6.29,5.24,2.4,true],[4,-4.73,5.4,2.16],[4,2.62,5.13,2.64,true]
];
// Match the colour and shape of the existing litter by sampling the forest floor itself.
// Feather an irregular rim once per patch. These are flat leaves without a collision body.
const leafPatches=[];
function woodlandLitter(){
 if(typeof document.createElement!=='function')return;
 if(!leafPatches.length)for(const [x,y,w,h] of [[387,198,124,62],[280,736,123,66],[1347,647,144,76]]){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const q=canvas.getContext('2d');
  q.drawImage(imgs[groveArt],x,y,w,h,0,0,w,h);
  q.translate(w/2,h/2);q.scale(w/2,h/2);
  const gradient=q.createRadialGradient(0,0,.33,0,0,1);
  gradient.addColorStop(0,'#000');gradient.addColorStop(1,'transparent');
  q.globalCompositeOperation='destination-in';q.fillStyle=gradient;q.fillRect(-1,-1,2,2);
  leafPatches.push(canvas)
 }
 for(const [i,x,y,w,flip] of [[0,-10.72,-2.68,1.92],[1,-9.49,-2.82,1.62,true],[2,-11.86,-2.48,2.46],
  [0,-8.15,2.27,1.71,true],[1,-5.62,3.44,2.12],[2,-4.6,3.37,1.89],[1,-3.51,3.95,1.99,true],
  [1,-14.06,2.93,1.89],[0,-5.73,-3.26,1.91],[1,2.32,-4.27,2.32,true],[2,6.69,-2.65,2.24],
  [1,2.8,4.58,1.73],[2,5.77,3.85,2.44,true],[0,10.03,2.25,1.91,true],[1,13.28,2.28,2.18]]){
  const a=leafPatches[i],h=w*a.height/a.width;
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.globalAlpha=.85;
  g.drawImage(a,-w/2,-h/2,w,h);g.restore()
 }
}
function forestCampView(){
 // The actual glade is visible through the camp panels, with the same landmarks.
 g.save();g.translate(640,360);g.scale(49,49);
 g.drawImage(imgs[groveArt],-16,-8,32,16);
 woodlandLitter();
 for(const a of treeLine)plant(...a);
 for(const o of footprints(groveProps)){
  pool(o.x,o.y,o.artWidth*.64,.6,'#090812cc');
  draw(groveArt+1,P[o.id],o.x,o.top+o.artHeight*.5,o.artWidth,o.artHeight)
 }
 plant(1,-10,-3.03,7);plant(2,9.96,-3.19,6.61);
 g.restore()
}
function forestDusk(){
 // A brief dimming between waves, continuous across the original transition.
 if(checkpoint?.duel)return 1;
 const u=waveWait?clamp(1-waveWait/2.2,0,1):0;
 return clamp((forestWave-1+u*u*(3-2*u))*.5,0,1)
}
function woodlandFloor(){
 const dusk=forestDusk();
 g.save();
 woodlandLitter();
 for(const a of treeLine)plant(...a);
 // Warmth is concentrated around the old entrance. The ground remains readable in shade.
 pool(-10.5,-2.22,10.8,6.2,'rgba(238,189,117,'+(.123-.067*dusk)+')');
 pool(-11.16,-4.35,4.2,3.4,'rgba(255,218,145,'+(.175-.098*dusk)+')');
 pool(7.8,-2.3,9,5.7,'#4c71911f');
 pool(-1.8,.44,14.2,6.9,'rgba(140,135,142,'+(.102-.032*dusk)+')');
 g.fillStyle='rgba(12,50,65,'+(.072+.055*dusk)+')';g.fillRect(-16,-8,32,16);
 if(!map){
  // Shadows cast by the canopy share its sway, independent of the camera.
  for(const [n,x,y,w] of [[1,-12,-1.8,7.5],[2,-4.5,-3.9,5.6],[2,9,-2.9,7.2]]){
   const r=foliageRects[n];
   const mask=shadowMask(groveArt+2,...r);
   if(!mask)continue;
   g.save();g.globalAlpha=.125-.048*dusk;
   g.translate(x,y);g.rotate(-.22+.022*sin(t*.46+x));
   g.drawImage(mask,-w/2,-w*.22,w,w*.57);g.restore()
  }
 }
 g.restore()
}
function woodlandBase(o){
 const {id,x,y,artWidth:w,artHeight:h,top,opacity}=o;
 pool(x,y,w,.82,'#182329be');
 if(id===10){
  plant(5,x-1.44,y+.37,2.75,true,.94);
  plant(4,x-2.58,y+.2,1.9,false,.88);
  plant(4,x+1.18,y+.44,1.89);
 }
 if(id===9||id===11||id===14)plant(4,x-w*.42,y+.11,1.76,id===11,.92);
 if(id!==10)plant(5,x+w*.44,y+.15,id===12?1.96:1.58,id===9,.92);
 const mask=o.paint?shadowMask(o.paint[0],...o.paint[1]):shadowMask(groveArt+1,...P[id]);
 if(mask){
  g.save();g.globalAlpha=.41*opacity;
  g.transform(.97,0,-.45,-.26,x,y);
  g.drawImage(mask,-w/2,top-y,w,h);g.restore()
 }
 if(id===10||id===14){
  const warm=.18+.03*sin(t*3.6+x)+.02*sin(t*9.7);
  pool(x,y,w*.78,.85,'rgba(246,139,54,'+warm+')')
 }
}
// Small cached, single-colour projections use the same feet and frame as each live sprite.
// Headless logic tests have no DOM surfaces and still paint the cheap contact shadow.
const forestMasks=new Map();
function shadowMask(index,x,y,w,h){
 if(map||typeof document.createElement!=='function')return null;
 const key=[index,x,y,w,h].join('.');
 if(forestMasks.has(key))return forestMasks.get(key);
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil(w*.45);canvas.height=Math.ceil(h*.45);
 const q=canvas.getContext('2d');
 q.drawImage(imgs[index],x,y,w,h,0,0,canvas.width,canvas.height);
 q.globalCompositeOperation='source-in';q.fillStyle='#080913';
 q.fillRect(0,0,canvas.width,canvas.height);
 forestMasks.set(key,canvas);return canvas
}
function woodlandShade(actor,cell,flip,scale,broad){
 const {x,y}=actor,k=scale/cell.ppu;
 const mask=cell.live?projectedStride(cell):shadowMask(cell.image,cell.x,cell.y,cell.w,cell.h);
 if(mask){
  g.save();g.globalAlpha=.27;
  g.transform(flip?-.91:.91,0,-.29,-.17,x,y);
  g.drawImage(mask,-cell.px*k,-cell.py*k,cell.w*k,cell.h*k);g.restore()
 }
 pool(x+.06,y+.02,broad,.22,'#080810a9');
 pool(x,y+.012,broad*.75,.12,'#050508c9')
}
function woodlandContacts(){
 const [frame,flip]=heroPose();
 woodlandShade(p,frame,flip,1,.76);
 for(const e of foes)if(canHit(e)||(!stage&&map&&e.hp>0)){
  const boss=isChief(e),turned=spriteFacesRight(e);
  woodlandShade(e,boss?bossPose(e):enemyPose(e),turned,e.k===4?1.25:officerScale(e.k),boss?1.04:.73)
 }
}
function forestAtmosphere(){
 if(map||showFeet)return;
 // Limit foreground leaves to the outside of the frame and ease off near an actor.
 const left=camX-640/z,right=camX+640/z,top=camY-360/z,bottom=camY+360/z;
 function edge(n,x,y,w,flip,alpha,a=0){
  const h=w*foliageRects[n][3]/foliageRects[n][2];
  function clear(o,low,above,margin){
   const d=max(abs(o.x-x)-w*.48-margin,y-h-o.y-margin,o.y-y-above);
   const f=clamp(d/1.06,0,1);
   return low+(1-low)*f*f*(3-2*f)
  }
  let fade=clear(p,.13,1.46,.36);
  for(const e of foes)if(canHit(e))fade=min(fade,clear(e,.22,isChief(e)?1.97:1.39,.38));
  for(const arrow of arrows)fade=min(fade,clear(arrow,.21,.72,.28));
  plant(n,x,y,w,flip,alpha*fade,a)
 }
 const drift=camX*.093,wind=.016*sin(t*.78)+.007*cos(t*1.19);
 edge(1,left+1.42+drift,top+1.92-.09*camY,5.87,false,.95,wind);
 edge(2,right-2.18+drift,top+2.62-.08*camY,6.34,false,.92,-wind*.76);
 edge(3,left+1.86+drift,bottom+.58,6.2,true,.98);
 edge(3,right-1.91+drift,bottom+.68,6.57,false,.98);
 edge(1,left-1.26+drift,bottom-1.34-.13*camY,6.77,false,.86,wind*.56);
 edge(2,right+1.57+drift,bottom-1.08-.15*camY,6.39,false,.8,-wind*.58);
 // Subtle amber sparks on the five candle wicks.
 const o=terrain.find(o=>o.id===10);
 if(!o)return;
 g.save();g.globalAlpha=.48*o.opacity;g.globalCompositeOperation='lighter';
 for(const [a,b] of [[.166,.51],[.287,.74],[.5,.635],[.779,.68],[.633,.817]]){
  const x=o.x+(a-.5)*o.artWidth,y=o.top+b*o.artHeight,r=.17+.031*sin(t*6+a*11)+.017*sin(t*13+b*9);
  pool(x,y,r,r*1.22,'#ff8d3a9f')
 }
 g.restore()
}
