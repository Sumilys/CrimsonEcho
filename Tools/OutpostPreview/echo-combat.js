// Only a direct, undodged hit can spend a mark. Keep the timer on the
// individual enemy even after refresh, displacement from the cap or expiry.
const firstSealReady=e=>e.weak>t&&!(e.sealSpentUntil>t);
function weakenedDamage(n,e,ongoing){
 if(!e||!(n>0)||!(e.weak>t))return n;
 if(ongoing||!firstSealReady(e))return n*weaken(e);
 e.sealSpentUntil=t+6;
 const high=e.weakRank===2;
 floats.push({x:p.x-.47,y:p.y-1.43,life:.62,label:high?'衰弱 −35%':'衰弱 −25%'});
 return n*(high?.65:.75)
}
function drawSeal(e,x,y){
 if(!(e.weak>t))return;
 const ready=firstSealReady(e),col=ready?'#f3d7ff':'#967caa';
 g.save();g.translate(x,y);
 g.beginPath();g.moveTo(0,-.145);g.lineTo(.103,-.019);g.lineTo(0,.141);g.lineTo(-.103,-.019);g.closePath();
 g.fillStyle=ready?'#602880':'#211c30';g.fill();g.lineWidth=.023;g.strokeStyle=col;g.stroke();
 if(ready)sparkle(0,0,.078,'#fff2cb');
 else line(-.045,0,.045,0,col,.022);
 g.restore()
}
function mobility(){
 if(equipped('hunt')&&p.huntUntil>t)return .15;
 if(equipped('walker')&&p.walkerUntil>t)return .03*p.walker;
 return 0
}
function movingShot(){
 if(!equipped('walker')||!walk||p.dash||p.push||hypot(p.vx,p.vy)<.1)return;
 p.walker=min(5,(p.walkerUntil>t?p.walker:0)+1);p.walkerUntil=t+2
}
// Plan at input, validate that same choice on release. Never silently convert
// a failed enhanced cast into a life payment. Control-only spells cannot amplify.
function paymentPlan(spell,modified){
 const cost=spell?manaPrice(spell):rules.burstCost;
 if(!modified||!equipped('overdraft'))return {cost,mode:'normal'};
 if(spell?.id==='slow'){announce('迟暮之咒不造成伤害，请直接施放');return}
 if(p.mp>=cost){
  if(p.mp<cost+15){announce('强化需要 '+(cost+15)+' 魔力，可直接施放普通法术');return}
  return {cost:cost+15,mode:'boost'}
 }
 return {cost,mode:'borrow'}
}
function castBudget(plan,commit=false){
 if(!plan)return false;
 const gap=max(0,plan.cost-p.mp),loss=gap*.004*heroStats.maxHealth;
 if(gap>0&&(plan.mode!=='borrow'||gap>25+1e-8||p.hp-loss<heroStats.maxHealth*.15-1e-8)){
  announce(plan.mode==='borrow'?'透支最多补 25 魔力，需保留 15% 生命':'魔力不足　需要 '+plan.cost+' MP');return false
 }
 if(commit){
  const spent=min(p.mp,plan.cost);p.mp-=spent;stats.mpSpent+=spent;
  if(loss>0){
   p.hp-=loss;p.noRegenUntil=t+3;
   announce('透支　−'+loss.toFixed(1)+' 生命　·　停回魔 3 秒',1.2)
  }else if(plan.mode==='boost')announce('强化施法　·　伤害 +25%',.75)
 }
 return true
}
