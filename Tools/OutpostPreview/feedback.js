const {warrior,enemies,colors}=config;
const clips={},voices=new Set();
let audio,enabled=false,floats=[],stats;
function toggleSound(){
 if(enabled){
  if(trip?.scene)stopCourtMix(trip.scene);
  for(const voice of voices)voice.stop();
  selectionVoice=null;
  enabled=false;syncScore();return
 }
 if(!window.AudioContext)return;
 if(!audio){
  audio=new window.AudioContext();
  for(const [name,b64] of Object.entries(config.sounds)){
   const raw=atob(b64),wav=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)wav[j]=raw.charCodeAt(j);
   const pcm=new Int16Array(wav.buffer,44);
   const clip=audio.createBuffer(1,pcm.length,44100);
   const dest=clip.getChannelData(0);
   for(let j=0;j<pcm.length;j++)dest[j]=pcm[j]/32768;
   clips[name]=clip
  }
 }
 audio.resume();enabled=true;
 if(trip?.scene)playCourtMix(trip.scene);
 else if(!trip)cue('Chain',.095);
 syncScore()
}
const voicePattern=[1,.948,1.034,.977,1.052,.931,1.017,.965];
const voiceCount={},lastCue={};
let combatBus;
function battleOutput(){
 if(combatBus)return combatBus;
 if(!audio.createDynamicsCompressor)return audio.destination;
 combatBus=audio.createDynamicsCompressor();
 combatBus.threshold.value=-12;combatBus.knee.value=10;combatBus.ratio.value=4;
 combatBus.attack.value=.003;combatBus.release.value=.12;
 combatBus.connect(audio.destination);
 return combatBus
}
function cue(name,gain=.22,at=null,speed=1){
 if(!enabled||!clips[name])return;
 const important=name==='Hurt'||name==='Guard'||name==='BellWave'||name==='Crush';
 if(voices.size>=(important?16:12))return;
 const now=audio.currentTime;
 const selection=classCues.includes(name);
 const fixed=selection||name==='BellWave'||name==='WatchReply'||name==='Chime'||name==='Hex'||name==='Gate';
 // Avoid a burst of identical hits from a multi-target spell or a group
 // volley. Only playback varies. Never consume simulation randomness here.
 if(!fixed&&now-(lastCue[name]??-1)<.023)return;
 lastCue[name]=now;
 const count=voiceCount[name]||0;voiceCount[name]=count+1;
 const sound=audio.createBufferSource(),volume=audio.createGain();
 const pan=at&&audio.createStereoPanner?audio.createStereoPanner():null;
 const dx=at?at.x-p.x:0,dy=at?at.y-p.y:0;
 const range=1/(1+.057*max(0,hypot(dx,dy)-2.8));
 sound.buffer=clips[name];
 if(sound.playbackRate)sound.playbackRate.value=speed*(fixed?1:voicePattern[count%voicePattern.length]);
 volume.gain.value=cueLevel(name)*gain*range*(fixed?1:1.32);
 sound.connect(volume);
 // Give the menu its own dry path, without combat compressor makeup gain.
 if(selection){
  volume.connect(audio.destination);
  selectionVoice={sound,volume,at:now}
 }else if(pan){
  pan.pan.value=clamp(dx*.088,-.7,.7);
  volume.connect(pan);pan.connect(battleOutput())
 }else volume.connect(battleOutput());
 sound.onended=()=>{
  if(selectionVoice?.sound===sound)selectionVoice=null;
  voices.delete(sound);pan?.disconnect();volume.disconnect();sound.disconnect()
 };
 sound.start();voices.add(sound);
 return sound
}
function floating(target,amount,critical=false){
 const hero=target===p;
 floats.push({x:target.x,y:target.y-(hero?1.55:target.k===4?2:1.7),life:.65,
  label:(hero?'−':'')+Math.round(amount)+(critical?' !':''),color:hero?'#ff9184':critical?'#ffd263':'#fff1d4',critical})
}
function indicators(){
 if(map)return;
 for(const item of floats){
  const x=(item.x-camX)*z+640,y=(item.y-camY)*z+360-52*(.65-item.life);
  g.save();g.globalAlpha=min(1,5*item.life);g.font='bold '+(item.critical?27:20)+'px Georgia';
  g.textAlign='center';g.strokeStyle='#201418';g.lineWidth=4;g.strokeText(item.label,x,y);
  g.fillStyle=item.color;g.fillText(item.label,x,y);g.restore()
 }
}
function rune(x,y,r,f){
 g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,2*PI);
 g.fillStyle=colors.purple;g.fill();g.strokeStyle='#e8c9ff';g.lineWidth=.034;g.stroke();
 g.strokeStyle='#f4ddff';g.lineWidth=.023;g.beginPath();g.arc(0,0,r*f,0,PI*2);g.stroke();
 for(let i=0;i<8;i++){
  g.rotate(PI/4);
  g.beginPath();g.moveTo(0,-r);g.lineTo(.055,-r+.11);g.lineTo(0,-r+.24);g.lineTo(-.055,-r+.11);
  g.closePath();g.fillStyle='#f4dbff';g.fill()
 }
 g.restore()
}
function detonation(b){
 const u=b.life/.32;
 g.save();g.globalAlpha=u;pool(b.x,b.y,b.radius,b.radius,'#fcdeff');
 g.strokeStyle='#cf91ff';g.lineWidth=.1*u;g.beginPath();g.arc(b.x,b.y,b.radius*(1-.15*u),0,PI*2);g.stroke();
 for(let i=0;i<12;i++){
  let a=PI*i/6,r=b.radius*(1-u*.55),x=b.x+cos(a)*r,y=b.y+sin(a)*r;
  g.fillStyle=i%2?'#ce8bff':'#fce1ff';g.fillRect(x,y-(1-u)*.65,.045,.11+u*.09)
 }
 g.restore()
}
