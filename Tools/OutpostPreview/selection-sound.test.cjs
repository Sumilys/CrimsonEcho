// Verify the Web Audio graph and input handling using the shipped chapter.
const page=process.argv[2]?require('node:fs').readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
require('./check-page.cjs')(page,()=>{
 const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
 const sources=[];
 boot();scoreData=null;
 audio={currentTime:1,destination:{},resume(){},
  createBufferSource(){
   return {playbackRate:{},connect(node){this.output=node},disconnect(){},
    start(){sources.push(this)},stop(at){this.stopAt=at}}
  },
  createGain(){
   return {gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(v,end){this.fadeEnd=end}},
    connect(node){assert.equal(node,audio.destination)},disconnect(){}}
  },
  createDynamicsCompressor(){throw Error('Selection reached the combat bus')}
 };
 for(const name of classCues){
  clips[name]={id:name};
  const duration=(atob(config.sounds[name]).length-44)/(2*44100);
  assert(duration>0&&duration<=.25)
 }
 enabled=true;trip.record.sound=true;trip.record.levels=readLevels();
 selected=0;
 screenAt('vow');key('Digit1');assert.equal(sources.length,0);
 key('Digit2');assert.equal(sources.length,1);assert.equal(sources[0].buffer.id,'Quiver');
 assert(abs(sources[0].output.gain.value-.075)<1e-7);assert.equal(sources[0].playbackRate.value,1);
 audio.currentTime+=.04;key('ArrowRight');assert.equal(selected,2);assert.equal(sources.length,1);
 audio.currentTime+=.08;key('ArrowRight');assert.equal(selected,0);assert.equal(sources.length,2);
 assert.equal(sources[1].buffer.id,'Harness');assert(sources[0].stopAt<=audio.currentTime+.015);
 assert(sources[0].output.gain.fadeEnd<sources[0].stopAt);sources[0].onended();
 assert.equal(selectionVoice.sound,sources[1]);sources[1].onended();assert(!selectionVoice);
 screenAt('trial');audio.currentTime+=.5;trip.record.levels.ui=25;
 const click=i=>{const [x,y]=vowCard(i);c.onpointerdown({clientX:x+52,clientY:y+42,button:0});onpointerup({button:0})};
 click(2);click(2);assert.equal(sources.length,3);assert.equal(sources[2].buffer.id,'Folio');
 assert.equal(sources[2].output.gain.value,.025);key('KeyN');assert(!selectionVoice);
 audio.currentTime+=.4;key('Digit2');assert.equal(sources.length,3);
 trip.record.levels.ui=0;key('KeyN');key('Digit1');assert.equal(sources.length,3);
 console.log('Class selection, click, key repeat, fast switches, fade, mixer and mute passed')
});
