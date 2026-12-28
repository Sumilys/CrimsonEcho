// Chapter 1–3, standalone encounter. All inventory and checkpoints live only in this tab.
const groveArt=9+config.motion.length;
const forestButton=[645,661,155,40],secondSlot=[524,421,229,75];
let forestWave=0,thirdDraw=false;
const groveProps=[
 [-10.8,-3.9,2.35,2.23,9],[-7.3,2.7,2.12,2.58,10],[-3.9,-3.75,2.7,1.9,12],
 [4.7,3.84,2.72,1.92,11],[7.8,-3.9,1.42,2.33,13],[11.45,1.42,2.67,1.95,14]
];
// The cart and stump occupy the two original solid sites. Keep gameplay bounds unchanged.
P.push([1013,80,500,353],[564,16,407,478],[24,18,474,480],
 [18,626,488,295],[600,517,310,486],[1019,582,499,351]);
const forestCover=[
 ['破车',.86,.73,1.22,.19],['石祠',.85,.81,2.3,.14],['老树桩',.87,.81,.92,.21],
 ['倒木',.82,.61,.49,.17],['骨旗',.64,.45,1.8,.18],['木拒马',.94,.68,1.13,.16]
].map(([name,widthScale,depth,height,inset])=>({name,widthScale,depth,height,inset}));
const forestWaves=[
 [[-6.6,-.24,6],[-2,3.6,7],[1,-2,0],[4,1,5]],
 [[5,-2,6],[7,2,7],[9.6,.2,3],[-9.7,2.5,7]],
 [[0,.7,8]]
];
const woodsUnit=(maxHealth,defense,moveSpeed,attackDamage,attackRange,attackAngle,windupDuration,recoveryDuration)=>({
 maxHealth,defense,moveSpeed,attackDamage,attackRange,attackAngle,windupDuration,recoveryDuration,detectionRange:32,baseExperience:185,enemyLevel:7
});
enemies.push(woodsUnit(136,7,2.62,23,1.37,90,.57,1.24),woodsUnit(77,2,3.79,18,1.48,49,.47,.96),
 woodsUnit(485,9,3.05,30,2.14,129,.72,1.05));
function continueStage(){if(stage>=2)cityCamp(stage+1,false);else if(stage===1)forestCamp(false);else gateCamp(false)}
function forestCamp(direct){
 const save=direct?{level:growing?6:1,xp:growing?170:0,echo:null,second:null,wear:true,wear2:true}:
  {level:p.level,xp:p.xp,echo:p.echo||checkpoint?.echo,second:p.second,wear:!!p.echo,wear2:true};
 reset();checkpoint={...save,direct,forest:true};
 p.level=save.level;p.xp=save.xp;p.echo=save.echo;p.second=save.second;recalc();clearInput();
 if(direct&&growing){viaCamp=true;offerEcho()}
 else phase='camp'
}
function startForest(save){
 reset();field(2);checkpoint=save;forestWave=1;
 Object.assign(p,{x:-13,y:.5,level:save.level,xp:save.xp,echo:save.wear?save.echo:null,second:save.wear2?save.second:null});
 recalc();p.hp=heroStats.maxHealth;p.mp=heroStats.maxMana;
 foes=forestWaves.flatMap((group,i)=>group.map(s=>({...makeEnemy(s),side:false,wave:i+1,enemyLevel:7+i,xp:i===2?225:185})));
 if(roundB>=4||save.duel){
  const chief=foes.find(e=>e.k===8);
  chief.hp=chief.max=growing?845:480
 }
 if(save.duel)startDuel(8);
 cue('Gate',.16)
}
function stageForestWave(){
 if(waveWait||!foes.length||foes.some(canHit))return;
 waveWait=2.2;
 const next=forestWave+1;
 if(next===2&&p.x>1)for(const e of foes)if(e.wave===next){e.x=-e.x;e.flank*=-1}
 if(next===3&&distance(p,foes[0])<4)foes[0].x=p.x>0?-5.4:5.4;
 announce(next===2?'林间伏兵　·　留心两侧的短刀':'战鼓骤停　·　折旗者现身',2.2);
 cue('Gate',.18)
}
function forestTitle(){
 return waveWait?'来袭　'+waveWait.toFixed(1)+' 秒':['','林口　盾阵','夹击　伏兵','折旗者'][forestWave]
}
// The cleaver cracks the ground in a straight line. Cover ends the fissure.
function chiefIntent(e,d,a){
 if(e.k!==8||d>6.7||!clear(e,p,.09))return false;
 const rush=d>3.5;
 if(!rush&&(e.swings||0)%(e.hp<=e.max*.5?2:3)!==1)return false;
 if(e.nextFault>t)return false;
 if(!admitAttack(e,.92))return true;
 e.dir=a;e.wind=.92;e.lock={x:p.x,y:p.y};e.fault=[];
 e.swings=(e.swings||0)+1;
 for(let i=1;i<=8;i++){
  const q={x:e.x+i*.88*cos(a),y:e.y+i*.88*sin(a)};
  if(!clear(e,q,.08))break;
  e.fault.push(q)
 }
 return true
}
function insideFault(e,target){
 const end=e.fault.at(-1);
 if(!end)return false;
 const d=clamp((target.x-e.x)*cos(e.dir)+(target.y-e.y)*sin(e.dir),.88,distance(e,end));
 const nearest={x:e.x+d*cos(e.dir),y:e.y+d*sin(e.dir)};
 return distance(nearest,target)<=.73&&clear(nearest,target)&&clear(e,target)
}
function fissure(e){
 const end=e.fault.at(-1);
 if(!end)return;
 const length=distance(e,end),u=1-e.wind/.92;
 g.save();g.translate(e.x,e.y);g.rotate(e.dir);
 g.beginPath();g.arc(length,0,.73,-PI/2,PI/2);g.arc(.88,0,.73,PI/2,PI*1.5);
 g.closePath();g.fillStyle='rgba(189,59,30,'+(.24+u*.27)+')';g.fill();
 g.lineWidth=.032;g.strokeStyle='#ffb064';g.stroke();g.clip();
 for(const s of [-1,1]){
  line(.88,s*.64,length,s*.64,'#ffd4938a',.018);
  for(let i=0;i<e.fault.length;i++){
   const d=.88+i*.88;
   line(d-.23,s*.66,d,s*.47,'#ffcf83',.03);
   line(d,s*.47,d+.15,s*.66,'#ffcf83',.03)
  }
 }
 for(let i=0;i<e.fault.length*4;i++){
  const x=i*.22+.27,y=.14*sin(i*37),ny=.14*sin((i+1)*37);
  const col=x<length*u?'#ffe1a3':'#ce6844';
  line(x,y,x+.22,ny,'#44211c',.105);line(x,y,x+.22,ny,col,.04);
  if(i%3===1)line(x,y,x-.21,(i%2?1:-1)*.42,col,.027)
 }
 g.restore()
}
function chiefBlow(e,damage){
 if(insideFault(e,p))hurt(damage,e.k,e);
 for(const q of e.fault)effect('fissure',q,.43);
 e.fault=null;e.cd=1.36;e.nextFault=t+3.1;shake=.14;cue('Rubble',.27,e)
}
function forestCombatArt(){
 for(const f of fx)if(f.type==='fissure'){
  g.save();g.globalAlpha=f.life/f.total;pool(f.x,f.y,1.04,1.04,'#ff7936');
  const u=1-f.life/f.total;
  for(let i=0;i<7;i++){
   const a=i*5.2+f.x*1.7+f.y*5.3;
   const x=f.x+.44*sin(a),y=f.y+.22*cos(a)-4*u*(1-u)*(.11+.073*i);
   g.fillStyle='#362226';g.fillRect(x,y,.093,.13);
   line(x,y,x+.093,y,'#ffcd8e',.025);
   if(sin(a)>.67)sparkle(x+.055,y-.13,.041,'#ffda9b')
  }
  g.restore()
 }
}
