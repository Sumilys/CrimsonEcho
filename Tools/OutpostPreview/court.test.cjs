// Run against the exact offline film build or the full chapter.
const fs=require('node:fs');
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
const bootTrial=html.includes("openChapter();screenAt('trial');render();requestAnimationFrame(loop)");
require('./check-page.cjs')(html,()=>{
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const log=[];
 const empty=()=>{};
 class SoundNode{
  connect(){return this}
  disconnect(){}
  start(time,offset){this.at=time;this.offset=offset;log.push(this)}
  stop(time){this.stopped=time||true}
 }
 window.AudioContext=class {
  constructor(){this.currentTime=0;this.state='running';this.destination={}}
  createBuffer(count,length,rate){
   const data=Array.from({length:count},()=>new Float32Array(length));
   return {numberOfChannels:count,sampleRate:rate,duration:length/rate,getChannelData:i=>data[i]}
  }
  createGain(){return Object.assign(new SoundNode(),{gain:{value:1,setValueAtTime:empty,linearRampToValueAtTime:empty,cancelScheduledValues:empty}})}
  createChannelSplitter(){return new SoundNode()}
  createChannelMerger(){return new SoundNode()}
  createBufferSource(){return new SoundNode()}
  resume(){}
 };
 const checkPoint=(scene,at)=>{
  const pose=kingStride({...scene,age:at});
  assert.equal(pose.x,scene.king.x);
  assert.equal(pose.y,scene.king.y);
  assert.equal(pose.flip,scene.king.x<0);
  return pose
 };
 let saved='';
 window.localStorage={getItem:()=>saved||null,setItem:(key,v)=>{saved=v}};
 boot();rafFrames(2);
 if(phase==='home'){key('ArrowDown');key('ArrowDown');key('Enter')}
 assert.equal(phase,'trial');key('Enter');
 assert.equal(phase,'telling');
 const film=trip.scene;
 assert(film.playback);assert.equal(courtClip.numberOfChannels,2);
 assert.equal(courtClip.sampleRate,32000);assert(courtClip.duration>riteExit);
 const cueClip=courtClip.getChannelData(0);
 for(const at of courtSteps.concat(tolls)){
  const i=Math.floor(at*32000),s=cueClip.slice(i,i+4800);
  assert(Math.max(...s)>.12,'missing sound at '+at)
 }
 const old=film.playback.voice;
 audio.currentTime=4.72;rafFrames(1);
 assert(Math.abs(film.age-4.72)<.01);
 onblur();assert(old.stopped);assert(!film.playback);
 audio.currentTime=12;rafFrames(5);assert.equal(film.age,4.72);
 onfocus();assert.equal(film.playback.voice.offset,4.72);
 key('KeyN');assert(!enabled&&!film.playback);stepRite(.71);
 key('KeyN');assert(enabled);assert.equal(film.playback.voice.offset,film.age);
 const cut=film.playback.voice;
 key('Escape');assert(cut.stopped);assert(!trip.scene);assert(!held&&!started);assert(activeChief().court);
 key('KeyR');assert.equal(phase,'telling');assert(trip.scene.playback);assert.equal(trip.scene.age,0);
 audio.currentTime+=riteExit+.01;rafFrames(1);
 assert.equal(phase,'play');assert(!started);assert(activeChief().court);
 key('KeyD');rafFrames(2);assert(started);
 key('KeyN');
 console.log('PASS stereo onsets, audio clock, blur, mute/resume, skip, replay, natural release, movement');
 for(const reduced of [false,true])for(const x of [-15,-3,0,2.6,15])for(const y of [-3.25,1,6.33]){
  trip.record.reduced=reduced;
  openTrial(0);p.x=x;p.y=y;beginRite(false);
  const scene=trip.scene,e=scene.king,point=[e.x,e.y];
  assert(!blocked(e.x,e.y));assert(distance(e,p)>2.5);
  for(const at of tolls.slice(0,2)){
   const lift=checkPoint(scene,at-.14),strike=checkPoint(scene,at);
   assert.equal(lift.cell,3);assert.equal(strike.cell,2);assert.equal(strike.row,1)
  }
  for(let a=tolls[1]+.71;a<riteExit;a+=1/60)assert.equal(checkPoint(scene,a).row,2);
  stepRite(riteExit-.01);render();const before=[camX,camY,z];
  stepRite(.02);render();
  assert.deepEqual([camX,camY,z],before,'camera jump');assert.deepEqual([e.x,e.y],point);
  assert.equal(activeChief(),e);assert(!started);assert(!held);
  for(const actor of [e,p]){
   const sx=640+(actor.x-camX)*z,sy=360+(actor.y-camY)*z;
   assert(sx>=0&&sx<=1280&&sy>=0&&sy<672,'feet visible');
   assert(sy-(actor===e?2.47:1.62)*z>35,'head visible')
  }
  started=true;
  for(let i=0;i<48;i++)tick(1/60);
  assert.deepEqual([e.x,e.y],point,'scripted step after release')
 }
 const click=([x,y,w,h])=>{
  const event={clientX:x+w/2,clientY:y+h/2,button:0};
  c.onpointerdown(event);onpointerup(event)
 };
 openTrial(0);
 const first=trip.scene;
 click(riteButtons.sound);assert(enabled&&first.playback);
 click(riteButtons.sound);assert(!enabled&&!first.playback);
 click(riteButtons.replay);assert.notEqual(trip.scene,first);
 stepRite(.48);click(riteButtons.skip);assert.equal(phase,'play');
 assert(!started);assert(!held);
 p.hp=0;settling=1;key('Enter');assert(activeChief().court);assert(!started);assert(!trip.scene);
 openTrial(1);assert(!activeChief().court,'independent duel changed');
 console.log('PASS two sides, 30 camera cases, no movement to center, independent duel preserved')
});
if(bootTrial)console.log('Quick trial entry verified');
