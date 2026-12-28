// Keep the diagnostic entrance on the same movement and collision code as play.
function check(){
 const press=(code,down=true)=>down?onkeydown({code,preventDefault(){}}):onkeyup({code});
 const key=code=>{press(code);press(code,false)};
 const click=(clientX,clientY)=>c.onpointerdown({button:0,clientX,clientY});
 const near=(a,b)=>assert(abs(a-b)<1e-6,[a,b].join(' vs '));
 const poseNow=()=>heroPose()[0];
 boot();rafFrames(1);
 assert.equal(phase,'play');assert(!foes.length&&started&&open&&!results.length);
 assert.deepEqual([0,rampartArt,rampartDress].map(i=>[imgs[i].width,imgs[i].height]),
  [[1774,887],[1254,1254],[1536,1024]]);
 assert.equal(imgs.filter(img=>img.width>0).length,12);
 for(const r of [0,1,2]){
  key('Digit'+(r+1));assert.equal(job,r);
  for(const hz of [30,60,144]){
   key('KeyQ');rafFrames(1,hz);const x=p.x;
   press('KeyD');rafFrames(hz/2,hz);
   near(p.x-x,2.25);near(p.stride,2.25/runningStride[job]);
   assert(poseNow().live);near(p.stepWeight,1);
   const state=()=>JSON.stringify([p,terrain,profile,t,stats]);
   const saved=state(),count=surfaceCount(),rng=Math.random;
   Math.random=()=>{throw Error('render spent a reward roll')};
   for(const fraction of [0,.15,.5,.997,1]){
    drawBetweenSteps(fraction);assert.equal(state(),saved);assert.equal(surfaceCount(),count)
   }
   Math.random=rng;
   key('KeyV');rafFrames(1,hz);assert(!poseNow().live);
   assert.equal(profile.stride,rules.profiles[r].stride);
   key('KeyV');assert(poseNow().live);
   press('KeyD',false);rafFrames(Math.ceil(.14*hz),hz);
   near(p.stepWeight,0);assert(!p.moving&&!poseNow().live)
  }
  for(let d=0;d<8;d++){
   key('KeyQ');rafFrames(1);
   const dir=d*PI/4;
   const keys=[cos(dir)>.4?'KeyD':cos(dir)<-.4?'KeyA':null,sin(dir)>.4?'KeyS':sin(dir)<-.4?'KeyW':null].filter(Boolean);
   keys.forEach(k=>press(k));rafFrames(8);
   assert.equal(p.facing,d);assert(poseNow().live);
   near(poseNow().ppu,pose(heroFamily[r]+'Pace',motionRow[d],0).ppu);
   keys.forEach(k=>press(k,false));rafFrames(8);near(p.stepWeight,0)
  }
  click(722,33);rafFrames(1);assert(p.x>17);
  press('KeyD');press('KeyS');key('Space');rafFrames(2);
  assert(p.dash);assert.equal(poseNow().image,sheets[profile.dodgeSheet].image);
  for(let i=0;i<42;i++){rafFrames(1);assert(!blocked(p.x,p.y))}
  assert(!p.moving&&p.x+p.y>25.94);near(p.stepWeight,0);
  press('KeyD',false);press('KeyS',false);
  key('KeyH');rafFrames(1);assert(showFeet);key('KeyM');rafFrames(1);assert(map);
  key('Escape');assert(!map);key('KeyH');
  click(558,36);rafFrames(1);assert(p.x<0);
  key('Escape');const then=t;rafFrames(32);near(t,then);key('Escape');
  key('KeyF');assert(slow);key('KeyF');
  onblur();rafFrames(18);assert(!keys.size);onfocus();rafFrames(1)
 }
 assert.equal(results.length,0);
 for(let i=0;i<imgs.length;i++)if(imgs[i].width)assert(seen.has(i),'unreferenced texture '+i);
}
require('./check-page.cjs')(require('./walk-check.cjs'),check);
console.log('PASS standalone walk: three roles, eight directions, 30/60/144 Hz, slow motion, wall, pause, live & B7, asset and render checks');
