// Matched loadouts. Changes are local to the simulation only.
// Drive(1) backs away from danger but never requests a dodge. Drive(3) reads tells.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
const sample=Number(process.argv[3]||16);
function comparison(){
 const mean=(a,key)=>!a.length?'—':(a.reduce((s,m)=>s+m[key],0)/a.length).toFixed(1);
 let seed;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(const role of [0,1,2])for(const path of [null,paths[role],professions[role]]){
  const record=[];
  for(const style of [1,3]){
   const results=[];
   for(let i=0;i<sample;i++){
    seed=81427+i*2113;openChapter();selected=role;tryClasses();
    const cp=checkpoint,gear=path?[callingCard(path.seed),callingCard(path.partner)]:[null,null];
    cp.slots=[...gear,callingCard('heart',1)];cp.promoted=path?pathID(path):false;
    startKeep();started=true;
    for(let f=0;f<60*130&&p.hp&&foes.length;f++){
     drive(style,f);tick(1/60)
    }
    if(style===1)assert.equal(stats.dashes,0);
    results.push({win:!foes.length&&p.hp>0,hits:stats.hits,seconds:stats.time,hp:p.hp,dashes:stats.dashes,damage:stats.damageDone})
   }
   const wins=results.filter(o=>o.win);
   record.push([style,wins.length,mean(wins,'seconds'),mean(results,'hits'),mean(results,'dashes'),mean(results,'damage')].join(' / '))
  }
  console.log(path?.title||identities[role].title,record.join('  |  '))
 }
}
const document={querySelector:()=>({style:{},getContext:()=>({})}),images:[]},window={addEventListener(){}};
new Function('document','window','assert','sample','Math',html.split('<script>')[1].split('</script>')[0]+'\n('+comparison.toString()+')()')(document,window,assert,sample,Object.create(Math));
