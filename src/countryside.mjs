import {startTown,key,point} from './town.mjs'

// Continuous woodland independent of plot variants. Reserve access to roads
// and release exactly the planted cells when a player builds over a copse.
export function shelterbelt(net){
 let seed=50201
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const trees=[],cells=new Map()
 for(let j=0;j<4100;j++){
  const x=rand()*21-4.5,z=rand()*19-.5
  const u=Math.round(x),v=Math.round(z),height=3.2+rand()**.78*13.8,roll=rand()
  const density=Math.sin(x*1.12+Math.cos(z*.9))+Math.cos(z*1.38+x*.62)+.61*Math.sin(z*3.4-x*2)
  const inner=Math.hypot((x-4.8)/7.9,(z-5.8)/5.3)
  const h=height*(inner<1?.57:1)
  if(density<-.71+Math.max(0,1.38-inner)*1.66||net.tiles.has(key(u,v)))continue
  if(inner<1&&roll<.52||Math.abs(x)<.65&&z<1)continue
  const margin=h/44
  const clearance=(i,k)=>!net.tiles.has(key(Math.round(x+i),Math.round(z+k)))
  if(!clearance(-margin,0)||!clearance(margin,0)||!clearance(0,-margin)||!clearance(0,margin))continue
  const p=point(x,z),i=Math.floor(p.x/8),k=Math.floor(p.z/8)
  let overlap=false
  for(let a=i-1;a<=i+1;a++)for(let b=k-1;b<=k+1;b++){
   for(const [tx,tz,th] of cells.get(key(a,b))||[]){
    if((tx-p.x)**2+(tz-p.z)**2<(.176*(h+th)+.9)**2)overlap=true
   }
  }
  if(overlap)continue
  const tree=[p.x,p.z,h,roll]
  if(!cells.has(key(i,k)))cells.set(key(i,k),[])
  cells.get(key(i,k)).push(tree);trees.push(tree)
 }
 return trees
}

// Scenery tour only. Read through the same parcel validation as a save.
export function countryTown(){
 const town=startTown(),lots=town.plots=[]
 town.pop=665;town.staff={tech:22,eng:9}
 const put=(id,x,z,rot=0,lv=1)=>lots.push({id,x,z,rot,lv})
 for(let z=0;z<=12;z++){
  put('road',0,z)
  if([3,6,9,12].includes(z)){
   for(let x=-3;x<15;x++)if(x)put('road',x,z)
  }else if(z>3)for(const x of [5,10])put('road',x,z)
 }
 const rows=[
  [4,'home home garden flat','market home home bakery'],
  [5,'home home home home','flat garden flat home'],
  [7,'garden home home school','home home market home'],
  [8,'home home bakery home','flat home home garden'],
  [10,'home home home garden','home tailor loom home'],
  [11,'home home veg home','garden home home home']]
 for(const [z,left,right] of rows)for(const [x,row] of [[1,left],[6,right]])row.split(' ').forEach((id,j)=>{
  put(id,x+j,z,z%3===1?2:0,id==='home'&&(x+z+j)%4===1?2:1)
 })
 for(const [id,x,z] of [['hall',3,2],['water',1,2],['market',2,2],['depot',-1,2],['power',-3,2],
  ['power',-3,7],['water',-1,7],['cow',-3,4],['hen',-1,4],['wood',-1,5],['flax',-3,10],
  ['silo',-1,10],['wind',-1,8],['cow',11,7],['hen',13,8],['wind',13,7],['corn',11,10],
  ['wheat',13,10],['wheat',11,4],['corn',13,4],['wheat',6,1],['veg',5,2],['cow',8,1],
  ['wheat',11,1],['garden',10,2],['water',13,2],['veg',14,2],['wheat',-3,13],['corn',-1,13],
  ['hen',2,13],['cow',3,13],['wheat',6,13],['flax',8,13],['wind',10,13],['wheat',11,13]]){
  put(id,x,z,z%3===1?2:0,['power','water'].includes(id)?3:1)
  if(['wheat','corn','flax','veg'].includes(id))lots.at(-1).phase=3
 }
 return town
}
