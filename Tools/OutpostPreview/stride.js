// Locomotion for player characters. All dimensions below refer to the original
// directional cel. Its pixels per metre keep head height stable while turning.
// One cycle is two footfalls.
const runningStride=[2.96,2.86,3.02];
const stridePPU=heroFamily.map(name=>Array.from({length:5},(_,row)=>pose(name+'Pace',row,0).ppu));
const gaitCuts=[
 // waist X, hip height and an outline from the trailing hem to the leading hand.
 // Row order: side, down-right, down, up-right and up. Reflect for left.
 [
  [12,66,[-92,-65,-29,-69,-37,-51,-58,-20,-57,-13,-48,-17,-25,-46,-17,-53,-7,-55,6,-50,16,-55,34,-57,41,-62,62,-69,90,-70]],
  [7,67,[-92,-60,-53,-64,-73,-23,-70,-17,-62,-22,-32,-65,-19,-57,-2,-58,14,-65,31,-63,39,-61,65,-66,90,-68]],
  [9,68,[-92,-71,-47,-66,-64,-24,-63,-17,-56,-19,-31,-61,-18,-57,-7,-66,10,-73,32,-62,42,-48,59,-64,90,-65]],
  [2,66,[-92,-65,-38,-66,-23,-62,-13,-67,-2,-53,17,-55,28,-62,43,-40,64,-15,71,-16,48,-65,90,-70]],
  [0,66,[-94,-60,-47,-53,-30,-56,-20,-60,-10,-56,0,-61,16,-54,32,-54,40,-62,56,-21,66,-16,61,-62,90,-72]]
 ],
 [
  [12,58,[-95,-38,-68,-44,-59,-46,-52,-42,-38,-47,-23,-54,-11,-51,5,-50,16,-51,24,-56,39,-53,55,-50,75,-49,95,-50]],
  [7,58,[-93,-33,-54,-42,-39,-46,-24,-47,-12,-51,0,-46,11,-49,27,-48,40,-54,52,-53,90,-51]],
  [6,58,[-94,-35,-61,-46,-49,-39,-35,-44,-19,-51,-3,-50,8,-44,19,-54,39,-50,57,-54,93,-52]],
  [5,58,[-94,-36,-60,-42,-43,-36,-33,-44,-29,-39,-11,-53,7,-51,17,-54,31,-48,42,-56,91,-61]],
  [4,57,[-91,-43,-45,-36,-38,-49,-31,-35,-22,-39,-16,-35,-5,-42,4,-39,12,-52,24,-51,36,-53,64,-47,90,-46]]
 ],
 [
  [8,57,[-95,-48,-54,-57,-42,-51,-22,-39,-10,-28,1,-24,1,-40,10,-29,16,-22,21,-44,33,-46,43,-40,49,-53,95,-46]],
  [4,57,[-90,-38,-55,-49,-41,-42,-23,-33,-10,-29,7,-18,12,-48,23,-39,30,-26,40,-36,52,-43,91,-50]],
  [5,57,[-95,-29,-44,-29,-32,-33,-18,-42,0,-40,10,-30,23,-38,34,-44,44,-38,64,-31,93,-31]],
  [3,56,[-93,-49,-52,-40,-26,-42,-14,-26,4,-23,21,-25,37,-35,51,-45,92,-45]],
  [4,56,[-93,-42,-46,-44,-27,-36,-14,-37,0,-36,11,-43,30,-33,43,-38,95,-44]]
 ]
];
// Heel positions and chest offsets in the ready cel, in local running pixels.
// The oblique back view has a particularly wide guard. Closing these heels on
// the last frame was visible as a snap when the player released a diagonal.
const readyStance=[
 // left heel, right heel, depth of left/right heel, torso X and Y corrections
 [[-38,43,0,0,10,1],[-37,38,-6,0,7,3],[-21,24,-8,0,-1,4],[-54,34,0,0,10,1],[-31,23,0,0,1,0]],
 [[-27,30,0,0,4,-3],[-27,33,0,0,5,-1],[-23,33,0,0,-1,0],[-26,33,0,0,6,-1],[-25,34,0,0,2,0]],
 [[-31,37,0,0,8,1],[-34,37,0,0,2,2],[-29,34,0,0,-3,0],[-26,43,0,0,5,1],[-23,35,0,0,3,3]]
];
const bootTones=[
 ['#1b171a','#2e2627','#473737','#634d46','#856b5c','#b2977e','#4c4040','#82716b','#c8b29a'],
 ['#1e1817','#362721','#503a31','#684b3a','#91694c','#b39267','#513e34','#796452','#b59770'],
 ['#201a1c','#332422','#4c3531','#664740','#835f4b','#b08764','#493234','#704f43','#ab8766']
];
// The stance interval has exactly negative ground speed. Hermite-like ease
// carries each unloaded foot through toe-off, knee lift, swing and heel strike.
function strideStep(actor,row,phase,leg){
 const travel=runningStride[actor]*stridePPU[actor][row];
 const u=(phase+leg*.5+1)%1,side=row===0?1:row===1||row===3?Math.SQRT1_2:0;
 const depth=[0,Math.SQRT1_2,1,-Math.SQRT1_2,-1][row];
 // Screen Y is already a projected distance. Do not scale it a second time.
 // Front-facing strides shorten the contact interval to avoid stretching the shin.
 const half=.036+.066*side*side;
 const planted=u<=half||u>=1-half;
 const v=clamp((u-half)/(1-2*half),0,1),k=v*(1-v);
 const reach=planted?(u<.5?-u:1-u):half*(2*v*v*(3-2*v)-1)-(1-2*half)*k*(1-2*v)*Math.exp(-(24-14*side)*k);
 const along=travel*reach,lift=planted?0:(actor===0?24:21)*Math.pow(4*k,1.55)*(1.38-.78*v)*(.68+.32*side);
 const sign=leg?1:-1,spread=(actor===0?14:12)*sign;
 const rocker=planted?0:sin(2*PI*v)*.5+sin(PI*v)*.28;
 return {x:along*side+spread*depth*.93,y:depth*along-spread*side*.245,
  side,depth,lift,planted,sign,angle:rocker*side}
}
// Sample the actual greaves, boots and knee guards from the character's own
// directional ready pose. Only the hip, knee, and ankle joints rotate.
const shinArt=[
 // source row, ankle x, knee to ground distance, offset of knee, calf/profile width, toe length
 [[0,43,43,2,13,30],[1,38,46,-6,14,29],[2,24,47,-4,14,18],[3,33,41,-1,13,26],[4,23,41,0,13,19]],
 [[0,30,40,6,12,27],[1,33,40,4,12,24],[2,33,40,-1,12,20],[3,33,41,0,13,21],[4,34,40,-2,12,19]],
 [[0,37,34,-5,11,24],[1,37,34,-3,11,24],[2,34,32,-3,11,18],[3,43,32,0,11,23],[4,35,31,-2,12,17]]
];
function paintBoot(q,actor,row,foot,hip,hipY){
 const {x,y,lift,side,depth,sign,angle}=foot,ankle=y-lift-9;
 const [r,ax,h,offset,w,toe]=shinArt[actor][row],ready=pose(heroFamily[actor]+'Ready',r,0);
 const dx=x-hip,dy=ankle-hipY,d=max(1,hypot(dx,dy));
 const straight=actor===0?67:actor===1?59:55;
 const bend=Math.sqrt(max(0,straight*straight-d*d))*.45;
 const kx=hip+dx*.48+side*bend*dy/d+sign*abs(depth)*3.2;
 const ky=hipY+dy*.48-side*bend*dx/d-lift*.14+depth*3.5;
 const thick=actor===0?1:actor===1?.95:.91;
 const palette=bootTones[actor];
 const shape=(ink,...pts)=>{
  q.beginPath();q.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)q.lineTo(pts[i],pts[i+1]);
  q.closePath();q.fillStyle=palette[ink];q.fill()
 };
 // The thigh disappears under the tabard and the overlap of the knee plate.
 q.save();q.translate(hip,hipY);
 q.rotate(atan2(ky-hipY,kx-hip)-PI/2);
 const len=hypot(kx-hip,ky-hipY);
 q.scale(thick,1);
 shape(0,-14,-7,13,-7,12,len*.52,10,len+5,-11,len+4,-13,len*.56);
 shape(1,-12,-6,11,-6,10,len*.5,8,len+3,-10,len+2,-11,len*.57);
 shape(2,-9,-4,9,-4,8,len*.42,5,len,-7,len,-8,len*.67);
 shape(3,-2,0,7,0,6,len*.44,1,len*.8,-4,len*.65);
 shape(1,-12,len*.32,11,len*.45,10,len*.54,-12,len*.42);
 shape(4,-6,len*.32,8,len*.4,6,len*.45,-6,len*.39);
 q.restore();
 const source=()=>q.drawImage(imgs[ready.image],ready.x,ready.y,ready.w,ready.h,-ready.px-ax,9-ready.py,ready.w,ready.h);
 const pivot=h-9;
 q.save();q.translate(x,ankle);
 q.rotate(atan2(ankle-ky,x-kx)-atan2(pivot,-offset));
 q.scale(1,clamp(hypot(kx-x,ky-ankle)/pivot,.67,1.2));
 q.beginPath();q.moveTo(-w,2);q.lineTo(-w+offset,-pivot+2);
 q.lineTo(-w*.68+offset,-pivot-8);q.lineTo(offset,-pivot-11);
 q.lineTo(w*.74+offset,-pivot-8);q.lineTo(w+offset,-pivot-2);
 q.lineTo(w,3);q.closePath();q.clip();source();q.restore();
 // Rotate the sole independently so the grounded boot stays level during push-off.
 q.save();q.translate(x,ankle);q.rotate(angle);
 q.beginPath();q.rect(-w-1,-5,w+toe+3,18);q.clip();source();q.restore()
}
// Original armour remains on the planted shoulder. The sword and gauntlet
// travel as one piece with the elbow, counter to the forward knee.
const swordArm=[
 [-9,-96,.173,[-17,-100,0,-95,-10,-74,-12,-57,-24,-49,-49,-13,-60,-13,-61,-22,-41,-55,-41,-68,-28,-84]],
 [-22,-97,.132,[-31,-99,-14,-93,-17,-81,-23,-68,-25,-55,-49,-25,-68,-11,-78,-18,-69,-41,-49,-70,-36,-91]],
 [-27,-90,.09,[-38,-98,-20,-90,-21,-77,-27,-61,-43,-34,-58,-12,-68,-16,-63,-37,-50,-67,-40,-81]],
 [27,-88,.142,[17,-91,32,-94,47,-85,49,-66,73,-28,74,-12,60,-13,39,-34,27,-57,19,-60,15,-76]],
 [33,-89,.092,[23,-91,43,-95,57,-78,70,-17,58,-14,44,-39,31,-54,25,-62,26,-73]]
];
// Garment tips trail the shoulders. Each pivot is fixed at the edge of a fold.
const clothRoots=[
 [[-24,-102],[-36,-109],[-35,-111],[-24,-113],[-27,-109]],
 [[-24,-84],[-27,-78],[-33,-76],[-33,-76],[-30,-77]],
 [[-24,-105],[-28,-105],[-30,-99],[-19,-104],[-29,-105]]
];
function paintUpper(q,frame,actor,row,cut,theta,weight){
 const sword=actor===0?swordArm[row]:null;
 const [cx,cy]=clothRoots[actor][row];
 const cloth=[-115,cy-47,cx-10,cy-38,cx,cy,cx-13,cy+41,-115,cy+47];
 const trace=path=>{
  q.moveTo(path[0],path[1]);
  for(let i=2;i<path.length;i+=2)q.lineTo(path[i],path[i+1]);
  q.closePath()
 };
 const stamp=()=>q.drawImage(imgs[frame.image],frame.x,frame.y,frame.w,frame.h,-frame.px,-frame.py,frame.w,frame.h);
 const part=(shape,x,y,bend)=>{
  q.save();q.translate(x,y);q.rotate(bend);q.translate(-x,-y);
  q.beginPath();trace(shape);q.clip();stamp();q.restore()
 };
 q.save();
 q.beginPath();trace([-120,-220,-120,-95,...cut,120,-95,120,-220]);q.clip();
 // The small overlap under a fabric seam prevents showing the ground through it.
 q.save();q.beginPath();trace([-115,cy-47,cx-15,cy-38,cx-4,cy,cx-18,cy+41,-115,cy+47]);
 q.rect(-120,-225,240,264);q.clip('evenodd');
 if(sword){
  q.beginPath();q.rect(-120,-225,240,264);trace(sword[3]);q.clip('evenodd')
 }
 stamp();q.restore();
 if(sword){
  const [x,y]=sword;
  q.save();q.globalCompositeOperation='destination-over';
  q.fillStyle='#352727';q.beginPath();q.ellipse(x,y+12,7,17,0,0,2*PI);q.fill();
  q.restore()
 }
 q.restore();
 // Keep the source silhouette around the trailing hem, away from the shin.
 q.save();q.beginPath();trace([-120,-220,-120,-95,...cut,120,-95,120,-220]);q.clip();
 part(cloth,cx,cy,weight*(.061*sin(2*theta-.85)+.026*sin(theta+.8)));q.restore();
 if(sword){
  const [x,y,amount,shape]=sword;
  part(shape,x,y,-amount*sin(theta+.26)*weight)
 }
}
// One live surface for the player, shared by the colour pass and projected shadow.
// The far leg is shaded before compositing the near leg and the original clothing.
let paceSurface,paceKey,paceShadow;
const paceBox={w:248,h:258,px:124,py:206};
function runningFrame(actor,row,phase,weight=1){
 const frame=pose(heroFamily[actor]+'Pace',row,0);
 if(typeof document.createElement!=='function')return frame;
 const {w,h,px,py}=paceBox;
 if(!paceSurface){
  paceSurface=document.createElement('canvas');paceSurface.width=w;paceSurface.height=h
 }
 const key=[actor,row,phase,weight].join('/');
 if(key!==paceKey){
  const q=paceSurface.getContext('2d'),[waist,high,cut]=gaitCuts[actor][row];
  q.clearRect(0,0,w,h);q.save();q.translate(px,py);
  const stance=readyStance[actor][row];
  weight=weight*weight*(3-2*weight);
  const theta=2*PI*phase,bob=(cos(2*theta-.32)*2.6-.42)*weight;
  const sway=sin(theta-.4)*(row===0?1.6:2.9)*weight+stance[4]*(1-weight);
  const hipY=-high+bob+stance[5]*(1-weight);
  const feet=[strideStep(actor,row,phase,0),strideStep(actor,row,phase,1)];
  for(const o of feet){
   const right=+(row>=3?o.sign<0:o.sign>0);
   o.x=o.x*weight+stance[right]*(1-weight);
   o.y=o.y*weight+stance[right+2]*(1-weight);
   o.lift*=weight;o.angle*=weight
  }
  feet.sort((a,b)=>a.y-b.y);
  for(const [i,o] of feet.entries()){
   const hip=sway+o.sign*(11*o.depth+3*o.side);
   paintBoot(q,actor,row,o,hip,hipY-1);
   if(!i){
    q.save();q.globalCompositeOperation='source-atop';q.fillStyle='#100e1a44';q.fillRect(-96,-120,192,180);q.restore()
   }
  }
  q.translate(sway,hipY);
  q.rotate((.028*sin(theta+.45)+.013*cos(2*theta))*weight);
  q.translate(-waist,high);
  paintUpper(q,frame,actor,row,cut,theta,weight);
  q.restore();paceKey=key
 }
 return {...frame,...paceBox,x:0,y:0,live:paceSurface}
}
function projectedStride(frame){
 if(!paceShadow){
  paceShadow=document.createElement('canvas');paceShadow.width=124;paceShadow.height=129
 }
 const q=paceShadow.getContext('2d');
 q.globalCompositeOperation='source-over';q.clearRect(0,0,124,129);
 q.drawImage(frame.live,0,0,124,129);q.globalCompositeOperation='source-in';q.fillStyle='#080913';q.fillRect(0,0,124,129);
 return paceShadow
}
