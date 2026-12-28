// Deterministic input bot. Uses the same campaign drafts, map, boss intro,
// advancement and input timings as the local HTML. Not a player win-rate model.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):require('./chapter-build.cjs');
const sample=Number(process.argv[3]||8);
const document={querySelector:()=>({style:{},getContext:()=>({})}),images:[]},window={addEventListener(){}};
function simulate(){
 render=()=>{};let seed=19;
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 function duelOrStage(path){
  started=true;
  for(let frame=0;frame<60*195;frame++){
   if(phase==='reward'){
    const weights=echoDraft.map(e=>{
     if(path===professions[2]&&e.id==='accord')return 100;
     return (pathFor(e)===path?30:0)+(pathFor(e)===path&&e.id===path.seed?5:0)+(e.role===-1?8:0)+e.grade
    });
    pickEcho(weights.indexOf(Math.max(...weights)));continue
   }
   if(phase==='telling'){endRite();started=true;continue}
   if(!p.hp||!foes.length)return {won:!!p.hp,hits:stats.hits,damage:Math.round(stats.damage),life:Math.round(p.hp),duration:Math.round(stats.time),kills:stats.kills};
   assert.equal(phase,'play');
   if(waveWait||foes.some(canHit)||!stage&&open&&!p.entered)drive(3,frame);
   tick(1/60);
   assert(Number.isFinite(p.hp+p.x+p.y));assert(p.hp>=0)
  }
  return {stuck:true,won:false,hits:stats.hits,life:Math.round(p.hp),duration:195,kills:stats.kills}
 }
 for(const role of [0,1,2]){
  for(const alt of [false,true]){
   const r=teach(role,alt),reached=[0,0,0,0,0],won=[0,0,0,0,0],stuck=[0,0,0,0,0],duel=[];
   for(let j=0;j<sample;j++){
    seed=179+j*1823;openChapter();selected=role;tryClasses();trip.route=Number(alt);suitUp();takeProfession();startKeep();
    assert.equal(p.promotion,pathID(r));duel.push(duelOrStage(r));
    seed=1982+j*409;openChapter();selected=role;prepareOpening();fromChart();
    for(let d=0;d<5;d++){
     if(d){
      nextChapterCamp();fromChart();if(phase==='camp'){
       trip.route=Number(alt);suitUp();takeProfession();
       if(d===4)assert.equal(checkpoint.promoted,pathID(r));
       departureSave(d);startKeep()
      }
     }
     assert.equal(stage,d);reached[d]++;
     const result=duelOrStage(r);
     if(result.stuck){stuck[d]++;if(stuck[d]===1)console.log('timeout',job,d,Math.round(p.x),Math.round(p.y),result.kills)}
     if(!result.won)break;
     won[d]++
    }
   }
   const mean=k=>Number((duel.reduce((s,o)=>s+o[k],0)/sample).toFixed(1));
   console.log(r.title,JSON.stringify({reached,won,stuck,duels:duel.filter(s=>s.won).length,n:sample,hit:mean('hits'),seconds:mean('duration'),hp:mean('life')}))
  }
 }
}
new Function('document','window','assert','sample','Math',html.split('<script>')[1].split('</script>')[0]+'\n('+simulate.toString()+')()')(document,window,assert,sample,Object.create(Math));
