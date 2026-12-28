// The fortress apron ends inside the painted curtain wall. Bevels follow the turn
// at each corner so there is no strip of walkable ground behind the watchtowers.
const outpostEdge={east:20.62,north:8.9,diagonal:26.48};
function outpostBoundary(x,y,r){
 const {east,north,diagonal}=outpostEdge;
 const u=abs(x),v=abs(y);
 return u+r>east||v+r>north||u+v+r*Math.SQRT2>diagonal
}
function outpostOutline(){
 const {east:x,north:y,diagonal:d}=outpostEdge;
 g.beginPath();g.moveTo(d-y,-y);
 for(const [u,v] of [[x,x-d],[x,d-x],[d-y,y],[y-d,y],[-x,d-x],[-x,x-d],[y-d,-y]])g.lineTo(u,v);
 g.closePath();g.strokeStyle='#ffc176';g.lineWidth=2/z;g.stroke()
}
// Props stay anchored at their original lower edge. Their footprint has its own dimensions.
function footprints(list){
 return list.map(([x,y,w,h,id])=>{
  const {depth,widthScale,height,inset,name}=id>=15?cityCover[id-15]:id>=9?forestCover[id-9]:rules.cover[id];
  // The long cart retains the old base and uses its own, lower silhouette.
  const bottom=y+h/2;
  const artHeight=list===campProps?max(depth+inset,w*1.1*rampartRects[id][3]/rampartRects[id][2])
   :id===9?w*1.1*P[id][3]/P[id][2]:max(h,w*P[id][3]/P[id][2]);
  return {x,y:bottom-inset-depth/2,w:w*widthScale,h:depth,height,id,name,
   top:bottom-artHeight,artHeight,artWidth:w*1.1,opacity:1}
 })
}
function fadeScenery(dt){
 for(const o of terrain){
  const hides=a=>a.y<o.y&&a.y>o.top-.03&&abs(a.x-o.x)<o.artWidth*.44+.24;
  const target=hides(p)?.37:foes.some(e=>canHit(e)&&hides(e))?.62:1;
  o.opacity+=clamp(target-o.opacity,-dt*5.2,dt*5.2)
 }
}
function inspectFootprints(){
 g.save();
 if(!stage){outpostOutline();inspectGate()}
 for(const o of terrain){
  const col=o.height<.68?'#97eabe':'#ffd683';
  g.fillStyle=col+'45';g.strokeStyle=col;g.lineWidth=1.65/z;
  g.fillRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h);
  g.strokeRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h);
  g.save();g.translate(o.x,o.y);g.scale(1/z,1/z);
  const note=map?o.name:o.name+(o.height<.68?' · 可越射':' · 挡弹道');
  g.font='bold '+(map?12:14)+'px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.strokeStyle=ink;g.lineWidth=4;g.strokeText(note,0,0);g.fillStyle=col;g.fillText(note,0,0);
  g.restore()
 }
 circle(p.x,p.y,.28,'#a8e3ff',2/z);
 for(const e of foes)if(canHit(e))circle(e.x,e.y,.28,'#f27d63',1.5/z);
 g.restore()
}
