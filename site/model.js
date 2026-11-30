import {treeProfile} from './tree-profiles.js?v=0.9.1236';
import { CATALOG, LEGACY, CATALOG_VERSION, plantInfo } from './catalog.js?v=0.9.1236';
import { seasonAt } from './catalog-search.js?v=0.9.1236';
export { CATALOG, plantInfo };
export const MODEL_VERSION='scenario-1';
export const TASKS={prune:'剪定',cutback:'切り戻し',water:'水やり',feed:'施肥',divide:'株分け',weed:'草取り',other:'その他の手入れ'};
export const clone=value=>JSON.parse(JSON.stringify(value));
export const round=v=>Math.round(v*100)/100;
export const dateIndex=view=>view.year*12+view.month-1;
export const POND_SURFACE_Y=.006;
export const PLANT_BASE_Y=.012;
export const CAMERA_FLOOR=.1;
export const MIN_SAVED_CAMERA_DISTANCE=.012;
export function cobraGrassFlowerDimensions(height,spread){
  const stemRadius=Math.min(.00035,spread*.002,height*.003);
  const base=stemRadius*.45+Math.min(.00002,height*.002);
  const stalk=Math.min(.020,height*.28),pedicel=Math.min(.006,spread*.025,height*.10);
  return {stalk,pedicel,centerY:base+stalk+pedicel*.25,diameter:Math.min(.003,spread*.016,height*.065)};
}
export function egeriaFlowerRadius(height,spread){
  return Math.min(.010,spread*.12,height*.17);
}
export function egeriaFlowerFits(height,radius,depth){
  const flowerHeight=depth>0?depth+.004:height*.93;
  return flowerHeight+radius*.25+(depth>0?PLANT_BASE_Y:0)<=height;
}
export function goldJennyFlowerDimensions(height,spread,leafHeight){
  const stemRadius=Math.min(.0008,height*.007,spread*.006);
  const floor=stemRadius*1.25+Math.min(.00002,height*.002);
  const leafTop=Math.min(leafHeight,height*.98);
  const flowerNodeY=floor+(leafTop*.66-floor)*(6/7)**2.1;
  const stalk=Math.min(.020,height*.18,spread*.08);
  return {stalk,centerY:Math.min(height*.80,flowerNodeY+stalk),diameter:Math.min(.014,spread*.10,height*.16)};
}
export function yellowBacopaFlowerDimensions(height,spread,leafHeight){
  const pedicel=Math.min(.011,spread*.055,height*.09);
  const diameter=Math.min(.012,spread*.055,height*.10);
  const centerY=Math.min(leafHeight,height*.98)*.82+pedicel*.50;
  // Leave clearance for the tilted corolla and calyx below their origin.
  return {pedicel,diameter,centerY,clearanceY:centerY-diameter*.11};
}
export function shortHairSpikeletLength(height,spread){
  return Math.min(.0032,height*.065,spread*.02);
}
export const shortHairFertileCulmMinimum=.82;
export function indicaSpikeLength(height,leafTop,spikeTop){
  return Math.min(.025,height*.18,Math.max(height*.01,spikeTop-leafTop)*.70);
}
export function indicaLeafHeight(height,leafHeight,waterDepth){
  const airHeight=Math.min(height*.98,leafHeight);
  if(waterDepth<=0)return airHeight;
  const waterColumn=waterDepth+POND_SURFACE_Y;
  const mainSpikeBase=height*.95-indicaSpikeLength(height,airHeight*.82,height*.95);
  return mainSpikeBase>waterColumn?airHeight:Math.min(airHeight,waterColumn*.90);
}
export const currentPlan=doc=>doc.plans[doc.active];
export const isRaouliaMat=kind=>plantInfo(kind).appearance?.architecture==='raouliaMats';
export const plantSizeLimits=kind=>isRaouliaMat(kind)?{minHeight:.003,minLeafHeight:.001,step:.001,digits:3}:{minHeight:.01,minLeafHeight:.005,step:.01,digits:2};
const within=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const integer=(v,min,max)=>Number.isInteger(v)&&within(v,min,max);
export const taskCountLimit=type=>type==='water'?31:1;
export const validTaskMinutes=(min,max)=>min===null&&max===null||within(min,0,10000)&&within(max,min,10000);
const keys=(o,expected)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join('|')===[...expected].sort().join('|');
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const boundaryTolerance=1e-8;
function onSegmentAt(x,z,a,b){
  return Math.abs((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))<boundaryTolerance
    && x>=Math.min(a[0],b[0])-boundaryTolerance && x<=Math.max(a[0],b[0])+boundaryTolerance
    && z>=Math.min(a[1],b[1])-boundaryTolerance && z<=Math.max(a[1],b[1])+boundaryTolerance;
}
const onSegment=(p,a,b)=>onSegmentAt(p[0],p[1],a,b);
export function inside(x,z,points){
  let result=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i],b=points[j];
    if(onSegmentAt(x,z,a,b))return true;
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])result=!result;
  }
  return result;
}
export const zoneAt=(plan,x,z)=>plan.zones.findLast(zone=>inside(x,z,zone.points));
export const pondDepthAt=(plan,x,z)=>{const zone=zoneAt(plan,x,z);return zone?.kind==='water'?(zone.depth??0):0;};
export const plantBaseAt=(plan,p)=>{
  const architecture=plantInfo(p.kind).appearance?.architecture;
  if(['submergedShoots','bacopaCaroliniana','bacopaLanigera','bacopaMonnieri'].includes(architecture))return -pondDepthAt(plan,p.x,p.z)+PLANT_BASE_Y;
  if(isRaouliaMat(p.kind)){const i=plan.zones.findLastIndex(z=>inside(p.x,p.z,z.points));return (i<0?0:.006+i*.0002)+.0008;}
  return PLANT_BASE_Y;
};

export const area=points=>Math.abs(points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p[0]*q[1]-q[0]*p[1];},0)/2);
export const outlineFor=(shape,w,d)=>shape==='lshape'?[[0,0],[w,0],[w,d*.55],[w*.55,d*.55],[w*.55,d],[0,d]]:[[0,0],[w,0],[w,d],[0,d]];
const outlineEdgeMinimum=.05;
export function circleZonePoints(center,edge){
  const radius=Math.hypot(edge[0]-center[0],edge[1]-center[1]);
  const polygon=segments=>Array.from({length:segments},(_,i)=>{
    const angle=i*Math.PI*2/segments;
    return [round(center[0]+Math.cos(angle)*radius),round(center[1]+Math.sin(angle)*radius)];
  });
  // Small circles need fewer points so adjacent rounded vertices stay at least 5 cm apart.
  for(const segments of [24,20,16,12,8]){
    const points=polygon(segments);
    if(points.every(([x,z],i)=>{
      const [nextX,nextZ]=points[(i+1)%segments];
      return Math.hypot(x-nextX,z-nextZ)>=outlineEdgeMinimum;
    }))return points;
  }
  return polygon(8);
}
export function validOutline(points,w,d,minArea=1){
  if(!Array.isArray(points)||points.length<3||points.length>32||points.some(p=>!Array.isArray(p)||p.length!==2||!within(p[0],0,w)||!within(p[1],0,d))||area(points)<minArea)return false;
  for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])<outlineEdgeMinimum)return false;for(let j=i+1;j<points.length;j++){if(j===i+1||(i===0&&j===points.length-1))continue;const c=points[j],e=points[(j+1)%points.length];if(onSegment(a,c,e)||onSegment(b,c,e)||onSegment(c,a,b)||onSegment(e,a,b)||(cross(a,b,c)*cross(a,b,e)<0&&cross(c,e,a)*cross(c,e,b)<0))return false;}}return true;
}
export function contained(inner,outer){
  // Split every edge at boundary intersections, then test each interval.
  for(let i=0;i<inner.length;i++){
    const a=inner[i],b=inner[(i+1)%inner.length],dx=b[0]-a[0],dz=b[1]-a[1],length=dx*dx+dz*dz,ts=[0,1];
    if(!inside(a[0],a[1],outer))return false;
    for(let j=0;j<outer.length;j++){
      const c=outer[j],d=outer[(j+1)%outer.length],ex=d[0]-c[0],ez=d[1]-c[1],den=dx*ez-dz*ex;
      if(Math.abs(den)>1e-10){const t=((c[0]-a[0])*ez-(c[1]-a[1])*ex)/den,u=((c[0]-a[0])*dz-(c[1]-a[1])*dx)/den;if(t>0&&t<1&&u>=0&&u<=1)ts.push(t);}
      else if(Math.abs(cross(a,b,c))<1e-8&&length>0)for(const p of [c,d]){const t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/length;if(t>0&&t<1)ts.push(t);}
    }
    ts.sort((a,b)=>a-b);for(let j=1;j<ts.length;j++){const t=(ts[j-1]+ts[j])/2;if(!inside(a[0]+dx*t,a[1]+dz*t,outer))return false;}
  }return true;
}
export const obstaclePoints=o=>[[o.x,o.z],[o.x+o.width,o.z],[o.x+o.width,o.z+o.depth],[o.x,o.z+o.depth]];
function nearRectangleEdge(value,edge,edgeLength){
  return value>=edge-boundaryTolerance && value<=edge+boundaryTolerance
    && Math.abs(edgeLength*(value-edge))<boundaryTolerance;
}
function insideObstacle(x,z,o){
  const maxX=o.x+o.width,maxZ=o.z+o.depth;
  if(x<o.x-boundaryTolerance||x>maxX+boundaryTolerance
    ||z<o.z-boundaryTolerance||z>maxZ+boundaryTolerance)return false;
  if(x>=o.x&&x<maxX&&z>=o.z&&z<maxZ)return true;
  // A rectangle's edge cross products reduce to width or depth times distance.
  const dx=maxX-o.x,dz=maxZ-o.z;
  return nearRectangleEdge(z,o.z,dx)||nearRectangleEdge(z,maxZ,dx)
    ||nearRectangleEdge(x,o.x,dz)||nearRectangleEdge(x,maxX,dz);
}
export const canPlant=(plan,x,z)=>inside(x,z,plan.outline)&&!plan.obstacles.some(o=>insideObstacle(x,z,o));
const initialPlantingSizes = new Map([
  ['p-28c031041b72', {height: .13, spread: .40}],
  ['p-b17ed3913ea7', {height: .18, spread: .75}],
  ['p-b257603a2d63', {height: .08}],
  ['p-12858305bb32', {height: .20, spread: .40}],
  ['p-7a702c77a8c4', {height: .15}],
  ['p-973434a9b3ed', {height: .05, spread: .60}],
  ['p-5aa887b5e439', {height: 2}],
  ['p-a91ea7f5104d', {height: .80}],
  ['p-e5751ffbccdf', {height: 2}],
  ['p-176020827f01', {height: 2}],
  ['p-8c6bdede5462', {height: 2}],
  ['p-45f5acc7be7a', {height: 2}],
  ['p-a71bf6087bae', {height: 1.75}],
  ['p-9f24bab95157', {height: .15, spread: .35}],
  ['p-4cbad797febb', {height: .18, spread: .40}],
  ['p-8b51fff607a6', {height: .18, spread: .45}],
  ['p-568a5f2af1e5', {height: .25, spread: .45}],
  ['p-130143e942df', {height: .20}],
  ['p-20b373fb3c17', {height: .15}],
  ['p-963e0dcc8a32', {height: .80, spread: .60}],
  ['p-49100b0c69ee', {height: .80, spread: .60}],
  ['p-be04ddac5c3d', {height: .80, spread: .60}],
  ['p-a6d500a45c89', {height: .15, spread: .40}],
  ['p-ac32635a0f3a', {height: .10, spread: .25}],
  ['p-3395618b706e', {height: 1.60, spread: .50}],
  ['p-b09b36664d78', {height: 1.20, spread: .50}],
  ['p-bc4f29cc84e5', {height: 1, spread: .65}],
  ['p-42c921ac7405', {height: .90, spread: .70}],
  ['p-900270ce2321', {height: 1.10, spread: .65}],
  ['p-24ba16e3f173', {height: 1.10, spread: .65}],
  ['p-f55c116bc658', {height: 1.10, spread: .65}],
  ['p-534e4c0f1152', {height: .90, spread: .65}],
  ['p-a7f8f0ffad50', {height: .80, spread: .75}],
  ['p-46136e0de166', {height: 2.50, spread: 3.50}],
  ['p-281a043a4b8a', {height: .40, spread: .60}],
  ['p-21a8e3655aac', {height: 1.65, spread: .80}],
  ['p-97652a1f1fd0', {height: 1.30, spread: .50}],
  ['p-07ef9ac3c52b', {height: 1.40, spread: .50}],
  ['p-51ca617a418b', {height: .10}],
  ['p-aef5861c9934', {height: .10, spread: .18}],
  ['p-361129ca7b6d', {height: .30, spread: .30}],
  ['p-3d77c4cf31de', {height: .15, spread: .30}],
  ['p-05d0d5b209af', {height: .20, spread: .25}],
  ['p-a1c9c8213529', {height: .10, spread: .30}],
  ['p-05fc8913100a', {height: .10, spread: .30}],
  ['p-87ad92c5a84e', {height: .10, spread: .30}],
  ['p-565b7daf5926', {height: .10}],
  ['p-3658ef87557a', {height: .30}],
  ['p-1d614a325b28', {height: .25, spread: .45}],
  ['p-3b5edb11fe8a', {height: .25, spread: .45}],
  ['p-8aaa7fd07b8b', {spread: .40}],
  ['p-f75086367f06', {height: .50, spread: .45}],
  ['p-ad983784e4e8', {height: .08, spread: .50}],
  ['p-cc0ca92066be', {height: .08, spread: .45}],
  ['p-13030c142e09', {height: .10}],
  ['p-93e6369c811b', {height: .10}],
  ['p-e5ca2482cf6e', {height: .10}],
  ['p-193cdc6dff2f', {height: .10}],
  ['p-477542f1ccb8', {height: .05}],
  ['p-d57a29c2d6f4', {height: .05}],
  ['p-287206ac57c1', {height: .03}],
  ['p-1e5437ee2bd7', {height: .20}],
  ['p-8f59c8a9888f', {height: .15}],
  ['p-20e3ce2eaa92', {height: .95, spread: .70}],
  ['p-16268f40f2b9', {height: .20, spread: .65}],
  ['p-426c0f627837', {height: .50}],
  ['p-c32c9a7f846a', {height: .40}],
  ['p-5eebab54ed73', {height: .30}],
  ['p-c7a5ce07f7b0', {height: .50}],
  ['p-2177f9671f3d', {spread: .40}],
  ['p-e04f366b1205', {spread: .40}],
  ['p-7a5ec8ae775e', {spread: .52}],
  ['p-7e13a9d5ed4a', {height: .95, spread: .88}],
  ['p-633a1d0482df', {height: 0.78}],
  ['p-944260527482', {height: 0.78}],
  ['p-7179d82d916c', {height: 0.78}],
  ['p-6cdfb2d69d83', {height: 0.78}],
  ['p-dfa9299e8360', {height: 0.60}],
  ['p-7ca8e495768f', {height: 0.60}],
  ['p-b595422de460', {height: 0.50}],
  ['p-5d32ad5ef292', {height: 0.72}],
  ['p-0c5976f9d3b3', {height: 0.30}],
  ['p-2dd1991510ec', {height: 0.53}],
  ['p-bc697a8034a8', {height: 0.54}],
  ['p-3d1b1dfa15e5', {height: 0.54}],
  ['p-f2fb045d1725', {height: 0.53}],
  ['p-6fd06d4041a1', {height: 0.15}],
  ['p-4d9a4c7b9b3b', {height: .10, spread: .24}],
  ['p-c0b41c8d43c8', {height: .10, spread: .24}],
  ['p-2cf4c27d48a1', {height: .10, spread: .30}],
  ['p-1a564f12b8e7', {height: .10, spread: .24}],
  ['p-5f6bfac3687a', {height: .57, spread: .38}],
  ['p-694f24f07dbb', {height: .62, spread: .39}],
  ['p-3f550d660e35', {height: .44, spread: .37}],
  ['p-5eda61793ab7', {height: .50, spread: .39}],
  ['p-8f4d1d09780d', {height: .50, spread: .41}],
  ['p-5c175e89d1c1', {height: 1.47, spread: 0.62}],
  ['p-a2c0b3b52633', {height: 1.47, spread: 0.62}],
  ['p-73a67821d1c7', {height: 1.47, spread: 0.62}],
  ['p-b835918911fd', {height: 1.47, spread: 0.62}],
  ['p-6c7238d5278e', {height: 1.47, spread: 0.62}],
  ['p-cd56137cce56', {height: 0.56, spread: 0.36}],
  ['p-75a36f4ae5a5', {height: 0.81, spread: 0.34}],
  ['p-769aae4de6a3', {height: 0.75, spread: 0.37}],
  ['p-4a8d14cc90a8', {height: 0.37, spread: 0.38}],
  ['p-a4a68205a2be', {height: 0.48, spread: 0.48}],
  ['p-7f4b7cbb0028', {height: 0.48, spread: 0.47}],
  ['p-32d8b1013d94', {height: 0.70, spread: 0.45}],
  ['p-783cb4c9306b', {height: 0.48, spread: 0.47}],
  ['p-780f2c34b26e', {height: 0.050, spread: 0.30}],
  ['p-7b1190c63398', {height: 0.07, spread: 0.29}],
  ['p-3cc29bc0f410', {height: 0.030, spread: 0.26}],
  ['p-b84368335030', {height: 0.050, spread: 0.27}],
  ['p-c4111722e93a', {height: 0.050, spread: 0.28}],
  ['p-95a696d554c3', {height: 0.050, spread: 0.30}],
  ['p-a0d15c881f0c', {height: 0.050, spread: 0.30}],
  ['p-9612ae3c1b6d', {height: 0.050, spread: 0.30}],
  ['p-eb74edd82c61', {height: .55, spread: .45}],
  ['p-f8f9730aea47', {height: 0.48, spread: 0.47}],
  ['p-11ff21ef80fc', {height: 0.36, spread: 0.42}],
  ['p-56b60516f05c', {height: 0.72, spread: 0.58}],
  ['p-16d9473aa170', {height: 1.58, spread: 1.60}],
  ['p-79693d1b1381', {height: 0.42, spread: 0.71}],
  ['p-37c503d24b05', {height: 0.21, spread: 0.26}],
  ['p-b7cd76520581', {height: 0.18, spread: 0.25}],
  ['p-72b64e58114c', {height: 0.59, spread: 0.34}],
  ['p-5a34fd922abd', {height: 0.09, spread: 0.15}],
  ['p-91a9e7ebc098', {height: 1.50, spread: 1.67}],
  ['p-484a855549fa', {height: 0.54, spread: 0.50}],
  ['p-8530ed8d222b', {height: 0.72, spread: 0.75}],
  ['p-6f55989d531c', {height: 0.61, spread: 0.35}],
  ['p-60496d393518', {height: 0.97, spread: 0.75}],
  ['p-c22b28564490', {height: 0.35, spread: 0.35}],
  ['p-97a1c669d8c2', {height: 0.48, spread: 0.39}],
  ['p-6a63af72683d', {height: 0.36, spread: 0.33}],
  ['p-46c51261cac5', {height: 0.64, spread: 0.40}],
  ['p-d24d23e292d1', {height: 0.54, spread: 0.45}],
  ['p-fc163dda5ebd', {height: 0.56, spread: 0.43}],
  ['p-4504cd2a5ee8', {height: 0.67, spread: 0.40}],
  ['p-fac9cb2e082c', {height: 0.63, spread: 0.38}],
  ['p-7d88a8dbce76', {height: 0.19, spread: 0.39}],
  ['p-03b65a7a5bf6', {height: 0.46, spread: 0.39}],
  ['p-9858988af803', {height: 1.53, spread: 1.37}],
  ['p-7e270d4babaf', {height: 1.53, spread: 1.37}],
  ['p-42cf784d917b', {height: 0.63, spread: 0.67}],
  ['p-29b60383aff1', {height: 0.63, spread: 0.67}],
  ['p-0754ee392980', {height: 0.69, spread: 0.63}],
  ['p-9e9b586a18db', {height: 0.68, spread: 0.69}],
  ['p-e34df045e1b3', {height: 1.06, spread: 0.83}],
  ['p-70f58f89a7a8', {height: 0.96, spread: 0.79}],
  ['p-4ed8349a6617', {height: 0.78, spread: 0.72}],
  ['p-3f91c6651ac1', {height: 0.83, spread: 0.76}],
  ['p-3f62a259e385', {height: 0.84, spread: 0.74}],
  ['p-21906741626b', {height: 0.76, spread: 0.69}],
  ['p-903da5159c84', {height: 0.72, spread: 0.79}],
  ['p-aeaecebe6688', {height: 1.24, spread: 1.06}],
  ['p-b847af9629cb', {height: 0.54, spread: 0.59}],
  ['p-c46319a5c1d1', {height: 0.10, spread: 0.52}],
  ['p-45896187debe', {height: 0.10, spread: 0.54}],
  ['p-19cf765830b0', {height: 0.05, spread: 0.44}],
  ['p-fad9a720c832', {height: 0.87, spread: 0.59}],
  ['p-ab7ee42eb488', {height: 0.62, spread: 0.47}],
  ['p-ad246df13648', {height: 0.83, spread: 0.60}],
  ['p-57009fd2ac86', {height: 0.73, spread: 0.45}],
  ['p-f1ad8dd8aa0a', {height: 0.65, spread: 0.45}],
  ['p-d9e2983bbfd0', {height: 0.68, spread: 0.49}],
  ['p-1dd22277c93d', {height: 0.79, spread: 0.45}],
  ['p-d0b3c1c00e64', {height: 0.54, spread: 0.38}],
  ['p-7111e5f2b1a9', {height: 0.67, spread: 0.39}],
  ['p-b2c8e9f5f7e3', {height: 1.50, spread: 0.54}],
  ['p-893e081f5444', {height: 0.18, spread: 0.42}],
  ['p-8ffcc052a908', {height: 0.10, spread: 0.28}],
  ['p-8e6a376661c8', {height: 0.19, spread: 0.32}],
  ['p-e03eed2ad917', {height: 0.38, spread: 0.32}],
  ['p-f1f00222a8aa', {height: 0.44, spread: 0.33}],
  ['p-8a3fb7150bcc', {height: 0.23, spread: 0.30}],
  ['p-1bd614bd0d29', {height: 0.20, spread: 0.25}],
  ['p-8b8bcac4c7b6', {height: 0.26, spread: 0.28}],
  ['p-99a8b2fd4c08', {height: 0.22, spread: 0.26}],
  ['p-3075d4b7131a', {height: 0.21, spread: 0.49}],
  ['p-b906afece39f', {height: 0.21, spread: 0.49}],
  ['p-532d64b9bc84', {height: 0.22, spread: 0.51}],
  ['p-0210218e4259', {height: 0.49, spread: 0.41}],
  ['p-bbff0681e3a1', {height: 0.45, spread: 0.42}],
  ['p-e586529f5e71', {height: 0.47, spread: 0.42}],
  ['p-6130bf02a60a', {height: 0.81, spread: 0.50}],
  ['p-d7fc69e27682', {height: 0.52, spread: 0.41}],
  ['p-d7024e2c3685', {height: 0.94, spread: 0.48}],
  ['p-886a1e31118f', {height: 0.64, spread: 0.44}],
  ['p-07500cd6a3cb', {height: 0.64, spread: 0.44}],
  ['p-dd26b9ef33bf', {height: 0.63, spread: 0.49}],
  ['p-a01958d3c8e2', {height: 0.26, spread: 0.30}],
  ['p-634b09c99106', {height: 0.26, spread: 0.30}],
  ['p-adcffeb6eb87', {height: 0.84, spread: 0.39}],
  ['p-00e8ab786e5c', {height: 0.30, spread: 0.35}],
  ['p-5812e6016cd1', {height: 0.58, spread: 0.37}],
  ['p-3d4cc91addda', {height: 0.37, spread: 0.42}],
  ['p-744bc85bfb27', {height: 0.26, spread: 0.35}],
  ['p-d104ed51c12e', {height: 0.31, spread: 0.40}],
  ['p-c9d93ae7b141', {height: 0.52, spread: 0.37}],
  ['p-f2638dd72cba', {height: 0.17, spread: 0.28}],
  ['p-3c635cc00a7a', {height: 0.16, spread: 0.27}],
  ['p-d456150d8c93', {height: 0.13, spread: 0.28}],
  ['p-34f6ca523e0b', {height: 0.23, spread: 0.27}],
  ['p-4618db8bf5e6', {height: 0.21, spread: 0.37}],
  ['p-b14371ef5bf3', {height: 0.28, spread: 0.37}],
  ['p-a6929986c4b6', {height: 0.58, spread: 0.34}],
  ['p-7136367a9250', {height: 0.43, spread: 0.32}],
  ['p-34eed906babd', {height: 0.69, spread: 0.47}],
  ['p-b846fafc01a3', {height: 0.83, spread: 0.43}],
  ['p-7b1b53241084', {height: 0.79, spread: 0.42}],
  ['p-cc7e3f864609', {height: 0.27, spread: 0.24}],
  ['p-aaf2e2185d5e', {height: 0.19, spread: 0.27}],
  ['p-05b15c276190', {height: 0.18, spread: 0.27}],
  ['p-5ca218099f6b', {height: 0.65, spread: 0.81}],
  ['p-38fba27dacbc', {height: 0.64, spread: 0.83}],
  ['p-0b60373edc6e', {height: 0.69, spread: 0.85}],
  ['p-ef8c26bb331e', {height: 0.86, spread: 0.76}],
  ['p-b52f29f3e7a5', {height: 0.35, spread: 0.54}],
  ['p-989c17d6bdb3', {height: 1.13, spread: 0.86}],
  ['p-56f68821af43', {height: 0.35, spread: 0.72}],
  ['p-00a349e7802a', {height: 0.16, spread: 0.52}],
  ['p-3ccc7fe297de', {height: 0.17, spread: 0.48}],
  ['p-9984ca7bf709', {height: 0.86, spread: 1.07}],
  ['p-c6a5a6f69961', {height: 0.86, spread: 1.07}],
  ['p-0ad470611586', {height: 1.18, spread: 0.83}],
  ['p-c1e5bc0771a6', {height: 1.85, spread: 1.12}],
  ['p-28e4b2f168f2', {height: 1.24, spread: 0.69}],
  ['p-48def8eeca44', {height: 1.3, spread: 0.86}],
  ['p-9996b1f71f4a', {height: 0.52, spread: 0.86}],
  ['p-e914e66d3f19', {height: 1.95, spread: 1.1}],
  ['p-b73dd34c64f0', {height: 1.2, spread: 0.59}],
  ['p-2f6422260225', {height: 1.2, spread: 0.64}],
  ['p-1bb2eb9711d2', {height: 0.36, spread: 0.38}],
  ['p-784af2004506', {height: 1.7, spread: 0.69}],
  ['p-6f81ba324abb', {height: 1.05, spread: 0.4}],
  ['p-27d002240e31', {height: 0.28, spread: 0.33}],
  ['p-1356ecb2f39f', {height: 1.52, spread: 0.76}],
  ['p-e931eb2fc438', {height: 1.02, spread: 0.36}],
  ['p-1681bbf1a105', {height: 0.46, spread: 0.51}],
  ['p-40ed9e94a424', {height: 0.89, spread: 0.63}],
  ['p-a50bb684ed86', {height: 0.43, spread: 0.48}],
  ['p-7f3ea26a5fda', {height: 0.18, spread: 0.35}],
  ['p-c34c9bb72841', {height: 0.18, spread: 0.35}],
  ['p-e7e1a735611b', {height: 0.18, spread: 0.35}],
  ['p-b11fbb7711d8', {height: 0.18, spread: 0.35}],
  ['p-9fc26c1abb45', {height: 0.22, spread: 0.35}],
  ['p-33f54a57b803', {height: 0.14, spread: 0.31}],
  ['p-6d35832a01f7', {height: 0.13, spread: 0.29}],
  ['p-025419ab8ec0', {height: 0.19, spread: 0.34}],
  ['p-b37b369a0d30', {height: 0.19, spread: 0.34}],
  ['p-724d60e5480c', {height: 0.19, spread: 0.35}],
  ['p-12767d7a5bd4', {height: 0.18, spread: 0.33}],
  ['p-487229bcfdfc', {height: 0.18, spread: 0.33}],
  ['p-0ec04535d3d5', {height: 0.17, spread: 0.34}],
  ['p-873982d0c2a4', {height: 0.19, spread: 0.35}],
  ['p-47eb8057bfed', {height: 0.16, spread: 0.31}],
  ['p-7f66e367dda8', {height: 0.34, spread: 0.43}],
  ['p-5ba0315e0956', {height: 0.3, spread: 0.4}],
  ['p-b32fb9695c17', {height: 0.37, spread: 0.52}],
  ['p-5b1c4ff86886', {height: 0.27, spread: 0.4}],
  ['p-91043882c979', {height: 0.27, spread: 0.4}],
  ['p-104e91ee5ea2', {height: 0.32, spread: 0.55}],
  ['p-c77b5b0cc4ed', {height: 0.34, spread: 0.43}],
  ['p-c19209895c04', {height: 0.25, spread: 0.39}],
  ['p-597e65eca567', {height: 0.25, spread: 0.39}],
  ['p-3a985e34e482', {height: 0.25, spread: 0.39}],
  ['p-dfafe067aae5', {height: 0.48, spread: 0.36}],
  ['p-3c9c3eed8cad', {height: 0.48, spread: 0.36}],
  ['p-a97e130bc422', {height: 0.32, spread: 0.37}],
  ['p-12f5e08ce3ea', {height: 0.31, spread: 0.37}],
  ['p-b4c70b52b85b', {height: 0.15, spread: 0.28}],
  ['p-e64683c3e07d', {height: 0.54, spread: 0.41}],
  ['p-40683e77d8d3', {height: 0.57, spread: 0.44}],
  ['p-56382222f7a8', {height: 0.53, spread: 0.38}],
  ['p-a6a8b75a4e68', {height: 0.19, spread: 0.32}],
  ['p-45ea26a2d165', {height: 0.36, spread: 0.44}],
  ['p-ac515ac4f4c2', {height: 0.61, spread: 0.45}],
  ['p-9eb04a02f1ee', {height: 0.61, spread: 0.45}],
  ['p-6af86be1a432', {height: 1.36, spread: 1.26}],
  ['p-575edd3b1d73', {height: 1.02, spread: 0.63}],
  ['p-b28d7e9390d8', {height: 1.1, spread: 0.75}],
  ['p-dcfa8ec55c85', {height: 1.1, spread: 0.63}],
  ['p-dd5c452b69ef', {height: 0.7, spread: 0.46}],
  ['p-37da7e3b62fa', {height: 2.15, spread: 1.12}],
  ['p-9f9078f487c6', {height: 2.12, spread: 1.18}],
  ['p-629914bc19be', {height: 2.1, spread: 1.43}],
  ['p-a208e7b85c4f', {height: 2.13, spread: 1.88}],
  ['p-48fe77c27eec', {height: 2.19, spread: 1.27}],
  ['p-0495b029e23a', {height: 2.25, spread: 1.3}],
  ['p-55cdef1237d9', {height: 2.2, spread: 1.31}],
  ['p-e47347c05915', {height: 2.24, spread: 1.62}],
  ['p-83e4c47c4784', {height: 2.25, spread: 1.97}],
]);
export function makePlant(kind,id,x,z){
  const initialSize=initialPlantingSizes.get(kind);
  const info=plantInfo(kind),empetrum=info.appearance?.architecture==='mixedGardenPlants'&&info.appearance.shootProfile==='empetrum',tree=info.group==='木',arch=info.appearance?.architecture,floater=info.appearance?.flowerPalette?.groundRunner?.25:arch==='uncommonGardenTree'&&info.appearance.shootProfile==='baobab'?.65:arch==='marginGardenPlants'?({helvola:.12,calla:.65,lavatera:.8,hibbertia:.3}[info.appearance.shootProfile]):arch?.startsWith('salvinia')?.03:arch==='amazonFrogbit'?.06:arch==='waterHyacinth'?.3:['waterCoin','marsileaMutica','bacopaCaroliniana','bacopaLanigera','bacopaMonnieri'].includes(arch)?.12:null,height=initialSize?.height??(kind==='p-2b4ca751ecb2'?.15:empetrum?(info.height?.[1]??.2):arch==='raouliaMats'?.006:floater??(arch==='submergedShoots'?(info.appearance.lifeForm==='moss'?.05:Math.min(.35,info.height?.[1]??.35)):tree?1.5:info.group==='低木'?.65:info.form==='grass'?.65:.35)),spread=initialSize?.spread??(info.appearance?.flowerPalette?.groundRunner?1:tree?round(height*(treeProfile(info)?.spread&&treeProfile(info)?.height?Math.min(1.6,treeProfile(info).spread[1]/treeProfile(info).height[1]):.65)):info.group==='低木'?.55:.3);
  return {id,kind,x,z,height,spread,leafHeight:arch==='raouliaMats'?.003:round(info.leaf==='herb'||info.leaf==='grass'?height*.55:height),start:0,role:'new',price:null,locked:false,scenario:null,management:null,tasks:[]};
}
export function replacePlant(p,kind){if(p.locked)throw new Error('固定を解除してから交換してください。');
  const info=plantInfo(kind);
  if(info.formerEntry)throw new Error('旧登録の植物名は選べません。現在のカタログから選んでください。');
  if(info.appearance?.collection)throw new Error('セットや混合種は一株として交換できません。構成植物を個別に選んでください。');
  const next=makePlant(kind,p.id,p.x,p.z);next.start=p.start;next.role=p.role;return next;}
export function editSize(p,height,spread,leafHeight){const next=clone(p);if(height!==p.height||spread!==p.spread||leafHeight!==p.leafHeight){next.price=null;next.scenario=null;next.management=null;}Object.assign(next,{height,spread,leafHeight});return next;}
function annualPhloxCycle(start,info){
  const year=Math.floor(start/12)+(start%12>=8?1:0);
  const months=info.appearance.flowerMonths||info.bloom;
  return {first:year*12+(months[0]||5)-1,end:year*12+(months.at(-1)||11)};
}
function autumnBedding(info){
  return ['winterViola','stockRacemes'].includes(info.appearance?.architecture);
}
function autumnBeddingEnd(start,info){
  // The autumn crop flowers into the next spring. A new plant is needed for the following autumn.
  const last=info.appearance.flowerMonths.filter(month=>month<=7).at(-1);
  const year=Math.floor(start/12)+(start%12>=last?1:0);
  return year*12+last;
}
function taskEnd(p,info){
  if(autumnBedding(info))return autumnBeddingEnd(p.start,info);
  return info.appearance?.architecture==='annualPhloxReferences'?annualPhloxCycle(p.start,info).end
    :info.life==='annual'?p.start+12:info.life==='biennial'?p.start+24:Infinity;
}
export function taskEvents(p,year){
  const end=taskEnd(p,plantInfo(p.kind));
  const result=[];
  for(const t of p.tasks){
    const at=year*12+t.month-1;
    if(at<p.start||at>=end||t.repeat==='first'&&at>=p.start+12)continue;
    result.push({...t,at,plantId:p.id,kind:p.kind});
  }
  return result;
}
function lastPruningEvent(p,info,at){
  const end=taskEnd(p,info);
  let latest=null,latestAt=-1;
  for(const task of p.tasks){
    if(task.type!=='prune'&&task.type!=='cutback')continue;
    const limit=Math.min(at,end-1,task.repeat==='first'?p.start+11:Infinity);
    const monthIndex=task.month-1;
    const eventAt=Math.floor((limit-monthIndex)/12)*12+monthIndex;
    if(eventAt>=p.start&&eventAt>latestAt){
      latest=task;
      latestAt=eventAt;
    }
  }
  return latest?{...latest,at:latestAt,plantId:p.id,kind:p.kind}:null;
}
export function stateAt(p,view){
  const at=dateIndex(view),age=at-p.start,info=plantInfo(p.kind);
  const phlox=info.appearance?.architecture==='annualPhloxReferences'?annualPhloxCycle(p.start,info):null;
  const autumnCrop=autumnBedding(info);
  const expired=autumnCrop?at>=autumnBeddingEnd(p.start,info):phlox?at>=phlox.end:['annual','biennial'].includes(info.life)&&age>=(info.life==='biennial'?24:12);
  const biennialLast=Math.max(...(info.appearance?.flowerMonths?.length?info.appearance.flowerMonths:[8])),biennialFlowerYear=Math.floor((p.start+12)/12)+(p.start%12>=biennialLast?1:0),biennialFlowerEnd=biennialFlowerYear*12+biennialLast;
  const standingDead=expired&&info.life==='biennial'&&info.appearance?.standingAfterDeathMonths?.includes(view.month)&&dateIndex(view)>=biennialFlowerEnd&&dateIndex(view)<(biennialFlowerYear+1)*12+2,present=age>=0&&(!expired||!!standingDead);
  let height=p.height,spread=p.spread,leafHeight=p.leafHeight;
  let basis=p.scenario?'自分の成長シナリオ':'年次成長は未設定';
  if(p.scenario){const t=Math.max(0,Math.min(1,age/(p.scenario.year*12)));height+=(p.scenario.height-height)*t;spread+=(p.scenario.spread-spread)*t;leafHeight+=(p.scenario.leafHeight-leafHeight)*t;}
  if(view.reference&&info.height){height=info.height[1];spread=info.spread?.[1]??p.spread;leafHeight=height*(p.leafHeight/p.height);basis=info.spread?'資料の成株上限（年数に非対応）':'資料の高さ上限・幅は入力値';}
  const natural={height,spread,leafHeight},trunkHeight=info.group==='木'||['maple','olive'].includes(info.form)?height*.3:0;
  let last=null,unsupported=false;
  if(p.management&&!view.reference&&present){
    last=lastPruningEvent(p,info,at);
    unsupported=isRaouliaMat(p.kind)?p.management.height<plantSizeLimits(p.kind).minHeight:p.management.height<trunkHeight+.15;
    if(last&&!unsupported){const recovery=Math.min(1,(at-last.at)/p.management.recovery);height=Math.min(height,p.management.height)+(height-Math.min(height,p.management.height))*recovery;spread=Math.min(spread,p.management.spread)+(spread-Math.min(spread,p.management.spread))*recovery;leafHeight=Math.min(leafHeight,height);}
  }
  const season=seasonAt(info,view.month),flowerOptions=info.appearance?.flowerOptions;
  const minimumFlowerYears=info.appearance?.minFloweringYearsAfterPlanting;
  if(Number.isFinite(minimumFlowerYears)&&minimumFlowerYears>0){
    const waiting=present&&p.role==='new'&&!view.reference&&age<minimumFlowerYears*12;season.reproductiveAgeEligible=!waiting;
    if(waiting&&(season.bloom||info.appearance?.calyxMonths?.includes(view.month))){season.bloom=false;season.flowerDensity=0;season.phase='新植後'+minimumFlowerYears+'年以上で開花する資料の参考（実際の開花は未予測）';season.label=season.phase;}
  }
  if(phlox&&at<phlox.first){const youngScale=view.month>=9||view.month<=2?.22:view.month===3?.35:.60;Object.assign(season,{bloom:false,flowerDensity:0,leafDensity:.65,leafScale:youngScale,shootScale:1,phase:'秋植えから最初の春までの若い葉（計画上の仮定）',label:'秋植えから最初の春までの若い葉（計画上の仮定）'});}
  if(phlox&&expired)Object.assign(season,{bloom:false,flowerDensity:0,dormant:true,groundDormant:true,leafDensity:0,leafScale:0,shootScale:1,phase:'一回の花期を終えた一年草（終了月は計画上の目安）',label:'一回の花期を終えた一年草（終了月は計画上の目安）'});
  if(autumnCrop&&expired)Object.assign(season,{bloom:false,flowerDensity:0,dormant:true,groundDormant:true,leafDensity:0,leafScale:0,phase:'花後に生育終了',label:'花後に生育終了'});
  if(info.life==='annual'&&info.appearance?.persistence==='coolSeasonAnnual'&&!phlox&&!autumnCrop){
    const last=(info.appearance.flowerMonths||info.bloom).at(-1)||6;
    const floweringYear=Math.floor(p.start/12)+(p.start%12>=last?1:0);
    if(dateIndex(view)>=floweringYear*12+last){
      // An old annual does not become an autumn seedling without a new planting.
      Object.assign(season,{bloom:false,dormant:true,groundDormant:!season.seedHeads,leafDensity:0,leafScale:0,shootScale:1,phase:season.seedHeads?'花後の枯れ茎・種子（残した場合）':'花後に生育終了'});
      season.label=season.phase;
    }
  }
  const warmEnd=info.appearance?.foliageMonths?.includes(12)?12:11;
  if(info.life==='annual'&&info.appearance?.persistence==='warmSeasonAnnual'&&dateIndex(view)>=Math.floor(p.start/12)*12+warmEnd){
    Object.assign(season,{bloom:false,dormant:true,groundDormant:true,leafDensity:0,leafScale:0,shootScale:1,phase:'低温期を迎えて生育終了',label:'低温期を迎えて生育終了'});
  }
  if(info.appearance?.architecture==='ornamentalKale'){
    const firstSpring=Math.floor(p.start/12)+(p.start%12>=4?1:0),springIndex=firstSpring*12+1;
    // The first winter rosette elongates in spring. An uncut stem does not
    // revert to a fresh seedling when the calendar reaches the next autumn.
    season.kaleBolting=Math.max(0,Math.min(1,(dateIndex(view)-springIndex+1)/3));
  }
  if(info.life==='biennial'){
    const cottonReference=info.appearance?.architecture==='cottonThistleWings'&&view.reference;
    season.biennialRosette=age<12&&!cottonReference;
    if(cottonReference){season.phase+='（開花可能な株の参考・苗齢は未推定）';season.label=season.phase;}
    const referenceFlowerEnd=cottonReference?(Math.floor(p.start/12)+(p.start%12>=biennialLast?1:0))*12+biennialLast:biennialFlowerEnd;
    if((info.appearance?.architecture==='cottonThistleWings'||info.appearance?.shootProfile==='blueBedder')&&at>=referenceFlowerEnd){
      Object.assign(season,{bloom:false,flowerDensity:0,dormant:true,groundDormant:true,leafDensity:0,leafScale:0,shootScale:1,phase:'開花後に生育終了する参考表示（時期は花期からの計画上の目安）',label:'開花後に生育終了する参考表示（時期は花期からの計画上の目安）'});
    }
    if(season.biennialRosette){season.bloom=false;season.flowerDensity=0;season.phase='二年草の初年ロゼット（苗齢未入力の目安）';season.label=season.phase;}
    if(info.appearance?.seedHeadMonths){
      season.seedHeads=season.seedHeads&&dateIndex(view)>=biennialFlowerEnd;
      if(season.seedHeads)Object.assign(season,{groundDormant:false,bloom:false,leafDensity:0,leafScale:0,shootScale:1,phase:'花後の枯れ茎・種子頭（残した場合）',label:'花後の枯れ茎・種子頭（残した場合）'});
    }
  }
  if(flowerOptions?.length)season.flowerColor=flowerOptions[(p.id-1)%flowerOptions.length];
  const waterDepth=Number.isFinite(view.waterDepth)?Math.max(0,Math.min(2,view.waterDepth)):0;
  const bacopaTipUnderwater=info.appearance?.architecture==='bacopaCaroliniana'&&waterDepth>0
    &&waterDepth+POND_SURFACE_Y>=Math.min(leafHeight,height*.98)*.82;
  const yellowBacopaFlowerUnderwater=info.appearance?.architecture==='bacopaLanigera'&&waterDepth>0
    &&waterDepth+POND_SURFACE_Y>=yellowBacopaFlowerDimensions(height,spread,leafHeight).clearanceY;
  const shortHairTipUnderwater=info.appearance?.shootProfile==='shortHairPhotoReference'&&waterDepth>0
    // The modeled shortest fertile culm must clear the waterline.
    &&waterDepth+POND_SURFACE_Y>=height*shortHairFertileCulmMinimum-shortHairSpikeletLength(height,spread);
  const indicaSpikeUnderwater=info.appearance?.shootProfile==='indicaPhotoReference'&&waterDepth>0
    &&waterDepth+POND_SURFACE_Y>=height*.95-indicaSpikeLength(height,indicaLeafHeight(height,leafHeight,waterDepth)*.82,height*.95);
  const egeriaFlowerUnderwater=info.appearance?.shootProfile==='egeria'&&waterDepth>0
    &&!egeriaFlowerFits(height,egeriaFlowerRadius(height,spread),waterDepth);
  const flowerUnderwater=bacopaTipUnderwater||yellowBacopaFlowerUnderwater||shortHairTipUnderwater||indicaSpikeUnderwater||egeriaFlowerUnderwater;
  let cobraFlowerUnderwater=false;
  if(season.bloom&&waterDepth>0&&info.appearance?.shootProfile==='cobraGrassPhotoReference'){
    const {centerY,diameter}=cobraGrassFlowerDimensions(height,spread);
    cobraFlowerUnderwater=centerY-diameter*.15<=waterDepth+POND_SURFACE_Y;
  }
  let goldJennyFlowerUnderwater=false;
  if(season.bloom&&waterDepth>0&&info.appearance?.shootProfile==='goldJennyPhotoReference'){
    const {centerY,diameter}=goldJennyFlowerDimensions(height,spread,leafHeight);
    // Leave room for the tilted corolla and calyx below the flower center.
    goldJennyFlowerUnderwater=centerY-diameter*.20<=waterDepth+POND_SURFACE_Y;
  }
  const ovalisLeafReference=waterDepth>0&&info.appearance?.architecture==='submergedShoots'&&info.appearance.shootProfile==='ovalis';
  if(season.bloom&&(flowerUnderwater||cobraFlowerUnderwater||goldJennyFlowerUnderwater||ovalisLeafReference)){
    season.bloom=false;season.flowerDensity=0;
    season.label=`${ovalisLeafReference?'水中葉の参考では花を表示しません':'現在の水深では花を表示しません'}・${season.phase}`;
  }
  if(egeriaFlowerUnderwater&&!season.known&&!season.label.includes('花期未確認'))season.label+='（開花月は未確認）';
  return {present,expired,standingDead:!!standingDead,...season,waterDepth,age:Math.max(0,age)/12,height,spread,leafHeight,natural,trunkHeight,basis,last,unsupported,winter:[12,1,2].includes(view.month)};
}
export function budget(plan){const rows=new Map();let total=0,unknown=0,count=0;for(const p of plan.plants){if(p.role!=='new')continue;count++;const key=[p.kind,p.height,p.spread,p.price].join('|');if(!rows.has(key))rows.set(key,{kind:p.kind,height:p.height,spread:p.spread,price:p.price,count:0,total:0});const row=rows.get(key);row.count++;if(p.price===null)unknown++;else{total+=p.price;row.total+=p.price;}}return {total,unknown,count,rows:[...rows.values()]};}
export function calendar(plan,year){
  const months=Array.from({length:12},(_,i)=>({
    month:i+1,events:[],min:0,max:0,unknown:0,available:plan.hours[i]===null?null:plan.hours[i]*60,
  }));
  for(const plant of plan.plants){
    for(const event of taskEvents(plant,year)){
      const month=months[event.month-1];
      if(!month.events.length)month.min=month.max=plan.prep;
      month.events.push(event);
      if(event.min===null||event.max===null)month.unknown++;
      else{
        month.min+=event.min*event.count;
        month.max+=event.max*event.count;
      }
    }
  }
  return months;
}
const footprintDirections=Array.from({length:24},(_,index)=>{
  const angle=index*Math.PI/12;
  return [Math.cos(angle),Math.sin(angle)];
});
export function observations(plan,view){
  let overlap=0,outside=0,unmodeled=0;
  const visible=plan.plants.map(plant=>({plant,state:stateAt(plant,{
    ...view,waterDepth:pondDepthAt(plan,plant.x,plant.z),
  })})).filter(item=>item.state.present);
  const flowers=new Set();
  for(let i=0;i<visible.length;i++){
    const {plant,state}=visible[i];
    if(state.bloom)flowers.add(plantInfo(plant.kind).label);
    if(!plant.scenario&&!view.reference)unmodeled++;
    for(let j=i+1;j<visible.length;j++){
      const other=visible[j];
      if(Math.hypot(plant.x-other.plant.x,plant.z-other.plant.z)<(state.spread+other.state.spread)/2)overlap++;
    }
    for(const [x,z] of footprintDirections){
      if(!canPlant(plan,plant.x+x*state.spread/2,plant.z+z*state.spread/2)){
        outside++;
        break;
      }
    }
  }
  return {overlap,outside,unmodeled,visible:visible.length,flowers:[...flowers]};
}
function migrateV1(v){
  const bad=()=>{throw new Error('旧版ファイルの形式が不正です。');};
  if(!keys(v,['version','width','depth','outline','plants','month'])||!integer(v.month,1,12)||!Array.isArray(v.plants)||v.plants.length>100)bad();
  const doc=emptyDocument(v.width,v.depth);doc.view.month=v.month;const plan=doc.plans.A;plan.outline=v.outline;
  plan.plants=v.plants.map(p=>{if(!keys(p,['id','kind','x','z','height','spread'])||!['deciduous','evergreen','flower','grass'].includes(p.kind))bad();return {...makePlant(p.kind==='grass'?'legacy_grass':p.kind,p.id,p.x,p.z),height:p.height,spread:p.spread,leafHeight:p.height*.6};});return doc;
}
export function validSavedCamera(camera){
  return keys(camera,['position','target'])
    && ['position','target'].every(key=>Array.isArray(camera[key])&&camera[key].length===3
      && [0,1,2].every(index=>within(camera[key][index],-500,500)))
    && camera.position[1]>=CAMERA_FLOOR
    && Math.hypot(...camera.position.map((value,index)=>value-camera.target[index]))>=MIN_SAVED_CAMERA_DISTANCE-1e-10;
}

export function validateDocument(input){
  const bad=()=>{throw new Error('対応していない庭データ、または範囲外の値です。元の庭は変更していません。');};
  const v=input?.version===1?migrateV1(input):['2026-10-26.62','2026-10-26.63','2026-10-27.64','2026-10-27.65','2026-10-27.66','2026-10-27.67','2026-10-27.68','2026-10-27.69','2026-10-27.70','2026-10-27.71','2026-10-27.72','2026-10-27.73','2026-10-27.74','2026-10-27.75','2026-10-27.76','2026-10-27.77','2026-10-27.78','2026-10-27.79','2026-10-27.80','2026-10-27.81','2026-10-27.82','2026-10-27.83','2026-10-27.84','2026-10-27.85','2026-10-27.86','2026-10-27.87','2026-10-27.88','2026-10-27.89','2026-10-27.90','2026-10-27.91','2026-10-27.92','2026-10-27.93','2026-10-27.94','2026-10-27.95','2026-10-27.96','2026-10-27.97','2026-10-27.98','2026-10-27.99','2026-10-27.100','2026-10-27.101','2026-10-28.1','2026-10-28.2','2026-10-28.3','2026-10-28.4','2026-10-28.5','2026-10-28.6','2026-10-28.7','2026-10-28.8','2026-10-28.9','2026-10-28.10','2026-10-28.11','2026-10-28.12','2026-10-28.13','2026-10-28.14','2026-10-28.15','2026-10-28.16','2026-10-28.17','2026-10-28.18','2026-10-28.19','2026-10-28.20','2026-10-28.21','2026-10-28.22','2026-10-28.23','2026-10-28.24','2026-10-28.25','2026-10-28.26','2026-10-28.27','2026-10-28.28','2026-10-28.29','2026-10-28.30','2026-10-28.31','2026-10-28.32','2026-10-28.33','2026-10-28.34','2026-10-28.35','2026-10-28.36','2026-10-28.37','2026-10-28.38','2026-10-28.39','2026-10-28.40','2026-10-28.41','2026-10-28.42','2026-10-28.43','2026-10-28.44','2026-10-28.45','2026-10-28.46','2026-10-28.47','2026-10-29.1','2026-10-29.2','2026-10-29.3','2026-10-29.4','2026-10-29.5','2026-10-29.6','2026-10-29.7','2026-10-29.8','2026-10-29.9','2026-10-29.10','2026-10-29.11','2026-10-29.12','2026-10-29.13','2026-10-29.14','2026-10-29.15','2026-10-29.16','2026-10-29.17','2026-10-29.18','2026-10-29.19','2026-10-29.20','2026-10-29.21','2026-10-29.22','2026-10-29.59','2026-10-29.60','2026-10-29.61','2026-10-29.62','2026-10-29.63','2026-10-29.64','2026-10-29.65','2026-10-29.66','2026-10-29.67','2026-10-29.68','2026-10-29.69','2026-10-29.70','2026-10-29.71','2026-10-29.72','2026-10-29.73','2026-10-29.74','2026-10-29.75','2026-10-29.76','2026-10-29.77','2026-10-29.78','2026-10-29.79','2026-10-29.80','2026-10-29.81','2026-10-29.82','2026-10-29.83','2026-10-29.84','2026-10-29.85','2026-10-29.86','2026-10-29.87','2026-10-29.88','2026-10-29.89','2026-10-29.90','2026-10-29.91','2026-10-29.92','2026-10-29.93','2026-10-29.94','2026-10-29.95','2026-11-12.98','2026-11-12.99','2026-11-12.100','2026-11-12.101','2026-11-12.102','2026-11-12.103','2026-11-12.104','2026-11-12.105','2026-11-12.106','2026-11-12.107','2026-11-12.108','2026-11-12.109','2026-11-12.110','2026-11-13.111','2026-11-13.112','2026-11-13.113','2026-11-13.167','2026-11-13.168','2026-11-13.169','2026-11-13.170','2026-11-13.171','2026-11-13.172','2026-11-13.173','2026-11-13.174','2026-11-30.175','2026-11-13.166','2026-11-13.165','2026-11-13.164','2026-11-13.163','2026-11-13.162','2026-11-13.161','2026-11-13.160','2026-11-13.159','2026-11-13.158','2026-11-13.157','2026-11-13.156','2026-11-13.155','2026-11-13.154','2026-11-13.153','2026-11-13.152','2026-11-13.151','2026-11-13.150','2026-11-13.149','2026-11-13.148','2026-11-13.147','2026-11-13.146','2026-11-13.145','2026-11-13.144','2026-11-13.143','2026-11-13.142','2026-11-13.141','2026-11-13.140','2026-11-13.139','2026-11-13.138','2026-11-13.137','2026-11-13.136','2026-11-13.135','2026-11-13.134','2026-11-13.133','2026-11-13.132','2026-11-13.131','2026-11-13.130','2026-11-13.129','2026-11-13.128','2026-11-13.127','2026-11-13.126','2026-11-13.125','2026-11-13.124','2026-11-13.123','2026-11-13.122','2026-11-13.121','2026-11-13.120','2026-11-13.119','2026-11-13.118','2026-11-13.117','2026-11-13.116','2026-11-13.115','2026-11-13.114','2026-10-29.97','2026-10-29.96','2026-10-29.58','2026-10-29.57','2026-10-29.56','2026-10-29.55','2026-10-29.54','2026-10-29.53','2026-10-29.52','2026-10-29.51','2026-10-29.50','2026-10-29.49','2026-10-29.48','2026-10-29.47','2026-10-29.46','2026-10-29.45','2026-10-29.44','2026-10-29.43','2026-10-29.42','2026-10-29.41','2026-10-29.40','2026-10-29.39','2026-10-29.38','2026-10-29.37','2026-10-29.36','2026-10-29.35','2026-10-29.34','2026-10-29.33','2026-10-29.32','2026-10-29.31','2026-10-29.30','2026-10-29.29','2026-10-29.28','2026-10-29.27','2026-10-29.26','2026-10-29.25','2026-10-29.24','2026-10-29.23','2026-10-26.61','2026-10-26.60','2026-10-26.59','2026-10-26.58','2026-10-26.57','2026-10-26.56','2026-10-26.55','2026-10-26.54','2026-10-26.53','2026-10-26.52','2026-10-26.51','2026-10-26.50','2026-10-26.49','2026-10-26.48','2026-10-26.47','2026-10-26.46','2026-10-26.45','2026-10-26.44','2026-10-26.38','2026-10-26.39','2026-10-26.40','2026-10-26.41','2026-10-26.42','2026-10-26.43','2026-10-26.37','2026-10-26.36','2026-10-26.35','2026-10-26.34','2026-10-26.33','2026-10-26.32','2026-10-26.31','2026-10-26.30','2026-10-26.29','2026-10-26.28','2026-10-26.27','2026-10-26.16','2026-10-26.17','2026-10-26.18','2026-10-26.19','2026-10-26.20','2026-10-26.21','2026-10-26.22','2026-10-26.23','2026-10-26.24','2026-10-26.25','2026-10-26.26','2026-10-26.15','2026-10-26.14','2026-10-26.13','2026-10-26.12','2026-10-26.11','2026-10-26.10','2026-10-26.9','2026-10-26.8','2026-10-26.7','2026-10-26.6','2026-10-26.5','2026-10-26.4','2026-10-26.3','2026-10-26.2','2026-10-26.1','2026-10-25.88','2026-10-25.87','2026-10-25.86','2026-10-25.85','2026-10-25.84','2026-10-25.83','2026-10-25.82','2026-10-25.81','2026-10-25.80','2026-10-25.79','2026-10-25.78','2026-10-25.77','2026-10-25.76','2026-10-09.1','2026-10-10.1','2026-10-10.2','2026-10-10.3','2026-10-10.4','2026-10-10.5','2026-10-10.6','2026-10-10.7','2026-10-10.8','2026-10-10.9','2026-10-10.10','2026-10-10.11','2026-10-10.12','2026-10-10.13','2026-10-10.14','2026-10-10.15','2026-10-10.16','2026-10-10.17','2026-10-10.18','2026-10-10.19','2026-10-10.20','2026-10-10.21','2026-10-10.22','2026-10-10.23','2026-10-10.24','2026-10-10.25','2026-10-10.26','2026-10-10.27','2026-10-10.28','2026-10-10.29','2026-10-10.30','2026-10-10.31','2026-10-10.32','2026-10-10.33','2026-10-10.34','2026-10-10.35','2026-10-10.36','2026-10-10.37','2026-10-10.38','2026-10-10.39','2026-10-10.40','2026-10-10.41','2026-10-10.42','2026-10-10.43','2026-10-10.44','2026-10-10.45','2026-10-10.46','2026-10-10.47','2026-10-10.48','2026-10-10.49','2026-10-10.50','2026-10-10.51','2026-10-10.52','2026-10-10.53','2026-10-10.54','2026-10-10.55','2026-10-10.56','2026-10-10.57','2026-10-10.58','2026-10-10.59','2026-10-10.60','2026-10-10.61','2026-10-10.62','2026-10-10.63','2026-10-10.64','2026-10-10.65','2026-10-10.66','2026-10-12.1','2026-10-12.2','2026-10-12.3','2026-10-12.4','2026-10-12.5','2026-10-12.6','2026-10-12.7','2026-10-12.8','2026-10-12.9','2026-10-12.10','2026-10-12.11','2026-10-12.12','2026-10-12.13','2026-10-12.14','2026-10-12.15','2026-10-12.16','2026-10-12.17','2026-10-12.18','2026-10-12.19','2026-10-12.20','2026-10-12.21','2026-10-12.22','2026-10-12.23','2026-10-12.24','2026-10-12.25','2026-10-12.26','2026-10-12.27','2026-10-13.1','2026-10-13.2','2026-10-13.3','2026-10-13.4','2026-10-13.5','2026-10-13.6','2026-10-13.7','2026-10-13.8','2026-10-13.9','2026-10-13.10','2026-10-13.11','2026-10-13.12','2026-10-13.13','2026-10-13.14','2026-10-13.15','2026-10-13.16','2026-10-13.17','2026-10-13.18','2026-10-13.19','2026-10-13.20','2026-10-13.21','2026-10-13.22','2026-10-13.23','2026-10-13.24','2026-10-13.25','2026-10-13.26','2026-10-13.27','2026-10-13.28','2026-10-13.29','2026-10-13.30','2026-10-13.31','2026-10-13.32','2026-10-13.33','2026-10-13.34','2026-10-13.35','2026-10-13.36','2026-10-13.37','2026-10-13.38','2026-10-13.39','2026-10-13.40','2026-10-13.41','2026-10-13.42','2026-10-13.43','2026-10-13.44','2026-10-13.45','2026-10-13.46','2026-10-14.1','2026-10-14.2','2026-10-14.3','2026-10-14.4','2026-10-14.15','2026-10-14.16','2026-10-14.17','2026-10-14.18','2026-10-14.19','2026-10-14.20','2026-10-14.21','2026-10-14.22','2026-10-14.23','2026-10-14.24','2026-10-14.25','2026-10-14.26','2026-10-14.27','2026-10-14.28','2026-10-14.29','2026-10-14.30','2026-10-14.31','2026-10-14.32','2026-10-14.33','2026-10-14.34','2026-10-14.35','2026-10-14.36','2026-10-14.37','2026-10-14.38','2026-10-14.39','2026-10-14.40','2026-10-14.41','2026-10-14.42','2026-10-14.43','2026-10-14.44','2026-10-14.45','2026-10-14.46','2026-10-14.47','2026-10-14.48','2026-10-14.49','2026-10-14.50','2026-10-14.51','2026-10-14.52','2026-10-14.53','2026-10-14.54','2026-10-14.55','2026-10-15.1','2026-10-15.2','2026-10-15.3','2026-10-15.4','2026-10-15.5','2026-10-15.6','2026-10-15.7','2026-10-15.8','2026-10-15.9','2026-10-15.10','2026-10-15.11','2026-10-15.12','2026-10-15.13','2026-10-15.14','2026-10-15.15','2026-10-15.16','2026-10-15.17','2026-10-15.18','2026-10-15.19','2026-10-15.20','2026-10-15.21','2026-10-15.22','2026-10-15.23','2026-10-15.24','2026-10-15.25','2026-10-15.26','2026-10-15.27','2026-10-15.28','2026-10-15.29','2026-10-15.30','2026-10-15.31','2026-10-15.32','2026-10-15.33','2026-10-15.34','2026-10-15.35','2026-10-15.36','2026-10-15.37','2026-10-15.38','2026-10-15.39','2026-10-15.40','2026-10-15.41','2026-10-15.42','2026-10-15.43','2026-10-15.44','2026-10-15.45','2026-10-15.46','2026-10-15.47','2026-10-15.48','2026-10-15.49','2026-10-15.50','2026-10-15.51','2026-10-15.52','2026-10-16.1','2026-10-16.2','2026-10-16.3','2026-10-16.4','2026-10-16.5','2026-10-16.6','2026-10-16.7','2026-10-16.8','2026-10-16.9','2026-10-16.10','2026-10-16.11','2026-10-16.12','2026-10-18.1','2026-10-18.2','2026-10-18.3','2026-10-18.4','2026-10-18.5','2026-10-18.6','2026-10-18.7','2026-10-18.8','2026-10-18.9','2026-10-18.10','2026-10-18.11','2026-10-18.12','2026-10-18.13','2026-10-18.14','2026-10-18.15','2026-10-18.16','2026-10-18.17','2026-10-18.18','2026-10-18.19','2026-10-18.20','2026-10-18.21','2026-10-18.22','2026-10-18.23','2026-10-18.24','2026-10-18.25','2026-10-18.26','2026-10-18.27','2026-10-18.28','2026-10-18.29','2026-10-18.30','2026-10-18.31','2026-10-18.32','2026-10-18.33','2026-10-18.34','2026-10-18.35','2026-10-18.36','2026-10-18.37','2026-10-18.38','2026-10-18.39','2026-10-18.40','2026-10-18.41','2026-10-18.42','2026-10-18.43','2026-10-18.44','2026-10-18.45','2026-10-18.46','2026-10-18.47','2026-10-18.48','2026-10-18.49','2026-10-18.50','2026-10-18.51','2026-10-18.52','2026-10-18.53','2026-10-18.54','2026-10-18.55','2026-10-18.56','2026-10-18.57','2026-10-18.58','2026-10-18.59','2026-10-18.60','2026-10-18.61','2026-10-18.62','2026-10-18.63','2026-10-18.64','2026-10-18.65','2026-10-18.66','2026-10-18.67','2026-10-18.68','2026-10-18.69','2026-10-18.70','2026-10-18.71','2026-10-18.72','2026-10-18.73','2026-10-20.6','2026-10-20.7','2026-10-20.8','2026-10-20.9','2026-10-20.10','2026-10-20.11','2026-10-20.12','2026-10-20.13','2026-10-20.14','2026-10-20.15','2026-10-20.16','2026-10-20.17','2026-10-20.18','2026-10-20.19','2026-10-20.20','2026-10-20.21','2026-10-20.22','2026-10-20.23','2026-10-20.24','2026-10-20.25','2026-10-20.26','2026-10-20.27','2026-10-20.28','2026-10-20.29','2026-10-20.30','2026-10-21.1','2026-10-21.2','2026-10-21.3','2026-10-21.4','2026-10-21.5','2026-10-21.6','2026-10-21.7','2026-10-21.8','2026-10-21.11','2026-10-21.12','2026-10-21.13','2026-10-21.14','2026-10-21.15','2026-10-21.16','2026-10-21.17','2026-10-21.18','2026-10-21.19','2026-10-21.20','2026-10-21.21','2026-10-21.22','2026-10-21.23','2026-10-21.24','2026-10-21.25','2026-10-21.26','2026-10-21.27','2026-10-21.28','2026-10-21.29','2026-10-21.30','2026-10-21.31','2026-10-21.32','2026-10-21.33','2026-10-21.34','2026-10-21.35','2026-10-21.36','2026-10-21.37','2026-10-21.38','2026-10-21.39','2026-10-21.40','2026-10-21.41','2026-10-21.42','2026-10-21.43','2026-10-21.44','2026-10-21.45','2026-10-21.46','2026-10-21.47','2026-10-21.48','2026-10-21.49','2026-10-21.50','2026-10-21.51','2026-10-21.52','2026-10-22.1','2026-10-22.2','2026-10-22.3','2026-10-22.4','2026-10-22.5','2026-10-22.6','2026-10-22.7','2026-10-22.8','2026-10-22.9','2026-10-22.10','2026-10-22.11','2026-10-22.12','2026-10-22.13','2026-10-22.14','2026-10-22.15','2026-10-22.16','2026-10-22.17','2026-10-22.18','2026-10-22.19','2026-10-22.20','2026-10-22.21','2026-10-22.22','2026-10-22.23','2026-10-22.24','2026-10-22.25','2026-10-22.26','2026-10-22.27','2026-10-22.28','2026-10-22.29','2026-10-22.30','2026-10-22.31','2026-10-22.32','2026-10-22.33','2026-10-22.34','2026-10-22.35','2026-10-22.36','2026-10-22.37','2026-10-22.38','2026-10-22.39','2026-10-22.40','2026-10-22.41','2026-10-22.42','2026-10-22.43','2026-10-22.44','2026-10-22.45','2026-10-22.46','2026-10-23.1','2026-10-23.2','2026-10-23.3','2026-10-23.4','2026-10-23.5','2026-10-23.6','2026-10-23.7','2026-10-23.8','2026-10-23.9','2026-10-23.10','2026-10-23.11','2026-10-23.12','2026-10-23.13','2026-10-23.14','2026-10-23.15','2026-10-23.16','2026-10-23.17','2026-10-23.18','2026-10-23.19','2026-10-23.20','2026-10-23.21','2026-10-23.22','2026-10-23.30','2026-10-23.31','2026-10-23.32','2026-10-23.33','2026-10-23.34','2026-10-23.35','2026-10-23.36','2026-10-23.37','2026-10-23.38','2026-10-23.39','2026-10-23.40','2026-10-23.41','2026-10-23.42','2026-10-23.43','2026-10-23.44','2026-10-23.45','2026-10-23.46','2026-10-23.47','2026-10-23.48','2026-10-23.49','2026-10-23.50','2026-10-23.51','2026-10-23.52','2026-10-23.53','2026-10-23.54','2026-10-24.1','2026-10-24.2','2026-10-24.3','2026-10-24.4','2026-10-24.5','2026-10-24.6','2026-10-24.7','2026-10-24.8','2026-10-24.9','2026-10-24.10','2026-10-24.11','2026-10-24.12','2026-10-24.13','2026-10-24.14','2026-10-24.15','2026-10-24.16','2026-10-24.17','2026-10-24.18','2026-10-24.19','2026-10-24.20','2026-10-24.21','2026-10-24.22','2026-10-24.23','2026-10-24.24','2026-10-24.25','2026-10-24.26','2026-10-24.27','2026-10-24.28','2026-10-24.29','2026-10-24.30','2026-10-24.31','2026-10-24.32','2026-10-24.33','2026-10-24.34','2026-10-24.35','2026-10-24.36','2026-10-24.37','2026-10-24.38','2026-10-24.39','2026-10-24.40','2026-10-24.41','2026-10-24.42','2026-10-24.43','2026-10-24.44','2026-10-24.45','2026-10-24.46','2026-10-24.47','2026-10-24.48','2026-10-24.49','2026-10-24.50','2026-10-24.51','2026-10-24.52','2026-10-24.53','2026-10-24.54','2026-10-24.55','2026-10-24.56','2026-10-24.57','2026-10-24.58','2026-10-24.59','2026-10-24.60','2026-10-24.61','2026-10-24.62','2026-10-24.63','2026-10-24.64','2026-10-24.65','2026-10-24.66','2026-10-24.67','2026-10-24.68','2026-10-24.69','2026-10-24.70','2026-10-24.71','2026-10-24.72','2026-10-24.73','2026-10-24.74','2026-10-24.75','2026-10-24.76','2026-10-24.77','2026-10-24.78','2026-10-24.79','2026-10-24.80','2026-10-24.81','2026-10-24.82','2026-10-24.83','2026-10-25.1','2026-10-25.2','2026-10-25.3','2026-10-25.4','2026-10-25.5','2026-10-25.6','2026-10-25.7','2026-10-25.8','2026-10-25.9','2026-10-25.10','2026-10-25.11','2026-10-25.12','2026-10-25.13','2026-10-25.14','2026-10-25.15','2026-10-25.16','2026-10-25.17','2026-10-25.18','2026-10-25.19','2026-10-25.20','2026-10-25.21','2026-10-25.22','2026-10-25.23','2026-10-25.24','2026-10-25.25','2026-10-25.26','2026-10-25.27','2026-10-25.28','2026-10-25.29','2026-10-25.30','2026-10-25.31','2026-10-25.32','2026-10-25.33','2026-10-25.34','2026-10-25.35','2026-10-25.36','2026-10-25.37','2026-10-25.38','2026-10-25.39','2026-10-25.40','2026-10-25.41','2026-10-25.42','2026-10-25.43','2026-10-25.44','2026-10-25.45','2026-10-25.46','2026-10-25.47','2026-10-25.48','2026-10-25.49','2026-10-25.50','2026-10-25.51','2026-10-25.52','2026-10-25.53','2026-10-25.54','2026-10-25.55','2026-10-25.56','2026-10-25.57','2026-10-25.58','2026-10-25.59','2026-10-25.60','2026-10-25.61','2026-10-25.62','2026-10-25.63','2026-10-25.64','2026-10-25.65','2026-10-25.66','2026-10-25.67','2026-10-25.68','2026-10-25.69','2026-10-25.70','2026-10-25.71','2026-10-25.72','2026-10-25.73','2026-10-25.74','2026-10-25.75','2026-10-23.29','2026-10-23.28','2026-10-23.27','2026-10-23.26','2026-10-23.25','2026-10-23.24','2026-10-23.23','2026-10-21.10','2026-10-21.9','2026-10-20.5','2026-10-20.4','2026-10-20.3','2026-10-20.2','2026-10-20.1','2026-10-19.80','2026-10-19.79','2026-10-19.78','2026-10-19.77','2026-10-19.76','2026-10-19.75','2026-10-18.74','2026-10-14.14','2026-10-14.13','2026-10-14.12','2026-10-14.11','2026-10-14.10','2026-10-14.9','2026-10-14.8','2026-10-14.7','2026-10-14.6','2026-10-14.5',...Array.from({length:62},(_,i)=>`2026-10-11.${i+1}`)].includes(input?.catalogVersion)?{...input,catalogVersion:CATALOG_VERSION}:input;
  if(!keys(v,['version','modelVersion','catalogVersion','active','plans','view'])||v.version!==2||v.modelVersion!==MODEL_VERSION||v.catalogVersion!==CATALOG_VERSION||!['A','B'].includes(v.active)||!keys(v.plans,['A','B'])||!v.plans.A||!v.plans[v.active])bad();
  const view=v.view;
  if(!keys(view,['month','year','reference','footprints','camera'])||!integer(view.month,1,12)||!integer(view.year,0,10)||typeof view.reference!=='boolean'||typeof view.footprints!=='boolean')bad();
  if(view.camera!==null&&!validSavedCamera(view.camera))bad();
  for(const plan of Object.values(v.plans)){
    if(plan===null)continue;
    if(!keys(plan,['width','depth','outline','plants','zones','obstacles','hours','prep','sun','moisture'])||!within(plan.width,2,30)||!within(plan.depth,2,30)||!validOutline(plan.outline,plan.width,plan.depth)||!Array.isArray(plan.plants)||plan.plants.length>100||!Array.isArray(plan.zones)||plan.zones.length>12||!Array.isArray(plan.obstacles)||plan.obstacles.length>16||!Array.isArray(plan.hours)||plan.hours.length!==12||plan.hours.some(h=>h!==null&&!within(h,0,744))||!within(plan.prep,0,600)||!['sun','part','shade'].includes(plan.sun)||!['drained','moist'].includes(plan.moisture))bad();
    for(const z of plan.zones)if(!(keys(z,['points'])||keys(z,['points','kind'])&&['soil','water'].includes(z.kind)||keys(z,['points','kind','depth'])&&z.kind==='water'&&within(z.depth,0,2))||!validOutline(z.points,plan.width,plan.depth,.04)||!contained(z.points,plan.outline))bad();
    for(const o of plan.obstacles)if(!keys(o,['type','x','z','width','depth','height'])||!['house','path','fence'].includes(o.type)||!within(o.x,0,30)||!within(o.z,0,30)||!within(o.width,.1,30)||!within(o.depth,.1,30)||!within(o.height,.02,8)||!contained(obstaclePoints(o),plan.outline))bad();
    const ids=new Set();
    for(const p of plan.plants){
      const limits=plantSizeLimits(typeof p?.kind==='string'?p.kind:'');
      if(!keys(p,['id','kind','x','z','height','spread','leafHeight','start','role','price','locked','scenario','management','tasks'])||!integer(p.id,1,1000000)||ids.has(p.id)||typeof p.kind!=='string'||!(Object.hasOwn(CATALOG,p.kind)||Object.hasOwn(LEGACY,p.kind))||!within(p.height,limits.minHeight,60)||!within(p.spread,.1,60)||!within(p.leafHeight,limits.minLeafHeight,p.height)||!within(p.x,0,plan.width)||!within(p.z,0,plan.depth)||!canPlant(plan,p.x,p.z)||!integer(p.start,0,131)||!['new','existing','reference'].includes(p.role)||p.price!==null&&!integer(p.price,0,10000000)||typeof p.locked!=='boolean'||!Array.isArray(p.tasks)||p.tasks.length>36)bad();ids.add(p.id);
      const s=p.scenario;if(s!==null&&(!keys(s,['year','height','spread','leafHeight'])||!integer(s.year,1,10)||!within(s.height,p.height,60)||!within(s.spread,p.spread,60)||!within(s.leafHeight,p.leafHeight,s.height)))bad();
      const m=p.management;if(m!==null&&(!keys(m,['height','spread','method','recovery'])||!within(m.height,limits.minHeight,60)||!within(m.spread,.1,60)||!['thin','trim'].includes(m.method)||!integer(m.recovery,1,36)))bad();
      const taskIds=new Set();for(const t of p.tasks){if(!keys(t,['id','type','month','repeat','count','min','max'])||!integer(t.id,1,1000)||taskIds.has(t.id)||!Object.hasOwn(TASKS,t.type)||!integer(t.month,1,12)||!['annual','first'].includes(t.repeat)||!integer(t.count,1,taskCountLimit(t.type))||!validTaskMinutes(t.min,t.max))bad();taskIds.add(t.id);}
    }
  }return clone(v);
}
export function emptyDocument(width=8,depth=6){return {version:2,modelVersion:MODEL_VERSION,catalogVersion:CATALOG_VERSION,active:'A',plans:{A:{width,depth,outline:outlineFor('rectangle',width,depth),plants:[],zones:[],obstacles:[],hours:Array(12).fill(null),prep:0,sun:'part',moisture:'moist'},B:null},view:{month:6,year:0,reference:false,footprints:false,camera:null}};}
export function sampleDocument(){const doc=emptyDocument();doc.plans.A.plants=[['maple',1.6,1.5],['hydrangea',6.2,1.4],['rose',2,3.7],['salvia',3.1,4.2],['echinacea',4,4.1],['grass',5.6,3.9],['hosta',1.3,2.7],['sedum',6.7,4.6]].map(([k,x,z],i)=>makePlant(k,i+1,x,z));doc.plans.A.zones=[{points:[[.5,.5],[3,.5],[3,4.8],[.5,4.8]]},{points:[[4.8,.5],[7.5,.5],[7.5,5.3],[4.8,5.3]]}];return doc;}

export function treeGalleryDocument(){
 const d=emptyDocument(20,13),specimens=[['Prunus x yedoensis',3.3,3,3.6],['Cercidiphyllum japonicum',10,3,4.2],['Metasequoia glyptostroboides',16,3,5.2],['Zelkova serrata',3.3,9.6,3.6],['Salix babylonica',10,9.6,3.5],['Ginkgo biloba',16,9.6,4.4]];
 d.plans.A.plants=specimens.flatMap(([latin,x,z,h],i)=>{const item=Object.entries(CATALOG).find(([,v])=>v.latin===latin);if(!item)return [];const p=makePlant(item[0],i+1,x,z);const ratio=p.spread/p.height;p.height=h;p.spread=round(h*ratio);p.leafHeight=h;p.role='reference';return [p];});return d;
}
export function annualGalleryDocument(){
 const d=emptyDocument(5,4),entries=Object.entries(CATALOG),choose=predicate=>entries.find(([,p])=>predicate(p))?.[0];
 const ids=['hosta',choose(p=>p.form==='hosta'&&p.appearance?.leafPattern==='margin'),choose(p=>p.form==='heuchera'&&p.appearance?.leafColor),'p-3feb6231e0bb','salvia',choose(p=>p.form==='fivepetal'&&p.appearance?.leafPattern==='silverVeins')||'echinacea'];
 d.plans.A.plants=ids.filter(Boolean).map((id,i)=>{const p=makePlant(id,i+1,1+(i%3)*1.5,1+Math.floor(i/3)*1.9);p.height=id==='salvia'?.55:.45;p.spread=.85;p.leafHeight=.3;p.role='reference';return p;});return d;
}
