import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,CATALOG_VERSION} from '../site/catalog.js';
import {FORMER_CATALOG_ENTRIES} from '../site/catalog-data.js';
import {emptyDocument,sampleDocument,validateDocument,makePlant,clone,outlineFor,circleZonePoints,validOutline,contained,canPlant,stateAt,replacePlant,editSize,budget,calendar,taskEvents,observations,pondDepthAt,plantBaseAt,plantSizeLimits} from '../site/model.js';
const view=(year,month,reference=false)=>({year,month,reference,footprints:false,camera:null});
const fixture=()=>{const d=emptyDocument();d.plans.A.plants=[makePlant('maple',1,2,2)];return d;};
const task=(type,month,repeat='annual',min=10,max=20,count=1)=>({id:1,type,month,repeat,min,max,count});
test('Indica water-surface flowering disappears at the same depth boundary as the rendered flowers',()=>{
 const plant=makePlant('p-891f594612ae',1,2,2);
 assert.equal(stateAt(plant,{...view(0,5),waterDepth:.08}).bloom,true);
 assert.equal(stateAt(plant,{...view(0,5),waterDepth:.17}).bloom,false);
 assert.equal(stateAt(plant,{...view(0,5),waterDepth:.3}).bloom,false);
 assert.equal(stateAt(plant,{...view(0,1),waterDepth:0}).bloom,false);
});
test('submerged ovalis and indica do not advertise flowers in the placed plant state',()=>{
  const ovalis=makePlant('p-6f783140466d',1,2,2);
  assert.equal(stateAt(ovalis,{...view(0,7),waterDepth:0}).bloom,true);
  for(const waterDepth of [.007,.30]){
    const state=stateAt(ovalis,{...view(0,7),waterDepth});
    assert.equal(state.bloom,false);
    assert.equal(state.flowerDensity,0);
    assert.match(state.label,/水中葉の参考では花を表示しません/);
  }
  const indica=makePlant('p-891f594612ae',2,2,2);
  const dry=stateAt(indica,{...view(0,5),waterDepth:0});
  const wet=stateAt(indica,{...view(0,5),waterDepth:.30});
  assert.equal(dry.bloom,true);
  assert.match(dry.label,/^開花・/);
  assert.equal(wet.bloom,false);
  assert.equal(wet.flowerDensity,0);
  assert.match(wet.label,/^現在の水深では花を表示しません/);
});
test('recent released catalog saves preserve both plans and camera without mutating input',()=>{
 const doc=fixture();doc.plans.A.plants[0].height=.83;doc.plans.A.plants[0].leafHeight=.4;doc.plans.A.plants[0].price=1245;doc.plans.A.plants[0].locked=true;doc.plans.B=clone(doc.plans.A);doc.plans.B.plants[0].id=2;doc.active='B';doc.view={...doc.view,month:9,year:3,camera:{position:[4,3,5],target:[0,0,0]}};
 for(const revision of ['2026-11-30.175','2026-11-13.173','2026-11-13.174','2026-11-13.172','2026-11-13.171','2026-11-13.170','2026-11-13.169','2026-11-13.168','2026-11-13.154','2026-11-13.153','2026-11-13.152','2026-11-13.151','2026-11-13.150','2026-11-13.149','2026-11-13.148','2026-11-13.147','2026-11-13.146','2026-11-13.145','2026-11-13.144','2026-11-13.143','2026-11-13.142','2026-11-13.141','2026-11-13.140','2026-11-13.139','2026-11-13.138','2026-11-13.137','2026-11-13.136','2026-11-13.135','2026-11-13.134','2026-11-13.133','2026-11-13.132','2026-11-13.131','2026-11-13.130','2026-11-13.129','2026-11-13.128','2026-11-13.127','2026-11-13.126','2026-11-13.125','2026-11-13.124','2026-11-13.123','2026-11-13.122','2026-11-13.121','2026-11-13.120','2026-11-13.119','2026-11-13.118','2026-11-13.117','2026-11-13.116','2026-11-13.115','2026-11-13.114','2026-11-13.113','2026-11-13.112','2026-11-13.111','2026-11-12.110','2026-11-12.109','2026-11-12.108','2026-11-12.107','2026-11-12.106','2026-11-12.105','2026-11-12.104','2026-11-12.103','2026-11-12.102','2026-11-12.101','2026-11-12.100','2026-11-12.99','2026-11-12.98','2026-10-29.97','2026-10-18.10','2026-10-18.12','2026-10-26.44','2026-10-26.45','2026-10-26.46','2026-10-26.47','2026-10-26.48','2026-10-26.49','2026-10-26.50','2026-10-26.51','2026-10-26.52','2026-10-26.53','2026-10-26.54','2026-10-26.55','2026-10-26.56','2026-10-26.57','2026-10-26.58','2026-10-26.59','2026-10-26.60','2026-10-26.61','2026-10-26.62','2026-10-26.63','2026-10-27.64','2026-10-27.65','2026-10-27.66','2026-10-27.67','2026-10-27.68','2026-10-27.69','2026-10-27.70','2026-10-27.71','2026-10-27.72','2026-10-27.73','2026-10-27.74','2026-10-27.75','2026-10-27.76','2026-10-27.77','2026-10-27.78','2026-10-27.79','2026-10-27.80','2026-10-27.81','2026-10-27.82','2026-10-27.83','2026-10-27.84','2026-10-27.85','2026-10-27.86','2026-10-27.87','2026-10-27.88','2026-10-27.89','2026-10-27.90','2026-10-27.91','2026-10-27.92','2026-10-27.93','2026-10-27.94','2026-10-27.95','2026-10-27.96','2026-10-27.97','2026-10-27.98','2026-10-27.99','2026-10-27.100','2026-10-27.101','2026-10-28.1','2026-10-28.2','2026-10-28.3','2026-10-28.4','2026-10-28.5','2026-10-28.6','2026-10-28.7','2026-10-28.8','2026-10-28.9','2026-10-28.10','2026-10-28.11','2026-10-28.12','2026-10-28.13','2026-10-28.14','2026-10-28.15','2026-10-28.16','2026-10-28.17','2026-10-28.18','2026-10-28.19','2026-10-28.20','2026-10-28.21','2026-10-28.22','2026-10-28.23','2026-10-28.24','2026-10-28.25','2026-10-28.26','2026-10-28.27','2026-10-28.28','2026-10-28.29','2026-10-28.30','2026-10-28.31','2026-10-28.32','2026-10-28.33','2026-10-28.34','2026-10-28.35','2026-10-28.36','2026-10-28.37','2026-10-28.38','2026-10-28.39','2026-10-28.40','2026-10-28.41','2026-10-28.42','2026-10-28.43','2026-10-28.44','2026-10-28.45','2026-10-28.46','2026-10-28.47','2026-10-29.1','2026-10-29.2','2026-10-29.3','2026-10-29.4','2026-10-29.5','2026-10-29.6','2026-10-29.7','2026-10-29.8','2026-10-29.9','2026-10-29.10','2026-10-29.11','2026-10-29.12','2026-10-29.13','2026-10-29.14','2026-10-29.15','2026-10-29.16','2026-10-29.17','2026-10-29.18','2026-10-29.19','2026-10-29.20','2026-10-29.21','2026-10-29.22','2026-10-29.59','2026-10-29.60','2026-10-29.61','2026-10-29.62','2026-10-29.63','2026-10-29.64','2026-10-29.65','2026-10-29.66','2026-10-29.67','2026-10-29.68','2026-10-29.69','2026-10-29.70','2026-10-29.58','2026-10-29.57','2026-10-29.56','2026-10-29.55','2026-10-29.54','2026-10-29.53','2026-10-29.52','2026-10-29.51','2026-10-29.50','2026-10-29.49','2026-10-29.48','2026-10-29.47','2026-10-29.46','2026-10-29.45','2026-10-29.44','2026-10-29.43','2026-10-29.42','2026-10-29.41','2026-10-29.40','2026-10-29.39','2026-10-29.38','2026-10-29.37','2026-10-29.36','2026-10-29.35','2026-10-29.34','2026-10-29.33','2026-10-29.32','2026-10-29.31','2026-10-29.30','2026-10-29.29','2026-10-29.28','2026-10-29.27','2026-10-29.26','2026-10-29.25','2026-10-29.24','2026-10-29.23']){const saved={...clone(doc),catalogVersion:revision},before=clone(saved),opened=validateDocument(saved);assert.deepEqual(saved,before);assert.deepEqual(opened,{...doc,catalogVersion:CATALOG_VERSION});}
 const unsupported={...clone(doc),catalogVersion:'2099-01-01.999'},before=clone(unsupported);assert.throws(()=>validateDocument(unsupported));assert.deepEqual(unsupported,before);
});

test('released catalogue revisions preserve saved garden contents when models are enriched',()=>{
 const original=fixture();original.plans.A.plants.push(makePlant('p-281a043a4b8a',2,5,4));
 for(const revision of ['2026-10-10.4','2026-10-10.5','2026-10-10.6','2026-10-10.7','2026-10-10.53','2026-10-10.54','2026-10-10.55','2026-10-10.56','2026-10-10.57','2026-10-10.58','2026-10-12.1','2026-10-12.2','2026-10-12.3','2026-10-12.4','2026-10-13.4','2026-10-13.5','2026-10-13.6','2026-10-13.7','2026-10-13.8','2026-10-13.9','2026-10-13.10','2026-10-13.11','2026-10-13.12','2026-10-13.13','2026-10-13.14','2026-10-13.15','2026-10-13.16','2026-10-13.17','2026-10-13.18','2026-10-13.19','2026-10-13.20','2026-10-13.21','2026-10-13.22','2026-10-13.23','2026-10-13.24','2026-10-13.25','2026-10-13.26','2026-10-13.27','2026-10-13.28','2026-10-13.29','2026-10-13.30','2026-10-13.31','2026-10-13.32','2026-10-13.33','2026-10-13.34','2026-10-13.35','2026-10-13.36','2026-10-13.37','2026-10-13.38','2026-10-13.39','2026-10-13.40','2026-10-13.41','2026-10-13.42','2026-10-13.43','2026-10-13.44','2026-10-13.45','2026-10-13.46','2026-10-14.1','2026-10-14.2','2026-10-14.3','2026-10-14.4','2026-10-14.15','2026-10-14.16','2026-10-14.17','2026-10-14.18','2026-10-14.19','2026-10-14.20','2026-10-14.21','2026-10-14.22','2026-10-14.23','2026-10-14.24','2026-10-14.25','2026-10-14.26','2026-10-14.27','2026-10-14.28','2026-10-14.29','2026-10-14.30','2026-10-14.31','2026-10-14.32','2026-10-14.33','2026-10-14.34','2026-10-14.35','2026-10-14.36','2026-10-14.37','2026-10-14.38','2026-10-14.39','2026-10-14.40','2026-10-14.41','2026-10-14.42','2026-10-14.43','2026-10-14.44','2026-10-14.45','2026-10-14.46','2026-10-14.47','2026-10-14.48','2026-10-14.49','2026-10-14.50','2026-10-14.51','2026-10-14.52','2026-10-14.53','2026-10-14.54','2026-10-14.55','2026-10-15.1','2026-10-15.2','2026-10-15.3','2026-10-15.4','2026-10-15.5','2026-10-15.6','2026-10-15.7','2026-10-15.8','2026-10-15.9','2026-10-15.10','2026-10-15.11','2026-10-15.12','2026-10-15.13','2026-10-15.14','2026-10-15.15','2026-10-15.16','2026-10-15.17','2026-10-15.18','2026-10-15.19','2026-10-15.20','2026-10-15.21','2026-10-15.22','2026-10-15.23','2026-10-15.24','2026-10-15.25','2026-10-15.26','2026-10-15.27','2026-10-15.28','2026-10-15.29','2026-10-15.30','2026-10-15.31','2026-10-15.32','2026-10-15.33','2026-10-15.34','2026-10-15.35','2026-10-15.36','2026-10-15.37','2026-10-15.38','2026-10-15.39','2026-10-15.40','2026-10-15.41','2026-10-15.42','2026-10-15.43','2026-10-15.44','2026-10-15.45','2026-10-15.46','2026-10-15.47','2026-10-15.48','2026-10-15.49','2026-10-15.50','2026-10-15.51','2026-10-15.52','2026-10-16.1','2026-10-16.2','2026-10-16.3','2026-10-16.4','2026-10-16.5','2026-10-16.6','2026-10-16.7','2026-10-16.8','2026-10-16.9','2026-10-16.10','2026-10-16.11','2026-10-16.12','2026-10-18.1','2026-10-18.2','2026-10-18.3','2026-10-18.4','2026-10-18.5','2026-10-18.6','2026-10-18.7','2026-10-18.8','2026-10-18.9','2026-10-18.10','2026-10-18.11','2026-10-18.12','2026-10-18.13','2026-10-18.14','2026-10-18.15','2026-10-18.16','2026-10-18.17','2026-10-18.18','2026-10-18.19','2026-10-18.20','2026-10-18.21','2026-10-18.22','2026-10-18.23','2026-10-18.24','2026-10-18.25','2026-10-18.26','2026-10-18.27','2026-10-18.28','2026-10-18.29','2026-10-18.30','2026-10-18.31','2026-10-18.32','2026-10-18.33','2026-10-18.34','2026-10-18.35','2026-10-18.36','2026-10-18.37','2026-10-18.38','2026-10-18.39','2026-10-18.40','2026-10-18.41','2026-10-18.42','2026-10-18.43','2026-10-18.44','2026-10-18.45','2026-10-18.46','2026-10-18.47','2026-10-18.48','2026-10-18.49','2026-10-18.50','2026-10-18.51','2026-10-18.52','2026-10-18.53','2026-10-18.54','2026-10-18.55','2026-10-18.56','2026-10-18.57','2026-10-18.58','2026-10-18.59','2026-10-18.60','2026-10-18.61','2026-10-18.62','2026-10-18.63','2026-10-18.64','2026-10-18.65','2026-10-18.66','2026-10-18.67','2026-10-18.68','2026-10-18.69','2026-10-18.70','2026-10-18.71','2026-10-18.72','2026-10-18.73','2026-10-20.6','2026-10-20.7','2026-10-20.8','2026-10-20.9','2026-10-20.10','2026-10-20.11','2026-10-20.12','2026-10-20.13','2026-10-20.14','2026-10-20.15','2026-10-20.16','2026-10-20.17','2026-10-20.18','2026-10-20.19','2026-10-20.20','2026-10-20.21','2026-10-20.22','2026-10-20.23','2026-10-20.24','2026-10-20.25','2026-10-20.26','2026-10-20.27','2026-10-20.28','2026-10-20.29','2026-10-20.30','2026-10-21.1','2026-10-21.2','2026-10-21.3','2026-10-21.4','2026-10-21.5','2026-10-21.6','2026-10-21.7','2026-10-21.8','2026-10-21.11','2026-10-21.12','2026-10-21.13','2026-10-21.14','2026-10-21.15','2026-10-21.16','2026-10-21.17','2026-10-21.18','2026-10-21.19','2026-10-21.20','2026-10-21.21','2026-10-21.22','2026-10-21.23','2026-10-21.24','2026-10-21.25','2026-10-21.26','2026-10-21.27','2026-10-21.28','2026-10-21.29','2026-10-21.30','2026-10-21.31','2026-10-21.32','2026-10-21.33','2026-10-21.34','2026-10-21.35','2026-10-21.36','2026-10-21.37','2026-10-21.38','2026-10-21.39','2026-10-21.40','2026-10-21.41','2026-10-21.42','2026-10-21.43','2026-10-21.44','2026-10-21.45','2026-10-21.46','2026-10-21.47','2026-10-21.48','2026-10-21.49','2026-10-21.50','2026-10-21.51','2026-10-21.52','2026-10-22.1','2026-10-21.10','2026-10-21.9','2026-10-20.5','2026-10-20.4','2026-10-20.3','2026-10-20.2','2026-10-20.1','2026-10-19.80','2026-10-19.79','2026-10-19.78','2026-10-19.77','2026-10-19.76','2026-10-19.75','2026-10-18.74','2026-10-14.14','2026-10-14.13','2026-10-14.12','2026-10-14.11','2026-10-14.10','2026-10-14.9','2026-10-14.8','2026-10-14.7','2026-10-14.6','2026-10-14.5',...Array.from({length:62},(_,i)=>`2026-10-11.${i+1}`)]){
  const saved={...clone(original),catalogVersion:revision};assert.deepEqual(validateDocument(saved),original);
 }
});
test('new document round-trips two plans, task ranges and camera without losing semantics',()=>{const d=sampleDocument();d.plans.B=clone(d.plans.A);d.active='B';d.plans.B.plants[0].tasks=[task('prune',2)];d.view.camera={position:[4,6,8],target:[0,1,0]};assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(d))),d);});
test('v1 file migrates positions and preserves unidentified plant status',()=>{const old={version:1,width:8,depth:6,outline:outlineFor('rectangle',8,6),plants:[{id:3,kind:'grass',x:2,z:2,height:.8,spread:.7}],month:10};const d=validateDocument(old);assert.equal(d.plans.A.plants[0].kind,'legacy_grass');assert.equal(d.plans.A.plants[0].height,.8);assert.equal(d.view.month,10);assert.equal(d.version,2);});
test('invalid v1 fields, duplicate ids, unknown species and prototype names fail closed',()=>{for(const change of [d=>d.plans.A.plants.push(clone(d.plans.A.plants[0])),d=>d.plans.A.plants[0].kind='toString',d=>d.plans.A.plants[0].kind=['maple'],d=>{d.plans.B=d.plans.A;d.plans.A=null;d.active='B';},d=>d.plans.A.plants[0].kind='__proto__',d=>d.plans.A.plants[0].height=NaN,d=>d.plans.A.plants[0].email='unexpected',d=>d.plans.A.width=31,d=>d.view.year=11,d=>d.catalogVersion='future',d=>d.plans.A.plants[0].leafHeight=99]){const d=fixture();change(d);assert.throws(()=>validateDocument(d));}const d=fixture();d.plans.A=JSON.parse('{"__proto__":{}}');assert.throws(()=>validateDocument(d));});
test('limits constrain geometry, tasks, finite numbers and imported camera',()=>{for(const change of [d=>d.plans.A.plants=Array.from({length:101},(_,i)=>makePlant('salvia',i+1,2,2)),d=>d.plans.A.plants[0].tasks=Array.from({length:37},(_,i)=>({...task('prune',2),id:i+1})),d=>d.plans.A.hours[3]=Infinity,d=>d.view.camera={position:[0,0,0],target:[0,0,0]},d=>d.plans.A.plants[0].price=-1,d=>d.plans.A.plants[0].tasks=[task('prune',2,'annual',20,10)],d=>d.plans.A.plants[0].tasks=[task('prune',2,'annual',null,10)],d=>d.plans.A.plants[0].tasks=[task('prune',2,'annual',10,20,3)]]){const d=fixture();change(d);assert.throws(()=>validateDocument(d));}});
test('outline rejects self intersections and edges crossing a concave boundary',()=>{assert.equal(validOutline([[0,0],[8,6],[8,0],[0,6]],8,6),false);const l=outlineFor('lshape',8,6);assert.equal(contained([[1,1],[7,2],[2,5]],l),false);assert.equal(contained([[.5,.5],[2,.5],[2,2],[.5,2]],l),true);const notch=[[0,0],[8,0],[8,6],[4.01,6],[4.01,2],[4,2],[4,6],[0,6]];assert.equal(contained([[1,3],[7,3],[1,4]],notch),false);});
test('small circular beds retain valid edge lengths without loosening the outline rules',()=>{
  const center=[4,3],d=emptyDocument();
  const points=circleZonePoints(center,[4.12,3]);
  assert.ok(points.length<24);
  assert.equal(validOutline(points,8,6,.04),true);
  assert.equal(validOutline(points,8,6),false);
  assert.equal(validOutline(circleZonePoints(center,[4.1,3]),8,6,.04),false);
  assert.equal(validOutline(circleZonePoints([.1,3],[.25,3]),8,6,.04),false);
  const normal=circleZonePoints(center,[5,3]);
  assert.deepEqual(normal,Array.from({length:24},(_,i)=>{
    const angle=i*Math.PI/12;
    return [Math.round((4+Math.cos(angle))*100)/100,Math.round((3+Math.sin(angle))*100)/100];
  }));
  d.plans.A.zones.push({points,kind:'water',depth:.03});
  assert.deepEqual(validateDocument(d),d);
});
test('obstacles block planting and invalid geometry never silently drops plants',()=>{const d=fixture();d.plans.A.obstacles.push({type:'path',x:1,z:1,width:2,depth:2,height:.05});assert.equal(canPlant(d.plans.A,2,2),false);assert.throws(()=>validateDocument(d));assert.equal(d.plans.A.plants.length,1);});
test('garden zones and obstacles must remain fully inside the outline',()=>{const d=emptyDocument();d.plans.A.outline=outlineFor('lshape',8,6);d.plans.A.zones=[{points:[[1,1],[7,2],[2,5]]}];assert.throws(()=>validateDocument(d));d.plans.A.zones=[];d.plans.A.obstacles=[{type:'house',x:4,z:3,width:2,depth:2,height:2}];assert.throws(()=>validateDocument(d));});
test('unspecified annual growth stays unknown and mature reference is independent of elapsed year',()=>{const p=makePlant('maple',1,2,2);assert.equal(stateAt(p,view(5,6)).height,p.height);assert.equal(stateAt(p,view(5,6)).basis,'年次成長は未設定');assert.equal(stateAt(p,view(0,6,true)).height,stateAt(p,view(10,6,true)).height);assert.notEqual(stateAt(p,view(0,6,true)).height,p.height);});
test('year and season are separate; winter does not reset a perennial clump',()=>{const p=makePlant('hosta',1,2,2);p.scenario={year:3,height:.8,spread:1,leafHeight:.6};const winter=stateAt(p,view(3,1)),summer=stateAt(p,view(3,6));assert.equal(winter.spread,1);assert.equal(summer.spread,1);assert.equal(winter.winter,true);assert.equal(summer.bloom,true);});
test('future planting has no invented earlier history',()=>{const p=makePlant('salvia',1,2,2);p.start=24;p.scenario={year:3,height:.9,spread:.6,leafHeight:.4};assert.equal(stateAt(p,view(1,12)).present,false);assert.equal(stateAt(p,view(2,1)).height,p.height);assert.equal(stateAt(p,view(5,1)).height,.9);});
test('replacement preserves place and planting date, not price, model or tasks',()=>{const p=makePlant('rose',1,2,3);p.start=24;p.price=900;p.tasks=[task('prune',2)];const q=replacePlant(p,'hosta');assert.equal(q.start,24);assert.equal(q.x,p.x);assert.equal(q.id,p.id);assert.equal(q.price,null);assert.deepEqual(q.tasks,[]);assert.equal(q.height,.35);p.locked=true;assert.throws(()=>replacePlant(p,'hosta'));});
test('former catalog entries are unavailable for replacement but their saved placements remain readable',()=>{
  const d=fixture(),plant=d.plans.A.plants[0];
  assert.equal(Object.keys(FORMER_CATALOG_ENTRIES).length,15);
  for(const kind of ['p-74a68de20da9','p-bb72b4625068','p-80b4b9ab93c4']){
    assert.ok(Object.hasOwn(FORMER_CATALOG_ENTRIES,kind));
  }
  for(const kind of Object.keys(FORMER_CATALOG_ENTRIES)){
    assert.equal(CATALOG[kind],undefined);
    assert.throws(()=>replacePlant(plant,kind),/旧登録/);
    const legacy=clone(d);
    legacy.plans.A.plants[0].kind=kind;
    legacy.catalogVersion='2026-11-30.175';
    assert.deepEqual(validateDocument(legacy),{...legacy,catalogVersion:CATALOG_VERSION});
    assert.equal(replacePlant(legacy.plans.A.plants[0],'salvia').kind,'salvia');
  }
});
test('Low Lotus starts at the catalog reference size and keeps explicit dimensions',()=>{
 const kind='p-28c031041b72',plant=makePlant(kind,1,2,2);
 assert.deepEqual([plant.height,plant.spread,plant.leafHeight],[.13,.40,.13]);
 const parrot=makePlant('p-b17ed3913ea7',2,2,2);
 assert.deepEqual([parrot.height,parrot.spread,parrot.leafHeight],[.18,.75,.18]);
 const replaced=replacePlant(makePlant('hosta',2,2,2),kind);
 assert.deepEqual([replaced.height,replaced.spread,replaced.leafHeight],[.13,.40,.13]);
 const edited=editSize(plant,.25,.50,.22),state=stateAt(edited,view(0,7));
 assert.deepEqual([state.height,state.spread,state.leafHeight],[.25,.50,.22]);
});

test('three Ajuga cultivars start at their documented heights and preserve saved dimensions',()=>{
 for(const [kind,height,spread] of [['p-b257603a2d63',.08,.30],['p-12858305bb32',.20,.40],['p-7a702c77a8c4',.15,.30]]){
  const plant=makePlant(kind,1,2,2);
  const replaced=replacePlant(makePlant('hosta',1,2,2),kind);
  assert.equal(plant.height,height);
  assert.equal(replaced.height,height);
  assert.equal(plant.spread,spread);
  assert.equal(replaced.spread,spread);
  assert.ok(plant.leafHeight>0&&plant.leafHeight<=height);

  const doc=emptyDocument();
  doc.plans.A.plants=[editSize(plant,.35,.45,.16)];
  const restored=validateDocument(JSON.parse(JSON.stringify(doc))).plans.A.plants[0];
  const observed=stateAt(restored,view(0,5));
  assert.deepEqual([observed.height,observed.spread,observed.leafHeight],[.35,.45,.16]);
 }
});

test('Alcea entries start at their documented heights and keep saved sizes',()=>{
 const cultivars=[
  ['p-5aa887b5e439',2],
  ['p-a91ea7f5104d',.80],
  ['p-e5751ffbccdf',2],
  ['p-176020827f01',2],
  ['p-8c6bdede5462',2],
  ['p-45f5acc7be7a',2],
  ['p-a71bf6087bae',1.75],
 ];
 for(const [kind,height] of cultivars){
  const plant=makePlant(kind,1,2,2);
  assert.equal(plant.height,height);
  assert.equal(replacePlant(makePlant('hosta',1,2,2),kind).height,height);
  assert.equal(stateAt(plant,view(0,7)).height,height);
  const doc=emptyDocument();
  const customized=editSize(plant,.35,.30,.19);
  doc.plans.A.plants=[customized];
  assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(doc))).plans.A.plants[0],customized);
 }
});

test('four perennial Iberis start at their source reference dimensions',()=>{
 for(const [kind,height,spread] of [
  ['p-4cbad797febb',.18,.40],
  ['p-8b51fff607a6',.18,.45],
  ['p-568a5f2af1e5',.25,.45],
  ['p-130143e942df',.20,.30],
 ]){
  const p=makePlant(kind,1,2,2);
  assert.deepEqual([p.height,p.spread],[height,spread]);
  const state=stateAt(p,view(0,6));
  assert.deepEqual([state.height,state.spread],[height,spread]);
 }
 for(const kind of ['p-b8c696cb1219','p-9eceb7b51353']){
  const p=makePlant(kind,1,2,2);
  assert.deepEqual([p.height,p.spread],[.35,.30]);
 }
});

test('size changes invalidate obsolete prices and scenario targets',()=>{const p=makePlant('rose',1,2,2);p.price=1000;p.scenario={year:3,height:1,spread:1,leafHeight:1};assert.equal(editSize(p,p.height,p.spread,p.leafHeight).price,1000);const q=editSize(p,.7,.6,.6);assert.equal(q.price,null);assert.equal(q.scenario,null);});
test('low ground covers round-trip at their documented centimetre height while zero is rejected',()=>{
 const d=fixture(),p=d.plans.A.plants[0];Object.assign(p,{kind:'p-2a0099e60c2c',height:.03,leafHeight:.025,spread:.5});assert.equal(validateDocument(d).plans.A.plants[0].height,.03);
 p.height=0;assert.throws(()=>validateDocument(d));p.height=.03;p.leafHeight=.04;assert.throws(()=>validateDocument(d));
});
test('raoulia alone uses millimetre input limits and unrounded initial sizes',()=>{
 const kind='p-27d773c2c05a',p=makePlant(kind,1,2,2),other=makePlant('hosta',2,3,2);
 assert.deepEqual([p.height,p.spread,p.leafHeight],[.006,.3,.003]);
 assert.deepEqual(plantSizeLimits(kind),{minHeight:.003,minLeafHeight:.001,step:.001,digits:3});
 assert.deepEqual(plantSizeLimits('hosta'),{minHeight:.01,minLeafHeight:.005,step:.01,digits:2});
 assert.deepEqual([other.height,other.spread,other.leafHeight],[.35,.3,.19]);
 const exchanged=replacePlant(other,kind);assert.deepEqual([exchanged.height,exchanged.spread,exchanged.leafHeight],[.006,.3,.003]);
});
test('raoulia size, scenario and management survive JSON without relaxing other species',()=>{
 const d=emptyDocument(),p=makePlant('p-27d773c2c05a',1,2,2);d.plans.A.plants=[p];
 Object.assign(p,{height:.003,leafHeight:.001,scenario:{year:2,height:.009,spread:.4,leafHeight:.004},management:{height:.003,spread:.2,method:'trim',recovery:6}});
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(d))),d);
 for(const change of [q=>q.height=.00299,q=>q.leafHeight=.00099,q=>q.leafHeight=.00301,q=>q.management.height=.00299,q=>q.scenario.height=.00299,q=>q.scenario.leafHeight=.00099,q=>q.scenario.leafHeight=.01,q=>q.height=NaN]){const bad=clone(d);change(bad.plans.A.plants[0]);assert.throws(()=>validateDocument(bad));}
 const other=emptyDocument();other.plans.A.plants=[makePlant('hosta',1,2,2)];
 for(const change of [q=>q.height=.003,q=>q.leafHeight=.001,q=>q.management={height:.003,spread:.2,method:'trim',recovery:6}]){const bad=clone(other);change(bad.plans.A.plants[0]);assert.throws(()=>validateDocument(bad));}
});
test('raoulia millimetre growth and cutback apply while ordinary pruning limits stay intact',()=>{
 const p=makePlant('p-27d773c2c05a',1,2,2);p.scenario={year:2,height:.01,spread:.4,leafHeight:.005};
 const middle=stateAt(p,view(1,1));assert.ok(Math.abs(middle.height-.008)<1e-12);assert.ok(Math.abs(middle.leafHeight-.004)<1e-12);
 p.scenario=null;p.management={height:.003,spread:.2,method:'trim',recovery:6};p.tasks=[task('cutback',6)];
 assert.equal(stateAt(p,view(0,5)).height,.006);const cut=stateAt(p,view(0,6));assert.equal(cut.unsupported,false);assert.equal(cut.height,.003);assert.equal(cut.leafHeight,.003);assert.equal(stateAt(p,view(0,12)).height,.006);
 const other=makePlant('hosta',2,3,2);other.management={height:.01,spread:.2,method:'trim',recovery:6};other.tasks=[task('cutback',6)];const unchanged=stateAt(other,view(0,6));assert.equal(unchanged.unsupported,true);assert.equal(unchanged.height,other.height);
});
test('raoulia rests just above the visible zone surface and ordinary bases stay unchanged',()=>{
 const d=emptyDocument(),plan=d.plans.A,p=makePlant('p-27d773c2c05a',1,2,2),other=makePlant('hosta',2,2,2);
 assert.equal(plantBaseAt(plan,p),.0008);assert.equal(plantBaseAt(plan,other),.012);
 plan.zones=[{kind:'soil',points:[[1,1],[4,1],[4,4],[1,4]]},{kind:'soil',points:[[1.5,1.5],[3,1.5],[3,3],[1.5,3]]}];
 assert.ok(Math.abs(plantBaseAt(plan,p)-.007)<1e-12);p.x=1.25;assert.ok(Math.abs(plantBaseAt(plan,p)-.0068)<1e-12);p.x=6;assert.equal(plantBaseAt(plan,p),.0008);assert.equal(plantBaseAt(plan,other),.012);
});
test('unknown price is not zero; existing and reference plants do not enter purchase total',()=>{const d=sampleDocument(),p=d.plans.A.plants;p[0].price=5000;p[1].role='existing';p[1].price=9000;p[2].role='reference';p[3].price=0;const b=budget(d.plans.A);assert.equal(b.total,5000);assert.equal(b.count,6);assert.equal(b.unknown,4);});
test('first year means first 12 months after planting, crossing the year boundary',()=>{const p=makePlant('rose',1,2,2);p.start=10;p.tasks=[task('feed',3,'first')];assert.equal(taskEvents(p,0).length,0);assert.equal(taskEvents(p,1).length,1);assert.equal(taskEvents(p,2).length,0);});
test('annual phlox care follows the same planned cycle as the three dimensional plant',()=>{
  for(const kind of ['p-9dede15d4dab','p-040a45429ccc']){
    const d=fixture(),p=d.plans.A.plants[0]=makePlant(kind,1,2,2);
    p.tasks=[task('water',11),{...task('feed',11,'first'),id:2},{...task('water',12),id:3}];
    for(const [start,year,novemberTasks] of [[0,0,2],[9,1,1]]){
      p.start=start;
      const months=calendar(d.plans.A,year);
      assert.equal(stateAt(p,view(year,11)).present,true);
      assert.equal(months[10].events.length,novemberTasks);
      assert.equal(stateAt(p,view(year,12)).present,false);
      assert.equal(months[11].events.length,0);
      assert.equal(taskEvents(p,year+1).length,0);
    }
    assert.equal(p.tasks.length,3);
  }
});
test('calendar and pruning appearance use identical event dates and deterministic jumps',()=>{const d=fixture(),p=d.plans.A.plants[0];p.management={height:1,spread:.6,method:'trim',recovery:6};p.tasks=[task('prune',3)];const before=stateAt(p,view(0,2)),at=stateAt(p,view(0,3)),late=stateAt(p,view(0,9));assert.equal(before.last,null);assert.equal(at.height,1);assert.equal(at.trunkHeight,before.trunkHeight);assert.equal(at.last.at,calendar(d.plans.A,0)[2].events[0].at);assert.equal(late.height,p.height);stateAt(p,view(5,10));assert.deepEqual(stateAt(p,view(0,3)),at);});
test('unachievable cut below structural trunk remains natural and explicitly unsupported',()=>{const p=makePlant('maple',1,2,2);p.management={height:.2,spread:.2,method:'trim',recovery:6};p.tasks=[task('prune',3)];const s=stateAt(p,view(0,3));assert.equal(s.unsupported,true);assert.equal(s.height,p.height);});
test('autumn bedding flowers across the year boundary and finishes after its last flowering month',()=>{
  for(const [kind,last] of [['p-7f3ea26a5fda',5],['p-0ec04535d3d5',7],['p-3c9c3eed8cad',3]]){
    const p=makePlant(kind,1,2,2);
    p.start=9;
    p.tasks=[task('feed',last),task('water',last+1)];
    assert.equal(stateAt(p,view(1,1)).bloom,true);
    assert.equal(stateAt(p,view(1,last)).bloom,true);
    assert.equal(stateAt(p,view(1,last+1)).present,false);
    assert.equal(stateAt(p,view(1,11)).present,false);
    assert.deepEqual(taskEvents(p,1).map(event=>event.month),[last]);
    assert.equal(taskEvents(p,2).length,0);
  }
});

test('work estimate retains unknown durations, sums water visits and preparation only once per active month',()=>{const d=fixture(),p=d.plans.A.plants[0];p.tasks=[task('water',6,'annual',2,4,10),{...task('feed',6,'annual',null,null),id:2}];d.plans.A.prep=15;d.plans.A.hours[5]=.5;const c=calendar(d.plans.A,0);assert.equal(c[5].min,35);assert.equal(c[5].max,55);assert.equal(c[5].unknown,1);assert.equal(c[5].available,30);assert.equal(c[4].min,0);assert.equal(p.tasks.length,2);});
test('A/B deep copy can be edited without mutating original and preserves shared view',()=>{const d=fixture();d.plans.B=clone(d.plans.A);d.plans.B.plants[0].height=2;d.active='B';assert.equal(d.plans.A.plants[0].height,1.5);assert.equal(validateDocument(d).view.month,6);});
test('occupancy ignores not-yet-planted plants and distinguishes overlap from viability',()=>{const d=fixture();d.plans.A.plants.push(makePlant('rose',2,2.1,2));assert.equal(observations(d.plans.A,view(0,6)).overlap,1);d.plans.A.plants[1].start=12;assert.equal(observations(d.plans.A,view(0,6)).overlap,0);});
test('garden observations report each flowering name once at the planted pond depth',()=>{
  const {plans:{A:plan}}=emptyDocument();
  plan.plants=[
    makePlant('p-891f594612ae',1,2,2),makePlant('p-891f594612ae',2,2.05,2),
    {...makePlant('p-891f594612ae',3,4,2),start:12},
  ];
  plan.zones=[{kind:'water',depth:.08,points:[[1,1],[5,1],[5,4],[1,4]]}];
  const expected={overlap:1,outside:0,unmodeled:2,visible:2,flowers:['ロタラインディカ']};
  assert.deepEqual(observations(plan,view(0,5)),expected);
  plan.zones[0].depth=.2;
  assert.deepEqual(observations(plan,view(0,5)),{...expected,flowers:[]});
});

// Render-model invariants: seasons must not relocate woody branches or corrupt geometry.
import {plantModel,sharedGeometry} from '../site/vegetation.js';
const disposeModel=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();});
test('all plant forms produce finite independent wind geometry in summer and winter',()=>{
  for(const kind of ['maple','olive','rose','hydrangea','salvia','echinacea','lavender','hosta','grass','sedum','deciduous','evergreen','flower','legacy_grass'])for(const month of [1,8]){
    const p=makePlant(kind,17,2,2),g=plantModel(p,view(0,month));
    assert.equal(g.userData.plantId,p.id);
    g.traverse(o=>{if(!o.isInstancedMesh)return;assert.ok(o.count>0);assert.ok([...o.instanceMatrix.array].every(Number.isFinite));assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite));assert.ok([...o.geometry.attributes.normal.array].every(Number.isFinite));assert.equal(o.geometry.attributes.gardenWind.count,o.count);assert.ok(o.customDepthMaterial);assert.ok(Number.isFinite(o.boundingSphere.radius));});disposeModel(g);
  }
  for(const geometry of sharedGeometry)assert.equal(geometry.attributes.gardenWind,undefined);
});
test('leaf loss preserves the same woody branch structure',()=>{
  for(const kind of ['maple','olive','rose','hydrangea']){
    const p=makePlant(kind,9,2,2),summer=plantModel(p,view(0,8)),winter=plantModel(p,view(0,1));
    const branches=g=>g.children.filter(o=>o.material?.customProgramCacheKey()==='garden-0.3-wood').map(o=>[...o.instanceMatrix.array]);
    assert.ok(JSON.stringify(branches(summer))===JSON.stringify(branches(winter)),kind+' branch positions changed');assert.deepEqual(summer.scale.toArray(),winter.scale.toArray(),kind+' seasonal scale changed');disposeModel(summer);disposeModel(winter);
  }
});
test('dense-garden detail reduction retains plant identity and reduces geometry instances',()=>{
  for(const kind of ['maple','hydrangea','grass']){
    const p={...makePlant(kind,21,2,2),height:2,spread:2,leafHeight:1.2},normal=plantModel(p,view(0,8),1),reduced=plantModel(p,view(0,8),.42);
    const count=g=>g.children.reduce((n,o)=>n+(o.count||0),0);
    assert.equal(normal.userData.plantId,reduced.userData.plantId);assert.ok(count(reduced)>0&&count(reduced)<count(normal));disposeModel(normal);disposeModel(reduced);
  }
});

test('maple uses broad palmate blades and preserves input dimensions',()=>{
  for(const [height,spread] of [[1.5,.85],[2.5,2.5]]){
    const p={...makePlant('maple',4,2,2),height,spread,leafHeight:height},g=plantModel(p,view(0,6));
    const leaves=g.children.find(o=>o.material?.customProgramCacheKey()==='garden-0.3-maple');assert.ok(leaves);
    leaves.geometry.computeBoundingBox();const bounds=leaves.geometry.boundingBox;
    assert.ok(bounds.max.x-bounds.min.x>1.2*(bounds.max.y-bounds.min.y),'blade should fan sideways, not form a vertical strap');
    let facingUp=0;for(let i=0;i<leaves.count;i++){const a=leaves.instanceMatrix.array,offset=i*16;const normalY=Math.abs(a[offset+9])/Math.hypot(a[offset+8],a[offset+9],a[offset+10]);if(normalY>.7)facingUp++;}
    assert.ok(facingUp/leaves.count>.75,'most blades should spread across the canopy rather than stand upright');
    g.updateMatrixWorld(true);const actual=new Box3().setFromObject(g);assert.ok(Math.abs(actual.max.y-height)<.001);assert.ok(actual.max.x<=spread/2+.001&&actual.min.x>=-spread/2-.001&&actual.max.z<=spread/2+.001&&actual.min.z>=-spread/2-.001);disposeModel(g);
  }
});
import {Box3,PerspectiveCamera,Vector3,Group} from '../site/vendor/three.module.js';
import {OrbitControls} from '../site/vendor/OrbitControls.js';

test('water zones preserve old soil plans and strictly validate new surface kinds',()=>{
 const old=sampleDocument();assert.deepEqual(validateDocument(old),old);
 const d=sampleDocument();d.plans.A.zones[0].kind='water';d.plans.A.zones[1].kind='soil';
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(d))),d);
 for(const kind of ['pond','__proto__',null,{},1]){const bad=clone(d);bad.plans.A.zones[0].kind=kind;assert.throws(()=>validateDocument(bad));}
 const bad=clone(d);bad.plans.A.zones[0].depth=3;assert.throws(()=>validateDocument(bad));
});

import {pondMaskCode,zoneSurfaceElevation,CAMERA_FLOOR,CAMERA_MAX_POLAR,keepCameraAboveGround,flowerInspectionView,flowerInspectionDistanceFloor,restoreCameraPose,viewportIntersects,resizeSceneViewport} from '../site/scene.js';
test('viewport visibility uses current nonzero bounds and excludes offscreen and edge-only rectangles',()=>{
 const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
 assert.equal(viewportIntersects(rect(288,183.5,685,418),1000,760),true,'current visible bounds recover a stale nonintersection');
 assert.equal(viewportIntersects(rect(12,1172.5,2,418),1000,760),false,'the earlier offscreen bounds remain suspended');
 assert.equal(viewportIntersects(rect(-100,-100,101,101),1000,760),true,'a partly visible pixel is inside the viewport');
 for(const bounds of [rect(-100,20,100,100),rect(20,-100,100,100),rect(1000,20,100,100),rect(20,760,100,100),rect(20,20,0,100),rect(20,20,100,0)])assert.equal(viewportIntersects(bounds,1000,760),false);
 for(const [width,height]of [[0,760],[1000,0],[-1,760],[1000,-1]])assert.equal(viewportIntersects(rect(20,20,100,100),width,height),false);
});
test('viewport resize preserves finite camera state across zero size mobile and desktop transitions',()=>{
 const camera=new PerspectiveCamera(40,683/416,.01,650),controls={target:new Vector3(1,.5,-2)},sizes=[],renderer={setSize:(...args)=>sizes.push(args)};
 camera.position.set(4,3,5);const target=controls.target.toArray(),originalPosition=camera.position.clone();
 const snapshot=()=>({position:camera.position.toArray(),aspect:camera.aspect,projection:camera.projectionMatrix.toArray(),sizes:sizes.map(size=>[...size])});
 const invalid=[[0,0],[0,416],[683,0],[-1,416],[683,NaN],[Infinity,416]];
 for(const [width,height]of invalid){const before=snapshot();assert.equal(resizeSceneViewport(camera,controls,renderer,width,height),false);assert.deepEqual(snapshot(),before,'invalid dimensions must not clear the renderer or poison the camera');}
 for(const [width,height]of [[683,416],[360,640],[683,416]]){
  const aspect=width/height,ratio=Math.max(1,1.6/aspect)/Math.max(1,1.6/camera.aspect),expected=camera.position.clone().sub(controls.target).multiplyScalar(ratio).add(controls.target);
  assert.equal(resizeSceneViewport(camera,controls,renderer,width,height),true);assert.equal(camera.aspect,aspect);assert.ok(camera.position.distanceTo(expected)<1e-10,'normal resize retains the existing framing formula');assert.deepEqual(sizes.at(-1),[width,height,false]);assert.deepEqual(controls.target.toArray(),target);assert.ok(camera.position.toArray().every(Number.isFinite));assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));
 }
 assert.equal(sizes.length,3);assert.ok(camera.position.distanceTo(originalPosition)<1e-10,'returning to desktop restores its previous framing');
 const before=snapshot();assert.equal(resizeSceneViewport(camera,controls,renderer,0,0),false);assert.deepEqual(snapshot(),before,'a later zero-size observation also preserves the valid view');
});
test('resizing a low observation camera preserves the ground floor and its viewing target',()=>{
 const renderer={setSize(){}};
 for(const {from,to,position,target} of [
  {from:[683,416],to:[349,388],position:[.32,.15,.25],target:[0,.4,0]},
  {from:[349,388],to:[683,416],position:[.18,.1000001,.18],target:[0,-.08,0]},
 ]){
  const camera=new PerspectiveCamera(40,from[0]/from[1],.01,650),controls={target:new Vector3(...target)};
  camera.position.fromArray(position);
  camera.lookAt(controls.target);
  assert.equal(resizeSceneViewport(camera,controls,renderer,...to),true);
  assert.ok(camera.position.y>=CAMERA_FLOOR&&camera.position.y<CAMERA_FLOOR+1e-6);
  assert.deepEqual(controls.target.toArray(),target);
  const direction=controls.target.clone().sub(camera.position).normalize();
  assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(direction)<1e-10);
 }
});
test('widening the viewport preserves a valid macro distance and look direction',()=>{
 const camera=new PerspectiveCamera(40,349/388,.01,650);
 const controls={target:new Vector3(0,.4,0),minDistance:.012};
 camera.position.set(0,.4,.015);
 camera.lookAt(controls.target);
 assert.equal(resizeSceneViewport(camera,controls,{setSize(){}},683,416),true);
 assert.ok(Math.abs(camera.position.distanceTo(controls.target)-.012)<1e-10);
 assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(new Vector3(0,0,-1))<1e-10);
 const doc=fixture();
 doc.view.camera={position:camera.position.toArray(),target:controls.target.toArray()};
 assert.deepEqual(validateDocument(clone(doc)).view.camera,doc.view.camera);
});
test('flower observation fits upright hanging and low anchors above ground without changing saved gardens',()=>{
 for(const aspect of [.6,1,2])for(const [height,axis]of [[.025,[0,1,0]],[.40,[0,-1,0]],[1.2,[0,-.8,.6]]]){
  const group=new Group();group.position.set(2,.012,-3);group.rotation.y=.6;group.scale.setScalar(.7);group.userData.flowerTargets=[{origin:[.02,height,.01],axis,radius:.04}];const before=JSON.stringify(group.userData.flowerTargets),pose=flowerInspectionView(group,aspect),camera=new PerspectiveCamera(40,aspect,.01,650);assert.ok(pose);assert.ok(pose.position.every(Number.isFinite));assert.ok(pose.target.every(Number.isFinite));assert.ok(pose.position[1]>=CAMERA_FLOOR);assert.equal(JSON.stringify(group.userData.flowerTargets),before);camera.position.fromArray(pose.position);camera.lookAt(new Vector3(...pose.target));camera.updateMatrixWorld();const target=new Vector3(...pose.target).project(camera);assert.ok(Math.abs(target.x)<1e-8&&Math.abs(target.y)<1e-8,'flower target remains centered after ground clamping');assert.ok(target.z>-1&&target.z<1,'target stays inside camera clipping');
  const doc=fixture(),saved=clone(doc);doc.view.camera=pose;assert.deepEqual(validateDocument(clone(doc)).view.camera,pose);assert.deepEqual(doc.plans,saved.plans,'observation changes no garden plants or dimensions');
 }
 for(const anchors of [undefined,{},[],[null],[{}],[{origin:[0,1],axis:[0,1,0],radius:.04}],[{origin:[0,NaN,0],axis:[0,1,0],radius:.04}],[{origin:[0,1,0],axis:[0,0,0],radius:.04}],[{origin:[0,1,0],axis:[0,1,0],radius:0}]]){const group=new Group();group.userData.flowerTargets=anchors;assert.equal(flowerInspectionView(group),null);}
 assert.equal(flowerInspectionView(null),null);
});
test('flower observation uses visible geometry anchors and never offers dormant or absent flowers',()=>{
 for(const [id,month,off]of [['p-766ad87ba1b2',8,1],['p-e1e2a401d139',6,9],['p-b2237cff2e6a',2,8],['p-c02feba517e0',5,7],['p-dcf9b2106055',4,7],['p-f6e75c6600bc',4,8]]){
  const p=makePlant(id,39100,2,2),before=clone(p),g=plantModel(p,view(0,month)),rest=plantModel(p,view(0,off));try{assert.ok(g.userData.flowerTargets?.length>0,id);assert.ok(g.userData.flowerTargets.length<=16,id);assert.ok(flowerInspectionView(g),id);assert.equal(flowerInspectionView(rest),null,id);assert.deepEqual(p,before,id);}finally{for(const group of [g,rest])for(const m of group.children){m.geometry?.dispose();if(m.isInstancedMesh)m.dispose();}}
 }
});

test('flower inspection retains an above-ground look-up camera and floor clamping keeps its target in view',()=>{
 const doc=fixture();doc.view.camera={position:[.20,.18,.10],target:[0,.40,0]};assert.deepEqual(validateDocument(clone(doc)),doc);
 const camera=new PerspectiveCamera(40,1,.01,650),controls=new OrbitControls(camera,null);controls.maxPolarAngle=CAMERA_MAX_POLAR;controls.minDistance=.12;controls.addEventListener('change',()=>keepCameraAboveGround(camera,controls.target));
 camera.position.fromArray(doc.view.camera.position);controls.target.fromArray(doc.view.camera.target);controls.update();assert.ok(camera.position.y<controls.target.y,'a hanging flower can be viewed from below');assert.ok(camera.position.y>=CAMERA_FLOOR);assert.ok(camera.position.distanceTo(new Vector3(...doc.view.camera.position))<1e-10,'restoring a valid saved camera preserves the low angle');
 for(const targetY of [0,.4]){
  controls.target.set(0,targetY,0);camera.position.set(.2,-.2,.1);controls.update();assert.ok(camera.position.y>=CAMERA_FLOOR&&camera.position.y<CAMERA_FLOOR+1e-6);const expected=controls.target.clone().sub(camera.position).normalize();assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(expected)<1e-10,'clamped camera still looks at its target');controls.update();assert.ok(camera.position.y>=CAMERA_FLOOR);
 }
});
test('submerged model bases follow pond depth and ordinary plants stay at surface',()=>{
 const doc=emptyDocument(8,6),p=makePlant('p-790697efed42',12101,2,2);doc.plans.A.zones=[{kind:'water',depth:.4,points:[[1,1],[4,1],[4,4],[1,4]]}];
 assert.equal(plantBaseAt(doc.plans.A,p),-.388);assert.equal(stateAt(p,{...doc.view,waterDepth:.4}).waterDepth,.4);
 p.x=6;assert.equal(plantBaseAt(doc.plans.A,p),.012);
});

test('pond depth preserves flat legacy plans and overlapping zones use the last zone',()=>{
 const d=emptyDocument(),p=d.plans.A,pts=[[1,1],[5,1],[5,4],[1,4]];p.zones=[{points:pts,kind:'water',depth:.5},{points:[[3,2],[6,2],[6,5],[3,5]],kind:'water',depth:.3},{points:[[1.5,1.5],[2.5,1.5],[2.5,2.5],[1.5,2.5]],kind:'soil'}];
 assert.deepEqual(validateDocument(JSON.parse(JSON.stringify(d))),d);assert.equal(pondDepthAt(p,1.2,1.2),.5);assert.equal(pondDepthAt(p,4,3),.3);assert.equal(pondDepthAt(p,2,2),0);assert.equal(pondDepthAt(p,7,5),0);
 assert.equal(plantBaseAt(p,makePlant('maple',3,4,3)),.012);
 for(const depth of [0,.01,.3,2]){const good=clone(d);good.plans.A.zones[0].depth=depth;assert.doesNotThrow(()=>validateDocument(good));}
 for(const depth of [-.1,2.01,NaN,Infinity,'0.3',null]){const bad=clone(d);bad.plans.A.zones[0].depth=depth;assert.throws(()=>validateDocument(bad));}
 const bad=clone(d);bad.plans.A.zones[2].depth=.2;assert.throws(()=>validateDocument(bad));delete p.zones[0].depth;assert.equal(pondDepthAt(p,1.2,1.2),0);assert.doesNotThrow(()=>validateDocument(d));
 const mask=pondMaskCode(p);assert.ok(!mask.includes('--'));assert.ok(!mask.includes('/(0.00000)'));assert.ok(mask.includes('gardenPondDepth=(0.30000)'));assert.ok(mask.includes('gardenZoneOwner=(2.00000)'));
});

test('pond shader keeps small signed slopes and positive depths when writing decimal literals',()=>{
 for(const delta of [0,1e-6,-1e-6]){
  const doc=emptyDocument(8,6),plan=doc.plans.A;
  plan.zones=[{kind:'water',depth:1e-6,points:[[1,1],[5,1+delta],[5,5],[1,5]]}];
  const restored=validateDocument(clone(doc));
  const code=pondMaskCode(restored.plans.A);
  assert.ok(!/\/\(-?0\.00000\)/.test(code));
  assert.match(code,/gardenPondDepth=\(1\.000000000e-6\)/);
  const divisions=[...code.matchAll(/\/\(([^)]+)\)/g)].map(match=>Number(match[1]));
  assert.equal(divisions.length,delta?3:2);
  if(delta)assert.ok(divisions.some(value=>Math.abs(value-delta)<1e-12));
  assert.equal(pondDepthAt(restored.plans.A,3,3),1e-6);
 }
});
test('pond surfaces with positive depth share a waterline across all zone positions',()=>{
 for(const index of [0,1,5,11]){
  for(const depth of [.001,.007,.18,2])assert.equal(zoneSurfaceElevation({kind:'water',depth},index),.006);
  for(const zone of [{kind:'soil'},{kind:'water'},{kind:'water',depth:0},{}]){
   assert.equal(zoneSurfaceElevation(zone,index),.006+index*.0002);
  }
 }
});

test('Eupatorieae microflower observation fits millimetre florets without changing other camera floors',()=>{
 for(const architecture of ['eupatorieaeReferences','muhlenbergiaPanicles','tallEupatorieae','aegopodiumReferences',undefined])for(const height of [.04,.4]){
  const group=new Group();group.userData.architecture=architecture;group.userData.flowerTargets=[{origin:[0,height,0],axis:[0,1,0],radius:.002}];
  const pose=flowerInspectionView(group,1),target=new Vector3(...pose.target),camera=new PerspectiveCamera(40,1,.01,650),controls=new OrbitControls(camera,null);controls.minDistance=Math.min(.12,flowerInspectionDistanceFloor(group));controls.maxPolarAngle=CAMERA_MAX_POLAR;controls.target.copy(target);camera.position.fromArray(pose.position);controls.update();
  assert.ok(camera.position.y>=CAMERA_FLOOR);assert.ok(camera.position.distanceTo(new Vector3(...pose.position))<1e-9,'controls retain the observation distance');
  if(height===.4)assert.ok(Math.abs(camera.position.distanceTo(target)-(['eupatorieaeReferences','muhlenbergiaPanicles','tallEupatorieae'].includes(architecture)?.045:.14))<1e-9);
  assert.equal(flowerInspectionDistanceFloor(group),['eupatorieaeReferences','muhlenbergiaPanicles','tallEupatorieae'].includes(architecture)?.045:.14);
  const doc=fixture();doc.view.camera=pose;assert.deepEqual(validateDocument(clone(doc)).view.camera,pose,'macro inspection remains exportable and reloadable');controls.minDistance=.12;restoreCameraPose(camera,controls,pose);assert.ok(camera.position.distanceTo(new Vector3(...pose.position))<1e-9,'restoring a macro camera preserves its saved distance even before selecting a plant');
  camera.updateMatrixWorld();const projected=target.clone().project(camera);assert.ok(Math.abs(projected.x)<1e-8&&Math.abs(projected.y)<1e-8);assert.ok(projected.z>-1&&projected.z<1);
 }
});

test('saved macro cameras preserve renderable close views and reject invalid viewpoints',()=>{
 const doc=fixture(),target=[-1,.4,1],camera=new PerspectiveCamera(40,.9,.01,650),controls=new OrbitControls(camera,null);
 for(const distance of [.012,.0154,.04,.12]){
  const pose={position:[-1,.4,1+distance],target};
  doc.view.camera=pose;
  assert.deepEqual(validateDocument(clone(doc)).view.camera,pose);
  controls.minDistance=.12;
  restoreCameraPose(camera,controls,pose);
  assert.ok(camera.position.distanceTo(new Vector3(...pose.position))<1e-9);
  assert.deepEqual(controls.target.toArray(),target);
 }
 for(const position of [[-1,.4,1],[-1,.4,1.0119],[-1,.099,1.1],[501,.4,1],[-1,NaN,1.1],Array(3)]){
  doc.view.camera={position,target};
  assert.throws(()=>validateDocument(doc));
 }
});

test('Rheum minimum flowering years use planting age without inventing annual size growth or existing plant age',()=>{
 const p={...makePlant('p-b35599393990',51299,2,2),height:1.8,spread:1.5,leafHeight:1,start:5},before=clone(p);
 for(const [year,month,expected]of [[0,6,false],[1,6,false],[2,5,false],[2,6,true],[3,5,true]]){const s=stateAt(p,view(year,month));assert.equal(s.bloom,expected,year+'/'+month);assert.equal(s.height,1.8);assert.equal(s.spread,1.5);assert.equal(s.leafHeight,1);}
 assert.equal(stateAt({...p,role:'existing'},view(0,6)).bloom,true);assert.equal(stateAt(p,view(0,6,true)).bloom,true);assert.equal(stateAt({...p,kind:'p-e4c7675f584d'},view(0,6)).bloom,true);assert.equal(stateAt({...p,start:6},view(0,6)).present,false);assert.deepEqual(p,before);
});

test('Rodgersia establishment lower bound also gates retained calyces while preserving unknown existing ages',()=>{
 for(const kind of ['p-9f0c01d739d3','p-7be9169bb024']){
  const p={...makePlant(kind,51499,2,2),height:.8,spread:1.2,leafHeight:.45,start:5},before=clone(p);
  for(const [year,month,eligible,bloom]of [[0,6,false,false],[0,7,false,false],[1,5,false,false],[1,6,true,true],[1,7,true,false]]){const s=stateAt(p,view(year,month));assert.equal(s.reproductiveAgeEligible,eligible);assert.equal(s.bloom,bloom);assert.equal(s.height,.8);assert.equal(s.spread,1.2);assert.equal(s.leafHeight,.45);}
  for(const [q,v]of [[{...p,role:'existing'},view(0,6)],[p,view(0,6,true)]]){const s=stateAt(q,v);assert.equal(s.bloom,true);assert.equal(s.reproductiveAgeEligible,true);}assert.deepEqual(p,before);
 }
 const unknown=makePlant('p-1880c67c191a',51498,2,2);assert.equal(stateAt(unknown,view(0,6)).reproductiveAgeEligible,undefined);assert.equal(stateAt(unknown,view(0,6)).bloom,true);
});
