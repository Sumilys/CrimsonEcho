// Draws use the real reward and inventory functions. No full battles or saves here.
const assert=require('node:assert/strict');
const document={querySelector:()=>({style:{},getContext:()=>({})}),images:[]},window={addEventListener(){}};
new Function('document','window','assert',require('./script.cjs')+`
roundB=4;growing=true;
for(selected of [0,1,2]){
 const profiles=['path','rarity','stats','random','change'];
 const eligible=profiles.map(()=>0);
 let rng=212022+selected;
 const roll=Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<10000;i++){
  reset();const strategy=i%5;
  for(const level of [3,6,9,12,15]){
   p.level=level;recalc();
   if(level<9)offerEcho(level===6);else offerLater(level);
   assert.equal(phase,'reward');assert.equal(echoDraft.length,5);
   assert.equal(new Set(echoDraft.map(e=>e.id)).size,5);
   const have=catalog();
   for(const e of echoDraft){
    assert(e.grade<=2&&!have.some(o=>itemKey(o)===itemKey(e)));
    assert(e.role===job||e.role===-1||e.role===-2&&job===2);
    if(e.role>=0&&e.grade===2&&specialEchoes[job].some(o=>o.id===e.id))assert(have.some(o=>o.id===e.id));
   }
   if(level===3)assert(echoDraft.some(e=>e.role===job&&e.grade===1));
   if(level===12)assert(echoDraft.some(e=>e.grade===2));
   const weights=echoDraft.map(e=>{
    const path=affinity(e)*10+e.grade;
    return roll()+(strategy===0?path:strategy===1?e.grade:strategy===2?e.role<0?10:0:strategy===3?0:level<=6?e.role<0?10:0:path)
   });
   const chosen=weights.indexOf(max(...weights));
   pickEcho(chosen);assert.equal(phase,'play');
   const ids=echoSlots().filter(Boolean).map(e=>e.id);
   assert.equal(new Set(ids).size,ids.length);
   if(level===12){
    const can=alignment(level,catalog().slice().sort((a,b)=>affinity(a)-affinity(b))).legal;
    if(can)eligible[strategy]++;
    if(strategy===0)assert(can);
   }
  }
 }
 console.log(paths[job].title,profiles.map((name,i)=>name+'='+eligible[i]+'/2000').join(' '))
}
`)(document,window,assert);
