// Distinct botanical silhouettes, still reference geometry rather than scanned specimens.
const TAU=Math.PI*2;
function drawWoodlandPerennials(b,{info,s,detail,rand},{bud,foliageKind,shade,detailedFlower}){
 const a=info.appearance,type=a.shootProfile,h=s.height,w=s.spread,LH=Math.min(h,s.leafHeight);
 const trillium=type==='grandiflorumDouble'||type==='camschatcense',double=type==='grandiflorumDouble',dwarf=type==='humile',disporum=type==='flavens';
 const heads=Math.max(1,Math.round((trillium?3:dwarf?7:4)*Math.max(.64,detail)*Math.max(.3,s.leafDensity)));
 const leafKind=foliageKind(info),stem=a.stemColor,flower=s.flowerColor;
 for(let i=0;i<heads;i++){
  const az=.81+i*2.399963,R=w*(i?.10+.09*Math.sqrt(i/heads):.04),height=(.91-.17*i/heads)*s.leafScale;
  const root=[Math.sin(az)*R,0,Math.cos(az)*R],axis=t=>[root[0]+Math.sin(az)*w*(trillium?.04:dwarf?.16:disporum?.23:.40)*t*t,LH*height*(trillium?t*.70:dwarf?t*.89:Math.sin(t*(disporum?1.98:2.22))*.88),root[2]+Math.cos(az)*w*(trillium?.04:dwarf?.16:disporum?.23:.40)*t*t];
  let prev=root;
  for(let j=1;j<=12;j++){
   const at=axis(j/12);
   b.branch(prev,at,Math.min(.004,h*(trillium?.014:.008)),stem,'stem-woodland-perennial');
   prev=at;
  }
  if(trillium){
   const hub=axis(1),leaf=Math.min(a.leafLength,w*.37,LH*.65)*(i?.90:1)*s.leafScale;
   for(let j=0;j<3;j++){
    const yaw=az+j*TAU/3;
    b.add('wavyElliptic',leafKind,shade(rand,s.leafColor,.042),...hub,leaf*1.26,leaf,leaf,1.35,yaw,0);
   }
   if(!s.bloom)continue;
   const radius=Math.min(a.flowerRadius,h*.22,w*.195),top=[hub[0]+Math.sin(az)*w*.03,Math.min(h-radius*.44,hub[1]+radius*1.21),hub[2]+Math.cos(az)*w*.03];
   b.branch(hub,top,Math.min(.002,h*.008),stem,'pedicel-trillium');
   for(let j=0;j<3;j++)b.add('lanceSerrate','sepal-trillium','#859458',...top,radius*.38,radius*.80,radius*.79,1.64,az+Math.PI/3+j*TAU/3,0);
   if(double){
    for(let layer=0;layer<4;layer++){
     const petals=layer?5:3,L=radius*(1-layer*.16),y=top[1]+layer*radius*.073;
     for(let j=0;j<petals;j++)b.add('violetPetalRound','petal-trillium-double',shade(rand,flower,.025),top[0],y,top[2],L*.91,L,L,1.34-layer*.22,az+layer*.51+j*TAU/petals,0);
    }
   }else{
    for(let j=0;j<3;j++)b.add('violetPetalRound','petal-trillium-single',shade(rand,flower,.025),...top,radius*.84,radius,radius,1.39,az+j*TAU/3,0);
    for(let j=0;j<6;j++){
     const yaw=az+j*TAU/6,at=[top[0]+Math.sin(yaw)*radius*.18,top[1]+radius*.22,top[2]+Math.cos(yaw)*radius*.18];
     b.branch(top,at,radius*.016,'#d9c884','filament-trillium');b.add(bud,'anther-trillium','#d2ad49',...at,radius*.05,radius*.105,radius*.055,.42,yaw,0);
    }
    for(let j=0;j<3;j++){
     const yaw=az+j*TAU/3,at=[top[0]+Math.sin(yaw)*radius*.10,top[1]+radius*.27,top[2]+Math.cos(yaw)*radius*.10];
     b.branch([top[0],top[1]+radius*.17,top[2]],at,radius*.02,'#a3a762','stigma-trillium');
    }
   }
   if(i===0)b.flower([top[0],top[1]+radius*.22,top[2]],radius*1.9,.13,az,0);
   continue;
  }
  const nodes=dwarf?7:disporum?6:9;
  for(let j=0;j<nodes;j++){
   const at=axis(.22+.76*j/(nodes-1)),yaw=az+(j%2?1:-1)*(dwarf?1.06:.95),leaf=Math.min(a.leafLength,w*(dwarf?.27:.33),LH*.44)*(1-j*.038)*s.leafScale;
   b.add('wavyElliptic',leafKind,shade(rand,s.leafColor,.048),...at,leaf*(dwarf?.89:1),leaf,leaf,1.27+j*.051,yaw,0);
   if(!s.bloom||(disporum?j!==nodes-1:j<2||j>nodes-2))continue;
   const flowerCount=disporum?2:dwarf||j===2?1:2;
   const length=Math.min(a.flowerLength,h*.16,w*.20),width=length*(disporum?.53:.39);
   for(let k=0;k<flowerCount;k++){
    const direction=az+.25+(k-.5)*.78,reach=length*(.38+k*.19),site=[at[0]+Math.sin(direction)*reach,at[1]-length*.38,at[2]+Math.cos(direction)*reach];
    b.branch(at,site,Math.min(.0011,h*.006),stem,'pedicel-woodland-perennial');
    if(disporum){
     detailedFlower(b,{x:site[0],y:site[1],z:site[2],r:length,shape:'fritillariaBell',palette:{type:'flavens'},color:flower,tilt:.21,yaw:direction,markInspection:false},{bud,rand,shade});
    }else{
     b.add('bell6','petal-polygonatum',flower,...site,width,length,width,Math.PI+.14,direction,0);
    }
    if(i===0&&j===(disporum?nodes-1:3)&&k===0)b.flower([site[0],site[1]-length*.58,site[2]],length*2.0,0,direction,0,{cameraAxis:[Math.sin(direction),-.30,Math.cos(direction)]});
   }
  }
 }
}
function drawAroid(b,{info,s,detail,rand},{bud,foliageKind,shade}){
 const a=info.appearance,type=a.shootProfile,h=s.height,w=s.spread;
 const taro=type==='illustris'||type==='blackMagic',cobra=type==='sikokianum';
 const stem=a.stemColor,span=Math.min(a.leafLength,w*(taro?.67:.40),h*(taro?.77:.55))*s.leafScale;
 if(s.leafDensity>0){
  if(cobra){
   const joint=[0,h*.43,0];
   b.branch([0,0,0],joint,Math.min(.008,h*.026),stem,'stem-woodland-aroid');
   for(let i=0;i<2;i++){
    const direction=.54+i*Math.PI*1.06,rr=w*(i?.15:.19),hub=[Math.sin(direction)*rr,h*(i?.61:.71),Math.cos(direction)*rr];
    b.branch(joint,hub,Math.min(.004,h*.016),'#7d985c','petiole-woodland-aroid');
    const count=i?3:5;
    for(let j=0;j<count;j++){
     const fromCenter=j-(count-1)*.5,length=span*(1-Math.abs(fromCenter)*.15);
     b.add('wavyElliptic','leaf-woodland-aroid',shade(rand,s.leafColor,.058),...hub,length*.83,length,length,1.34+Math.abs(fromCenter)*.10,direction+fromCenter*.77,0);
    }
   }
  }else{
   const leaves=Math.max(1,Math.round((taro?7:9)*Math.max(.58,detail)*s.leafDensity));
   for(let i=0;i<leaves;i++){
    const t=(i+.5)/leaves,angle=.34+i*2.399963,reach=w*(taro?.12+.12*t:.08+.17*t);
    const attach=[Math.sin(angle)*reach,h*(taro?.74-.31*t:.35-.17*t)*s.leafScale,Math.cos(angle)*reach];
    b.branch([attach[0]*.14,0,attach[2]*.14],attach,Math.min(taro?.011:.004,h*.025)*(1-t*.38),stem,'petiole-woodland-aroid');
    const L=span*(.79+.21*Math.sin(t*Math.PI));
    const kind=taro?'leaf-colocasia-'+type:foliageKind(info);
    b.add(taro?'colocasiaShield':'aroidArrow',kind,shade(rand,s.leafColor,.065),...attach,L,L,L,1.65+t*.31,angle,0);
   }
  }
 }
 const ripe=a.fruitMonths?.includes(s.month),green=a.greenFruitMonths?.includes(s.month);
 if(!s.bloom&&!ripe&&!green)return;
 const L=Math.min(cobra?.105:.19,h*(cobra?.47:.66),w*.43);
 const y=h*(cobra?.61:.48),origin=[0,y,0],yaw=.22;
 b.branch(cobra?[0,h*.43,0]:[0,0,0],origin,Math.min(.005,h*.021),stem,'scape-woodland-aroid');
 if(s.bloom){
  b.add(cobra?'arisaemaHood':'arumHood',cobra?'spathe-arisaema':'spathe-arum',s.flowerColor,...origin,L,L,L,.04,yaw,0);
  const crown=[0,y+L*(cobra?.55:.41),L*(cobra?.31:.148)],lower=[0,y+L*.16,L*.15];
  const size=Math.min(cobra?.012:.005,L*(cobra?.17:.062));
  b.branch(lower,crown,size*(cobra?.49:.58),cobra?'#f4f0e8':'#bfab54','column-woodland-aroid');
  b.add(bud,'appendix-woodland-aroid',cobra?'#f7f3e9':'#d6ba61',...crown,size,size*(cobra?.94:2.1),size);
  b.flower([0,crown[1],crown[2]+size*.52],L*.53,0,yaw,0,{cameraAxis:[.18,.21,1]});
 }else{
  const top=[0,y+L*.62,L*.02];
  b.branch(origin,top,L*.019,stem,'fruit-axis-arum');
  const berries=detail<.7?24:43;
  for(let i=0;i<berries;i++){
   const t=(i+.5)/berries,az=i*2.399963,r=L*.10*Math.sin(Math.PI*t)**.58;
   const size=Math.min(.0048,L*.039),at=[Math.sin(az)*r,y+L*(.15+t*.46),Math.cos(az)*r];
   b.add(bud,'berry-arum',shade(rand,ripe?(i%5===0?'#da602e':'#cb4628'):'#849850',.08),...at,size*.86,size,size*.83);
  }
 }
}
export const EXTENDED_FORMS=new Set(['airy','torch','hellebore','clematis','climbingrose','conifer','tree','shrub','mophead','heuchera','fern','cyclamen','tulip','narcissus','iris','lily','globe','bell','rosette','cactus','waterlily','floating','aquatic','fivepetal']);
export function drawBotanical(b,{info,s,p,detail,rand},kit){
 const {bud,cone,flower,shade}=kit,h=s.height,w=s.spread,form=info.form;
 const green=s.leafColor||info.leafColor||'#567447',brown='#80715b',color=info.flower,dormant=s.dormant,a=info.appearance||{},leafKind=kit.foliageKind?.(info)||'leaf';
 if(a.architecture==='woodlandAroids'){drawAroid(b,{info,s,detail,rand},kit);return;}
 if(a.architecture==='woodlandPerennials'){drawWoodlandPerennials(b,{info,s,detail,rand},kit);return;}
 const count=n=>Math.max(1,Math.round(n*detail));
 const leaf=(x,y,z,size,a,pitch=1.05,shape='leaf',base=green)=>{
  b.add(shape,leafKind,shade(rand,base,.08),x,y,z,size*.8,size,size,pitch,a,0);
 };
 const flatFlower=(x,y,z,r,petals=5,layers=1,tilt=0)=>{
  for(let layer=0;layer<layers;layer++)for(let j=0;j<petals;j++){
   const a=j*TAU/petals+layer*.45,length=r*(1-layer*.16);
   b.add('petal','petal',shade(rand,color,.04),x,y+layer*r*.05,z,length*.85,length,length,Math.PI/2+tilt-layer*.1,a,0);
  }
  b.add(bud,'seed','#c8ad52',x,y+.008,z,r*.14,.009,r*.14);
 };
 if(form==='airy'){
  if(dormant)return;
  for(let i=0;i<count(11);i++){
   const a=i*2.399,x=Math.sin(a)*w*.25,z=Math.cos(a)*w*.25,y=h*(.6+rand()*.35);b.branch([0,0,0],[x,y,z],.0015,green);
   for(let k=1;k<5;k++){const t=k/6;leaf(x*t,y*t,z*t,Math.min(.08,w*.16),a+k*2.4,.8,'serrated');}
   if(s.bloom)for(let j=0;j<count(9);j++){const aa=j*2.399,rr=Math.sqrt(j/9)*Math.min(.12,w*.2),end=[x+Math.sin(aa)*rr,y+.04-rand()*.04,z+Math.cos(aa)*rr];b.branch([x,y-.08,z],end,.00065,green);flatFlower(...end,.014,5);}
  }return;
 }
 if(form==='torch'){
  if(dormant)return;
  for(let i=0;i<count(34);i++)leaf(0,.01,0,Math.min(w*.85,h*.7),i*2.399,.45,'blade');
  if(s.bloom)for(let i=0;i<count(5);i++){
   const a=i*2.399,x=Math.sin(a)*w*.2,z=Math.cos(a)*w*.2,y=h*(.78+rand()*.18);b.branch([x,0,z],[x,y,z],.004,green);
   for(let j=0;j<count(110);j++){const t=j/count(110),aa=j*2.399,rr=.025*Math.sin(t*Math.PI);b.add('petal','petal',color,x+Math.sin(aa)*rr,y-.22+t*.22,z+Math.cos(aa)*rr,.012,.026,.021,2.5,aa,0);}
  }return;
 }
 if(['tree','shrub','conifer'].includes(form)){
  const trunk=form==='shrub'?.06:h*.27;
  b.branch([0,0,0],[w*.025,h*.92,0],Math.max(.008,h*.012),brown);
  for(let i=0;i<count(form==='shrub'?22:32);i++){
   const t=(i+.5)/count(form==='shrub'?22:32),a=i*2.399,r=w*.42*(form==='conifer'?(1-t):Math.sin(Math.PI*t)*.7+.25),y=trunk+(h-trunk)*t;
   const end=[Math.sin(a)*r,y,Math.cos(a)*r],base=[0,y*.75,0];
   b.branch(base,end,Math.max(.002,h*.004)*(1-t*.7),brown);
   if(dormant)continue;
   if(form==='conifer'){
    for(let j=0;j<9;j++){const q=j/9,xx=end[0]*q,zz=end[2]*q;for(const side of [-1,1])b.add('blade','leaf',shade(rand,green),xx,y-.06+q*.06,zz,.055,Math.min(.18,h*.12),.07,.7,a+side*.8,0);}
   }else for(let j=0;j<count(28);j++){
    const t2=rand(),aa=j*2.399,r2=w*.14*Math.sqrt(rand()),xx=end[0]+Math.sin(aa)*r2,zz=end[2]+Math.cos(aa)*r2,yy=y+(rand()-.5)*h*.12;
    leaf(xx,yy,zz,Math.min(.13,w*.17),aa,1.1);if(s.bloom&&j%9===0)flatFlower(xx,yy+.025,zz,.04);
   }
  }
  return;
 }
 if(['clematis','climbingrose'].includes(form)){
  // An explicitly visible support represents a trained climbing plant.
  for(const x of [-w*.34,w*.34])b.branch([x,0,0],[x,h,0],.007,'#aeaa8d');
  for(let j=1;j<6;j++)b.branch([-w*.34,h*j/6,0],[w*.34,h*j/6,0],.003,'#aeaa8d');
  for(let i=0;i<5;i++){
   const phase=i*1.6;let prev=[(i-2)*w*.06,0,.018];
   for(let j=1;j<19;j++){
    const t=j/19,a=phase+t*8,x=Math.sin(a)*w*.3,y=t*h,z=Math.cos(a)*.035;
    b.branch(prev,[x,y,z],.0025,brown);prev=[x,y,z];if(dormant)continue;
    for(const side of [-1,1]){const leafAngle=a+side*1.25;leaf(x,y,z,Math.min(.1,w*.16),leafAngle);leaf(x+Math.sin(leafAngle)*.04,y-.02,z+.02,.055,leafAngle+.6);}
    if(s.bloom&&j>5&&j%3===0){if(form==='climbingrose')flower(b,x,y,z+.04,.065,color,rand,3);else if(kit.detailedFlower&&info.appearance?.flowerShape)kit.detailedFlower(b,{x,y,z:z+.04,r:info.appearance.flowerShape==='bell'?.035:.07,color,shape:info.appearance.flowerShape,petals:info.appearance.petals||6,layers:info.appearance.flowerLayers||1,pattern:info.appearance.flowerPattern,tilt:info.appearance.flowerShape==='bell'?2.7:0},{bud,rand,shade});else flatFlower(x,y,z+.04,.08,6);}
   }
  }
  return;
 }
 if(form==='heuchera'||form==='hellebore'){
  if(dormant)return;
  const caulescent=form==='hellebore'&&a.architecture==='caulescent';
  for(let i=0;i<count(24);i++){
   const angle=i*2.399,r=w*.26*Math.sqrt(rand()),x=Math.sin(angle)*r,z=Math.cos(angle)*r,y=h*(caulescent?.2+(i%4)*.14:.25*(.6+rand()*.5)),size=Math.min(w*.31,.18);
   if(caulescent){b.branch([x*.3,0,z*.3],[x*.7,h*.78,z*.7],.006,a.stemColor||green,'petiole');b.branch([x*.7,y,z*.7],[x,y,z],.0025,green,'petiole');}
   else b.branch([0,0,0],[x,y,z],.0025,green,'petiole');
   if(form==='hellebore'){const n=a.leaflets||7;for(let j=0;j<n;j++)leaf(x,y,z,size*.85,angle+(j-(n-1)/2)*(n===3?.68:.32),.95,'serrated');}
   else leaf(x,y,z,size,angle,1.35,'lobed');
  }
  if(s.bloom)for(let i=0;i<count(form==='hellebore'?9:8);i++){
   const a=i*2.399,x=Math.sin(a)*w*.24,z=Math.cos(a)*w*.24,y=h*(.75+rand()*.22);
   b.branch([0,0,0],[x*.7,y*.78,z*.7],.003,green);b.branch([x*.7,y*.78,z*.7],[x,y,z],.002,green);
   if(form==='hellebore'){
    if(info.appearance?.flowerShape==='bell'){
     // Hellebore bells consist of overlapping sepals, not a fused tubular corolla.
     const r=caulescent?.027:.045,n=caulescent?3:1;
     for(let k=0;k<n;k++){const aa=k*2.399,xx=x+Math.sin(aa)*.035,yy=y-k*.025,zz=z+Math.cos(aa)*.035;
      for(let j=0;j<5;j++)b.add('petal',a.flowerPattern?'petal-'+a.flowerPattern:'petal',color,xx,yy,zz,r,r,r,2.62,j*TAU/5,0);
      b.add(bud,'seed','#c2ba72',xx,yy-r*.38,zz,r*.12,r*.1,r*.12);
     }continue;
    }
    const layers=info.appearance?.flowerLayers||1,pattern=info.appearance?.flowerPattern,kind=pattern?'petal-'+pattern:'petal';
    for(let layer=0;layer<layers;layer++)for(let j=0;j<5+layer*2;j++)b.add('petal',kind,shade(rand,color,.05),x,y+layer*.003,z,.06*(1-layer*.16),.06*(1-layer*.16),.06,2.1-layer*.22,j*TAU/(5+layer*2)+layer*.5,0);
    for(let j=0;j<12;j++){const a2=j*TAU/12;b.add(bud,'seed','#cbca91',x+Math.sin(a2)*.011,y-.008,z+Math.cos(a2)*.011,.0025,.008,.0025);}
   }else for(let j=0;j<18;j++){const t=j/18,a2=j*2.399;b.add(bud,'petal',color,x+Math.sin(a2)*.028*(1-t),y-.17+t*.17,z+Math.cos(a2)*.028*(1-t),.005,.008,.005);}
  }
  return;
 }
 if(form==='fern'){
  if(dormant)return;
  for(let i=0;i<count(12);i++){const a=i*2.399;let prev=[0,0,0];for(let j=1;j<18;j++){
   const t=j/18,r=w*.46*t,x=Math.sin(a)*r,z=Math.cos(a)*r,y=h*Math.sin(t*Math.PI*.65);b.branch(prev,[x,y,z],.0015,green);prev=[x,y,z];
   for(const side of [-1,1])leaf(x,y,z,w*.18*Math.sin(t*Math.PI),a+side*1.3,1.3,'narrow');
  }}return;
 }
 if(form==='rosette'||form==='floating'){
  if(dormant)return;
  const heads=form==='floating'?5:1;
  for(let head=0;head<heads;head++){
   const a0=head*2.399,cx=head?Math.sin(a0)*w*.3:0,cz=head?Math.cos(a0)*w*.3:0,size=form==='floating'?w*.25:w*.49;
   for(let i=0;i<count(42);i++){
    const a=i*2.399,t=i/count(42),len=size*(1-t*.75);
    if(form==='rosette')b.add(bud,'leaf',shade(rand,green,.08),cx+Math.sin(a)*len*.53,h*.10+t*h*.6,cz+Math.cos(a)*len*.53,len*.23,h*.10,len*.65,.16+Math.sin(a)*.14,a,0);
    else leaf(cx,.025,cz,len,a,1.4,'hosta');
   }
  }return;
 }
 if(form==='cactus'){
  for(let i=0;i<3;i++){
   const x=(i-1)*w*.22,y=i===1?h*.5:h*.32,hh=i===1?h:h*.62;
   b.add(bud,'leaf',green,x,y,0,w*.17,hh*.52,w*.17);
   for(let j=0;j<count(70);j++){const a=(j%10)*TAU/10,yy=(Math.floor(j/10)+.8)/8*hh;
    b.branch([x+Math.sin(a)*w*.15,yy,Math.cos(a)*w*.15],[x+Math.sin(a)*(w*.15+.015),yy+.007,Math.cos(a)*(w*.15+.015)],.0006,'#d8cdb2');
   }
  }return;
 }
 if(form==='waterlily'){
  if(dormant)return;
  for(let i=0;i<count(11);i++){
   const a=i*2.399,r=w*.31*Math.sqrt(rand()),x=Math.sin(a)*r,z=Math.cos(a)*r;
   b.add(bud,'leaf',shade(rand,green),x,.012,z,w*.15,.004,w*.145);
  }
  if(s.bloom)for(let i=0;i<2;i++)flatFlower((i-.5)*w*.3,Math.min(h,.09),0,Math.min(w*.18,.14),11,3);
  return;
 }
 if(form==='aquatic'){
  if(dormant)return;
  for(let i=0;i<count(16);i++){
   const a=i*2.399,x=Math.sin(a)*w*.3,z=Math.cos(a)*w*.3,hh=h*(.6+rand()*.4);
   b.branch([x,0,z],[x,hh,z],.001,green);
   for(let j=1;j<9;j++)for(let k=0;k<5;k++)leaf(x,hh*j/9,z,Math.min(.06,w*.12),k*TAU/5+j,.95,'narrow');
  }return;
 }
 if(form==='mophead'){
  if(a.architecture==='hydrangeaCultivars'){
   drawHydrangeaCultivars(b,{info,s,detail,rand},kit);
   return;
  }
  for(let i=0;i<count(14);i++){
   const a=i*2.399,x=Math.sin(a)*w*.3,z=Math.cos(a)*w*.3,y=h*(.6+rand()*.2);
   b.branch([x*.1,0,z*.1],[x,y,z],.004,brown);if(dormant)continue;
   for(let j=1;j<5;j++)leaf(x*j/5,y*j/5,z*j/5,Math.min(w*.18,.16),a+j*2.4,.7);
   if(s.bloom)for(let j=0;j<count(38);j++){const t=(j+.5)/count(38),aa=j*2.399,rr=Math.sqrt(1-Math.pow(2*t-1,2))*.095;flatFlower(x+Math.sin(aa)*rr,y+(2*t-1)*.07,z+Math.cos(aa)*rr,.024,4);}
  }return;
 }
 // Bulbs and smaller flowering plants retain their own flower/leaf architecture.
 if(dormant)return;
 const stems=count(form==='fivepetal'?26:form==='cyclamen'?11:7);
 for(let i=0;i<stems;i++){
  const a=i*2.399,r=w*.3*Math.sqrt(rand()),x=Math.sin(a)*r,z=Math.cos(a)*r,y=h*(.70+rand()*.24),len=Math.min(h*.55,w*.75);
  if(['tulip','narcissus','iris','lily','globe','bell'].includes(form)){
   for(let j=0;j<3;j++)leaf(x*.5,.02,z*.5,len,a+j*2,form==='iris'?.18:.32,form==='tulip'?'leaf':'blade');
  }else for(let j=0;j<3;j++)leaf(x*.65,h*.14+j*h*.06,z*.65,Math.min(w*.22,.09),a+j*2,1.15,form==='cyclamen'?'hosta':'leaf');
  if(!s.bloom)continue;
  b.branch([x*.5,0,z*.5],[x,y,z],.0025,green);
  const radius=Math.min(form==='fivepetal'?.04:.06,w*.25);
  if(form==='tulip'){
   for(let j=0;j<6;j++){const aa=j*TAU/6;b.add('petal','petal',shade(rand,color),x+Math.sin(aa)*radius*.12,y,z+Math.cos(aa)*radius*.12,radius*1.15,radius*1.55,radius, .32,aa,0);}
   b.add(bud,'seed','#72622f',x,y+.025,z,.006,.015,.006);
  }else if(form==='narcissus'){
   flatFlower(x,y,z,radius,6);for(let j=0;j<10;j++)b.add('petal','petal',color,x,y+.005,z,radius*.38,radius*.55,radius*.6,.5,j*TAU/10,0);
  }else if(form==='iris'){
   for(let j=0;j<3;j++){const aa=j*TAU/3;b.add('petal','petal',color,x,y,z,radius*.8,radius*1.2,radius,.2,aa,0);b.add('petal','petal',color,x,y,z,radius*.75,radius*1.3,radius,2.15,aa+1,0);}
  }else if(form==='globe'){
   for(let j=0;j<count(38);j++){const t=(j+.5)/count(38),aa=j*2.399,rr=Math.sqrt(1-Math.pow(2*t-1,2))*radius;b.add(bud,'petal',color,x+Math.sin(aa)*rr,y+(2*t-1)*radius,z+Math.cos(aa)*rr,.008,.009,.008);}
  }else if(form==='cyclamen'){
   for(let j=0;j<5;j++)b.add('petal','petal',color,x,y,z,radius*.4,radius*1.6,radius,.1,j*TAU/5,0);
  }else if(form==='bell'){
   for(let j=0;j<5;j++)for(let k=0;k<5;k++)b.add('petal','petal',color,x+Math.sin(j*2.4)*.018,y-j*.035,z+Math.cos(j*2.4)*.018,.018,.029,.028,2.9,k*TAU/5,0);
  }else flatFlower(x,y,z,radius,form==='lily'?6:5);
 }
}

function drawHydrangeaCultivars(b, {info, s, detail, rand}, {bud, shade, foliageKind}) {
 const appearance = info.appearance;
 const palette = appearance.flowerPalette;
 const height = s.height;
 const width = s.spread;
 const leafColor = s.leafColor;
 const leafMaterial = foliageKind(info);
 const leafShape = ['oak', 'hydrangeaCutLeaf'].includes(appearance.leafShape) ? appearance.leafShape : 'serrated';
 const dichroa = appearance.flowerShape === 'dichroaFlowerHeads';
 const berries = dichroa && appearance.fruitMonths?.includes(s.month);
 const retainedColor = !s.bloom && palette.retainedSepalColors?.[s.month];
 const sepalColor = retainedColor || s.flowerColor;
 const branches = Math.max(3, Math.round(detail * 7));
 const lacecap = appearance.flowerShape === 'hydrangeaLacecap';
 const pompon = appearance.flowerShape === 'hydrangeaPompon';
 const leafSize = Math.min(appearance.leafLength ?? .085, width * .19, height * .22) * s.leafScale;

 const radius = Math.min(appearance.inflorescenceLength * .5, width * .19, height * .20);
 const sepalPattern = s.bloom && palette.sepalPatterns?.[s.month];
 const sepalMaterial = sepalPattern ? 'sepal-' + sepalPattern[0] + '-' + sepalPattern[1].slice(1) : 'sepal-hydrangea';
 const drawHead = (head, angle, radius) => {
  if (dichroa) {
   const count = Math.max(10, Math.round(detail * (berries ? 19 : 46)));
   const axis = t => [head[0], head[1] + radius * 1.06 * t, head[2]];
   b.branch(head, axis(1), radius * .028, '#809056', 'cyme-dichroa');
   if (s.bloom) b.flower?.(axis(.72), radius, 0, angle);
   for (let i = 0; i < count; i++) {
    const t = (i + .5) / count, azimuth = i * 2.399963;
    const reach = radius * .62 * Math.sin(Math.PI * t ** .59);
    const stem = axis(t), at = [stem[0] + Math.sin(azimuth) * reach, stem[1] + radius * .25, stem[2] + Math.cos(azimuth) * reach];
    b.branch(stem, at, radius * .012, '#8b9c68', 'pedicel-dichroa');
    if (berries) {
     b.add(bud, 'fruit-glossy-berry-silky', appearance.fruitColor, ...at, .0048, .0048, .0048);
    } else if (i % 6 === 0) {
     b.add(bud, 'bud-dichroa', palette.budColor, ...at, .0039, .0042, .0039);
    } else {
     for (let k = 0; k < 5; k++)
      b.add('rhombic', 'petal-dichroa', sepalColor, ...at, .0058, .0066, .0058, 1.28, azimuth + k * TAU / 5, 0);
     b.add(bud, 'anther-dichroa', '#e3d2b2', at[0], at[1] + .0017, at[2], .0012, .0016, .0012);
    }
   }
   return;
  }
  if (appearance.flowerShape === 'hydrangeaPanicle') {
   const length = Math.min(appearance.inflorescenceLength, height * .37, width * .40);
   const pitch = palette.panicleAngle;
   const axis = [Math.sin(angle) * Math.sin(pitch), Math.cos(pitch), Math.cos(angle) * Math.sin(pitch)];
   const side = [Math.cos(angle), 0, -Math.sin(angle)];
   const normal = [-Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), -Math.cos(angle) * Math.cos(pitch)];
   const point = (t, reach = 0, az = 0) => head.map((x, i) => x + length * t * axis[i] + reach * (Math.cos(az) * side[i] + Math.sin(az) * normal[i]));
   b.branch(head, point(1), radius * .044, '#82935f', 'panicle-hydrangea');
   if (s.bloom) b.flower?.(point(.40), length, pitch, angle);
   const florets = Math.max(7, Math.round(detail * palette.panicleFlorets));
   const baseColor = palette.panicleBaseColors?.[s.month];
   for (let i = 0; i < florets; i++) {
    const t = (i + .6) / (florets + .7);
    const az = i * 2.399963;
    const widthAtFloret = radius * palette.panicleWidth * Math.sin(Math.PI * t ** .63);
    const at = point(t, widthAtFloret, az);
    const baseShare = Math.min(1, Math.max(0, (.72 - t) / .30));
    const tint = baseColor && rand() < baseShare ? baseColor : sepalColor;
    b.branch(point(t * .93), at, radius * .018, '#8c9d71', 'pedicel-hydrangea');
    for (let layer = 0; layer < appearance.flowerLayers; layer++) {
     const size = radius * palette.panicleSepalSize * (1 - layer * .27) * (1 - t * .26);
     for (let k = 0; k < palette.sepals; k++) {
      b.add('petal', sepalMaterial, shade(rand, tint, .027), at[0], at[1] + layer * size * .18, at[2],
       size * .84, size, size, 1.05 + .38 * Math.sin(az), az + k * TAU / palette.sepals + layer * .42, 0);
     }
    }
   }
   return;
  }
  const hub = [head[0], head[1] + radius * .13, head[2]];
  b.branch(head, hub, radius * .032, '#82935f', 'peduncle-hydrangea');
  if (s.bloom) b.flower?.(hub, radius * 2, 0, angle);

  if (s.bloom && palette.fertileColor) {
   const fertile = Math.max(7, Math.round(detail * (palette.fertileOnly ? 68 : lacecap ? 48 : 10)));
   const fertileColor = palette.monthlyFertileColors?.[s.month] ?? palette.fertileColor;
   for (let j = 0; j < fertile; j++) {
    const t = (j + .5) / fertile;
    const az = j * 2.399963;
    const reach = radius * (palette.fertileOnly ? .89 : lacecap ? .72 : .30) * Math.sqrt(t);
    const lift = palette.fertileOnly ? .36 * Math.sqrt(1 - t) : .20 - .13 * t;
    const at = [hub[0] + Math.sin(az) * reach, hub[1] + radius * lift, hub[2] + Math.cos(az) * reach];
    b.branch(hub, at, radius * .011, '#91a76f', 'pedicel-hydrangea');
    const tint = shade(rand, fertileColor, .025);
    const size = radius * .060;
    b.add(bud, 'bud-hydrangea-fertile', tint, ...at, size, size * .83, size);
    if (j % 3 === 0) continue;
    for (let layer = 0; layer < (palette.fertileLayers || 1); layer++) {
     const length = size * (1.48 - .32 * layer);
     for (let k = 0; k < 4; k++) b.add('petal', 'petal-hydrangea-fertile', tint,
      at[0], at[1] + layer * size * .23, at[2], length * .50, length, length, 1.42, az + k * TAU / 4 + layer * .56, 0);
    }
   }
  }
  if (palette.fertileOnly) return;

  const roundHead = pompon && palette.headHeight != null;
  const sepalShape = palette.cuppedSepals ? 'hydrangeaCupSepal' : palette.toothedSepals ? 'serrated' : palette.pointedSepals ? 'rhombic' : 'petal';
  const sterile = Math.max(4, Math.round(detail * (roundHead ? 30 : pompon ? 18 : lacecap ? palette.outerFlowers : 10)));
  for (let j = 0; j < sterile; j++) {
   const t = (j + .5) / sterile;
   const az = angle + j * (lacecap ? TAU / sterile : 2.399963);
   const latitude = 1 - 1.25 * t;
   const reach = radius * (roundHead ? .89 * Math.sqrt(1 - latitude * latitude) : lacecap ? .86 + rand() * .09 : .89 * Math.sqrt(t));
   const lift = roundHead ? palette.headHeight * (.34 + .66 * latitude) : pompon ? .40 * Math.sqrt(1 - t) : .14 + rand() * .14;
   const at = [hub[0] + Math.sin(az) * reach, hub[1] + radius * lift, hub[2] + Math.cos(az) * reach];
   let tint = sepalColor;
   if (s.bloom && palette.sepalGradient) {
    const colors = palette.sepalGradient;
    const gradient = Math.max(0, Math.min(.999, t + (rand() - .5) * .17));
    tint = colors[Math.floor(gradient * colors.length)];
   } else if (s.bloom && palette.sepalTones) tint = palette.sepalTones[j % palette.sepalTones.length];
   b.branch(hub, at, radius * .023, '#8c9d71', 'pedicel-hydrangea');
   for (let layer = 0; layer < appearance.flowerLayers; layer++) {
    const length = radius * (pompon ? .29 : .36) * (1 - layer * .30);
    for (let k = 0; k < palette.sepals; k++) {
     const yaw = az + k * TAU / palette.sepals + layer * .48;
     b.add(sepalShape, sepalMaterial, shade(rand, tint, .027),
      at[0], at[1] + layer * radius * .068, at[2], length * .88, length, length, 1.22 + layer * .12, yaw, 0);
    }
   }
  }
 };
 const drawLeafPair = (node, size, angle) => {
  for (const side of [0, Math.PI]) {
   const yaw = angle + side;
   const base = [node[0] + Math.sin(yaw) * size * .24, node[1] + size * .10, node[2] + Math.cos(yaw) * size * .24];
   b.branch(node, base, size * .026, leafColor, 'petiole-hydrangea');
   b.add(leafShape, leafMaterial, shade(rand, leafColor, .035), ...base, size * .78, size, size, 1.02, yaw, 0);
  }
 };
 if (palette.climbing) {
  for (let i = 0; i < branches; i++) {
   const az = i * 2.399963, reach = width * (.10 + .25 * (i + 1) / branches);
   const top = height * (.60 + .30 * (i + .8) / branches), depth = width * .086;
   let previous = [0, 0, 0];
   for (let j = 1; j <= 8; j++) {
    const t = j / 8;
    const node = [Math.cos(az) * reach * t, top * t, Math.sin(t * 4 + az) * depth * t];
    b.branch(previous, node, Math.min(.004, height * .01) * (1 - t * .51), '#846047', 'wood-peeling');
    previous = node;
    if (j < 3) continue;
    const yaw = j % 2 ? .64 : -.88, side = width * .14 * (1 - t * .4);
    const twig = [node[0] + Math.sin(yaw) * side, node[1] + height * .035, node[2] + Math.cos(yaw) * side];
    b.branch(node, twig, Math.min(.0018, height * .006), '#8c7259', 'lateral-hydrangea');
    if (!s.dormant) drawLeafPair(twig, leafSize * (1 - t * .18), yaw);
    if (s.bloom && j % 3 === 2) drawHead(twig, yaw, radius * (j === 8 ? .88 : .60));
   }
  }
  return;
 }

 for (let i = 0; i < branches; i++) {
  const angle = i * 2.399963;
  const spreadFactor = palette.lateralFlowering ? (palette.trailing ? .34 : .25) : .18;
  const reach = width * (.08 + spreadFactor * Math.sqrt((i + .5) / branches));
  const top = height * (.62 + .16 * rand());
  const arch = palette.trailing ? height * .16 : 0;
  const branchPoint = t => {
   const spread = reach * (.10 + .90 * t * t);
   return [Math.sin(angle) * spread, top * t + arch * Math.sin(Math.PI * t), Math.cos(angle) * spread];
  };
  let previous = branchPoint(0);
  for (let j = 1; j <= 5; j++) {
   const node = branchPoint(j / 5);
   b.branch(previous, node, Math.min(.004, height * .018) * (1 - j * .09), appearance.stemColor || '#786b55', 'stem-hydrangea');
   previous = node;
   if (s.dormant || j === 5) continue;
   const size = leafSize * (1 - j * .08);
   drawLeafPair(node, size, angle + j * Math.PI / 2);
   if (palette.lateralFlowering && s.bloom && j >= 2) {
    const yaw = angle + (j % 2 === 0 ? -.66 : .66);
    const length = width * .10;
    const end = [node[0] + Math.sin(yaw) * length, node[1] + height * .055, node[2] + Math.cos(yaw) * length];
    b.branch(node, end, radius * .035, '#819266', 'lateral-hydrangea');
    drawHead(end, yaw, radius * .57);
   }
  }
  if (s.bloom || retainedColor || berries) drawHead(previous, angle, radius);
 }
}
