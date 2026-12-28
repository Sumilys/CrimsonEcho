// The player build alone supplies this interleaved PCM. Keep the encounter
// runner and walk test silent, and defer decoding until the first showing.
let courtMix='',courtClip=null;
function getCourtClip(){
 if(courtClip)return courtClip;
 const raw=atob(courtMix),n=raw.length/4;
 const clip=audio.createBuffer(2,n,32000);
 for(let ch=0;ch<2;ch++){
  const data=clip.getChannelData(ch);
  for(let j=0,i=ch*2;j<n;j++,i+=4){
   const sample=raw.charCodeAt(i)|(raw.charCodeAt(i+1)<<8);
   data[j]=(sample<<16>>16)/32768
  }
 }
 courtClip=clip;
 return clip
}
function playCourtMix(scene){
 if(!enabled||!courtMix||scene.ending||scene.playback||!focused||document.hidden)return;
 const buffer=getCourtClip(),voice=audio.createBufferSource(),volume=audio.createGain();
 const now=audio.currentTime;
 // The approach and the distant answer mirror with the side of the arch.
 if(scene.king.x<0&&audio.createChannelSplitter&&audio.createChannelMerger){
  const split=audio.createChannelSplitter(2),swap=audio.createChannelMerger(2);
  voice.connect(split);split.connect(swap,0,1);split.connect(swap,1,0);swap.connect(volume)
 }else voice.connect(volume);
 volume.connect(audio.destination);
 volume.gain.setValueAtTime(0,now);
 volume.gain.linearRampToValueAtTime(.93*mixLevel('scene'),now+.026);
 voice.buffer=buffer;
 voice.onended=()=>{
  voices.delete(voice);voice.disconnect();volume.disconnect();
  if(scene.playback?.voice===voice)scene.playback=null
 };
 scene.playback={voice,volume,zero:now-scene.age};
 voices.add(voice);voice.start(now,scene.age)
}
function stopCourtMix(scene){
 if(!scene?.playback)return;
 const {voice,volume}=scene.playback,now=audio.currentTime;
 scene.playback=null;
 volume.gain.cancelScheduledValues(now);
 volume.gain.setValueAtTime(volume.gain.value,now);
 volume.gain.linearRampToValueAtTime(0,now+.036);
 voice.stop(now+.04);
 voices.delete(voice)
}
function resumeCourtMix(){
 if(trip?.scene&&!document.hidden&&focused){
  if(enabled)audio.resume();
  playCourtMix(trip.scene)
 }
}
function courtTime(scene,dt){
 const elapsed=scene.age+dt;
 // Audio continues in a foreground frame hitch. Catch up to the hammer,
 // keeping authored/manual time when muted or playback was not unlocked.
 if(!scene.playback||audio.state!=='running')return elapsed;
 const now=audio.currentTime-scene.playback.zero;
 if(now<elapsed-.12){
  stopCourtMix(scene);playCourtMix(scene);
  return elapsed
 }
 return Math.max(scene.age,now)
}
