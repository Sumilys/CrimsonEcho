// From the project root: node Tools/OutpostPreview/build.cjs [output.html]
// data.js contains the Stage_01 spawn positions and the original sprite rectangles.
const fs = require('node:fs');
const html=require('./offline.cjs')('绯月回响 · 第一章 · 边境哨站 | B8.3',
 'window.addEventListener("load",()=>{growing=true;phase=\'choose\';render();requestAnimationFrame(loop)});\n');
if (require.main===module) fs.writeFileSync(process.argv[2] || 'CrimsonEcho_B8_3.html',html);
module.exports=html;
