// Shared, offline-only packaging. The walk test retains the original sprite indices
// but does not embed art for unrelated monsters, attacks, or chapters.
const fs=require('node:fs'),path=require('node:path');
const textures=require('./textures.cjs');
const script=require('./script.cjs');

module.exports=function offlinePage(title,entry,include=()=>true){
 const tags=textures.map(name=>{
  if(!include(path.basename(name)))return '<img hidden>';
  const bytes=fs.readFileSync(path.join(__dirname,'../../Assets',name+'.png'));
  return '<img hidden src="data:image/png;base64,'+bytes.toString('base64')+'">';
 });
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>'+title+'</title><style>*{margin:0}body{background:#0c090b;display:grid;place-items:center;height:100vh}canvas{width:min(100vw,177.77778vh);cursor:crosshair}</style><canvas width="1280" height="720"></canvas>'
  +tags.join('')+'<script>'+script+entry+'</script></html>';
};
