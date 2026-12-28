// The camera can pan during the approach. Plant feet in court space, then
// derive the pelvis and bent knees relative to them, never the other way round.
// Source pixels are those of RegentMotion's first two-handed rest pose.
const marchUnit=officerScale(10)/96;
const marchSpans=[62,62,62,62,61,56];
const marchMarks=[-20];
for(let i=marchSpans.length-1;i>=0;i--)marchMarks.unshift(marchMarks[0]+marchSpans[i]);
marchMarks.unshift(marchMarks[0]+62);
function bootPrint(king,n){
 const near=n%2===0;
 return {x:king.x+Math.sign(king.x)*marchUnit*marchMarks[n+2],
         y:king.y+(near?1:-1)*marchUnit,near}
}
function marchAt(king,a){
 const count=courtSteps.length,last=courtSteps[count-1];
 let i=courtSteps.findIndex(s=>s>a);
 if(i===-1)i=count-1;
 const start=courtSteps[i-1]||0;
 const u=clamp((a-start)/(courtSteps[i]-start),0,1);
 const side=Math.sign(king.x);
 const prev=bootPrint(king,i-2),support=bootPrint(king,i-1),land=bootPrint(king,i);
 const phase=smoothBeat(u,.17,.993);
 const v=clamp((u-.16)/.84,0,1);
 const height=sin(PI*v)**1.26*(18-4*v);
 const swing={...land,x:between(prev.x,land.x,phase),lift:height,
  pitch:sin(PI*v)*(-.24*cos(PI*v)-.038),fixed:u<=.16||u===1};
 support.lift=support.pitch=0;support.fixed=true;
 const feet=swing.near?[support,swing]:[swing,support];
 // Decelerate only on the final plant. A loaded foot supports the stance for
 // the whole of the following stride, including its short double support.
 const travel=i===count-1?u+u*u*(1-u):i===0?u*u*(2-u):u;
 const center=(between(prev.x,land.x,travel)+support.x)*.5-8*side*marchUnit;
 const since=a-(a>=last?last:start);
 const load=3.55*sin(PI*clamp(since/.257,0,1));
 const rise=4.3*sin(PI*u)**2;
 const lean=sin(PI*u)*(swing.near?-1:1);
 return {x:center,y:king.y,feet,flip:side<0,drop:load-rise,lean,settle:smoothBeat(a,last+.105,last+.29)}
}
// Reuse the original painter's sabatons, mail, and knee caps as rigid parts.
// The leg behind the tabard and the one by the cloak have separate silhouettes.
const mailCuts={
 top:[0,0,222,0,222,221,179,221,174,180,171,170,160,170,150,172,139,174,132,175,125,186,119,182,114,185,105,191,99,185,95,180,94,172,83,168,80,184,73,198,0,198],
 far:[73,197,83,196,88,193,98,193,105,196,116,196,116,213,73,213],
 near:[135,199,144,199,149,195,159,193,170,196,174,201,174,212,135,212],
 plate:[134,178,143,174,151,171,161,169,168,170,167,179,159,186,150,191,140,190,134,186],
 shin:[140,183,164,179,172,181,171,195,163,199,146,198,140,199]
};
function stampMail(frame,mask,x,y,sx,sy,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.translate(-sx,-sy);
 g.beginPath();g.moveTo(mask[0],mask[1]);
 for(let i=2;i<mask.length;i+=2)g.lineTo(mask[i],mask[i+1]);
 g.closePath();g.clip();
 g.drawImage(imgs[frame.image],frame.x,frame.y,frame.w,frame.h,0,0,frame.w,frame.h);
 g.restore()
}
function marchLeg(frame,foot,body){
 const k=foot.near?1:-1;
 const hx=121+13*k,hy=153+body.drop;
 const ax=121+(foot.x-body.x)*(body.flip?-1:1)/marchUnit;
 const ay=211+k-foot.lift-10;
 const dx=ax-hx,dy=ay-hy,len=max(1,hypot(dx,dy));
 const bend=Math.sqrt(max(0,32**2-len*len/4));
 const kneeX=between(hx+dx*.52-bend*dy/len,foot.near?151:93,body.settle);
 const kneeY=between(hy+dy*.52+bend*dx/len,foot.near?181:177,body.settle);
 // Leather behind the moving plates closes the gap as the knee bends.
 g.save();g.lineCap=g.lineJoin='round';
 for(const [color,width] of [['#140f11',31],['#372826',27],['#4a3730',19]]){
  g.beginPath();g.moveTo(hx,hy);g.lineTo(kneeX,kneeY);g.lineTo(ax,ay);
  g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 g.restore();
 const shin=atan2(ay-kneeY,ax-kneeX)-PI/2;
 stampMail(frame,mailCuts.shin,ax,ay-1,156,198,shin);
 stampMail(frame,foot.near?mailCuts.near:mailCuts.far,ax,ay,foot.near?157:101,foot.near?202:200,foot.pitch);
 stampMail(frame,mailCuts.plate,kneeX,kneeY,151,181,shin*.32)
}
function paintMarch(body){
 const frame=pose('RegentMotion',2,0);
 for(const foot of body.feet){
  g.save();g.globalAlpha*=1-.79*foot.lift/18;
  pool(foot.x,foot.y,.342,.104,'#080509eb');g.restore()
 }
 g.save();g.translate(body.x,body.y);g.scale(body.flip?-marchUnit:marchUnit,marchUnit);
 g.translate(-121,-211);
 for(const foot of body.feet)marchLeg(frame,foot,body);
 stampMail(frame,mailCuts.top,121,152+body.drop,121,152,body.lean*.027);
 g.restore()
}
