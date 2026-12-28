// Exercise the player entry point and its real render/input loop, including local reloads.
const file=process.argv[2];
const html=file?require('node:fs').readFileSync(file,'utf8'):require('./chapter-build.cjs');
require('./check-page.cjs')(html,()=>{
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const click=(x,y,button=0)=>{const e={button,clientX:x,clientY:y};c.onpointerdown(e);onpointerup(e)};
 let bytes='';
 window.localStorage={getItem:()=>bytes||null,setItem:(key,data)=>{assert.equal(key,journeyStore);bytes=data}};
 const launch=()=>{boot();rafFrames(2);assert.equal(phase,'home')};
 const draw=()=>{render();assert.equal(physical.size,0)};
 const pass=()=>{
  assert.equal(phase,'play');started=true;
  const current=foes.filter(canHit);assert(current.length);
  for(const e of current)e.hp=0;
  finishKills();draw()
 };
 const collect=()=>{
  while(phase==='reward'){
   const prev=trip.record.unlocked.length;
   key('Digit1');assert.equal(draft.index,-1);
   rafFrames(60);key('Digit1');assert.equal(draft.index,0);assert.equal(trip.record.unlocked.length,prev);
   key('Enter');rafFrames(27);assert(trip.record.unlocked.length>=prev)
  }
 };
 launch();click(216,399);assert.equal(phase,'shelf');assert.equal(learned().length,0);key('Escape');
 click(218,506);assert.equal(phase,'settings');draw();key('KeyV');key('KeyN');key('Escape');
 for(const role of [0,1,2]){
  launch();if(trip.record.camp)key('ArrowDown');key('Enter');key('Digit'+(role+1));draw();key('Enter');draw();
  assert.equal(phase,'chart');assert.equal(job,role);key('Enter');assert.equal(phase,'play');
  assert.equal(terrain.at(-1).id,20);const bell=terrain.at(-1);assert(blocked(bell.x,bell.y));
  assert(!blocked(ledgerSite.x,ledgerSite.y));key('KeyM');draw();key('Escape');
  key('KeyD');rafFrames(1);key('Escape');assert(paused);draw();key('KeyK');draw();key('Escape');assert(paused);key('Escape');
  p.x=ledgerSite.x;p.y=ledgerSite.y;followTrail();assert(trip.notes.has('ledger'));
  for(let d=0;d<5;d++){
   assert.equal(stage,d);assert.equal(job,role);assert.equal(trip.record.camp.dest,d);
   assert(validCamp(trip.record.camp));
   for(let waves=0;waves<5&&foes.length;waves++){
    if(!stage&&open)p.entered=true;
    if(waveWait)stepReinforcements(3);
    if(phase==='telling'){
     assert.equal(d,4);assert(!trip.scene.ending);
     const hp=p.hp,then=stats.time;onblur();rafFrames(4);onfocus();
     for(let i=0;i<15;i++){stepRite(.91);draw()}
     assert.equal(p.hp,hp);assert.equal(stats.time,then);key('Escape');assert.equal(phase,'play');
     assert(!held&&!keys.size);assert(activeChief().court);assert(trip.record.camp.witnessed);
     // The witnessed checkpoint also needs the anchor when the scene is
     // suppressed after a reload. Finish the guards from both flanks.
     launch();key('Enter');assert.equal(phase,'chart');assert(trip.witnessed);
     key('Enter');assert.equal(phase,'camp');key('Enter');assert.equal(stage,4);
     p.x=role===1?2.6:-2.6;p.y=-3.1;pass();collect();
     assert(!trip.scene);assert(waveWait>0);
     const returning=foes.find(e=>e.k===10);assert(returning.court);
     const at=[returning.x,returning.y];assert(p.x*returning.x<0);
     stepReinforcements(2.3);assert.equal(activeChief(),returning);assert.deepEqual([returning.x,returning.y],at);draw()
    }
    pass();collect();
   }
   assert.equal(foes.length,0);
   if(d===4){assert.equal(phase,'telling');stepRite(5.55);draw();key('Escape');assert(trip.record.finished)}
   rafFrames(55);draw();
   if(d===4){
    const original=bytes;
    key('KeyB');assert.equal(phase,'camp');assert.equal(checkpoint.duel,10);assert(checkpoint.rematch);draw();
    assert.equal(checkpoint.level,15);key('Enter');assert(activeChief());const xp=p.xp;
    pass();assert.equal(phase,'play');assert.equal(p.xp,xp);assert.equal(bytes,original);
    rafFrames(55);draw()
   }
   key('Enter');
   if(d===4){assert.equal(phase,'home');break}
   assert.equal(phase,'chart');draw();
   if(d===1){key('Digit1');key('Digit1')}
   const count=trip.record.unlocked.length;assert(count>0);
   launch();key('Enter');assert.equal(phase,'chart');assert.equal(trip.dest,d+1);assert(trip.notes.has('ledger'));
   key('KeyK');assert.equal(learned().length,count);key('Digit2');draw();key('Digit1');draw();key('Escape');
   key('Enter');
   if(d>=2){assert.equal(phase,'camp');draw();key('KeyK');key('Escape');draw();if(d===3)key('KeyF');key('Enter')}
  }
  const before=bytes;
  launch();key('ArrowDown');key('ArrowDown');key('ArrowDown');key('Enter');assert.equal(phase,'trial');key('Enter');
  assert.equal(phase,'telling');key('Space');assert.equal(phase,'telling');rafFrames(22);key('Escape');
  assert(activeChief());assert(!started);assert.equal(bytes,before);key('Escape');key('KeyC');assert.equal(phase,'home');
  console.log('Passed chapter for',role,trip.record.unlocked.length,'entries')
 }
 bytes='{"camp":{"dest":8},"unlocked":["not-available:2"]}';launch();assert(!trip.record.camp);assert(!learned().length);
 window.localStorage=null;launch();assert(trip.temp);key('Enter');key('Enter');key('Enter');assert.equal(phase,'play');assert(trip.temp);
 console.log('Chapter menu, retry, ledger, storage, archive, map, both sequences and direct trial OK')
});
