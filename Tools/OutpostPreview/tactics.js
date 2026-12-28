// 0 原版，1 保留 B 的移动和战术，2 仅在 B 的基础上缩短近战前摇。
// 3 保留 B2 时序，增加有落点的近战步法和迎击。
// 4 增加可绕背的架盾反击、回刀与奥术爆心。
let roundB=4;
const meleeWindups={0:config.timings.gruntWindup,2:config.timings.veteranWindup,4:config.timings.eliteWindup};
function windupFor(k){
 return roundB>=2 && k in meleeWindups ? meleeWindups[k] : enemies[k].windupDuration
}
const cadence={next:0,last:-10,pair:false};
function resetCadence(){
 cadence.next=0;cadence.last=-10;cadence.pair=false
}
function admitAttack(unit,windup){
 if(!roundB||practice)return true;
 if(t<cadence.next)return false;
 let active=0;
 for(const other of foes){
  if(other===unit||!other.wind)continue;
  if(++active>=2||abs(other.wind-windup)<.23)return false
 }
 // Two closely spaced starts earn a longer gap before the next pair.
 cadence.pair=!cadence.pair&&t-cadence.last<.8;
 cadence.next=t+(cadence.pair?.8:.36);
 cadence.last=t;
 return true
}
function approach(e,d){
 if(stepRange(e))return intercept(e,d);
 if(!roundB||practice||e.k===4||d<.01)return p;
 const spec=enemies[e.k],ranged=e.k===1||e.k===3;
 const rx=(e.x-p.x)/d,ry=(e.y-p.y)/d;
 if(e.k===2){
  // 老兵只预判已经走出的速度。冲刺和最后一步不再追未来落点。
  const lead=min(.28,max(0,d-spec.attackRange)/4);
  const target={x:p.x+p.vx*lead,y:p.y+p.vy*lead};
  return clear(p,target,.28)?target:p
 }
 const mates=[];
 for(const o of foes){
  if(o===e||!canHit(o)||o.side!==e.side||o.k===1||o.k===3||o.k===5||distance(o,p)>=10)continue;
  mates.push(o)
 }
 if(!mates.length)return p;
 if(!ranged){
  // 最靠前的单位直追，另外两名按出生方位分开，贴近后收回。
  let behind=false;
  for(const o of mates)if(distance(o,p)<d-.2){behind=true;break}
  if(!behind)return p;
  const offset=min(1.65,(d-spec.attackRange)*.74);
  const target={x:p.x-ry*offset*e.flank,y:p.y+rx*offset*e.flank};
  return clear(p,target,.28)?target:p
 }
 // 在射程边缘选可走、可见、与前排夹角较大的射击点。
 const radius=spec.attackRange*spec.preferredRangeFraction;
 let best=p,score=-Infinity;
 for(const angle of [0,.55,-.55,.97,-.97]){
  const x=rx*cos(angle)-ry*sin(angle),y=ry*cos(angle)+rx*sin(angle);
  const point={x:p.x+radius*x,y:p.y+radius*y};
  if(!clear(p,point,.28)||!clear(e,point,.28))continue;
  let overlap=0;
  for(const ally of mates){
   const projection=((ally.x-p.x)*x+(ally.y-p.y)*y)/max(.01,distance(p,ally));
   overlap=max(overlap,projection);
  }
  const value=-distance(e,point)*.26-4*max(0,overlap-.48);
  if(value>score){best=point;score=value}
 }
 return best
}
