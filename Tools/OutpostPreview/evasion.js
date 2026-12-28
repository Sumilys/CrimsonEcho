// Draw from the actual traversed segment. A dash ending against a wall cannot
// leave feathers, dust or a departure seal on the other side.
const blinkOpacity=u=>1-.86*sin(PI*clamp(u,0,1))**2;
function drawDodge(role,path,age,duration){
 const {x,y,endX:ex,endY:ey,dir}=path;
 const u=clamp(age/duration,0,1),fade=clamp(1-(age-duration)/.31,0,1);
 if(!fade)return;
 const dx=ex-x,dy=ey-y,px=-sin(dir),py=cos(dir),length=hypot(dx,dy);
 g.save();
 if(role===0){
  // Two loose red folds and the brief metallic edge of a lowered pauldron.
  g.globalAlpha=fade*fade;
  if(length>.05){
   for(let i=0;i<2;i++){
    const h=.86-.18*i-.18*u;
    const tail=min(length,1.9)*fade;
    g.save();g.translate(ex,ey-h);g.rotate(dir);
    g.beginPath();g.moveTo(0,-.085);g.lineTo(-tail*.58,-.1+i*.1);
    g.lineTo(-tail,(-.17+i*.4)*u);g.lineTo(-tail*.33,.075);g.lineTo(0,.07);g.closePath();
    g.fillStyle=i?'#e288574f':'#b63435af';g.fill();g.restore();
   }
  }
  if(u<1)circle(ex,ey-.57,.61,'#fff2bd',.027,dir-.54,dir+.22);
  for(let i=0;i<12;i++){
   const b=clamp((age-.009*i)/.29,0,1);
   if(!b||b>=1)continue;
   const f=i/12,side=(i%2?1:-1)*(.09+.47*b);
   g.globalAlpha=(1-b)*.84;
   const q=.074*(1-b)+.02;
   g.fillStyle=i%4?'#bc9669':'#f6ca80';
   g.fillRect(x+dx*f+side*px,y+dy*f+side*py-.27*sin(PI*b),q,q*.72)
  }
 }else if(role===1){
  // A low arc following the roll, with three individual flight feathers.
  g.globalAlpha=fade;
  for(let i=0;i<3;i++){
   const v=clamp((age-.035*i)/.36,0,1);
   if(v<=0||v>=1)continue;
   const f=.12+i*.26,s=(i%2?-1:1)*(.11+.31*v);
   g.save();g.translate(x+dx*f+s*px,y+dy*f+s*py-.35-(.44+.13*i)*sin(v*PI));
   g.rotate(dir-1.4+v*(i%2?-2.2:2.2));g.globalAlpha=1-v*v;
   g.fillStyle=i%2?'#a8d5a4':'#e4ecc0';
   g.beginPath();g.moveTo(-.15,0);g.lineTo(-.04,-.06);g.lineTo(.08,-.05);g.lineTo(.16,0);g.lineTo(-.03,.052);g.closePath();g.fill();
   line(-.21,.025,.1,-.01,'#638d75',.013);g.restore()
  }
  if(length>.15){
   g.globalAlpha=fade*fade*.72;
   for(let j=0;j<10;j++){
    const a=j/10,b=a+.09,k=.22*fade;
    line(x+dx*a+k*px,y+dy*a+k*py-.16-.48*sin(a*PI),x+dx*b+k*px,y+dy*b+k*py-.16-.48*sin(b*PI),'#aec89d',.012+.018*b)
   }
  }
 }else{
  function sigil(sx,sy,rad,alpha){
   g.save();g.translate(sx,sy);g.scale(1,.5);g.globalAlpha=alpha;
   circle(0,0,rad,'#92d2ff',.028);
   for(let j=0;j<6;j++){
    const v=j*PI/3+age*1.7,w=v+2*PI/3;
    line(rad*cos(v),rad*sin(v),rad*cos(w),rad*sin(w),'#aad9ffd0',.019)
   }
   g.restore()
  }
  sigil(x,y,.43+.35*u,fade*(1-u*.68));
  if(u>.75)sigil(ex,ey,.76-.42*fade,fade);
  for(let i=0;i<18;i++){
   const f=i/17,b=clamp((age-f*duration)/.29,0,1);
   if(!b||b>=1)continue;
   const s=.25*sin(8*i+b*1.65);
   g.globalAlpha=1-b;
   sparkle(x+dx*f+s*px,y+dy*f+s*py-.16-.29*(i%4)-.55*b,.045+.047*(i%3===0),i%2?'#93bcff':'#e6fbff')
  }
  if(u>0&&u<1){g.globalAlpha=sin(u*PI);pool(ex,ey-.76,.33,.92,'#7eacffd2');line(ex,ey-1.38,ex,ey-.16,'#e5f3ff',.021)}
 }
 g.restore()
}
