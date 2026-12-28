// node Tools/OutpostPreview/walk-check.cjs [output.html]
const fs=require('node:fs'),path=require('node:path');
const families=['Sword','Bow','Staff'];
const needed=new Set(['RampartGround','RampartRelics','RampartDress',
 ...families.flatMap(n=>[n+'Ready',n+'Pace']),
 ...require('./config.cjs').rules.profiles.map(p=>p.dodgeSheet)]);
const entry=fs.readFileSync(path.join(__dirname,'walkthrough.js'),'utf8');
const html=require('./offline.cjs')('绯月回响 · 边境试走 | B8.1',entry,n=>needed.has(n));
if(require.main===module)fs.writeFileSync(process.argv[2]||'CrimsonEcho_WalkCheck.html',html);
module.exports=html;
