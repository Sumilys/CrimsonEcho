// One right-click for martial paths. Mage slots keep their equipment order.
const arts={
 brand:{name:'魔刃解放',duration:5,cd:16,icon:1,color:'#ff9d47',sound:'Ignite',
   lines:['5 秒内横斩伤害 +50%，剑气强化至 100%','剑气飞行 6 米，最多再击中 3 名远敌']},
 fury:{name:'狂血沸腾',duration:5,cd:20,icon:3,color:'#ff5655',sound:'Fury',
   lines:['5 秒停流血、免击退，攻速 +25%','普攻吸血 +12 个百分点，生命 ≤30% 时改为 +20']},
 gale:{name:'风行箭舞',duration:4,cd:14,icon:6,color:'#83ffcb',sound:'Gale',
   lines:['4 秒内朝准心自动射击，攻速 +35%','射击时全速移动，仍可闪避和转向']},
 stars:{name:'贯星一矢',charge:.55,cd:9,icon:7,color:'#ffda86',sound:'Aim',
   lines:['蓄力 0.55 秒射出穿透箭，首敌 460%，其后 220%','命中有印记的敌人再增伤 30%，闪避可取消']}
};
function routeArt(route,role=job){
 if(!route||role===2)return null;
 return role===0?(route==='fury'?arts.fury:arts.brand):(route==='stars'?arts.stars:arts.gale)
}
const mainTechnique=()=>routeArt(p.promotion);
const activeName=()=>mainTechnique()?.name||profile.skill;
const artActive=art=>p.buff>0&&mainTechnique()===art;
const unyielding=()=>job===0&&!p.promotion&&p.buff>0;
const mainCooldown=()=>mainTechnique()?.cd*heroStats.cooldown/profile.cooldown||heroStats.cooldown;
const drawingStar=()=>job===1&&lockedTo('stars')&&p.cast>0;
function castTime(){
 return drawingStar()?arts.stars.charge:isElement(p.spell)?spellInfo(p.spell).wind:rules.burstWindup
}
function useTechnique(art,target){
 if(art===arts.stars){
  p.cast=art.charge;p.cut=target&&distance(target,p)>.02?atan2(target.y-p.y,target.x-p.x):aim;
  p.lock=null;cue(art.sound,.203);
  return
 }
 const old=rate();
 p.buff=art.duration;p.skillCD=mainCooldown();stats.casts++;
 if(art===arts.fury)p.push=null;
 slash*=old/rate();
 effect(art===arts.gale?'feather':'resolve',p,.5,{art});
 cue(art.sound,.234);announce(art.name,1)
}
function fireStar(){
 // A tap starts the draw. Dashing before release spends no cooldown.
 const dir=p.cut;
 bolts.push({x:p.x,y:p.y,origin:{x:p.x,y:p.y},dx:cos(dir),dy:sin(dir),limit:heroStats.attackRange+2,
  travel:0,speed:29,piercing:true,hit:new Set(),power:currentPower(),crit:Math.random()<heroStats.criticalChance});
 p.skillCD=mainCooldown();p.recover=p.rest=.18;
 stats.casts++;cue('Pierce',.28)
}
function pierceImpact(b,target){
 const guard=guardBolt(target,b);
 const marked=quarryStacks(target)>0;
 const power=b.power*(b.hit.size?2.2:4.6)*(marked?1.3:1)*(b.crit?heroStats.criticalDamage:1);
 strike(target,power*guard,b.crit,false,marked&&quarryStacks(target)>=3+echoRank('quarry')?.9:1);
 stats.skillsHit++;b.hit.add(target);
 if(marked)floatingWord(target,'贯星',arts.stars.color);
 cue(guard<1?'Guard':'Shaft',.23,target,.72);
 return guard===1&&b.hit.size<3
}
function drawStarCharge(){
 const f=clamp(1-p.cast/arts.stars.charge,0,1),col=arts.stars.color;
 g.save();g.translate(p.x,p.y-.73);g.rotate(p.cut);
 for(const s of [1,-1]){
  const offset=(1-f)*.34+.04;
  line(.39,offset*s,1.16+f,.04*s,col+'99',.023);
  line(.66+f*.43,0,.37+f*.42,.095*s,'#ffe4a4',.037)
 }
 sparkle(.66+f*.43,0,.07+.12*f,'#fff6d2');g.restore()
}
function drawStarShot(){
 pool(-.46,0,1.43,.27,'#e1982580');
 line(-1.94,0,.07,0,'#d19743',.09);line(-1.23,0,.16,0,'#fffdd0',.047);
 sparkle(.03,0,.22,'#fff4bb');
 for(const s of [-1,1])line(-.85,.13*s,.14,0,'#ffd680',.03)
}
