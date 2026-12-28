// Run assertions in the exact offline page. Placeholder images keep their
// indices so a missed dependency in the smaller walk build fails on draw.
const assert=require('node:assert/strict');
module.exports=function checkPage(html,check){
 const frames=Array.from(html.matchAll(/<img hidden(?: src="data:image\/png;base64,([^"]+)")?>/g),([,png],idx)=>{
  if(!png)return {idx,width:0,height:0};
  const header=Buffer.from(png.slice(0,48),'base64');
  return {idx,width:header.readUInt32BE(16),height:header.readUInt32BE(20)}
 });
 const seen=new Set();
 let surfaces=0,depth=0;
 function graphics(){
  const noOp=()=>{};
  return new Proxy({
   globalAlpha:1,
   createLinearGradient(){return {addColorStop:noOp}},
   createRadialGradient(){return {addColorStop:noOp}},
   drawImage(img,...coords){
    assert(img&&img.width&&img.height,'missing layer');
    if(Number.isInteger(img.idx))seen.add(img.idx);
    assert(coords.every(Number.isFinite),'invalid draw coordinate');
    if(coords.length===8&&img.idx>=9+require('./config.cjs').motion.length){
     const [x,y,w,h]=coords;
     assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=img.width&&y+h<=img.height,'atlas bounds')
    }
   },
   save(){depth++},restore(){assert(depth>0);depth--}
  },{get:(o,k)=>k in o?o[k]:noOp})
 }
 function surface(){
  const ctx=graphics();
  return {style:{},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720})}
 }
 const document={images:frames,querySelector:surface,createElement(type){assert.equal(type,'canvas');surfaces++;return surface()}};
 const source=html.split('<script>')[1].split('</script>')[0];
 let start,frame,now=100;
 const window={addEventListener(name,cb){if(name==='load')start=cb}};
 const rafFrames=(count,hz=60)=>{for(let i=0;i<count;i++)frame(now+=1000/hz)};
 new Function('assert','document','window','seen','surfaceCount','Math','requestAnimationFrame','boot','rafFrames',
  'let onkeydown,onkeyup,onblur,onfocus,onmouseup;\n'+source+'\n('+check.toString()+')()')
  (assert,document,window,seen,()=>surfaces,Object.create(Math),fn=>{frame=fn},()=>start(),rafFrames);
 assert.equal(depth,0,'canvas save/restore');
};
