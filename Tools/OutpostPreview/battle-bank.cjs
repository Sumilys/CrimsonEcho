// Build-time foley for the browser. No playback oscillator and no game RNG.
// Resonance comes from short bursts of energy through damped material filters.
const fs=require('node:fs'),path=require('node:path');
const rate=44100,bank={};
const frames=s=>Math.round(s*rate);
function encode(pcm){
 const wav=Buffer.alloc(44+pcm.length*2);
 wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
 wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
 wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);
 wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);
 wav.writeUInt32LE(wav.length-44,40);
 for(let i=0;i<pcm.length;i++)wav.writeInt16LE(Math.round(pcm[i]*32767),44+i*2);
 return wav.toString('base64')
}
const {sin,cos,exp,PI,abs,min,max}=Math;
function build(name,length,design,space=.13){
 const out=new Float64Array(frames(length));
 let state=1971;
 for(const ch of name)state=Math.imul(16777619,state^ch.charCodeAt(0));
 const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296};
 // A resonant band of irregular noise. Width is controlled by Q. Sweep
 // moves the band's centre over a stroke without a pitched sine whistle.
 function band(at,hz,q,gain,attack,decay,endHz=hz){
  const start=frames(at),n=min(out.length-start,frames(attack+decay*6));
  let y=0,old=0,last=0,prev=0,peak=.0001;
  const a=new Float64Array(n);
  for(let j=0;j<n;j++){
   const s=j/rate,x=random()*2-1;
   const w=2*PI*(endHz+(hz-endHz)*exp(-s/(attack+decay*.54)))/rate;
   const width=sin(w)/(2*q);
   const curr=(width*(x-prev)+2*cos(w)*y-(1-width)*old)/(1+width);
   prev=last;last=x;old=y;y=curr;
   const u=s<attack?sin(PI*.5*s/attack)**2:exp((attack-s)/decay);
   a[j]=curr*u;peak=max(peak,abs(a[j]))
  }
  for(let j=0;j<n;j++)out[start+j]+=a[j]*gain/peak
 }
 // A short excitation across unrelated modes, with the highest partials
 // dying first. Each contact uses its own small offsets and damping.
 function metal(at,root,gain,life=.16){
  for(const [ratio,level] of [[1,.74],[1.437,.58],[2.284,.48],[2.96,.38],[4.217,.29],[5.83,.18]]){
   const hz=ratio*root;
   if(hz<12000)band(at+random()*.004,hz,155*ratio,level*gain,.0014,life/(ratio**.54))
  }
 }
 function grit(at,span,count,gain,root=2200){
  for(let i=0;i<count;i++){
   const u=random()**1.65;
   band(at+u*span,root*(.51+random()*1.62),1.65+random()*4,gain*(1-u*.8)*(.38+random()*.62),.0007,.003+random()*.014)
  }
 }
 function blow(at,weight=1,hz=124){
  band(at,hz,2.56,.96*weight,.004,.053,hz*.64);
  band(at+.006,hz*2.27,1.73,.47*weight,.005,.037,hz*1.39);
  band(at+.001,1120,1,.44*weight,.0013,.016,526)
 }
 function sweep(at,span,gain,root){
  band(at,root,1.25,gain,.48*span,.19*span,root*.39);
  band(at+.06*span,root*3.53,1.84,gain*.46,.37*span,.135*span,root*.74);
  band(at+.17*span,4500,.91,gain*.18,.21*span,.109*span,1210)
 }
 design({band,metal,grit,blow,sweep});
 // Sparse early reflections, followed by a soft saturating peak guard.
 const reflected=out.slice();
 for(const [delay,factor] of [[.023,1],[.041,-.69],[.058,.58],[.091,.4],[.137,-.21]]){
  const d=frames(delay);
  for(let i=d;i<out.length;i++)reflected[i]+=out[i-d]*space*factor
 }
 let peak=.001;
 for(let i=0;i<out.length;i++)peak=max(peak,abs(reflected[i]));
 for(let i=0;i<out.length;i++){
  const tail=min(1,(out.length-i-1)/frames(.036));
  out[i]=.887*Math.tanh(1.69*reflected[i]/peak)*tail
 }
 bank[name]=encode(out)
}

// Close, damped material cues for the three silhouettes, kept separate from
// reward chimes and combat impacts. No pitched UI confirmation tone.
build('Harness',.68,({metal,blow,band,grit})=>{
 band(0,520,1.1,.47,.052,.046,190);grit(.026,.092,34,.19,1270);
 metal(.086,574,.26,.067);blow(.105,.7,162);
 band(.158,2000,1.7,.27,.048,.049,810);metal(.219,820,.23,.115);blow(.214,.47,186)
},.08);
build('Quiver',.57,({band,blow,grit})=>{
 band(0,630,1.25,.62,.041,.074,334);grit(.017,.127,52,.17,2301);
 band(.039,171,6,.41,.082,.043,337);band(.133,316,22,.3,.006,.061,218);
 blow(.138,.48,247);grit(.136,.068,16,.18,1484)
},.07);
build('Folio',.79,({band,grit,sweep})=>{
 for(const at of [.002,.062,.099]){band(at,3410,.74,.28,.019,.028,624);grit(at,.043,25,.071,2756)}
 sweep(.04,.245,.43,472);band(.106,136,4.3,.56,.057,.125,88);
 band(.097,680,39,.153,.108,.106,522);band(.11,1402,31,.079,.078,.095,997)
},.17);
build('Fury',.89,({blow,grit,band})=>{
 blow(0,.91,105);band(.025,138,2,.46,.137,.11,82);grit(.01,.12,31,.19,1261);
 blow(.203,.76,126);band(.17,440,2.3,.4,.055,.122,114)
});
build('Ignite',.86,({grit,sweep,band,metal})=>{
 sweep(0,.235,.86,683);metal(.044,846,.28,.142);band(.057,134,1.9,.77,.062,.151,84);
 grit(.071,.42,73,.23,2320)
});
build('Aim',.54,({band,grit})=>{
 band(0,181,9,.48,.221,.108,339);band(.034,640,2,.76,.183,.14,390);grit(.022,.36,49,.14,1285)
});
build('Pierce',.72,({sweep,grit,blow,band})=>{
 blow(.004,.85,144);grit(.001,.09,31,.36,1960);sweep(0,.217,.85,1060);
 band(.005,552,24,.33,.004,.094,237);band(.063,117,1.94,.36,.032,.12,78)
});

// Blades cut the air. A second sound plays only at actual contact.
build('Slash',.4,({sweep,band,metal})=>{
 sweep(0,.168,.82,625);band(.053,259,1.14,.56,.029,.053,130);metal(.074,1171,.097,.061)
});
build('Knife',.305,({sweep,band})=>{
 sweep(0,.115,.85,991);band(.034,376,1,.44,.009,.037,183)
});
build('Contact',.38,({blow,grit,band,metal})=>{
 blow(.002,1,139);band(.001,3500,.83,.72,.001,.017,1560);
 band(.019,352,2,.49,.003,.034,207);grit(.002,.113,26,.32,1520);metal(.005,943,.21,.071)
});
build('Guard',.58,({blow,metal,grit,band})=>{
 blow(.001,.86,177);metal(.002,623,.96,.143);metal(.023,1093,.32,.094);
 band(.041,269,2,.56,.002,.025);grit(.054,.17,9,.14,2380)
});
build('Hurt',.44,({blow,grit,band})=>{
 blow(.001,1.28,101);band(.024,244,1.16,.59,.006,.062,132);
 band(.004,2700,.73,.59,.001,.028,957);grit(.013,.077,25,.32,950)
});
build('Stone',.321,({blow,grit,band})=>{
 blow(.002,.57,249);band(.002,2600,3,.63,.002,.014,1450);grit(.01,.23,12,.43,2400)
});
build('Bow',.46,({band,grit,sweep})=>{
 band(0,498,4,.61,.004,.026,268);band(.009,161,6,.49,.005,.068,119);
 band(.008,3354,.72,.7,.001,.014,1946);band(.004,871,11,.27,.003,.039,530);
 grit(.002,.036,8,.16,2100);sweep(.022,.117,.45,1398)
});
build('Shortbow',.396,({band,sweep,grit})=>{
 band(.002,223,5,.77,.005,.049,173);band(0,2940,.86,.63,.002,.017);
 band(.007,633,9,.43,.003,.035,512);sweep(.033,.09,.42,1680);grit(.007,.04,7,.21,1590)
});
build('Shaft',.34,({blow,band,grit})=>{
 blow(.002,1,177);band(.001,2700,.92,.66,.001,.009);band(.014,459,8,.36,.003,.052,342);
 grit(.003,.08,12,.25,1376)
});
build('Spear',.53,({sweep,band,grit})=>{
 band(.01,442,2,.2,.012,.03);grit(.002,.042,7,.165);sweep(0,.23,1,438);sweep(.043,.172,.38,1630)
});
build('Dash',.395,({sweep,grit,blow})=>{
 blow(.002,.78,118);grit(.002,.145,19,.189,1480);sweep(0,.177,.61,512)
});
build('Gale',.58,({sweep,grit})=>{
 sweep(0,.235,.86,1051);sweep(.066,.23,.52,407);grit(.013,.168,19,.117,1809)
});
build('Resolve',.79,({blow,metal,grit,band})=>{
 blow(.012,1,89);metal(.036,376,.33,.18);grit(.008,.25,16,.23,1870);
 band(.033,149,1.92,.67,.049,.136,84)
});
build('Bolt',.48,({sweep,band,grit})=>{
 sweep(.001,.135,.69,1267);band(.01,387,2.13,.69,.034,.072,131);
 band(.015,108,3.4,.54,.014,.077,75);grit(.038,.131,19,.26,4180)
});
build('ArcHit',.465,({blow,grit,band})=>{
 blow(.002,.98,108);band(.014,726,4,.45,.003,.068,308);grit(.002,.17,33,.34,3100)
});
build('Hex',.846,({band,grit})=>{
 band(0,125,2.7,.78,.661,.056,230);band(.003,295,1.85,.61,.715,.047,1092);
 band(.017,1139,2.9,.42,.621,.078,499);grit(.461,.35,44,.124,2980)
});
build('Curse',.79,({band,grit,blow})=>{
 blow(.008,.88,98);band(.015,707,4,.63,.072,.126,127);
 band(.03,2454,1.6,.24,.092,.128,338);grit(.016,.42,28,.254,964)
});
build('Burst',.79,({blow,grit,band})=>{
 blow(.002,1,76);band(.021,107,1.51,.88,.034,.137,54);
 band(.013,880,.78,.65,.009,.094,178);grit(.004,.38,62,.286,2730)
},.19);
build('Fire',.91,({blow,grit,band})=>{
 blow(.002,.83,103);band(.012,294,.76,1,.028,.164,98);
 band(.027,1533,1.06,.41,.034,.164,687);grit(.003,.65,74,.246,2190)
});
build('Frost',.86,({blow,grit,band,metal})=>{
 blow(.003,.78,133);band(.016,4617,.65,.41,.013,.097,1200);
 grit(.01,.47,67,.349,3729);metal(.017,1427,.252,.087);metal(.098,1091,.24,.106)
});
build('Nova',1.04,({band,grit,blow,metal})=>{
 band(.001,795,2.61,.57,.026,.13,205);blow(.03,1.11,81);
 band(.039,248,1.82,.75,.022,.185,56);grit(.039,.584,65,.26,2890);metal(.045,778,.128,.19)
},.21);
build('Crush',.914,({blow,grit,band,metal})=>{
 blow(.001,1.24,83);blow(.039,.61,117);band(.014,89,2,.49,.016,.17,53);
 metal(.003,342,.238,.117);grit(.026,.565,53,.29,1140);grit(.11,.52,22,.126,2818)
},.26);
build('Cleave',.629,({sweep,metal,band})=>{
 sweep(.002,.239,1,422);band(.058,148,1.9,.638,.053,.091,74);metal(.082,511,.086,.098)
},.19);
build('Rubble',.927,({blow,band,grit})=>{
 blow(.002,.92,134);blow(.082,.77,97);band(.023,128,1.34,.85,.03,.193,70);
 grit(.004,.48,73,.49,755);grit(.021,.72,59,.22,2675)
},.21);
build('Chain',.61,({grit,metal,blow})=>{
 blow(.01,.632,158);grit(.013,.23,14,.21,2520);metal(.03,710,.43,.12);metal(.135,533,.25,.13)
});

// The in-combat bell is a single short edit of the actual second toll.
const toll=fs.readFileSync(path.join(__dirname,'Toll.wav'));
const [,second,answer]=require('./toll-cues.json').tolls;
function bell(from,seconds){
 const data=new Float64Array(frames(seconds));
 for(let i=0;i<data.length;i++){
  const s=i/rate,n=44+4*Math.floor((s+from)*32000);
  data[i]=(toll.readInt16LE(n)+toll.readInt16LE(n+2))/65536*
   min(1,s/.004,(seconds-s)/.43)
 }
 return encode(data)
}
bank.BellWave=bell(second-.007,min(1.97,answer-second));
bank.WatchReply=bell(answer-.006,1.86);
module.exports=bank;
