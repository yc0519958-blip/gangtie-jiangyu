import * as T from 'three'
import {N,M,X,Z,step,heights,banks,biome,distRoad,ix,noise,hill,rng,ramp,cross,river,reserved} from './region.mjs'

// Intersecting rock beds. Profile, grain direction and broken edges repeat
// within one outcrop, while the normal of the hillside controls its bearing.
function outcrop(seed) {
 const random=rng(7689+seed*7731),n=9
 const rim=[],rings=[],p=[],ao=[]
 const tilt=(random()-.5)*.59
 for(let i=0;i<n;i++){
  const a=(i+.21*random())*Math.PI*2/n
  const radius=.84+random()*.26
  rim.push([Math.cos(a)*radius,Math.sin(a)*radius,(random()-.5)*.21])
 }
 for(const [y,r] of [[-.88,1.12],[-.19,1],[.04,.95],[.07,.88],[.115,.91],[.33,.76],[.48,.45]]){
  rings.push(rim.map(([x,z,j])=>[
   x*(r+.084*random())+y*.16,
   y+tilt*x+j+random()*.031,
   z*(r+.087*random())-y*.18
  ]))
 }
 function tri(a,b,c,light){
  for(let v of [a,b,c]){p.push(...v);ao.push(light*(.49+.55*ramp(-.31,.36,v[1])))}
 }
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
  let k=(i+1)%n,a=rings[j-1],b=rings[j],m=j===4?.77:.87+.19*random()
  tri(a[i],b[i],b[k],m);tri(a[i],b[k],a[k],m)
 }
 const cap=rings.at(-1)
 for(let i=0;i<n;i++)tri(cap[i],[.04,.51,-.03],cap[(i+1)%n],1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('crevice',new T.Float32BufferAttribute(ao,1))
 g.computeVertexNormals()
 return g
}
function stratum(maps){
 const m=new T.MeshLambertMaterial({map:maps.cragD.value})
 m.onBeforeCompile=s=>{
  const link='varying vec3 bedPoint; varying float cavity;\n'
  s.vertexShader='attribute float crevice; '+link+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbedPoint=(instanceMatrix*vec4(position,1.)).xyz;cavity=crevice;')
  s.fragmentShader=link+s.fragmentShader.replace('#include <map_fragment>',`
   vec3 face=normalize(cross(dFdx(bedPoint),dFdy(bedPoint)));
   vec3 w=pow(abs(face),vec3(4.));w/=dot(w,vec3(1.));
   vec3 uvw=bedPoint/18.;
   vec3 veins=(texture2D(map,uvw.zy).rgb*w.x+texture2D(map,uvw.xz).rgb*w.y+texture2D(map,uvw.xy).rgb*w.z)/vec3(.51,.41,.32);
   float grain=texture2D(map,uvw.xy*3.9+uvw.z*.72).g;
   float talus=smoothstep(.35,.89,face.y+grain-.45);
   float frost=smoothstep(78.,122.,bedPoint.y+max(0.,-bedPoint.z-780.)*.18+23.*grain);
   vec3 rock=pow(clamp(veins,vec3(.18),vec3(1.8)),vec3(1.76))*(.62+.83*grain)*cavity;
   diffuseColor.rgb=mix(rock,vec3(3.6,4.2,4.75)*(.65+grain),talus*frost*.62*smoothstep(.24,.66,grain));
  `)
 }
 return m
}

export function escarpments(scene,maps){
 const random=rng(273147),groups=[[],[],[],[],[],[]]
 for(let row=18;row<M-18;row+=3)for(let col=18;col<N-18;col+=3){
  const k=col+row*N
  if(heights[k]<17||distRoad[k]<24||banks[k]<18)continue
  const x=col*step-X+(random()-.5)*10,z=row*step-Z+(random()-.5)*10
  const dx=(heights[k+1]-heights[k-1])/7,dz=(heights[k+N]-heights[k-N])/7
  const grade=Math.hypot(dx,dz)
  if(grade<.63||random()>.41*noise(x/69,z/74)+.056)continue
  const a=Math.atan2(dx,dz),w=3+random()*6
  const tint=biome[k]>.45?0xa56645:biome[k]<-.48?0x6a6967:0x706c63
  for(let j=0;j<3;j++){
   let span=j?w*(.25+random()*.57):w
   let tx=x+Math.cos(a)*(j===1?w:-j*w*.59),tz=z-Math.sin(a)*(j===1?w:-j*w*.59)
   let alt=hill(tx,tz),m=ix(tx,tz)
   if(alt<14||distRoad[m]<18||banks[m]<13)continue
   let height=span*(.96+Math.min(1.48,grade)*.77)
   groups[Math.floor(random()*4)].push([tx,alt-height*.218,tz,span,height,span*(.42+.42*random()),a+random()*.53-.26,tint,.76+random()*.34])
  }
 }
 // Patches of coarse gravel and angular boulders at the high water line.
 for(let k=N;k<heights.length-N;k++){
  if(banks[k]<-1.8||banks[k]>5||distRoad[k]<12)continue
  const x=(k%N)*step-X,z=Math.floor(k/N)*step-Z
  if(reserved(x,z)||(Math.abs(cross(z)-z)<13&&Math.abs(x-river(cross(z)))<50))continue
  let density=ramp(.36,.79,noise(x/24,z/22))
  if(random()>density*.62)continue
  const size=.76+random()*1.72
  for(let i=0;i<4;i++){
   const u=x+(random()-.5)*6,v=z+(random()-.5)*6,h=hill(u,v),d=i===0?size:size*(.14+.41*random())
   if(h< -2.34-d*.28||distRoad[ix(u,v)]<10)continue
   groups[4+i%2].push([u,h-.065,v,d,d*(.62+random()),d*.73,random()*6.28,biome[k]>.55?0x9e7152:0x736f67,.53+random()*.62])
  }
 }
 const material=stratum(maps),obj=new T.Group()
 const matrix=new T.Matrix4(),vec=new T.Vector3(),tint=new T.Color()
 for(let i=0;i<groups.length;i++){
  const g=outcrop(i),chunks=new Map()
  for(let row of groups[i]){
   const key=Math.floor(row[0]/420)+32*Math.floor(row[2]/420)
   if(!chunks.has(key))chunks.set(key,[])
   chunks.get(key).push(row)
  }
  for(const batch of chunks.values()){
   const mesh=new T.InstancedMesh(g,material,batch.length)
   mesh.castShadow=mesh.receiveShadow=true
   batch.forEach(([x,y,z,w,h,d,a,col,lum],j)=>{
    mesh.setMatrixAt(j,matrix.makeRotationY(a).scale(vec.set(w,h,d)).setPosition(x,y,z))
    mesh.setColorAt(j,tint.setHex(col).multiplyScalar(lum))
   })
   mesh.computeBoundingSphere()
   obj.add(mesh)
  }
 }
 scene.add(obj)
 return obj
}
