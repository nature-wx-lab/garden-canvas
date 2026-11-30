// Branch topology is constructed before seasonal foliage, so winter reveals the same tree.
// Dimensions belong to the plan; these branching parameters are visual interpretations.
import {foliageKind,patternKind} from './appearance.js?v=0.9.1235';
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function rng(seed){let n=seed>>>0;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296;};}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const point=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
// Opposite leaves share a node; successive pairs rotate around the shoot.
export function twigLeafSites(tip,count,arrangement='alternate',terminal=false){
 const paired=arrangement==='opposite',levels=paired?Math.ceil(count/2):count;
 return Array.from({length:count},(_,n)=>{
  const level=paired?Math.floor(n/2):n,t=(terminal?.62:.05)+(terminal?.38:.95)*level/Math.max(1,levels-1);
  return {at:mix(tip.a,tip.b,t),angle:tip.angle+(paired?level*Math.PI/2+(n%2)*Math.PI:n*2.399),index:n};
 });
}
export function treeSkeleton(profile,seed,detail=1){
 const ninebark=profile.architecture==='ninebarkShrub',spiraea=profile.architecture==='spiraeaCrowns',deodar=profile.architecture==='deodarBranches',willow=profile.architecture==='willowTrails';
 const acacia=profile.architecture==='acaciaCrowns';
 const caprifoliaceae=['weigelaBranches','shrubHoneysuckle','diervillaCymes','semPanicles','tamarixRacemes'].includes(profile.architecture);
 const denseHoneysuckle=profile.architecture==='shrubHoneysuckle'&&profile.leaf==='evergreen';
 const elder=profile.architecture==='elderCymes';
 const lod=detail<.55?2:1,r=rng(seed*7919+101),segments=[],tips=[],branchSites=[],habit=profile.habit,conic=habit==='pyramidal',vase=habit==='vase',weep=habit==='weeping',column=habit==='columnar',layered=habit==='layered',terminal=profile.architecture==='terminalLeaves',redbud=profile.architecture==='weepingRedbud',airy=profile.architecture==='openCompound',loose=profile.architecture==='looseShrub'||ninebark||spiraea||caprifoliaceae;
 const pine=profile.pine,highPine=pine==='longleaf',trunk=highPine?.56:profile.trunk??(vase?.28:habit==='multistem'?.04:conic?.12:weep?.32:layered?.27:.29);
 if(['contortedHolly','contortedCitrus'].includes(profile.architecture)){
  const height=.94;
  const growingTip=(base,angle,extent,rise,radius,sections)=>{
   const bend=profile.architecture==='contortedCitrus'?.42:.22;
   const path=t=>[base[0]+Math.sin(angle)*extent*t+Math.cos(angle)*extent*bend*Math.sin(t*TAU*1.8),base[1]+rise*t,base[2]+Math.cos(angle)*extent*t-Math.sin(angle)*extent*bend*Math.sin(t*TAU*1.8)];
   for(let j=1;j<=sections;j++){
    const t=j/sections,a=path((j-1)/sections),b=path(t);
    segments.push({a,b,r:radius*(1-t*.66)});
    if(j>=sections-2)tips.push({a,b,angle:angle+t*.8,seed:Math.floor(r()*1e8)});
    if(sections>5&&j>=3&&j<=5)
     growingTip(b,angle+(j%2===0?-1:1)*1.18+r()*.58,extent*.63,rise*(1-t)*.81,radius*.41,5);
   }
  };
  for(let i=0;i<7;i++){
   const angle=i*2.399,extent=.16+.20*i/7;
   growingTip(point(angle,.019,0),angle,extent,height*(.67+.26*r()),.008,8);
  }
  return {segments,tips,branchSites,habit,trunk};
 }
 const birch=profile.architecture==='whiteBirch',lace=profile.architecture==='laceMaple',fringe=profile.architecture==='fringeTree';
 function curve(a,b,radius,bow=.01){
  let last=a;
  for(let j=1;j<=4;j++){const t=j/4,p=mix(a,b,t);p[0]+=Math.sin(t*Math.PI)*bow;p[2]-=Math.sin(t*Math.PI)*bow*.55;segments.push({a:last,b:p,r:radius*(1-t*.45)});last=p;}
 }
 const roots=redbud||loose?3:habit==='multistem'?4:1;
 for(let root=0;root<roots;root++){
  const az=root*2.399+.2,origin=point(az,root?.025:0,0),fork=point(az,roots>1?.08:.018,trunk),top=point(az,conic||column||highPine?.015:roots>1?.18:pine==='red'?.15:.08,(conic||column?.985:lace?.67:.90)-root*.025);
  curve(origin,fork,.016,.008);for(let k=0;k<5;k++){const a=az+k*TAU/5;curve(origin,point(a,.06,.004),.005,0);}
  if(!vase&&!loose)curve(fork,top,.011,.016);
  if(deodar){
   const droop=[top[0]+.038,top[1]-.029,top[2]+.015];
   curve(top,droop,.0038,.006);
   tips.push({a:top,b:droop,angle:az,seed:Math.floor(r()*1e8)});
  }
  const mainCount=pine?(highPine?13:18):acacia?14:denseHoneysuckle?12:ninebark||spiraea||caprifoliaceae?7:loose?5:terminal?9:airy||redbud?7:fringe?12:birch?18:conic?42:vase?13:layered?18:weep?16:roots>1?10:habit==='rounded'?22:20;
  for(let i=0;i<mainCount;i++){
   const f=(i+.3)/mainCount,angle=az+i*2.399+r()*.4;
   let origin=loose?fork:conic||column||birch||highPine?mix(fork,top,f*.93):vase?fork:mix(fork,top,f*.57);
   let y,reach;
   if(highPine){y=.67+.25*f;reach=.36*Math.pow(1-f,.52);}
   else if(pine==='white'){y=.31+Math.floor(i/3)/Math.floor(mainCount/3)*.56;reach=.43*Math.pow(1-f,.72);}
   else if(pine==='red'){y=.59+r()*.30;reach=.33+.10*r();}
   else if(conic){y=trunk+(.94-trunk)*f;reach=.45*Math.pow(1-f,deodar?.64:.85);}
   else if(column){y=.35+f*.6;reach=.22+Math.sin(f*Math.PI)*.18;}
   else if(vase){y=.77+r()*.19;reach=.32+r()*.10;}
   else if(layered){y=.37+Math.floor(i/3)*.115;reach=.44*(1-f*.35);}
   else if(weep){y=(lace?.67:.72)+r()*.15;reach=(lace?.31:.25)+r()*(lace?.11:.17);}
   else if(birch){y=.37+f*.55;reach=.16+.18*Math.sin(f*Math.PI);}
   else if(habit==='spreading'||habit==='irregular'){y=.53+r()*.38;reach=(.46-(y-.53)*.38)*(.86+r()*.18);}
   else {y=.48+f*.42;reach=.23+.18*Math.sin(f*Math.PI);}
   const end=point(angle,reach,y),elbow=mix(origin,end,.52);elbow[1]+=(vase?.035:weep?.10:pine==='red'?.072:.018);
   curve(origin,elbow,.007*(1-f*.45),.014);curve(elbow,end,.0045*(1-f*.45),.012);
   for(let j=0;j<5;j++){
    const t=(j+1)/6,q=t<.52?t/.52:(t-.52)/.48,at=t<.52?mix(origin,elbow,q):mix(elbow,end,q),bow=Math.sin(q*Math.PI)*(t<.52?.014:.012);
    at[0]+=bow;at[2]-=bow*.55;branchSites.push({at,angle:angle+j*2.399});
   }
   const laterals=pine?5:denseHoneysuckle?6:ninebark||acacia||spiraea||elder?4:loose?3:terminal||airy?4:fringe||birch?5:conic?10:7;
   for(let j=0;j<laterals;j+=lod){
    const narrowTier=conic&&!pine;
    const t=(narrowTier?.18:.52)+j*(narrowTier?.085:.43/Math.max(1,laterals-1)),base=t<.52?mix(origin,elbow,t/.52):mix(elbow,end,(t-.52)/.48),side=j%2?1:-1,sa=angle+side*(.5+r()*.65),extent=(conic?.08:.10)*(1-f*.30);
    const target=[base[0]+Math.sin(sa)*extent,base[1]+(vase||column?.10:conic?.014:.035)+r()*.025,base[2]+Math.cos(sa)*extent];
    curve(base,target,.0019,.006);
    for(let k=0;k<(terminal?1:ninebark||acacia||elder?3:airy||loose?2:4);k+=lod){
     const a=sa+(k-1.5)*.58,start=mix(base,target,.28+k*.18),length=.07+r()*.045;
     let tip=[start[0]+Math.sin(a)*length,start[1]+(weep?(willow?-.26-r()*.26:ninebark||caprifoliaceae?-.035-r()*.04:-.14-r()*.16):deodar?-.052-r()*.045:birch?-.035:conic?.005:vase?.065:.026)+r()*.025,start[2]+Math.cos(a)*length];
     const radial=Math.hypot(tip[0],tip[2]);if(radial>.46){tip[0]*=.46/radial;tip[2]*=.46/radial;}tip[1]=clamp(tip[1],.12,.965);
     if(weep||deodar){const bend=mix(start,tip,.30);bend[1]+= .025;curve(start,bend,.0010,.004);curve(bend,tip,.00065,.003);}else curve(start,tip,.0009,.006);
     tips.push({a:start,b:tip,angle:a,seed:Math.floor(r()*1e8)});
    }
   }
  }
 }
 return {segments,tips,branchSites,habit,trunk};
}
function drawCrapeMyrtlePanicle(b,bud,start,angle,length,radius,color,opening,detail){
 const apex=[start[0]+Math.sin(angle)*length*.30,start[1]+length,start[2]+Math.cos(angle)*length*.30];
 b.branch(start,apex,.00085,'#836a52','peduncle');
 const count=detail>.65?16:8;
 for(let i=0;i<count;i++){
  const fraction=(i+2)/(count+1),yaw=angle+i*2.399,stem=mix(start,apex,fraction);
  const width=length*.43*(1-fraction);
  const pedicel=[stem[0]+Math.sin(yaw)*width,stem[1]+length*.1,stem[2]+Math.cos(yaw)*width];
  b.branch(stem,pedicel,.00038,'#87915b','peduncle');
  const tone=opening&&i>=count-3?opening:color;
  for(let k=0;k<6;k++)b.add('crapeMyrtlePetal','petal',tone,...pedicel,radius,radius,radius,1.30,yaw+k*TAU/6,0);
  for(let k=0;k<3;k++){
   const phase=yaw+k*TAU/3,offset=radius*.22;
   b.add(bud,'anther','#d5b46a',pedicel[0]+Math.sin(phase)*offset,pedicel[1]+.003,pedicel[2]+Math.cos(phase)*offset,.0012,.002,.0012);
  }
 }
 return apex;
}
function drawAcaciaSpray(b,bud,start,yaw,a,color){
 const length=a.inflorescenceLength,radius=a.flowerRadius,spikes=a.flowerShape==='acaciaAxillarySpikes';
 const count=spikes?10:a.flowerPalette.count;
 const axis=t=>[start[0]+Math.sin(yaw)*length*t,start[1]+length*.70*t,start[2]+Math.cos(yaw)*length*t];
 b.branch(start,axis(1),.0007,'#8e9866','peduncle');
 for(let k=0;k<count;k++){
  const t=(k+1)/count,phase=yaw+k*2.399,stem=axis(t),offset=spikes?.0015:radius+length*.10;
  const head=[stem[0]+Math.sin(phase)*offset,stem[1]+.006,stem[2]+Math.cos(phase)*offset];
  if(!spikes)b.branch(stem,head,.00036,'#a1a464','peduncle');
  b.add(bud,'stamens-acacia',color,...head,radius,radius*.9,radius);
  for(let j=0;j<5;j++){
   const alpha=j*TAU/5+phase;
   b.add(bud,'stamens-acacia',color,head[0]+Math.sin(alpha)*radius*.75,head[1]+radius*.40,head[2]+Math.cos(alpha)*radius*.75,radius*.33,radius*.33,radius*.33);
  }
 }
 return axis(.73);
}
function drawEucalyptusFlowers(b,bud,start,yaw,a,color){
 const R=a.flowerRadius,group=a.flowerPalette.count;
 const base=[start[0]+Math.sin(yaw)*R*.68,start[1]+R*.95,start[2]+Math.cos(yaw)*R*.68];
 b.branch(start,base,.00068,'#8f9b70','pedicel-eucalyptus');
 for(let i=0;i<group;i++){
  const phase=yaw+i*TAU/group,reach=R*1.42;
  const at=[base[0]+Math.sin(phase)*reach,base[1]+R*(i%3)*.22,base[2]+Math.cos(phase)*reach];
  b.branch(base,at,.00046,'#819369','pedicel-eucalyptus');
  b.add(bud,'calyx-eucalyptus','#9ca479',...at,R*.37,R*.47,R*.37);
  for(let j=0;j<14;j++){
   const azimuth=j*2.399,radius=R*(.39+j/14*.54);
   const tip=[at[0]+Math.sin(azimuth)*radius,at[1]+R*(.96-j/14*.40),at[2]+Math.cos(azimuth)*radius];
   b.branch(at,tip,R*.027,color,'filament-eucalyptus');
   b.add(bud,'anther-eucalyptus','#efe1b7',...tip,R*.073,R*.069,R*.069);
  }
 }
 return base;
}
function drawPrunusFlowers(b,bud,site,angle,pendant,a,color){
 const radius=a.flowerRadius,count=a.flowerPalette.count;
 let highest=null;
 for(let j=0;j<count;j++){
  const phase=angle+j*2.399,distance=count>1?radius*.95:radius*.25,peduncle=count>1?.018:.007;
  const at=[site[0]+Math.sin(phase)*distance,site[1]+(pendant?-1:1)*peduncle,site[2]+Math.cos(phase)*distance];
  b.branch(site,at,.00045,'#936257','peduncle');
  for(let layer=0;layer<a.flowerLayers;layer++){
   const size=radius*(1-.155*layer);
   for(let k=0;k<5;k++)b.add('petal','prunus-petal',color,at[0],at[1]+layer*radius*.09,at[2],size,size,size,pendant?1.92:1.37-layer*.10,phase+k*TAU/5+layer*.58,0);
  }
  for(let k=0;k<7;k++){
   const theta=k*2.399,ring=radius*.25*Math.sqrt((k+.5)/7);
   b.add(bud,'prunus-anther','#dbc181',at[0]+Math.sin(theta)*ring,at[1]+(pendant?-.12:.12)*radius,at[2]+Math.cos(theta)*ring,radius*.061,radius*.070,radius*.061);
  }
  if(!highest||at[1]>highest[1])highest=at;
 }
 return highest;
}
function drawShrubTubes(b,site,angle,a,fallback,siteIndex){
 const radius=a.flowerRadius,honeysuckle=a.architecture==='shrubHoneysuckle';
 const colors=a.flowerPalette?.stages||[fallback],count=honeysuckle||siteIndex%3===1?2:3;
 let highest=null;
 for(let j=0;j<count;j++){
  const yaw=angle+(j-(count-1)/2)*.58,distance=radius*(j%2?.49:.76);
  const base=[site[0]+Math.sin(yaw)*distance,site[1]+radius*.38+j*radius*.15,site[2]+Math.cos(yaw)*distance];
  const tilt=honeysuckle?1.33:1.51+j*.15,length=radius*(honeysuckle?1.6:1.85);
  const color=colors[(siteIndex+j)%colors.length];
  b.branch(site,base,.00035,'#858350','peduncle');
  b.add(honeysuckle?'tube':'trumpet',honeysuckle?'honeysuckle-tube':'weigela-funnel',color,...base,radius,length,radius,tilt,yaw,0);
  if(honeysuckle){
   const tip=[base[0]+Math.sin(yaw)*Math.sin(tilt)*length,base[1]+Math.cos(tilt)*length,base[2]+Math.cos(yaw)*Math.sin(tilt)*length];
   for(let k=0;k<5;k++)b.add('petal','honeysuckle-lobe',color,...tip,radius*.34,radius*.36,radius*.34,1.55,k*TAU/5,0);
   if(!highest||tip[1]>highest[1])highest=tip;
  }else if(!highest||base[1]>highest[1])highest=base;
 }
 return highest;
}
function drawElderHead(b,bud,site,yaw,a,color,detail,berry){
 const radius=a.inflorescenceLength*.43,stem=a.flowerPalette.stalkColor||'#81905c';
 const radial=Math.atan2(site[0],site[2]),reach=radius*(berry?.62:.88);
 const hub=[site[0]+Math.sin(radial)*reach,site[1]+(berry?-.022:.069),site[2]+Math.cos(radial)*reach];
 b.branch(site,hub,.00075,stem,'peduncle-elder');
 const sprays=Math.max(6,Math.round(11*detail)),florets=berry?7:Math.max(10,Math.round(15*detail)),R=a.flowerRadius;
 const petalKind=a.flowerPattern?patternKind('petal',a.flowerPattern,a.flowerPatternColor):'petal-elder';
 for(let j=0;j<sprays;j++){
  const phase=yaw+j*2.399963,reach=radius*(.33+.60*(j+.5)/sprays);
  const at=[hub[0]+Math.sin(phase)*reach,hub[1]+(berry?-.026:radius*.31*(1-j/sprays)),hub[2]+Math.cos(phase)*reach];
  b.branch(hub,at,.00047,stem,'cyme-elder');
  for(let k=0;k<florets;k++){
   const angle=phase+k*2.399,rr=radius*.26*Math.sqrt(k/florets),y=(berry?-.012:.008)*(k%3)*.50;
   const floret=[at[0]+Math.sin(angle)*rr,at[1]+y,at[2]+Math.cos(angle)*rr];
   b.branch(at,floret,.00022,stem,'pedicel-elder');
   if(berry){
    b.add(bud,'fruit-elder',a.fruitColor,...floret,R*1.18,R*1.22,R*1.18);
    continue;
   }
   for(let n=0;n<5;n++)b.add('petal',petalKind,color,...floret,R*.80,R,R,1.43,angle+n*TAU/5,0);
   const center=a.flowerPalette.antherColor||'#d5ba72';
   for(let n=0;n<5;n++){
    const an=angle+n*TAU/5;
    b.add(bud,'anther-elder',center,floret[0]+Math.sin(an)*R*.26,floret[1]+R*.19,floret[2]+Math.cos(an)*R*.26,R*.085,R*.10,R*.085);
   }
  }
 }
 return hub;
}
function drawServiceberryRaceme(b,bud,site,yaw,a,color,shade,rand,fruitStage){
 const f=a.flowerPalette,fruit=Boolean(fruitStage),length=a.inflorescenceLength;
 const r=fruit?f.fruitRadius:a.flowerRadius,stem=a.stemColor;
 let prev=site,center=site;
 for(let j=0;j<f.count;j++){
  const t=(j+1)/f.count,angle=yaw+j*2.399963,ped=length*(.29-.16*t),reach=length*t*.50;
  const base=[site[0]+Math.sin(yaw)*reach,site[1]+length*t*(f.upright?.75:.29-.92*t),site[2]+Math.cos(yaw)*reach];
  b.branch(prev,base,.00065,stem,'raceme-serviceberry');prev=base;
  const at=[base[0]+Math.sin(angle)*ped,base[1]+ped*(fruit?-.58:.21),base[2]+Math.cos(angle)*ped];
  b.branch(base,at,.00038,stem,'pedicel-serviceberry');
  if(fruit){
   const tone=fruitStage==='ripe'?(j%4===1?'#a15866':a.fruitColor):'#9aab6d';
   b.add(bud,'fruit-serviceberry',tone,...at,r,r*1.04,r);
   for(let k=0;k<5;k++)b.add('narrow','calyx-serviceberry','#706146',at[0],at[1]-r*.73,at[2],r*.23,r*.42,r*.42,2.1,k*TAU/5,0);
   continue;
  }
  for(let k=0;k<5;k++)b.add('petal','petal-serviceberry',color,...at,r*f.petalWidth,r,r,1.27,k*TAU/5+angle,0);
  for(let k=0;k<12;k++){
   const ph=k*2.399,rr=r*.33*Math.sqrt((k+.5)/12),height=r*(.15+.12*rand());
   b.add(bud,'anther-serviceberry',shade(rand,'#d6be76',.08),at[0]+Math.sin(ph)*rr,at[1]+height,at[2]+Math.cos(ph)*rr,r*.054,r*.076,r*.054);
  }
  if(j===1)center=at;
 }
 return center;
}

function drawPineNeedleBundles(b,bud,tip,scale,a,s,r,shade,density,detail,h,w){
 const size=Math.min(a.needleLength,w*.37,h*.18),bundle=a.needleBundleSize,winterBud=a.winterTipColor;
 const sites=twigLeafSites(tip,Math.max(3,Math.round(6*detail)),'alternate',true);
 for(const node of sites){
  if(r()>density)continue;
  const at=scale(node.at),n=node.index,az=node.angle;
  for(let j=0;j<bundle;j++){
   const tilt=Math.max(.26,a.needleTilt+(n%3)*.20+(j-(bundle-1)*.5)*.07),yaw=az+(j-(bundle-1)*.5)*.15;
   const len=size*(.73+r()*.27),tone=a.shootProfile==='white'&&j%2===1?'#79958a':s.leafColor;
   b.add('pineFascicleNeedle','leaf-pine-fascicle-'+bundle,shade(r,tone,.072),...at,len*.21,len,len*a.needleFlex,tilt,yaw,0);
  }
 }
 if(winterBud&&(s.month>=11||s.month<=3)){
  const at=scale(tip.b),r=Math.min(a.needleLength*.15,w*.035,h*.016);
  b.add(bud,'bud-pine-winter',winterBud,...at,r*.38,r*1.15,r*.38,.34,tip.angle,0);
 }
}

function drawOakAcorn(b,bud,at,yaw,a,radius,stage){
 const cfg=a.flowerPalette,tip=[at[0]+Math.sin(yaw)*radius*.48,at[1]-radius*.80,at[2]+Math.cos(yaw)*radius*.48];
 b.branch(at,tip,radius*.099,a.stemColor||'#776654','peduncle-oak');
 b.add(bud,'acorn-oak',stage==='early'?'#869350':'#937047',tip[0],tip[1]-radius*.77,tip[2],radius,radius*1.45,radius);
 b.add(bud,'cupule-oak','#7b684b',...tip,radius*1.04,radius*.61,radius*1.04);
 const rings=cfg.cup==='ring',hair=cfg.cup==='fringed';
 if(rings){
  for(let k=0;k<4;k++)for(let j=0;j<15;j++){
   const az=j*TAU/15,q=radius*(.83+.056*k);
   b.add(bud,'cupule-rings-oak','#b1976a',tip[0]+Math.sin(az)*q,tip[1]-radius*k*.10,tip[2]+Math.cos(az)*q,radius*.16,radius*.05,radius*.16);
  }
 }else for(let k=0;k<26;k++){
  const az=k*2.399963,f=(k%6)/5,q=radius*(.55+.53*f);
  const x=tip[0]+Math.sin(az)*q,y=tip[1]+radius*(.42-.70*f),z=tip[2]+Math.cos(az)*q;
  const length=radius*(hair?.76:.45);
  b.add('narrow','cupule-bristle-oak','#9b8058',x,y,z,length*.54,length,length,1.27+f*.38,az,0);
 }
}

function drawBerryShrubSpray(b,site,radial,a,s,r,kit,fruit){
 const {bud,detailedFlower,shade}=kit,type=a.shootProfile,R=a.flowerPalette.spread,stem=a.stemColor;
 const raceme=['blackCurrant','natsuhaze'].includes(type),snow=type==='snowWhite'||type==='snowPink',goji=type==='goji',zenobia=type==='zenobia';
 const head=[site[0]+Math.sin(radial)*R*.75,site[1]+R*(raceme?-.38:snow?.08:.47),site[2]+Math.cos(radial)*R*.75];
 b.branch(site,head,.00056,stem,'shoot-berry-shrub');
 const n=goji?2:type==='malusGorgeous'&&fruit?2:snow?(fruit?4:5):zenobia?4:raceme?8:6;
 let prev=head;
 for(let j=0;j<n;j++){
  const angle=radial+j*2.399963,t=(j+.5)/n,dist=R*(raceme?.28:snow?.48:.87)*Math.sqrt(t);
  const center=raceme?[head[0]+Math.sin(radial)*t*R*.91,head[1]-t*R*.94,head[2]+Math.cos(radial)*t*R*.91]:head;
  if(raceme){b.branch(prev,center,.00036,stem,'raceme-berry-shrub');prev=center;}
  const at=[center[0]+Math.sin(angle)*dist,center[1]+R*(raceme?-.14:zenobia?-.33:goji?-.29:.17*(j%3)),center[2]+Math.cos(angle)*dist];
  b.branch(center,at,.00035,stem,fruit?'fruit-stalk-berry-shrub':'pedicel-berry-shrub');
  if(fruit){
   const radius=a.fruitRadius*(.92+.12*r()),early=s.fruitStage==='early'||a.greenFruitMonths?.includes(s.month);
   const color=shade(r,early&&raceme?(type==='natsuhaze'?'#855847':'#8d9460'):a.fruitColor,.10);
   b.add(bud,'fruit-berry-'+type,color,...at,radius,radius*(goji?1.78:1.05),radius,goji?.34:0,angle,0);
   if(!snow){
    const calyx=[at[0],at[1]-radius*(goji?1.48:.91),at[2]];
    b.add(bud,'fruit-calyx-berry-shrub',goji?'#806f48':'#5b4844',...calyx,radius*.37,radius*.13,radius*.37);
   }
  }else if(raceme||zenobia||snow){
   const size=a.flowerRadius,length=size*(type==='blackCurrant'?1.5:type==='natsuhaze'?1.48:snow?1.26:1.1),pendant=type==='blackCurrant'||type==='natsuhaze'||zenobia;
   b.add(zenobia?'enkianthusBell':type==='natsuhaze'?'blueberryUrn':'bell', 'perianth-berry-'+type,shade(r,s.flowerColor,.047),...at,size*.87,length,size*.87,pendant?2.81:1.72,angle,0);
  }else{
   detailedFlower(b,{x:at[0],y:at[1],z:at[2],r:a.flowerRadius,shape:goji?'lyciumFunnel':'flat',color:s.flowerColor,petals:5,tilt:goji?1.35:.20,yaw:radial,markInspection:false},{bud,rand:r,shade});
  }
 }
 return head;
}

function drawTerminalRacemes(b,at,yaw,a,s,random,kit){
 const type=a.shootProfile,tamarix=type==='roseaTamarix',sourwood=type==='sourwood',sorbaria=type==='sem';
 const length=a.inflorescenceLength,L=a.flowerRadius,droop=tamarix?.24:sorbaria?-.97:sourwood?.75:.61;
 const axes=sourwood?5:sorbaria?7:tamarix?4:3,points=sorbaria?10:tamarix?32:17;
 const stalk=(u,v)=>b.branch(u,v,.00042,a.stemColor,'raceme-axis-'+type);
 const reach=sorbaria?.042:tamarix?.027:.073,lift=sorbaria?.046:tamarix?.034:.049;
 const base=[at[0]+Math.sin(yaw)*reach,at[1]+lift,at[2]+Math.cos(yaw)*reach];
 stalk(at,base);
 let focus=base;
 for(let j=0;j<axes;j++){
  const az=yaw+(j-(axes-1)/2)*(sorbaria?2.399963:.49);
  const root=[base[0],base[1]+(sorbaria?j*length*.075:j*.004),base[2]];
  if(j)stalk(base,root);
  const stretch=sorbaria?1-j*.10:.73+.24*random();
  const arc=t=>[
   root[0]+Math.sin(az)*length*stretch*t*(sorbaria?.36:tamarix?1:.62),
   root[1]+length*stretch*t*(tamarix?.44-.64*t:sorbaria?-droop:t<.26?.16-t*.42:-droop*(t-.24)),
   root[2]+Math.cos(az)*length*stretch*t*(sorbaria?.36:tamarix?1:.62)
  ];
  let prev=root;
  for(let k=1;k<=points;k++){
   const t=k/points,stem=arc(t),spin=sourwood?az+(k%2?-.57:.57):k*2.399963+az;
   const radius=sorbaria?L*(.93+(j%3)*.43):L*(tamarix?1.43:1.06);
   const head=[stem[0]+Math.sin(spin)*radius,stem[1]+(sourwood?-L*1.1:L*.37),stem[2]+Math.cos(spin)*radius];
   stalk(prev,stem);prev=stem;
   b.branch(stem,head,.00022,a.stemColor,'pedicel-'+type);
   const colour=kit.shade(random,s.flowerColor,.055);
   kit.detailedFlower(b,{x:head[0],y:head[1],z:head[2],r:L,color:colour,shape:a.flowerShape,petals:a.petals,tilt:sourwood?Math.PI-.38:tamarix?1.25:.68,yaw:spin,markInspection:false},{bud:kit.bud,rand:random,shade:kit.shade});
   if(j===Math.floor(axes/2)&&k===Math.floor(points*.53))focus=head;
  }
 }
 return focus;
}

export function drawTree(b,{profile,info,p,s,detail},kit){
 const {bud,flower,shade}=kit,h=s.height,w=s.spread,a=info?.appearance||{},pine=a.architecture==='pineFascicles'?a.shootProfile:null;
 const sk=treeSkeleton({...profile,architecture:a.architecture,pine},p.id,detail),leaf=profile.leafShape||'leaf';
 const bark=profile.bark||'#706653',base=s.leafColor||profile.green||'#50783b',woodKind=a.architecture==='stewartiaCups'?'wood-stewartia-'+a.shootProfile:profile.barkPattern?'wood-'+profile.barkPattern:'wood';
 const spiraea=a.architecture==='spiraeaCrowns',spiraeaAlongBranch=spiraea&&a.inflorescence==='axillaryRaceme';
 const honeysuckle=a.architecture==='shrubHoneysuckle',weigela=a.architecture==='weigelaBranches',shrubTubes=honeysuckle||weigela,diervilla=a.architecture==='diervillaCymes';
 const leafKind=leaf==='ginkgo'?'leaf-ginkgo':['dogwoodCreamMargin','flamingoBoxelder','persianRim'].includes(a.leafPattern)||(spiraea||shrubTubes)&&a.leafPattern?patternKind('leaf',a.leafPattern,s.leafPatternColor):foliageKind(info);
 const deodar=a.architecture==='deodarBranches',willow=a.architecture==='willowTrails',tuliptree=a.architecture==='tulipTreeCups';
 const stewartia=a.architecture==='stewartiaCups',halesia=a.architecture==='halesiaBells',styrax=a.architecture==='styraxBells'||halesia,davidia=a.architecture==='doveTreeBracts';
 const crownFloral=tuliptree||stewartia||styrax||davidia,symplocos=a.architecture==='symplocosBerries',blueFruit=symplocos&&a.fruitMonths?.includes(s.month);
 const camphor=info.latin==='Cinnamomum camphora',lindera=a.architecture==='linderaUmbels';
 const berryShrub=a.architecture==='berryShrubs',berryFruit=berryShrub&&(a.fruitMonths?.includes(s.month)||a.greenFruitMonths?.includes(s.month));
 const citrus=a.architecture==='contortedCitrus',elaeagnus=a.shootProfile==='shimaGumi',orchardFruit=(elaeagnus||['celtis','melia','flyingDragon','ashEvergreen','maackia'].includes(a.shootProfile))&&a.fruitMonths?.includes(s.month);
 const silverbellFruit=halesia&&a.fruitMonths?.includes(s.month);
 const paperyFruit=a.shootProfile==='purpureaHopbush'&&a.fruitMonths?.includes(s.month);
 const tamarix=a.architecture==='tamarixRacemes',sprays=tamarix||['semPanicles','cyrillaRacemes','sourwoodRacemes'].includes(a.architecture);
 const buttonbush=a.architecture==='buttonbushHeads',buttonbushFruit=buttonbush&&a.fruitMonths?.includes(s.month);
 const sprayInterval=tamarix?8:a.architecture==='semPanicles'?10:24;
 const smallShrubHeads=a.architecture==='smallShrubHeads';
 const earlyRacemes=a.architecture==='earlyBranchRacemes';
 const gum=a.architecture==='sweetgumBalls',plane=a.architecture==='planeTreeBalls',autumnFruit=(gum||plane)&&a.fruitMonths?.includes(s.month);
 const rootHeight=s.natural.height*sk.trunk;
 const scale=a=>[a[0]*w,a[1]<=sk.trunk?a[1]/sk.trunk*rootHeight:rootHeight+(a[1]-sk.trunk)/(1-sk.trunk)*(h-rootHeight),a[2]*w];
 for(const seg of sk.segments){const young=a.stemColor&&seg.r<(a.architecture==='whiteBirch'?.0035:.0019);b.branch(scale(seg.a),scale(seg.b),Math.max(.0006,seg.r*Math.min(s.natural.height,s.natural.spread*1.3)*(['fineTwigs','whiteBirch','laceMaple'].includes(a.architecture)?.72:1)),young?a.stemColor:bark,young&&a.architecture==='whiteBirch'?'wood-smooth':woodKind);}
 const needle=['needle','pine','feather','scale'].includes(leaf),compound=leaf==='compound';
 const size=a.leafLength||Math.max(Math.min(profile.leafSize||.095,Math.max(.035,w*.095)),w*.023); // Larger distant crowns use a bounded foliage LOD.
 const density=s.leafDensity??(s.dormant?0:1),flowerDensity=a.architecture==='katsuraShoots'?0:s.flowerDensity??(s.bloom?1:0),stride=Math.max(1,Math.round(1/Math.max(.28,detail)));
 const kousa=a.flowerShape==='kousaBracts',florida=a.flowerShape==='floweringDogwoodBracts',dogwoodCyme=info.latin==='Cornus controversa';
 const crapeMyrtle=a.flowerShape==='crapeMyrtlePetal';
 const acacia=a.architecture==='acaciaCrowns';
 const disanthus=a.architecture==='disanthus';
 const eucalyptus=a.flowerShape==='eucalyptusStamenHead';
 const shootFlush=s.springFlush||a.flushMonths?.includes(s.month)||(acacia&&(
  ['phoenixGold','darkEye'].includes(a.shootProfile)&&(s.month>=10||s.month<=3)||a.shootProfile==='purpurea'&&s.month===3));
 const ninebark=a.leafShape==='ninebarkLeaf';
 const elder=a.architecture==='elderCymes';
 const longstalk=a.architecture==='longstalkHolly',holly=longstalk||['hollyFruitSites','contortedHolly'].includes(a.architecture);
 const hollyFruit=holly&&a.fruitMonths?.includes(s.month);

 const elderFruit=elder&&a.fruitMonths?.includes(s.month);
 const serviceberry=a.architecture==='serviceberryRacemes';
 const oak=a.architecture==='oakAcorns',oakFruit=oak&&s.fruitStage,exampleCatkins=oak||a.architecture==='poplarCatkins';
 const retainedOakLeaves=oak&&a.shootProfile==='dentata'&&[12,1,2,3].includes(s.month);
 const exposedTerminalFlower=diervilla||sprays||buttonbush||leaf==='dendropanax'||info.latin==='Fraxinus lanuginosa var. serrata'||['ashEvergreen','maackia','melia'].includes(a.shootProfile);
 const prunus=a.architecture==='prunusBranchFlowers';
 const prunusFruit=prunus&&a.fruitMonths?.includes(s.month);
 const honeysuckleFruit=honeysuckle&&a.fruitMonths?.includes(s.month);
 const ninebarkFruit=ninebark&&a.fruitMonths?.includes(s.month);
 const fruitCount=a.fruitMonths?.includes(s.month)?(kousa?1:florida?3:dogwoodCyme?5:0):0;
 let crownTip=-1;
 if((ninebark||spiraea||prunus||shrubTubes||exposedTerminalFlower||elder||holly||serviceberry)&&flowerDensity>0){
  crownTip=0;
  for(let i=stride;i<sk.tips.length;i+=stride)if(sk.tips[i].b[1]>sk.tips[crownTip].b[1])crownTip=i;
 }
 let highestFlower=null,disanthusFocus,crownFloralFocus;
 if(a.inflorescence==='branchClusters'&&flowerDensity>0&&kit.detailedFlower){
  const random=rng(p.id*3571+17);
  for(let i=0;i<sk.branchSites.length;i+=stride){
   if(random()>flowerDensity)continue;
   const site=sk.branchSites[i],origin=scale(site.at),count=4+Math.floor(random()*5);
   for(let j=0;j<count;j++){
    const angle=site.angle+j*TAU/count,at=[origin[0]+Math.sin(angle)*.010,origin[1]+random()*.008,origin[2]+Math.cos(angle)*.010];
    b.branch(origin,at,.0004,'#824164','peduncle');
    if(a.architecture==='redMaple'){
     for(let k=0;k<5;k++)b.add('petal','calyx-red-maple','#a63743',...at,.0014,.0025,.0025,1.6,k*TAU/5,0);
     for(let k=0;k<8;k++){const ph=k*TAU/8,tip=[at[0]+Math.sin(ph)*.003,at[1]+.007,at[2]+Math.cos(ph)*.003];b.branch(at,tip,.00015,'#b24b51','filament-red-maple');b.add(bud,'anther-red-maple','#c5ac77',...tip,.0006,.0011,.0006);}continue;
    }
    kit.detailedFlower(b,{x:at[0],y:at[1],z:at[2],r:a.flowerRadius||.007,color:s.flowerColor,shape:a.flowerShape,tilt:.20,yaw:angle},{bud,rand:random,shade});
   }
  }
 }
 for(let i=0;i<sk.tips.length;i+=stride){
  const tip=sk.tips[i],r=rng(tip.seed+19),nodes=a.architecture==='contortedHolly'?3:acacia?5:ninebark||spiraea||weigela?6:honeysuckle?12:a.architecture==='looseShrub'?4:needle?5:compound?4:['terminalLeaves','whiteBirch','fringeTree'].includes(a.architecture)?6:a.architecture==='laceMaple'?14:10;
  if(pine){drawPineNeedleBundles(b,bud,tip,scale,a,s,r,shade,density,detail,h,w);continue;}
  const sites=twigLeafSites(tip,nodes,a.arrangement,a.architecture==='terminalLeaves');
  for(let n=0;n<nodes;n++){
   const center=scale(sites[n].at),angle=sites[n].angle;
   const colour=shade(r,a.springShootColor&&shootFlush&&n>=nodes-2?a.springShootColor:base,.12);
   const visible=r()<density&&(!retainedOakLeaves||center[1]<h*.68);
   const bladeKind=a.leafPattern==='sunnyFosterGold'&&Math.hypot(center[0],center[2])<w*.24&&n<nodes-2?'leaf-glossy':leafKind;
   if(visible){
    if(leaf==='feather'){
     // A shoot with opposite flat needles remains legible at garden-view distances.
     const taxodium=a.shootProfile==='taxodium',length=Math.max(.092,w*(taxodium?.087:.105))*(s.leafScale??1);
     b.add(taxodium?'taxodiumShoot':'feather','leaf',colour,...center,length,length,length,1.28,angle,0);
    }else if(tamarix){
     for(const spread of [-.46,.54]){
      const direction=angle+spread,reach=.046,tip=[center[0]+Math.sin(direction)*reach,center[1]+.023,center[2]+Math.cos(direction)*reach];
      b.branch(center,tip,.00061,colour,'branchlet-tamarix');
      for(let j=1;j<=14;j++)b.add('narrow','leaf-tamarix',colour,...mix(center,tip,j/14),size*.86,size*1.18,size*.5,.91,direction+j*1.6,0);
     }
    }else if(needle){
     const umbrella=a.architecture==='umbrellaNeedles',needles=deodar?18:umbrella?24:leaf==='pine'?9:leaf==='scale'?6:10;
     if(umbrella&&n!==nodes-1)continue;
     for(let j=0;j<needles;j++){
      const a=angle+j*TAU/needles,sz=umbrella?size:leaf==='pine'?size*1.4:leaf==='feather'?size*.42:size*.7;
      b.add(umbrella?'strap':leaf==='scale'?'narrow':deodar?'pineFascicleNeedle':'needle',leafKind,colour,...center,deodar?sz*.24:umbrella?sz*.40:leaf==='scale'?sz*.3:sz*.25,sz,sz*.4,deodar?.69+(j%4)*.21:umbrella?.95:leaf==='pine'?.65:1.2,a,0);
     }
    }else if(compound){
     const end=[center[0]+Math.sin(angle)*size*1.5,center[1]+size*.16,center[2]+Math.cos(angle)*size*1.5];b.branch(center,end,.00055,base,'petiole');
     const n=a.leafletCounts?.[Math.floor(r()*a.leafletCounts.length)]||a.leaflets||9,leaflet=a.leafletShape||'leaf';
     if(a.compoundType==='trifoliate')for(let j=0;j<3;j++)b.add(leaflet,leafKind,colour,...end,size*.42,size*.60,size*.60,1.2,angle+(j-1)*.78,0);
     else if(a.compoundType==='bipinnate'){
      for(let j=0;j<6;j++){
       const hub=mix(center,end,.28+j*.124),az=angle+(j%2?1:-1)*.86,pinna=[hub[0]+Math.sin(az)*size*.85,hub[1]+size*.23,hub[2]+Math.cos(az)*size*.85];
       b.branch(hub,pinna,.00034,a.stemColor,'pinna-melia');
       for(let k=0;k<5;k++)b.add(leaflet,leafKind,colour,...mix(hub,pinna,.20+k*.18),size*.32,size*.42,size*.42,1.22,az+(k%2?1:-1)*.73,0);
      }
      b.add(leaflet,leafKind,colour,...end,size*.38,size*.49,size*.49,1.22,angle,0);
     }
     else if(a.compoundType==='palmate')for(let j=0;j<n;j++)b.add(a.leafletShape||'serrated',leafKind,colour,...end,size*.4,size*.9,size*.9,1.3,angle+(j-(n-1)/2)*2.8/Math.max(1,n-1),0);
     else{
      for(let j=0;j<n-1;j++){const t=.2+Math.floor(j/2)*.6/Math.max(1,Math.floor((n-1)/2)-1),at=mix(center,end,t);b.add(leaflet,leafKind,colour,...at,size*(a.leafletShape?.75:.40),size*.68,size*.65,1.3,angle+(j%2?1:-1)*.9,0);}
      b.add(leaflet,leafKind,colour,...end,size*(a.leafletShape?.75:.40),size*.72,size*.72,1.3,angle,0);
     }
    }else{
     const petioleLength=leaf==='ginkgo'?size*.58:eucalyptus&&a.arrangement==='opposite'?0:a.architecture==='redMaple'?size*.60:size*.16;
     const pos=[center[0]+Math.sin(angle)*petioleLength,center[1]+size*.04,center[2]+Math.cos(angle)*petioleLength];b.branch(center,pos,.00045,a.architecture==='redMaple'?a.stemColor:'#798254','petiole');
     const shape=leaf==='dendropanax'?(n%3===0?'dendropanaxLobed':'rhombic'):leaf==='maple'?'mapleLow':leaf;
     const length=size*(.75+r()*.4)*(s.leafScale??1);b.add(shape,bladeKind,colour,...pos,length,length,length,1.32+r()*.28,angle,(r()-.5)*.3);
    }
   }
   if(citrus&&n%3===0){
    const L=Math.min(.041,s.height*.105),turn=angle+(n%2?-.75:.80),bend=[center[0]+Math.sin(turn)*L*.50,center[1]+L*.34,center[2]+Math.cos(turn)*L*.50];
    const end=[bend[0]+Math.sin(turn+.89)*L*.37,bend[1]-L*.43,bend[2]+Math.cos(turn+.89)*L*.37];
    b.branch(center,bend,.00105,'#667744','thorn-citrus');b.branch(bend,end,.00062,'#657646','thorn-citrus');
   }
   if(orchardFruit&&n===nodes-1&&i%(stride*(citrus?19:elaeagnus?13:29))===0){
    const radius=a.fruitRadius,radial=Math.atan2(center[0],center[2]),count=a.shootProfile==='melia'?7:elaeagnus?4:a.shootProfile==='celtis'?2:3;
    for(let j=0;j<count;j++){
     const az=radial+(elaeagnus?j-1.5:j)*.69,distance=radius*(citrus?1.4:elaeagnus?6.3+(j%3)*1.1:2.0+(j%3)*1.1),at=[center[0]+Math.sin(az)*distance,center[1]-radius*(1.2+(j%3)*.50),center[2]+Math.cos(az)*distance];
     b.branch(center,at,radius*.070,a.stemColor,'fruit-stalk-ornamental-tree');
     const flattened=['ashEvergreen','maackia'].includes(a.shootProfile);
     b.add(flattened?'narrow':bud,'fruit-ornamental-'+a.shootProfile,shade(r,a.fruitColor,.08),...at,radius*(flattened?.74:.96),radius*(flattened?3.4:1.04),radius*(flattened?.45:.97),flattened?2.19:.16,az,0);
    }
   }
   if(silverbellFruit&&n===nodes-1&&i%(stride*33)===0){
    const radius=a.fruitRadius,radial=Math.atan2(center[0],center[2]),tan=s.month>=11||s.month===1;
    for(let j=0;j<3;j++){
     const az=radial+(j-1)*.77,at=[center[0]+Math.sin(az)*radius*2.2,center[1]-radius*(1.6+j*.35),center[2]+Math.cos(az)*radius*2.2];
     const color=tan?a.fruitColor:'#9d9c68';
     b.branch(center,at,.00049,a.stemColor,'fruit-stalk-halesia');
     b.add(bud,'fruit-core-halesia',color,at[0],at[1]-radius,at[2],radius*.34,radius*1.20,radius*.34);
     for(let k=0;k<4;k++)b.add('petal','fruit-wing-halesia',shade(r,color,.07),...at,radius*.64,radius*2.05,radius,3.07,k*TAU/4+az,.13);
    }
   }
   if(paperyFruit&&n===nodes-1&&i%(stride*9)===0){
    const radius=a.fruitRadius,yaw=Math.atan2(center[0],center[2]);
    const head=[center[0]+Math.sin(yaw)*.093,center[1]+.067,center[2]+Math.cos(yaw)*.093];
    b.branch(center,head,.00044,a.stemColor,'fruit-stem-dodonaea');
    for(let j=0;j<4;j++){
     const az=yaw+j*2.399963,at=[head[0]+Math.sin(az)*radius*1.32,head[1]+j*radius*.50,head[2]+Math.cos(az)*radius*1.32];
     const color=s.month===9?a.fruitColor:'#c39078';
     b.branch(head,at,.00024,a.stemColor,'fruit-stem-dodonaea');
     for(let k=0;k<3;k++)b.add('petal','fruit-wing-dodonaea',shade(r,color,.06),...at,radius*.87,radius*1.20,radius,.37,az+k*TAU/3,0);
     b.add(bud,'fruit-core-dodonaea','#966c53',...at,radius*.26,radius*.48,radius*.26);
    }
   }
   if(berryShrub&&a.shootProfile==='malusGorgeous'&&s.flowerBuds&&n===nodes-1&&i%(stride*9)===0)b.add(bud,'bud-malus','#bb647e',center[0],center[1]+.007,center[2],.0052,.0074,.0052);
   if(spiraea&&s.flowerBuds&&n>=nodes-3&&i%(stride*3)===0){
    const tip=[center[0]+Math.sin(angle)*.005,center[1]+.006,center[2]+Math.cos(angle)*.005];
    b.branch(center,tip,.00024,a.stemColor,'pedicel-spiraea-bud');
    b.add(bud,'bud-spiraea',a.budColor,...tip,.0016,.0023,.0016,.22,angle,0);
   }
   if(earlyRacemes){
    const winterhazel=a.shootProfile==='winterhazel';
    if(flowerDensity>0&&n>=nodes-3&&i%(stride*(winterhazel?12:8))===0){
     const R=a.flowerRadius,radial=Math.atan2(center[0],center[2]),length=a.inflorescenceLength,count=winterhazel?8:5;
     const end=[center[0]+Math.sin(radial)*length*.59,center[1]+length*(winterhazel?-.89:.34),center[2]+Math.cos(radial)*length*.59];
     b.branch(center,end,.00054,a.stemColor,'raceme-early-shrub');
     for(let j=0;j<count;j++){
      const t=(j+.58)/count,base=mix(center,end,t),az=radial+j*2.399963,reach=R*(1.33-.56*t);
      const site=[base[0]+Math.sin(az)*reach,base[1]+reach*(winterhazel?-.16:.41),base[2]+Math.cos(az)*reach];
      b.branch(base,site,.00026,'#9da05e','pedicel-early-shrub');
      kit.detailedFlower(b,{x:site[0],y:site[1],z:site[2],r:R,shape:a.flowerShape,color:s.flowerColor,petals:a.petals,tilt:winterhazel?2.50:.25,yaw:az,markInspection:false},{bud,rand:r,shade});
     }
     const at=mix(center,end,.68),score=Math.hypot(at[0],at[2])*1.31+at[1]*.62;
     if(!crownFloralFocus||score>crownFloralFocus.score)crownFloralFocus={at,radial,score,pendant:winterhazel};
    }
    continue;
   }
   if(smallShrubHeads){
    const type=a.shootProfile,feather=type==='phylica',serissa=type==='serissaWhite'||type==='serissaPink',choisya=type==='choisya',kolkwitzia=type==='kolkwitzia',hibiscus=type==='hibiscusSatin';
    const cluster=type==='darwinia'||type==='agonis'||choisya;
    if(flowerDensity>0&&n===nodes-1&&i%(stride*(hibiscus?35:feather||serissa||kolkwitzia?11:20))===0){
     const radius=a.flowerRadius,radial=Math.atan2(center[0],center[2]);
     const reach=size*(type==='darwinia'||choisya||kolkwitzia||hibiscus?1.22:serissa?.96:.76),lift=radius*(choisya||kolkwitzia?2.7:type==='darwinia'||serissa||hibiscus?1.8:.90);
     const head=[center[0]+Math.sin(radial)*reach,center[1]+lift,center[2]+Math.cos(radial)*reach];
     b.branch(center,head,.00046,a.stemColor,'peduncle-small-shrub');
     const count=feather||serissa||hibiscus?1:cluster?3:5;
     for(let j=0;j<count;j++){
      const az=radial+j*2.399963,rr=radius*.89*Math.sqrt(j/count);
      const site=[head[0]+Math.sin(az)*rr,head[1]+(cluster?0:j*radius*1.14),head[2]+Math.cos(az)*rr];
      if(j)b.branch(head,site,.00036,a.stemColor,'pedicel-small-shrub');
      const color=type==='serissaPink'&&i%3===0?a.flowerFadeTo:s.flowerColor;
      kit.detailedFlower(b,{x:site[0],y:site[1],z:site[2],r:radius,shape:a.flowerShape,color,petals:a.petals,layers:a.flowerLayers,tilt:.30,yaw:az,markInspection:false},{bud,rand:r,shade});
     }
     const score=Math.hypot(head[0],head[2])+head[1]*.9;
     if(!crownFloralFocus||score>crownFloralFocus.score)crownFloralFocus={at:[head[0],head[1]+radius*.58,head[2]],radial,score,pendant:false};
    }
    continue;
   }
   if(berryShrub){
    const axillary=['goji','zenobia'].includes(a.shootProfile),site=axillary?n>=nodes-4&&n%2===0:n===nodes-1;
    if(site&&((flowerDensity>0&&i%(stride*13)===0)||berryFruit&&i%(stride*(a.shootProfile==='malusGorgeous'?35:17))===0)){
     const radial=Math.atan2(center[0],center[2]),fruit=berryFruit&&(!flowerDensity||(i+n)%2===0),at=drawBerryShrubSpray(b,center,radial,a,s,r,kit,fruit);
     if(!fruit){
      const score=Math.hypot(at[0],at[2])*1.4+at[1]*.30,pendant=!['chokeberry','goji','malusGorgeous'].includes(a.shootProfile);
      if(!crownFloralFocus||score>crownFloralFocus.score)crownFloralFocus={at:[at[0],at[1]+a.flowerRadius*(pendant?-1.1:.58),at[2]],radial,score,pendant};
     }
    }
    continue;
   }
   if(blueFruit&&n===nodes-1&&i%(stride*6)===0){
    const radial=Math.atan2(center[0],center[2]),atBase=[center[0]+Math.sin(radial)*.042,center[1]+.005,center[2]+Math.cos(radial)*.042];
    b.branch(center,atBase,.00048,a.stemColor,'fruit-stalk-symplocos');
    for(let j=0;j<6;j++){
     const az=angle+j*2.399963,radius=a.fruitRadius,at=[atBase[0]+Math.sin(az)*radius*(j+3)*.58,atBase[1]+radius*(j%3-.75),atBase[2]+Math.cos(az)*radius*(j+3)*.58];
     b.branch(atBase,at,.00038,a.stemColor,'fruit-stalk-symplocos');
     b.add(bud,'fruit-symplocos',shade(r,a.fruitColor,.067),...at,radius*.65,radius*.92,radius*.66,.20,az,0);
    }
   }
   if(autumnFruit&&n===nodes-2&&i%(stride*15)===0){
    const radius=a.fruitRadius,brown=s.month>=10||s.month<=3,fleet=plane?2:1,stalk=radius*(plane?5.0:3.3),tip=[center[0]+Math.sin(angle)*radius,center[1]-stalk,center[2]+Math.cos(angle)*radius];
    b.branch(center,tip,.00060,'#8f815c','fruit-stalk-'+(plane?'plane':'sweetgum'));
    for(let k=0;k<fleet;k++){
     const origin=[tip[0],tip[1]+k*radius*2.35,tip[2]],color=brown?'#89644a':'#879257';
     b.add(bud,plane?'fruit-plane':'fruit-sweetgum',color,...origin,radius*.91,radius*.92,radius*.91);
     const count=plane?54:38;
     for(let j=0;j<count;j++){
      const angle=j*2.39996,t=1-2*(j+.5)/count,r=radius*.88*Math.sqrt(1-t*t),q=[origin[0]+Math.sin(angle)*r,origin[1]+t*radius*.88,origin[2]+Math.cos(angle)*r];
      b.add(plane?'teaPointed':'needle',plane?'achene-plane':'beak-sweetgum',brown?'#a4825c':'#95a063',...q,radius*.27,radius*(plane?.29:.53),radius*.53,Math.acos(t),angle,0);
     }
    }
   }
   if(oakFruit&&n===nodes-1&&i%(stride*13)===0){
    const r=Math.min(a.flowerPalette.acornRadius,w*.05,h*.035);
    drawOakAcorn(b,bud,center,angle,a,r,oakFruit);
   }
   if(disanthus){
    if(flowerDensity>0&&n===nodes-1&&i%(stride*12)===0){
     const radial=Math.atan2(center[0],center[2]),reach=a.flowerRadius*2.0;
     const at=[center[0]+Math.sin(radial)*reach,center[1]-.003,center[2]+Math.cos(radial)*reach];
     b.branch(center,at,.00044,'#936a57','pedicel-disanthus');
     kit.detailedFlower(b,{x:at[0],y:at[1],z:at[2],r:a.flowerRadius,color:s.flowerColor,shape:a.flowerShape,yaw:radial,markInspection:false},{bud,rand:r,shade});
     const score=at[1]*.37+at[2]*.80;
     if(!disanthusFocus||score>disanthusFocus.score)disanthusFocus={at,radial,score};
    }
    continue;
   }
   if(holly){
    const f=a.flowerPalette,isTip=n>=nodes-2;
    if(flowerDensity&&isTip&&(i===crownTip||i%Math.max(3,stride*3)===0&&r()<flowerDensity)){
     const stemLength=longstalk?.033:.008,tip=[center[0]+Math.sin(angle)*stemLength*.70,center[1]+stemLength*.33,center[2]+Math.cos(angle)*stemLength*.70];
     b.branch(center,tip,.00044,a.stemColor,'flower-pedicel-holly');
     for(let j=0;j<a.petals;j++){
      const yaw=j*TAU/a.petals+angle,rad=a.flowerRadius;
      b.add('petal','petal-holly',s.flowerColor,...tip,rad*.84,rad,rad,1.42,yaw,0);
     }
     b.add(bud,'center-holly','#acaf6d',tip[0],tip[1]+a.flowerRadius*.16,tip[2],a.flowerRadius*.32,a.flowerRadius*.20,a.flowerRadius*.32);
     if(!highestFlower||tip[1]>highestFlower[1])highestFlower=tip;
    }
    if(hollyFruit&&n===nodes-1&&i%Math.max(stride*2,f.fruitInterval||3)===0){
     const length=f.fruitStalk,rad=f.fruitRadius,exterior=a.shootProfile==='chineseHolly',direction=exterior?Math.atan2(center[0],center[2]):angle,reach=exterior?size*.74:length*.54;
     const tip=[center[0]+Math.sin(direction)*reach,center[1]-length*.84,center[2]+Math.cos(direction)*reach];
     b.branch(center,tip,Math.min(.00068,rad*.16),'#8d7650','fruit-pedicel-holly');
     b.add(bud,'fruit-glossy-holly',a.fruitColor,...tip,rad,rad,rad);
    }
    continue;
   }
   if(acacia){
    if(flowerDensity>0&&n>=nodes-2&&i%(stride*3)===0&&r()<flowerDensity){
     const start=[center[0],center[1]+.027,center[2]];
     b.branch(center,start,.00055,'#a2a76a','peduncle');
     const cluster=drawAcaciaSpray(b,bud,start,angle,a,s.flowerColor);
     if(!highestFlower||cluster[1]>highestFlower[1])highestFlower=cluster;
    }
    continue;
   }
   if(eucalyptus){
    if(flowerDensity>0&&n===nodes-2&&i%(stride*5)===0&&r()<flowerDensity){
     const cluster=drawEucalyptusFlowers(b,bud,center,angle,a,s.flowerColor);
     if(!highestFlower||cluster[1]>highestFlower[1])highestFlower=cluster;
    }
    continue;
   }
   if(prunus){
    if(flowerDensity>0&&n>=nodes-4&&(i===crownTip||i%(stride*3)===0&&rng(tip.seed+101+n*3571)()<flowerDensity*.60)){
     const at=drawPrunusFlowers(b,bud,center,angle,profile.habit==='weeping',a,s.flowerColor);
     if(!highestFlower||at[1]>highestFlower[1])highestFlower=at;
    }
    if(prunusFruit&&n>=nodes-3&&i%a.flowerPalette.fruitInterval===0){
     const at=[center[0]+Math.sin(angle)*.009,center[1]-.019,center[2]+Math.cos(angle)*.009],radius=a.flowerPalette.fruitRadius;
     b.branch(center,at,.00048,'#97764b','peduncle');
     b.add(bud,'fruit',a.fruitColor,...at,radius,radius*1.06,radius);
    }
   }
   if(shrubTubes&&n>=nodes-5&&n%2===1){
    if(a.flowerShape&&flowerDensity>0&&(i===crownTip||rng(tip.seed+701+n*1009)()<flowerDensity*.85)){
     const extent=weigela?size*.84:size*.34,yaw=tip.angle+(n%4===1?-.55:.55);
     const start=[center[0]+Math.sin(yaw)*extent,center[1]+extent*.67,center[2]+Math.cos(yaw)*extent];
     b.branch(center,start,.00046,'#83914f','peduncle');
     const at=drawShrubTubes(b,start,yaw,a,s.flowerColor,i+n);
     if(!highestFlower||at[1]>highestFlower[1])highestFlower=at;
    }
    if(honeysuckleFruit&&i%a.flowerPalette.fruitInterval===0){
     const radius=a.flowerPalette.fruitRadius,paired=a.flowerPalette.fruitShape==='paired';
     const at=[center[0]+Math.sin(angle)*.005,center[1]-.014,center[2]+Math.cos(angle)*.005];
     b.branch(center,at,.00035,'#879053','peduncle');
     if(paired){
      for(const direction of [-1,1])b.add(bud,'fruit',a.fruitColor,at[0]+Math.sin(angle)*radius*.58*direction,at[1],at[2]+Math.cos(angle)*radius*.58*direction,radius,radius*1.18,radius);
     }else b.add(bud,'fruit',a.fruitColor,...at,radius,a.flowerPalette.fruitShape==='oblong'?radius*1.95:radius,radius);
    }
   }
   if(elder&&n===nodes-1){
    if(flowerDensity>0&&(i===crownTip||i%(stride*6)===0&&rng(tip.seed+718)()<flowerDensity*.72)){
     const head=drawElderHead(b,bud,center,angle,a,s.flowerColor,detail,false);
     if(!highestFlower||head[1]>highestFlower[1])highestFlower=head;
    }
    if(elderFruit&&i%(stride*11)===0)drawElderHead(b,bud,center,angle,a,s.flowerColor,detail,true);
   }
   if(serviceberry){
    if(n===nodes-1&&flowerDensity>0&&(i===crownTip||i%(stride*4)===0&&r()<flowerDensity*.90)){
     const at=drawServiceberryRaceme(b,bud,center,angle,a,s.flowerColor,shade,r,null);
     if(!highestFlower||at[1]>highestFlower[1])highestFlower=at;
    }else if(n===nodes-1&&s.fruitStage&&i%(stride*10)===0){
     drawServiceberryRaceme(b,bud,center,angle,a,s.flowerColor,shade,r,s.fruitStage);
    }
    continue;
   }
   if(sprays||buttonbush){
    if(n===nodes-1&&(i===crownTip||i%(stride*sprayInterval)===0)&&flowerDensity>0&&(i===crownTip||r()<flowerDensity)){
     const radial=Math.atan2(center[0],center[2]);
     let target;
     if(sprays)target=drawTerminalRacemes(b,center,radial,a,s,r,kit);
     else{
      target=[center[0]+Math.sin(radial)*.088,center[1]+.066,center[2]+Math.cos(radial)*.088];
      b.branch(center,target,.00076,a.stemColor,'peduncle-buttonbush');
      kit.detailedFlower(b,{x:target[0],y:target[1],z:target[2],r:a.flowerRadius,color:s.flowerColor,shape:a.flowerShape,markInspection:false},{bud,rand:r,shade});
     }
     if(!highestFlower||target[1]>highestFlower[1])highestFlower=target;
    }
    if(buttonbushFruit&&n===nodes-1&&i%(stride*21)===0){
     const radial=Math.atan2(center[0],center[2]),tip=[center[0]+Math.sin(radial)*.060,center[1]+.045,center[2]+Math.cos(radial)*.060],R=a.fruitRadius;
     b.branch(center,tip,.00059,a.stemColor,'fruit-stalk-buttonbush');
     b.add(bud,'fruit-head-buttonbush',a.fruitColor,...tip,R,R,R);
     for(let k=0;k<24;k++){const y=1-(k+.5)/12,az=k*2.399963,rad=R*Math.sqrt(1-y*y);b.add(bud,'fruitlets-buttonbush',a.fruitColor,tip[0]+Math.sin(az)*rad,tip[1]+y*R,tip[2]+Math.cos(az)*rad,R*.21,R*.22,R*.21,Math.acos(y),az,0);}
    }
    continue;
   }
   const terminalFlower=['cyme','corymb','umbel','panicle','pendantRaceme','terminalSolitary'].includes(a.inflorescence);
   const flowerSite=crownFloral||willow?n===nodes-1&&i%(stride*(davidia?11:stewartia?5:halesia?21:styrax?32:tuliptree?9:7))===0:exampleCatkins?n>=nodes-2&&i%(stride*2)===0:crapeMyrtle?i%(stride*11)===0:ninebark||exposedTerminalFlower?i===crownTip||i%(stride*4)===0:spiraea?(i===crownTip||i%(stride*3)===0)&&n>=(spiraeaAlongBranch?nodes-3:nodes-1):camphor?i%Math.max(8,stride*4)===0:citrus?n===nodes-1&&i%(stride*6)===0:symplocos||lindera?n===nodes-1&&i%(stride*9)===0:a.inflorescence!=='pendantRaceme'||i%Math.max(4,stride*2)===0;
   if(!prunus&&!shrubTubes&&!elder&&flowerSite&&a.inflorescence!=='branchClusters'&&flowerDensity>0&&(!terminalFlower||n===nodes-1)&&(citrus||i===crownTip||r()<flowerDensity*(profile.showy===false&&!a.flowerShape?0:terminalFlower||spiraea?.75:.16))){
    const radial=Math.atan2(center[0],center[2]),reach=styrax?size*.91:crownFloral?size*.70:size*.3,heading=crownFloral?radial:angle;
    const pos=camphor?center:[center[0]+Math.sin(heading)*reach,center[1]+(styrax?-size*.68:davidia?-size*.35:crownFloral?size*.64:.015),center[2]+Math.cos(heading)*reach];
    const c=spiraea&&a.flowerFadeTo&&i%3===0?a.flowerFadeTo:(crownFloral?s.flowerColor:profile.flowerColor)||s.flowerColor||'#f2e4df';
    if(crownFloral){
     b.branch(center,pos,.0011,'#8a925d','peduncle-crown-floral');
     const pendant=davidia||styrax,score=Math.hypot(pos[0],pos[2])*(pendant?1.8:.55)+pos[1]*(pendant?-.32:1);
     if(!crownFloralFocus||score>crownFloralFocus.score)crownFloralFocus={at:[pos[0],pos[1]+a.flowerRadius*(pendant?-.42:.39),pos[2]],radial,score,pendant};
    }
    if(profile.flowerKind==='cherry'){
     const radius=profile.flowerSize||.024;
     for(let cluster=0;cluster<3;cluster++){
      const ca=cluster*2.399,xx=pos[0]+Math.sin(ca)*radius,zz=pos[2]+Math.cos(ca)*radius,yy=pos[1]+cluster*.006;
      for(let petal=0;petal<5;petal++)b.add('petal','petal',c,xx,yy,zz,radius*1.2,radius,radius,1.45+cluster*.15,petal*TAU/5,0);
      b.add(bud,'seed','#d4c590',xx,yy+.003,zz,.003,.002,.003);
     }
    }else if(profile.flowerKind==='dogwoodBracts'){
     const radius=a.flowerRadius,yaw=angle*.8;
     const head=[pos[0],pos[1]+.039,pos[2]];
     b.branch(center,head,.0009,'#849160','peduncle');
     for(let k=0;k<4;k++)b.add(a.flowerShape,'petal',c,...head,radius,radius,radius,1.52,yaw+k*TAU/4,0);
     for(let k=0;k<7;k++){
      const phase=k*TAU/7;
      b.add(bud,'anther','#b2b86c',head[0]+Math.sin(phase)*.005,head[1]+.003,head[2]+Math.cos(phase)*.005,.0024,.0026,.0024);
     }
     if(!highestFlower||head[1]>highestFlower[1])highestFlower=head;
    }else if(profile.flowerKind==='bract'){for(let k=0;k<4;k++)b.add('petal','petal',c,...pos,.045,.055,.045,1.55,k*TAU/4,0);b.add(bud,'seed','#a5b65f',...pos,.01,.01,.01);}
    else if(profile.flowerKind==='magnolia'){for(let k=0;k<9;k++)b.add('petal','petal',c,...pos,.06,.1,.08,.6+(k%3)*.2,k*TAU/9,0);}
    else if(crapeMyrtle){
     const head=[center[0]+Math.sin(angle)*.020,center[1]+.045,center[2]+Math.cos(angle)*.020];
     b.branch(center,head,.0009,'#836a52','peduncle');
     const apex=drawCrapeMyrtlePanicle(b,bud,head,angle,a.inflorescenceLength,a.flowerRadius,s.flowerColor,a.flowerPalette?.opening,detail);
     if(!highestFlower||apex[1]>highestFlower[1])highestFlower=apex;
    }
    else if(a.inflorescence==='pendantRaceme'&&!halesia&&kit.detailedFlower){
     const length=(a.inflorescenceLength||.3)*(.65+r()*.35),count=Math.round(38*detail),start=pos;let last=start;
     for(let j=0;j<count;j++){
      const t=(j+1)/count,axis=[start[0]+Math.sin(angle)*length*.12*t*t,start[1]-length*t,start[2]+Math.cos(angle)*length*.12*t*t],yaw=j*2.399;
      b.branch(last,axis,.00065,'#8c975e','peduncle');last=axis;
      const at=[axis[0]+Math.sin(yaw)*.018,axis[1]-.008,axis[2]+Math.cos(yaw)*.018];b.branch(axis,at,.0004,'#8c975e','peduncle');
      kit.detailedFlower(b,{x:at[0],y:at[1],z:at[2],r:a.flowerRadius||.013,color:c,shape:a.flowerShape,yaw},{bud,rand:r,shade});
     }
    }else if(a.flowerShape==='catkin'){
     const length=a.inflorescenceLength||.07,tone=a.flowerColor||c;let last=pos;
     for(let j=0;j<18;j++){const t=(j+1)/18,at=[pos[0]+Math.sin(angle)*.018*t,pos[1]+(willow?length*.62:-length)*t,pos[2]+Math.cos(angle)*.018*t];b.branch(last,at,.00035,'#849259','peduncle');for(let k=0;k<3;k++)b.add(bud,'catkin',tone,at[0]+Math.sin(k*TAU/3)*.002,at[1],at[2]+Math.cos(k*TAU/3)*.002,.0018,length/22,.0018);last=at;}
     if(exampleCatkins&&(!highestFlower||pos[1]>highestFlower[1]))highestFlower=[pos[0],pos[1]-length*.44,pos[2]];
     if(a.architecture==='whiteBirch')for(let j=0;j<10;j++){const t=(j+1)/10,at=[pos[0]-.013,pos[1]+.028*t,pos[2]];b.add(bud,'femaleCatkin','#8f9d66',...at,.0021,.0025,.0021);}
    }else if(a.flowerShape&&kit.detailedFlower){
     if(tuliptree&&n!==nodes-1)continue;
     const panicle=a.inflorescence==='panicle',axillary=a.inflorescence==='axillaryRaceme',axilUmbel=a.inflorescence==='axillaryUmbel';
     const clusters=diervilla?7:dogwoodCyme?23:ninebark?15:spiraea?a.flowerPalette.count:panicle?(a.architecture==='fringeTree'?49:23):styrax?3:axillary||axilUmbel?4:['cyme','corymb','umbel'].includes(a.inflorescence)?9:1,length=a.inflorescenceLength||.075;
     const head=ninebark||spiraea?[pos[0],pos[1]+.033,pos[2]]:[...pos];
     if(exposedTerminalFlower){
      const radial=Math.atan2(center[0],center[2]),reach=size*.26;
      head[0]+=Math.sin(radial)*reach;
      head[1]+=size*(panicle?.44:.61);
      head[2]+=Math.cos(radial)*reach;
      b.branch(center,head,.00055,'#81905a','peduncle');
      const target=[head[0],head[1]+(panicle?length*.35:.003),head[2]];
      if(!highestFlower||target[1]>highestFlower[1])highestFlower=target;
     }
     const crownEdge=camphor&&Math.hypot(pos[0],pos[2])>w*.24;
     if(ninebark||spiraea)b.branch(pos,head,.0005,'#81905a','peduncle');
     const axis=exposedTerminalFlower?head:pos;
     if(panicle)b.branch(axis,[axis[0],axis[1]+length,axis[2]],.00055,'#81905a','peduncle');
     if((ninebark||spiraea)&&(!highestFlower||head[1]+.018>highestFlower[1]))highestFlower=[head[0],head[1]+.018,head[2]];
     for(let j=0;j<clusters;j++){
      const aa=j*2.399,f=j/Math.max(1,clusters-1),rr=panicle?(1-f)*length*.40:clusters>1?Math.sqrt(f)*(dogwoodCyme||ninebark||spiraea?length:axillary?.014:axilUmbel?.008:.022):0;
      const lift=panicle?f*length:ninebark?.020*(1-f):spiraea?(spiraeaAlongBranch?.70:.22)*length*(1-f):styrax?-f*.022:axillary?f*.035:axilUmbel?.006:0;
      const at=[head[0]+Math.sin(aa)*rr,head[1]+lift,head[2]+Math.cos(aa)*rr];
      if(clusters>1)b.branch(panicle?[axis[0],at[1],axis[2]]:head,at,.00025,'#8b9760','peduncle');
      kit.detailedFlower(b,{x:at[0],y:at[1],z:at[2],r:a.flowerRadius||(a.flowerShape==='linearPetals'?.004:clusters>1?.006:profile.flowerSize||.009),color:diervilla&&j%3===2?a.flowerFadeTo:c,shape:a.flowerShape,petals:a.tepalCount||a.petals||5,stamenCount:a.stamenCount||2,layers:a.flowerLayers||1,pattern:a.flowerPattern,patternColor:a.flowerPatternColor,palette:a.flowerPalette,tilt:diervilla?.85+.35*r():styrax?2.65+.18*r():a.flowerShape==='sweetshrub'?.65+r()*.55:stewartia?.53:0,yaw:diervilla?aa:styrax?radial:angle,markInspection:!crownFloral&&!camphor&&!ninebark&&!spiraea&&!exposedTerminalFlower},{bud,rand:r,shade});
      if(ninebark){
       const anthers=detail<.6?5:detail<.85?10:a.stamenCount;
       for(let k=0;k<anthers;k++){
        const phase=k*2.399,ring=.0024*Math.sqrt((k+.6)/anthers);
        b.add(bud,'anther','#b87c8f',at[0]+Math.sin(phase)*ring,at[1]+.0015+k%3*.0004,at[2]+Math.cos(phase)*ring,.00041,.00048,.00041);
       }
      }
      if(crownEdge&&j===clusters-1)b.flower(at,.009,0,angle,0,{
       cameraAxis:[pos[0],w*.33,pos[2]],
      });
     }
    }else flower(b,...pos,profile.flowerSize||.025,c,r,profile.doubleFlower?3:1,5);
   }
   if(fruitCount&&n===nodes-1&&i%5===0){
    for(let k=0;k<fruitCount;k++){
     const phase=angle+k*2.399,offset=kousa?.013:.009;
     const at=[center[0]+Math.sin(phase)*offset,center[1]-.024,center[2]+Math.cos(phase)*offset];
     b.branch(center,at,.00065,'#94704c','peduncle');
     b.add(bud,'fruit',a.fruitColor,...at,kousa?.014:.005,kousa?.013:florida?.009:.005,kousa?.014:.005);
     if(kousa)for(let j=0;j<9;j++){
      const phi=j*2.399,y=.95-j*.24,ring=Math.sqrt(1-y*y)*.012;
      b.add(bud,'fruit',shade(r,a.fruitColor,.19),at[0]+Math.sin(phi)*ring,at[1]+y*.012,at[2]+Math.cos(phi)*ring,.0035,.0035,.0035);
     }
    }
   }
   if(ninebarkFruit&&n===nodes-1&&i%3===0){
    for(let k=0;k<5;k++){
     const phase=angle+k*TAU/5,at=[center[0]+Math.sin(phase)*.014,center[1]-.014,center[2]+Math.cos(phase)*.014];
     b.branch(center,at,.00045,'#914c55','peduncle');
     for(let pod=0;pod<3;pod++)b.add(bud,'fruit',a.fruitColor,...at,.0026,.007,.0026,1.12,phase+pod*TAU/3,0);
    }
   }
   if(!visible&&density<.25&&n===nodes-1&&!(prunus&&flowerDensity>0)){
    const budWidth=prunus?.0017:.0035,budHeight=prunus?.0048:.009;
    b.add(bud,'seed',profile.budColor||'#8d604b',...center,budWidth,budHeight,budWidth,.3,angle,0);
   }
  }
 }
 if(crownFloralFocus){
  const {at,radial,pendant}=crownFloralFocus;
  b.flower(at,berryShrub?a.flowerPalette.spread*1.8:earlyRacemes?a.inflorescenceLength*1.5:a.flowerRadius*(davidia?3.4:4.1),0,radial,0,{cameraAxis:[Math.sin(radial),styrax?-.90:pendant?-.18:1.03,Math.cos(radial)]});
 }
 if(disanthusFocus){
  const {at,radial}=disanthusFocus;
  b.flower(at,a.flowerRadius*4.2,.30,radial,0,{cameraAxis:[Math.sin(radial),.38,Math.cos(radial)]});
 }
 if(highestFlower){
  const radius=sprays?a.inflorescenceLength*(tamarix?.24:.55):buttonbush?a.flowerRadius*1.7:exposedTerminalFlower?(a.inflorescenceLength||.058)*.38:ninebark||acacia||spiraea?a.inflorescenceLength*1.1:crapeMyrtle||elder||serviceberry?a.inflorescenceLength*.65:eucalyptus||prunus||shrubTubes||holly?a.flowerRadius*3:a.flowerRadius;
  b.flower(highestFlower,radius,0,0,0);
 }
 return {habit:sk.habit,branches:sk.segments.length,terminals:sk.tips.length};
}
