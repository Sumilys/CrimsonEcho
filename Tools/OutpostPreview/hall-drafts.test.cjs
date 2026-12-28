// Deterministic player-rule coverage. No judgement about human victory rates.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0]:require('./script.cjs');
const document={querySelector:()=>({style:{},getContext:()=>({})}),images:[]},window={addEventListener(){}};
new Function('document','window','assert',source+`
const shown=new Set(),seenProfile=new Set();
const learnedIDs=chapterCatalog().map(itemKey);
let runs=0,choices=0;
for(job of [0,1,2]){
 let seed=303+job;
 const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const coverage=[0,0,0,0,0];
 for(let i=0;i<10000;i++){
  const strat=i%5,bag=[];
  let xpReady;
  for(const level of [3,6,9,'flag',12,15]){
   const options=optionsAt(job,bag,level,rng),n=level==='flag'?3:5;
   assert.equal(n,options.length);assert.equal(n,new Set(options.map(e=>e.id)).size);
   if(level===3)assert(options.some(e=>e.grade===1&&e.role===job));
   if(level===12)assert(options.some(e=>e.grade>=2));
   if(level==='flag')assert(options.every(e=>e.role===job));
   for(const e of options){
    assert([job,-1].includes(e.role)||e.role===-2&&job===2);
    assert(!bag.some(o=>o.id===e.id&&o.grade>=e.grade));
    if(e.grade===2&&chapterCatalog().some(o=>o.role===job&&o.id===e.id&&o.grade===1))assert(bag.some(o=>o.id===e.id));
    if(e.id==='accord')assert(['frost','fireball'].every(id=>bag.some(o=>o.id===id)));
    shown.add(itemKey(e));choices++
   }
   const build=teach(job,strat===1);
   const weight=options.map(e=>{
    const r=pathFor(e),isMain=r===build;
    return rng()+(strat<2?(isMain?10+e.grade+(e.id===build.seed?3:0):0):strat===2?e.grade:strat===3?0:level<=6?e.role<0?8:0:isMain?15+e.grade:0)
   });
   const chosen=options[weight.indexOf(Math.max(...weight))];bag.push(chosen);
   if(level===12){
    const ok=[paths[job],professions[job]].map(r=>{
     const kit=strongestPair({owned:bag},r).slice(0,2);
     return fitsMagic(12,kit)&&mastery(12,kit,r).legal
    });
    if(strat<2)assert(ok[strat],job+' '+strat+' '+bag.map(e=>e.name).join(' '));
    if(strat<2?ok[strat]:ok.some(Boolean))coverage[strat]++
   }
  }
  runs++
 }
 console.log(identities[job].title,coverage.join(' / '),'of 2000 for each strategy');
}
assert.equal(new Set(learnedIDs).size,learnedIDs.length);
const missing=learnedIDs.filter(key=>!shown.has(key));
assert.equal(missing.length,0,'unreachable '+missing);
console.log({runs,choices,available:shown.size});
`)(document,window,assert);
