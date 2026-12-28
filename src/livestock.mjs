import * as T from 'three'
import {flock} from './flock.mjs'

// Bake the feathers, facial markings and hooves once. Only articulated sections
// move each frame. All animals of the same variety share each section's draw.
const cache=new Map(),fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.86})
const egg=new T.SphereGeometry(.5,12,8),small=new T.SphereGeometry(.5,8,5)
const cone=new T.ConeGeometry(.5,1,10),stick=new T.CylinderGeometry(.43,.5,1,8)
const snow=0xfff1d6,coal=0x25212a,scarlet=0xcc2d1a,ochre=0xe89b26
function shapes(style){
 if(cache.has(style))return cache.get(style)
 const groups={},obj=new T.Object3D(),v=new T.Vector3(),tint=new T.Color()
 function section(name){
  const position=[],normal=[],color=[]
  groups[name]={position,normal,color}
  return (c,x,y,z,w,h,d,rx=0,rz=0,ry=0,g=small)=>{
   obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
   const src=g.attributes
   tint.set(c)
   for(const i of g.index.array){
    const light=.85+.31*src.position.getY(i)
    v.fromBufferAttribute(src.position,i).applyMatrix4(obj.matrix)
    position.push(v.x,v.y,v.z)
    v.fromBufferAttribute(src.normal,i).divide(obj.scale).normalize().applyQuaternion(obj.quaternion)
    normal.push(v.x,v.y,v.z)
    color.push(tint.r*light,tint.g*light,tint.b*light)
   }
  }
 }
 const body=section('body'),head=section('head'),tail=section('tail'),leg=section('leg')
 if(style==='brown'||style==='dairy'){
  const dairy=style==='dairy',coat=dairy?snow:0xad6136,patch=dairy?0x302d30:0x783a26
  body(coat,0,1.27,0,1.25,1.36,2.53,0,0,0,egg)
  body(coat,0,1.33,-.71,1.135,1.314,1.284,0,0,0,egg)
  body(0xe5ad93,0,.715,-.62,.685,.52,.761)
  for(const s of [-1,1]){
   body(patch,s*.47,1.399,-.539,.326,.913,.852,.27)
   body(patch,s*.54,1.308,.264,.195,.614,.548,-.42)
   body(patch,s*.37,1.598,.728,.293,.468,.56)
   body(coat,s*.331,1.084,-.812,.491,.916,.681)
   head(patch,s*.408,.39,.762,.455,.149,.234,0,s*.27)
   head(0xffd88b,s*.227,.56,.715,.154,.354,.139,0,-s*.406,0,cone)
   head(0x151118,s*.308,.264,.984,.09,.122,.091)
   head(snow,s*.33,.288,1.017,.035,.032,.032)
   head(coal,s*.131,-.023,1.38,.074,.051,.047)
  }
  head(coat,0,.126,.321,.768,.876,1.157,-.28,0,0,egg)
  head(patch,0,.239,.868,.741,.762,.79,.33,0,0,egg)
  head(snow,0,.317,1.141,.257,.58,.263,.414)
  head(0xe6ac94,0,-.058,1.189,.633,.397,.449,.19,0,0,egg)
  head(0x693b26,0,.146,.412,.825,.189,.85,-.277,0,0,stick)
  head(0xcf942e,0,-.287,.503,.196,.223,.211)
  tail(coat,0,-.481,-.092,.09,1.048,.097,.18,0,0,stick)
  tail(patch,0,-1.071,-.201,.19,.389,.204,.225)
  leg(coat,0,.693,0,.321,.817,.355)
  leg(coat,0,.383,0,.213,.579,.239,0,0,0,stick)
  leg(coal,0,.119,.039,.241,.215,.318)
 }else{
  const chick=style==='chick',cock=style==='rooster',white=style==='white'
  const coat=chick?0xffdc6d:cock?0x953113:white?snow:0xba5122
  const wing=chick?0xf7b839:cock?0x274f4f:white?0xead6b5:0x873717
  const hackle=chick?0xffed9f:white?0xfff9ec:0xf69529
  body(coat,0,.583,0,.714,.71,1.01,.11,0,0,egg)
  body(coat,0,.628,.213,.641,.697,.631,0,0,0,egg)
  for(const s of [-1,1]){
   const flap=section(s>0?'right':'left')
   flap(wing,0,-.093,-.056,.206,.416,.746,-.27,0,0,egg)
   for(let i=0;i<5;i++)
    flap(i%2?wing:coat,s*.064,-.116+i*.043,-.203-i*.041,.103,.096,.515,-.44+i*.063)
   head(coal,s*.202,.433,.29,.076,.087,.084)
   head(0xffffff,s*.222,.453,.318,.024,.026,.026)
   if(!chick)head(scarlet,s*.084,.274,.341,.113,.175,.089,-.22)
  }
  head(hackle,0,.185,.098,.472,.636,.46,.43,0,0,egg)
  head(hackle,0,.417,.236,.453,.443,.468,0,0,0,egg)
  head(ochre,0,.379,.529,.179,.212,.168,Math.PI/2+.116,0,0,cone)
  if(!chick)for(let i=0;i<4;i++)head(scarlet,0,.626+.037*Math.sin(i),.097+i*.084,.113,cock?.257:.139,.151,-.13)
  for(let i=-2;i<=2;i++){
   tail(cock?(i%2?0x1e4248:0x182e40):i%2?wing:coat,.069*i,.127,-.128,.13,.201,cock?.79:.489,.984-.11*Math.abs(i),0,i*.138,egg)
   if(cock)tail(0x245356,.065*i,.28,-.38,.089,.132,.492,-.346,0,i*.22)
  }
  leg(ochre,0,.194,0,.058,.324,.062,-.115,0,0,stick)
  for(let i=-1;i<=1;i++)leg(ochre,i*.041,.036,.069,.039,.046,.188,0,0,i*.433)
 }
 const result={}
 for(const [name,attrs] of Object.entries(groups)){
  const geo=new T.BufferGeometry()
  for(const [k,values] of Object.entries(attrs))geo.setAttribute(k,new T.Float32BufferAttribute(values,3))
  result[name]=geo
 }
 cache.set(style,result)
 return result
}
const kernel=new T.IcosahedronGeometry(.036,0)
const grains=new T.MeshStandardMaterial({color:0xffca54})
const hay=new T.MeshStandardMaterial({color:0xcdd453})
export function animalYard(b){
 const big=b.id==='cow',model=new T.Group(),sim=flock(b.id,1931+b.x*293+b.z*17)
 model.name=big?'Grazing herd':'Poultry run'
 const batches={},base=new T.Object3D(),pose=new T.Object3D(),matrix=new T.Matrix4()
 for(const style of new Set(sim.stock.map(a=>a.style))){
  const n=sim.stock.filter(a=>a.style===style).length,parts=batches[style]={}
  for(const [name,g] of Object.entries(shapes(style))){
   const m=new T.InstancedMesh(g,fur,n*(name==='leg'?(big?4:2):1))
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=m.receiveShadow=true
   // Use the whole pen: instance transforms keep changing after the first draw.
   m.boundingSphere=new T.Sphere(new T.Vector3(0,1,big?6:3.2),big?17:8.5)
   model.add(m);parts[name]=m
  }
 }
 const scatter=new T.InstancedMesh(kernel,big?hay:grains,big?288:96)
 for(let i=0;i<scatter.count;i++){
  const d=(big?.716:.258)*Math.sqrt(i%96),a=(i%96)*2.4+(big?.024*Math.floor(i/96):0)
  pose.position.set(d*Math.cos(a),.045,(big?5.85:3.26)+d*Math.sin(a)*.59)
  pose.rotation.y=i*1.85;pose.scale.set(big?6:1,big?1.5:1,1);pose.updateMatrix()
  scatter.setMatrixAt(i,pose.matrix)
 }
 scatter.visible=false;model.add(scatter)
 function put(m,x,y,z,rx=0,ry=0,rz=0){
  pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.setScalar(1);pose.updateMatrix()
  m.setMatrixAt(m.count++,matrix.multiplyMatrices(base.matrix,pose.matrix))
 }
 function draw(){
  scatter.visible=sim.feeding>0
  for(const parts of Object.values(batches))for(const m of Object.values(parts))m.count=0
  for(const a of sim.stock){
   const parts=batches[a.style],t=sim.time+a.phase
   const cycle=a.step,weight=a.gait
   const hop=Math.abs(Math.sin(cycle))*weight*(big?.034:.046)
   base.position.set(a.x,0,a.z);base.rotation.y=a.angle;base.scale.setScalar(a.size);base.updateMatrix()
   put(parts.body,0,hop,0,0,0,.042*Math.sin(cycle)*weight)
   if(big){
    put(parts.head,0,1.31+hop,.738,.041*Math.sin(t*2)+a.neck*1.13,.13*Math.sin(t*1.3))
    put(parts.tail,0,1.695,-1.196,.052,0,.44*Math.sin(t*2.4))
   }else{
    const peck=Math.pow(.5+.5*Math.sin(t*8.2),2)
    put(parts.head,0,.683+hop,.242+.064*weight*Math.sin(cycle*2),
     .084*weight*Math.cos(cycle*2)+a.neck*(.49+1.31*peck),.201*Math.sin(t*2.2))
    put(parts.tail,0,.724+hop,-.344,.103*Math.sin(t*3.43),.084*Math.cos(t*2))
    const flutter=.087+.065*weight+.744*Math.pow(Math.max(0,Math.sin(t*1.31)),18)*Math.abs(Math.sin(t*14))
    for(const side of [-1,1])put(side===1?parts.right:parts.left,.305*side,.731+hop,.04,0,0,side*flutter)
   }
   for(const side of [-1,1])for(let k=0;k<(big?2:1);k++){
    const phase=cycle+(side<0?Math.PI:0)+k*Math.PI*.59
    const lift=Math.max(0,Math.cos(phase))*weight
    put(parts.leg,side*(big?.332:.129),lift*(big?.129:.098),
     (big?(k?-.794:.691):0)+weight*(big?.299:.138)*Math.sin(phase),-weight*Math.sin(phase)*(big?.312:.351))
   }
  }
  for(const parts of Object.values(batches))for(const m of Object.values(parts))m.instanceMatrix.needsUpdate=true
 }
 draw()
 return {model,sim,advance(dt){sim.advance(dt);draw()},feed(){sim.feed();draw()},
  dispose(){model.removeFromParent();for(const m of model.children)m.dispose()}}
}
