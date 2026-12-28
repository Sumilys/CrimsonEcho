// Two independent loops. The chapter build embeds audio so file:// works offline.
// A loop has half a second of wrapped audio on either side, outside the loop.
let scoreData=null;
const score={wanted:'',live:null,clips:{},position:{},serial:0};
const channels=[['music','背景音乐',65],['ui','界面音效',75],['combat','战斗音效',90],['scene','剧情与钟声',100]];
function readLevels(saved){
 return Object.fromEntries(channels.map(([id,,base])=>[id,Number.isFinite(saved?.[id])?clamp(saved[id],0,100):base]))
}
function mixLevel(id){
 return (trip?.record?.levels?.[id]??channels.find(ch=>ch[0]===id)[2])/100
}
const classCues=['Harness','Quiver','Folio'];
let selectionVoice=null;
function chooseCue(i){
 if(!enabled)return;
 const now=audio.currentTime;
 if(selectionVoice){
  const {sound,volume,at}=selectionVoice;
  if(now-at<.11)return;
  volume.gain.setValueAtTime(volume.gain.value,now);
  volume.gain.linearRampToValueAtTime(0,now+.012);
  sound.stop(now+.014);
  selectionVoice=null
 }
 if(mixLevel('ui'))cue(classCues[i],.1)
}
const cueLevel=name=>mixLevel(['WatchReply','BellWave'].includes(name)?'scene':
 classCues.includes(name)||['Chime','Gate','Chain'].includes(name)?'ui':'combat');
function desiredScore(){
 if(!trip||!enabled||!scoreData||!focused||document.hidden||!mixLevel('music'))return '';
 const page=phase==='shelf'?trip.returnTo:phase;
 if(page==='chart'||page==='camp')return 'Camp';
 return ['home','vow','trial','settings'].includes(page)?'Home':''
}
function startInterfaceAudio(){
 if(!trip?.record.sound)return;
 if(!enabled)toggleSound();
 else if(audio?.state==='suspended')audio.resume();
 syncScore()
}
function stopScore(seconds){
 const playing=score.live;
 if(!playing)return;
 score.live=null;
 const {src,vol,key,start,seconds:duration}=playing,now=audio.currentTime;
 score.position[key]=((now-start)%duration+duration)%duration;
 const gain=vol.gain;
 gain.cancelScheduledValues(now);
 gain.setValueAtTime(gain.value,now);
 gain.linearRampToValueAtTime(0,now+seconds);
 src.stop(now+seconds+.01)
}
function scoreClip(key){
 if(!score.clips[key]){
  const raw=atob(scoreData[key].data),data=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
  score.clips[key]=audio.decodeAudioData(data.buffer)
 }
 return score.clips[key]
}
function syncScore(){
 const key=desiredScore();
 if(key===score.wanted)return;
 const serial=++score.serial;
 score.wanted=key;
 stopScore(key?.8:enabled&&focused&&!document.hidden?.32:.055);
 if(!key||!audio?.decodeAudioData)return;
 scoreClip(key).then(buffer=>{
  // Returning to the game during a decode must never restart the menu music.
  if(serial!==score.serial||desiredScore()!==key)return;
  const src=audio.createBufferSource(),vol=audio.createGain(),now=audio.currentTime;
  const seconds=scoreData[key].seconds,offset=score.position[key]||0;
  const padding=(buffer.duration-seconds)/2;
  src.buffer=buffer;src.loop=true;src.loopStart=padding;src.loopEnd=padding+seconds;
  src.connect(vol);vol.connect(audio.destination);
  vol.gain.setValueAtTime(0,now);
  vol.gain.linearRampToValueAtTime(mixLevel('music')*.74,now+.9);
  src.onended=()=>{src.disconnect();vol.disconnect()};
  score.live={src,vol,key,start:now-offset,seconds};
  src.start(now,padding+offset)
 }).catch(()=>{score.clips[key]=null;console.warn('Menu music unavailable',key)})
}
function adjustLevel(index,value){
 const id=channels[index][0],levels=trip.record.levels??=readLevels();
 trip.cursor=index;levels[id]=clamp(Math.round(value),0,100);
 if(!enabled&&levels[id])soundSetting();
 syncScore();
 if(id==='music'&&score.live){
  const gain=score.live.vol.gain,now=audio.currentTime;
  gain.cancelScheduledValues(now);gain.setTargetAtTime(mixLevel('music')*.74,now,.045)
 }
 if(id==='ui')chooseCue(selected);
 if(id==='combat')cue('Slash',.15);
 if(id==='scene')cue('WatchReply',.15);
 persistTrip();dirty=true
}
function levelKey(code){
 const n=trip.cursor;
 if(code==='ArrowUp'||code==='ArrowDown')trip.cursor=(n+(code==='ArrowUp'?3:1))%4;
 if(code==='ArrowRight'||code==='ArrowLeft')adjustLevel(n,mixLevel(channels[n][0])*100+(code==='ArrowRight'?5:-5))
}
function levelClick(){
 for(const [i] of channels.entries())if(inside(594,356+i*45,260,37)){
  adjustLevel(i,(mouse.x-600)*100/248);return
 }
}
function drawLevels(){
 channels.forEach(([id,title],i)=>{
  const y=375+i*45,active=trip.cursor===i||inside(594,y-19,260,37),v=mixLevel(id);
  label(404,y,title,17,active?ivory:muted,'left','title');
  thinRule(600,y,248,'#5f493a');if(v)thinRule(600,y,248*v,gold);
  sparkle(600+248*v,y,active?10:7,active?ivory:gold);
  label(902,y,Math.round(v*100)+'%',15,active?ivory:muted,'right')
 })
}
