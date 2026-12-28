// Boundary and player locomotion checks. Drive real movement, including forced moves.
const assert=require('node:assert/strict');
const document={images:[],querySelector:()=>({style:{},getContext:()=>({})})};
function test(){
 const tickBody=()=>{stepHero(1/60);updateGait(1/60)};
 const legal=()=>{
  assert(!outpostBoundary(p.x,p.y,.28),JSON.stringify([p.x,p.y]));
  assert(!blocked(p.x,p.y))
 };
 const close=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' / '));
 for(selected of [0,1,2]){
  reset();legal();
  for(const o of foes)assert(!blocked(o.x,o.y));
  for(const sx of [-1,1])for(const sy of [-1,1]){
   for(const [u,v] of [[18,7.1],[19,6],[20,5],[16,8],[20,0]]){
    reset();open=true;p.entered=sx===1;
    Object.assign(p,{x:sx*u,y:sy*v});legal();
    keys.add(sx>0?'KeyD':'KeyA');keys.add(sy>0?'KeyS':'KeyW');
    for(let j=0;j<90;j++){
     if(j===3||j===61){p.cd=0;queued=.1}
     if(j===29)p.push={x:sx*Math.SQRT1_2,y:sy*Math.SQRT1_2,left:2.8,time:.18};
     tickBody();legal()
    }
    assert(!p.moving);close(p.stepWeight,0);
    assert(blocked(sx*21,sy*8,.09,.76));
    assert(blocked(sx*19.65,sy*8.45));
    assert(!clear(p,{x:sx*22,y:sy*10},.09,.76))
   }
  }
  reset();p.x=-1.7;p.y=0;
  keys.add('KeyD');for(let i=0;i<45;i++)tickBody();
  assert(p.x<-.75);open=true;for(let i=0;i<31;i++)tickBody();assert(p.entered);
  reset();keys.add('KeyD');for(let i=0;i<30;i++)tickBody();
  close(p.stepWeight,1);const prev=p.stride;keys.clear();
  for(let i=0;i<9;i++)tickBody();close(prev,p.stride);close(p.stepWeight,0);
  // One grounded foot must cancel the body translation during side travel.
  for(const leg of [0,1]){
   const u=leg*.5,step=strideStep(selected,0,u,leg),after=strideStep(selected,0,u+.04,leg);
   assert(step.planted&&after.planted);close(step.lift,0);close(after.x-step.x,-profile.stride*pose(heroFamily[selected]+'Pace',0,0).ppu*.04);
   for(let row=0;row<5;row++){
    const from=strideStep(selected,row,u-.025,leg),to=strideStep(selected,row,u+.025,leg);
    assert(from.planted&&to.planted);
    const pixels=profile.stride*pose(heroFamily[selected]+'Pace',row,0).ppu;
    close(to.x-from.x,-pixels*.05*from.side);
    close(to.y-from.y,-pixels*.05*from.depth)
   }
   for(let row=0;row<5;row++)for(let i=0;i<160;i++){
    const a=strideStep(selected,row,i/160,leg),b=strideStep(selected,row,(i+1)/160,leg);
    assert(a.lift>=0&&a.lift<32);assert(hypot(a.x-b.x,a.y-b.y,a.lift-b.lift)<3);
    if(a.planted)close(a.lift,0)
   }
  }
 }
 console.log('PASS three roles, 60 corner approaches with movement, dodge, pushback, gate, two foot contacts and seamless cycles')
}
new Function('assert','document','window',require('./script.cjs')+'\n('+test.toString()+')()')(assert,document,{addEventListener(){}});
