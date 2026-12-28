// Player build. The original build entry remains available to the encounter simulations.
const fs=require('node:fs');
const path=require('node:path');
const mix=fs.readFileSync(path.join(__dirname,'Toll.wav'));
const timing=require('./toll-cues.json');
if(mix.toString('ascii',0,4)!=='RIFF'||mix.toString('ascii',36,40)!=='data'||mix.readUInt16LE(20)!==1||
   mix.readUInt16LE(22)!==2||mix.readUInt32LE(24)!==32000||mix.readUInt16LE(34)!==16||
   mix.length-44!==Math.round((timing.exit+1.85)*32000)*4)throw Error('Rebuild Toll.wav with mix-toll.py');
const scoreData={};
for(const [key,seconds] of [['Home',84.2],['Camp',75.85]]){
 const data=fs.readFileSync(path.join(__dirname,'Music',key+'.mp3')).toString('base64');
 scoreData[key]={seconds,data}
}
const page=require('./offline.cjs')('绯月回响 · 第一章　暮钟之下 | B9.5',
 'scoreData='+JSON.stringify(scoreData)+';\n'+
 "courtMix='"+mix.subarray(44).toString('base64')+"';\n"+
 'window.addEventListener("load",()=>{openChapter();render();requestAnimationFrame(loop)});\n');
if(require.main===module){
 fs.writeFileSync(process.argv[2]||'CrimsonEcho_B9_5.html',page);
 if(process.argv[3])fs.writeFileSync(process.argv[3],page.replace('openChapter();render();requestAnimationFrame(loop)',
  "openChapter();screenAt('trial');render();requestAnimationFrame(loop)"))
}
module.exports=page;
