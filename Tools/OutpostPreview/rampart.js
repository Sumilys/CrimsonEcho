// Border Outpost only. The later gate encounter keeps its own art and bases.
const rampartArt=groveArt+11;
const rampartRects=[
 [20,37,391,355],[432,79,385,298],[845,107,388,252],
 [23,554,391,130],[517,398,204,415],[885,459,310,322],
 [67,833,300,400],[565,831,127,403],[920,875,221,314]
];
let gateAt=-Infinity;
const wallHalf=.55,gatePost=.87,openingHalf=2.5;
function barredOutpost(x,y,r){
 const u=abs(x),v=abs(y);
 if(v+r<=openingHalf)return !open&&u<wallHalf+r;
 return u<(v-r<4.4?gatePost:wallHalf)+r
}
function outpostBase(o){
 const {x,y,artWidth:w,artHeight:h,top,id}=o;
 if(x+w<camX-640/z||x-w>camX+640/z)return;
 const mask=o.paint?shadowMask(o.paint[0],...o.paint[1]):shadowMask(rampartArt,...rampartRects[id]);
 if(mask){
  g.save();g.transform(.97,0,-.38,-.24,x,y);
  g.globalAlpha=.39*o.opacity;g.drawImage(mask,-w/2,top-y,w,h);g.restore()
 }
 pool(x+.09,y+.04,w*.81,o.h*1.36,'#110f15b6');
 if(!id){
  pool(x+1.04,y+.06,2.8,1.63,'#e5a35e42');
  pool(x-.81,y-1.85,4,2.37,'#d8b0841f')
 }
}
function outpostLamp(x,y,size,strength=1){
 const light=.56+.07*sin(t*5.5+x)+.044*cos(t*10.7-y);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=light*strength;
 pool(x,y,size,size*.82,'#eb7a315f');
 pool(x,y,size*.24,size*.29,'#ffb34e84');g.restore()
}
const rampartDress=rampartArt+1;
const dressRects=[
 [211,28,125,510],[588,148,359,272],[1138,56,274,463],
 [66,698,386,172],[563,712,404,138],[1110,575,321,414]
];
// World-space dressing. Only flat details cross into the walkable surface.
const campEdges=[
 [3,-16.04,-3.1,2.58],[4,-15.2,-2.87,1.89,true],[3,-12.72,-3.35,1.36,true],
 [1,-6.03,4.78,1.02],[3,-8.12,4.91,2.21],[4,-8.96,5.11,1.84,true],
 [3,-19.17,5.43,2.52,true],[3,-20.2,4.99,1.8],[4,-18.05,5.67,1.88],
 [3,-13.45,8.72,3.43,true],[4,-7.54,-8.55,2.22],
 [3,-1.02,-8.55,2.9],[3,-1.1,-4.32,1.59,true],[4,-1.24,-3.85,1.2],
 [3,-.91,4.29,1.81],[4,-1.27,4.84,1.73,true],[3,-1.16,8.94,2.64,true],
 [4,4.45,-3.95,1.98],[3,7.68,-4.27,1.75,true],[4,14.43,-.99,1.73,true],
 [3,13.12,-1.05,1.22],[4,7.3,6.07,1.62],[4,11.05,5.8,1.27,true],[4,17.79,5.46,1.72],
 [3,15.15,9.67,2.42,true],[4,18.34,8.91,1.66],[3,20.96,5.82,1.67],
 [4,20.07,-5.71,1.75,true],[3,19.47,-7.44,1.92],[4,15.97,-9.07,2.02,true],
 [5,7.39,-8.86,1.44],[5,17.43,-8.55,1.97,true],[5,21.65,-3.1,1.53],
 [5,20.57,9.56,1.81],[2,4.43,-8.28,1.12],[2,15.69,-8.3,1.08]
];
function outpostDressing(){
 g.save();
 for(const [n,x,b,w,flip] of campEdges){
  if(abs(camX-x)>640/z+w||abs(camY-b)>360/z+w*1.8)continue;
  const r=dressRects[n],h=w*r[3]/r[2];
  g.globalAlpha=n===4?.61:n===3?.75:.91;
  draw(rampartDress,r,x,b-h/2,w,h,flip)
 }
 g.globalAlpha=1;
 pool(-13.66,-3.65,6,3.36,'#ffc18016');
 pool(11.6,-.62,11.47,6.62,'#7494a514');
 g.restore()
}
function ironLeaves(){
 const age=open?clamp((t-gateAt)/.36,0,1):0;
 if(age>=1)return;
 const shift=2.64*(1-(1-age)**3);
 const [x,y,w,h]=dressRects[0];
 g.save();
 g.beginPath();g.rect(-1,-2.64,2,5.28);g.clip();
 for(const dir of [-1,1]){
  const m=dir>0?1:0;
  const cy=dir*(1.32+shift);
  pool(.08,cy+.04,.93,1.92,'#0e0c0bcd');
  draw(rampartDress,[x,y+h*.5*m,w,h*.5],0,cy,1.16,2.653)
 }
 g.restore()
}
function outpostWall(queue){
 if(abs(camX)>640/z+1.96)return;
 // Ashlar threshold and wheel-worn tracks carry across the gate.
 g.save();
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const y=s*(.3125+.625*i);
   g.fillStyle=i%2?'#9e937717':'#63594924';g.fillRect(-.75,y-.29,1.5,.58);
   line(-.8,y-.29,.8,y-.29,'#0c101541',.022)
  }
  pool(.12,s*6.45,1.56,6.1,'#07090dc9');
  // Use the same dimensions for both wall strips. Hide their seam under the gate towers.
  for(const y of [5.6,9.23])draw(rampartArt,rampartRects[7],0,s*y,1.14,3.79);
  const y=s*3.47,base=y+.77;
  const ivy=dressRects[5];
  draw(rampartDress,ivy,s*.26,s*6.45,.84,1.12,s<0);
  pool(.08,base,1.66,.73,'#070810c1');
  queue.push([base,()=>{
   const faded=p.y<base&&p.y>base-2.23&&abs(p.x)<1.11;
   g.save();if(faded)g.globalAlpha=.58;
   draw(rampartArt,rampartRects[6],0,y-.27,1.91,2.42);
   outpostLamp(.45,y-.01,1.63,.7);g.restore()
  }])
 }
 ironLeaves();
 g.restore()
}
function outpostLighting(){
 for(const [x,y] of [[20.91,-8.64],[20.8,6.93]]){
  if(abs(x-camX)>640/z+2||abs(y-camY)>360/z+2)continue;
  pool(x,y+.09,.63,.26,'#0e121dd4');
  draw(rampartArt,rampartRects[8],x,y-.24,.76,1.07);
  outpostLamp(x,y-.45,1.91)
 }
 const tent=terrain[0];
 if(!map&&tent.opacity>.85)outpostLamp(tent.x+tent.artWidth*.325,tent.top+tent.artHeight*.67,1.56,.74)
}
function inspectGate(){
 g.strokeStyle='#ffc176';g.lineWidth=1.4/z;
 for(const s of [-1,1]){
  const y=s*openingHalf;
  g.strokeRect(-gatePost,y,2*gatePost,s*(4.4-openingHalf));
  g.strokeRect(-wallHalf,s*4.4,2*wallHalf,s*(outpostEdge.north-4.4))
 }
 if(!open)g.strokeRect(-wallHalf,-openingHalf,wallHalf*2,openingHalf*2)
}
