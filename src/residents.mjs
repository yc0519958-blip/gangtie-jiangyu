import * as T from 'three'
import {point,key} from './town.mjs'

// The four junctions of each pavement form a walkable graph independent of vehicle lanes.
export function pavements(town,net){
 const nodes=[],corners=new Map(),doors=new Map()
 function node(x,z){const p={x,z,edges:[]};nodes.push(p);return p}
 function edge(a,b,extra=0){
  const weight=Math.hypot(a.x-b.x,a.z-b.z)+extra
  a.edges.push([b,weight]);b.edges.push([a,weight])
 }
 const corner=(r,i,j)=>corners.get(r)[(i>0?1:0)+(j>0?2:0)]
 for(const road of net.roads.keys()){
  const p=point(road.x,road.z),arr=[]
  for(let j of [-1,1])for(let i of [-1,1])arr.push(node(p.x+4.92*i,p.z+4.92*j))
  corners.set(road,arr)
 }
 for(const road of net.roads.keys()){
  const next=(x,z)=>net.tiles.get(key(road.x+x,road.z+z))
  const p=point(road.x,road.z)
  for(let i of [-1,1]){
   for(let j of [-1,1]){
    const r=next(1,0),s=next(0,1)
    if(i===1&&corners.has(r))edge(corner(road,i,j),corner(r,-1,j))
    if(j===1&&corners.has(s))edge(corner(road,i,j),corner(s,i,-1))
   }
   function connect(dx,dz,a,b){
    const land=next(dx,dz),middle=node(p.x+dx*4.92,p.z+dz*4.92)
    const crossing=corners.has(land)?7:0
    edge(a,middle,crossing);edge(middle,b,crossing)
    if(!land||land.id==='road')return
    const priority=dx*[0,-1,0,1][land.rot]+dz*[-1,0,1,0][land.rot]
    if((doors.get(land)?.priority??-2)>=priority)return
    const entry=node(p.x+dx*7.72,p.z+dz*7.72)
    edge(middle,entry);doors.set(land,{entry,priority})
   }
   connect(i,0,corner(road,i,-1),corner(road,i,1))
   connect(0,i,corner(road,-1,i),corner(road,1,i))
  }
 }
 const fields=new Map()
 function route(home,destination){
  const entry=doors.get(home)?.entry,end=doors.get(destination)?.entry
  if(!entry||!end||end===entry)return []
  if(!fields.has(home)){
   const dist=new Map([[entry,0]]),prev=new Map(),queue=[entry]
   for(let i=0;i<queue.length;i++){
    const u=queue[i]
    for(const [v,c] of u.edges){
     const d=dist.get(u)+c
     if(d>=(dist.get(v)??Infinity))continue
     dist.set(v,d);prev.set(v,u);queue.push(v)
    }
   }
   fields.set(home,prev)
  }
  const prev=fields.get(home),path=[]
  for(let p=end;p;p=prev.get(p))path.push({x:p.x,z:p.z})
  return path.length>1?path.reverse():[]
 }
 return {doors,route}
}

export function advance(path,distance,offset=0){
 let i=1
 while(i<path.length-1&&distance>path[i].at)i++
 const a=path[i-1],b=path[i],u=(distance-a.at)/(b.at-a.at)
 const dx=b.x-a.x,dz=b.z-a.z,theta=Math.atan2(dx,dz)
 const sway=offset*Math.min(1,distance/2,(path.at(-1).at-distance)/2)
 let heading=theta
 const transition=Math.min(1.12,(b.at-a.at)*.3)
 if(i<path.length-1&&b.at-distance<transition){
  const c=path[i+1],rotation=Math.atan2(c.x-b.x,c.z-b.z)-theta
  heading+=Math.atan2(Math.sin(rotation),Math.cos(rotation))*(1-(b.at-distance)/transition)*.5
 }else if(i>1&&distance-a.at<transition){
  const c=path[i-2],rotation=Math.atan2(a.x-c.x,a.z-c.z)-theta
  heading+=Math.atan2(Math.sin(rotation),Math.cos(rotation))*(1-(distance-a.at)/transition)*.5
 }
 return {x:a.x+dx*u+Math.cos(heading)*sway,z:a.z+dz*u-Math.sin(heading)*sway,theta:heading}
}

export function journeys(town,net,inactive){
 const {doors,route}=pavements(town,net)
 const lots=[...doors.keys()].filter(b=>!inactive.has(b))
 const homes=lots.filter(b=>['home','flat'].includes(b.id))
 const market=lots.filter(b=>['market','bakery','garden','tailor'].includes(b.id))
 const work=lots.filter(b=>!homes.includes(b)&&!market.includes(b))
 const paths=[]
 if(!homes.length||(!market.length&&!work.length))return paths
 for(let i=0;i<96;i++){
  const house=homes[(i*17+Math.floor(i/4))%homes.length]
  const places=market.length&&(i%3!==0||!work.length)?market:work
  const end=places[(i*7+Math.floor(i/3))%places.length]
  const path=route(house,end)
  if(path.length<2)continue
  path[0].at=0
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j]
   b.at=a.at+Math.hypot(b.x-a.x,b.z-a.z)
  }
  paths.push({path,work:places===work,house,end})
 }
 return paths
}

// Articulated residents. One instanced draw per part, with clothing and hat variants.
export function streetLife(group){
 const meshes=[],agent=new T.Object3D(),pose=new T.Object3D(),matrix=new T.Matrix4(),tint=new T.Color()
 const sphere=new T.SphereGeometry(.5,9,7),drum=new T.CylinderGeometry(.5,.5,1,10)
 const taper=(a,b)=>new T.CylinderGeometry(a,b,1,12)
 const cloth=new T.MeshStandardMaterial({roughness:.91})
 function batch(geo,count=1){
  const mesh=new T.InstancedMesh(geo,cloth,96*count)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0
  mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;meshes.push(mesh);group.add(mesh)
  return mesh
 }
 const head=batch(sphere,4),skinDetails=batch(sphere,4),face=batch(sphere,4),coat=batch(taper(.56,.41)),skirt=batch(taper(.256,.56)),arm=batch(drum,4),leg=batch(drum,4),shoe=batch(sphere,2)
 const hat=batch(drum,2),extras=batch(new T.BoxGeometry(),5),basket=batch(taper(.55,.42)),band=batch(drum,2)
 const skins=[0xe9b289,0xc58b62,0x8f5533,0xe5ab79,0xc58d6b],jackets=[0x303845,0x81442e,0x455f64,0x22384e,0x623b2c,0x383b30]
 const dresses=[0xac3933,0x416f6c,0x895332,0x946435,0x5a4060,0x2b6180]
 const black=0x221e1c,paper=0xf4e2c2
 let routes=[],stamp=0
 const walkers=[]
 function put(batch,x,y,z,w,h,d,c,rx=0,rz=0){
  pose.position.set(x,y,z);pose.rotation.set(rx,0,rz);pose.scale.set(w,h,d);pose.updateMatrix()
  matrix.multiplyMatrices(agent.matrix,pose.matrix)
  batch.setMatrixAt(batch.count,matrix);batch.setColorAt(batch.count++,tint.set(c))
 }
 function resident(r,i,t){
  const path=r.path,len=path.at(-1).at,speed=1.25+(i*37%13)*.054
  const period=len/speed+1.81,u=(t+(.1681*i+.137*i*i+.2981)%1*period*2)%(period*2)
  const dir=u>=period?-1:1,walk=Math.min(len,(u%period)*speed),dist=dir>0?walk:len-walk
  const {x,z,theta}=advance(path,dist,dir*(.24+(i*17%7)*.088))
  const stride=walk*Math.PI/.724+i,amp=walk<len?1:0
  const bob=Math.abs(Math.sin(stride))*.045*amp
  walkers.push({x,z})
  const woman=i%5===1||i%7===2,suit=woman?dresses[(i+Math.floor(i/6))%6]:jackets[(i+Math.floor(i/3))%6],worker=r.work||i%4===0
  const skin=skins[i%5],h=1.04+(i*11%13)*.012
  agent.position.set(x,.293,z);agent.scale.setScalar(h)
  const waiting=Math.max(0,u%period-len/speed)
  agent.rotation.y=theta+(dir<0?Math.PI:0)+Math.PI*Math.min(1,Math.max(0,waiting-1.21)/.6)
  agent.updateMatrix()
  const hips=.89+bob
  if(woman)put(skirt,0,.598+bob, .018,.718,.893,.688,suit,.068*amp*Math.sin(stride))
  put(coat,0,hips+.329,0,.44,.632,.34,worker?0xe1c89e:suit,.055)
  put(band,0,hips+.125,0,.398,.068,.33,black)
  put(extras,0,hips+.364,.163,.224,.459,.063,worker?0x715446:paper)
  put(extras,0,hips+.562,.212,.099,.126,.04,worker?0x993a28:black)
  if(worker)for(const s of [-1,1])put(extras,s*.109,hips+.478,.161,.046,.338,.072,0x4a352a,0,s*-.123)
  put(head,0,hips+.804,.038,.321,.394,.344,skin)
  put(head,0,hips+.877,-.024,.342,.313,.339,i%2?0x473123:0x6e4125)
  put(head,0,hips+.796,.201,.072,.1,.078,skin)
  if(woman)put(head,0,hips+.763,-.162,.233,.195,.161,0x623d26)
  const hatColor=woman?(i%2?0xeaca82:suit):worker?(i%2?0x68432c:0x837862):0x282328
  put(hat,0,hips+.936,.034,woman?.67:worker?.494:.478,.043,woman?.646:.474,hatColor)
  put(hat,0,hips+1.011,.02,.365,worker||woman?.15:.263,.389,hatColor)
  put(band,0,hips+.987,.023,.371,.057,.404,woman?suit:0x4b3124)
  for(const s of [-1,1]){
   put(face,s*.068,hips+.827,.19,.046,.044,.023,black)
   put(face,s*.052,hips+.737,.199,.104,.027,.021,!woman&&i%2?black:0x94452d)
   put(skinDetails,s*.152,hips+.786,.028,.068,.105,.074,skin)
   const phase=stride+(s===1?0:Math.PI),swing=Math.sin(phase)*.565*amp
   const thigh=swing-.104*amp,knee=thigh+amp*(.12+.71*Math.max(0,-Math.cos(phase)))
   const kY=hips-.408*Math.cos(thigh),kZ=-.408*Math.sin(thigh)
   const footY=kY-.409*Math.cos(knee),footZ=kZ-.409*Math.sin(knee)
   if(!woman)put(leg,s*.109,(hips+kY)*.5,kZ*.5,.183,.46,.199,black,thigh)
   put(leg,s*.109,(kY+footY)*.5,(kZ+footZ)*.5,.142,.441,.154,black,knee)
   put(shoe,s*.109,footY,.053+footZ,.164,.137,.327,black)
   const carry=woman&&s===1,upper=carry?-.15:-swing*.81,lower=carry?-1.3:upper-.32
   const y=hips+.555,elbow=y-.309*Math.cos(upper),ez=-.309*Math.sin(upper)
   const hand=elbow-.306*Math.cos(lower),hz=ez-.306*Math.sin(lower)
   put(arm,s*.265,(elbow+y)/2,ez/2,.143,.366,.159,worker?paper:suit,upper)
   put(arm,s*.265,(hand+elbow)/2,(hz+ez)/2,.112,.343,.128,worker?skin:suit,lower)
   put(skinDetails,s*.265,hand-.051,hz,.132,.159,.129,skin)
   if(carry)put(basket,s*.316,hand-.162,hz,.332,.262,.361,0xb67f3d)
  }
 }
 function animate(t,pop,visible){
  const count=visible?Math.min(routes.length,Math.floor(12+pop*.294)):0
  walkers.length=0
  for(const m of meshes)m.count=0
  for(let i=0;i<count;i++)resident(routes[i],i,t)
  for(const m of meshes)if(m.count){
   m.instanceMatrix.needsUpdate=true
   if(stamp!==count)m.instanceColor.needsUpdate=true
  }
  stamp=count
 }
 function rebuild(town,net,reason){routes=journeys(town,net,reason);stamp=0}
 return {animate,rebuild,walkers}
}
