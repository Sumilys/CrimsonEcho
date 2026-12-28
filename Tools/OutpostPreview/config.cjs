// Only read the numeric fields used by the isolated, fixed-level preview.
const fs=require('node:fs'),path=require('node:path');
// Release branches freeze only the gameplay numbers and sprite rectangles.
// The development checkout continues to read live Unity data.
const snapshot=path.join(__dirname,'chapter-data.json');
if(fs.existsSync(snapshot)){
 module.exports={...JSON.parse(fs.readFileSync(snapshot,'utf8')),sounds:loadSounds()};
 return
}
const asset=file=>fs.readFileSync(path.join(__dirname,'../../Assets',file),'utf8');
function fields(text){
 const map=new Map();
 for(const [,key,num] of text.matchAll(/^\s*(\w+): ([-.\d]+)\s*$/gm))map.set(key,Number(num));
 for(const [,key,num] of text.matchAll(/propertyPath: (\w+)\s+value: ([-.\d]+)\s*$/gm))map.set(key,Number(num));
 return map;
}
function pick(map,keys){
 return Object.fromEntries(keys.split(' ').map(k=>{
  if(!Number.isFinite(map.get(k)))throw Error('Missing combat setting '+k);
  return [k,map.get(k)];
 }));
}
const classes=['Warrior','Archer','Mage'].map((name,id)=>{
 const cfg=pick(fields(asset('Data/Classes/'+name+'Data.asset')),
  'characterClass maxHealth attackPower defense damageReduction criticalChance criticalDamage attackRange attackAngle moveSpeed baseAttackInterval attackSpeed attackSpeedCap dashSpeed dashDuration dashCooldown maxMana manaRegeneration lifeSteal skillCooldownReduction manaCostReduction level50Health level50Attack level50Defense level50Mana level50AttackSpeedBonus manaRegenPer10Levels');
 if(cfg.characterClass!==id)throw Error(name+' class id mismatch');
 return cfg;
});
const rules=JSON.parse(asset('OutpostPreview/OutpostRules.json'));
const motion=JSON.parse(asset('OutpostPreview/OutpostMotion.json')).sheets;
const {frames}=JSON.parse(asset('OutpostPreview/OutpostFrames.json'));
const base=fields(asset('Prefabs/Enemies/Goblin.prefab'));
const enemies=['','_Archer','_Veteran','_Shaman','_Elite'].map(suffix=>{
 const variant=fields(asset('Prefabs/Enemies/Goblin'+suffix+'.prefab'));
 return pick(new Map([...base,...variant]),'maxHealth defense attackRange attackAngle windupDuration recoveryDuration attackDamage moveSpeed detectionRange projectileSpeed projectileMaxDistance projectileSpawnOffset projectileWarningAngle areaRadius retreatTriggerDistance retreatDuration retreatCooldown preferredRangeFraction enemyLevel baseExperience');
});
function tint(name){
 const [,r,g,b,a]=asset('Materials/MAT_AttackWarning'+name+'.mat').match(/_BaseColor: \{r: ([.\d]+), g: ([.\d]+), b: ([.\d]+), a: ([.\d]+)/);
 return '#'+[r,g,b,a].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
}
const colors={gold:tint(''),purple:tint('ForShaman')};
function loadSounds(){
 const sounds={...require('./battle-bank.cjs')};
 for(const name of ['Gate','Chime']){
  sounds[name]=fs.readFileSync(path.join(__dirname,'../../Assets/OutpostPreview/Sound',name+'.wav')).toString('base64')
 }
 return sounds
}
const sounds=loadSounds();
const timings=pick(fields(asset('Scenes/Visual_Test_2_5D.unity')),
 'gruntWindup veteranWindup eliteWindup');
module.exports={warrior:classes[0],classes,rules,frames,enemies,colors,sounds,timings,motion};
