import * as T from 'three'

// Four different sprays share an atlas. The clear margins keep the mip levels
// from picking up adjacent leaves. The bottom left texel is solid bark.
function sprays(random){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const g=canvas.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,2016,32,32)
 for(let k=0;k<4;k++){
  g.save()
  g.translate(k%2*1024+512,Math.floor(k/2)*1024+950)
  function twig(x,y,a,len,n){
   const X=x+len*Math.sin(a),Y=y-len*Math.cos(a)
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y)
   g.strokeStyle='#705038';g.lineWidth=1+n*n*.52;g.stroke()
   if(n>0){
    for(const s of [-1,0,1])twig(X,Y,a*.78+s*(.43+random()*.55),len*(s?.56:.74)+random()*17,n-1)
   }
   if(n<3)for(let i=0;i<11;i++){
    const t=random(),light=43+random()*24-n*6
    g.save();g.translate(x+t*(X-x),y+t*(Y-y))
    g.rotate(a+(i%2?1:-1)*(.44+random()*1.63))
    const h=22+random()*32,w=h*(.27+random()*.24)
    g.fillStyle='hsl('+(61+random()*38)+',34%,'+light+'%)'
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,0,-w,-h*.7,0,-h)
    g.bezierCurveTo(w,-h*.69,w,-h*.26,0,0);g.fill()
    g.strokeStyle="rgba(235,255,176,.47)";g.lineWidth=1.7;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*.86);g.stroke();g.restore()
   }
  }
  twig(0,0,0,109,5)
  g.restore()
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function boulevard(){
 let seed=7529
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const material=new T.MeshLambertMaterial({map:sprays(r),vertexColors:true,alphaTest:.36,side:T.DoubleSide})
 // Orient both sides of a leaf toward the exterior of its crown.
 material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
 '#include <normal_fragment_begin>\nnormal *= faceDirection;')}
 const V=T.Vector3,up=new V(0,1,0)
 return [0,1,2].map(type=>{
  const p=[],n=[],uv=[],color=[],idx=[]
  function vertex(v,normal,c,u=.007,t=.007){
   p.push(...v.toArray());n.push(...normal.toArray());color.push(...c.toArray());uv.push(u,t)
  }
  function branch(a,b,w,end){
   const axis=b.clone().sub(a).normalize(),q=new T.Quaternion().setFromUnitVectors(up,axis)
   for(let i=0;i<=7;i++){
    const angle=i*Math.PI*2/7,d=new V(Math.sin(angle),0,Math.cos(angle)).applyQuaternion(q)
    const c=new T.Color(0x654633).multiplyScalar(.65+r()*.51)
    const j=p.length/3
    vertex(a.clone().addScaledVector(d,w),d,c)
    vertex(b.clone().addScaledVector(d,end),d,c)
    if(i)idx.push(j-2,j,j-1,j,j+1,j-1)
   }
  }
  const thin=type===1,tip=new V(.04,.91,-.026)
  for(let k=0;k<5;k++){
   const a=2.4*k
   branch(new V(0,.17,0),new V(Math.sin(a)*.088,.002,Math.cos(a)*.088),.024,.009)
  }
  branch(new V(),tip,.037,.005)
  for(let i=0;i<26;i++){
   const a=i*2.4+r()*.64,t=i/26,y=.243+.55*t
   const axis=new V(Math.sin(a),0,Math.cos(a))
   const length=(thin?.121:.233)*(.64+.42*Math.sin(t*4))*(.66+.69*r())
   const base=tip.clone().multiplyScalar(y/.91)
   const mid=base.clone().addScaledVector(axis,length*.57).add(new V(0,.104,0))
   const end=base.clone().addScaledVector(axis,length).add(new V(0,.132+.079*r(),0))
   const fork=mid.clone().add(new V(Math.cos(a)*.076,.089,-Math.sin(a)*.076))
   branch(mid,fork,.008,.002)
   branch(base,mid,.014,.009);branch(mid,end,.009,.002)
   for(let k=0;k<7;k++){
    const yaw=a+k*2.4,pitch=.22+r()*1.6
    const right=new V(Math.cos(yaw),0,-Math.sin(yaw))
    const rise=new V(Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch))
    const width=(thin?.247:.341)*(.73+r()*.55),atlas=(i+k)%4
    const j=p.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     const pos=mid.clone().lerp(k<2?fork:end,.61+.45*r()).addScaledVector(right,(u-.5)*width*1.54).addScaledVector(rise,(v-.19)*width)
     const normal=pos.clone().sub(mid).addScaledVector(axis,.09).addScaledVector(up,.24).normalize()
     const c=new T.Color([0xd5db9e,0x98bf9e,0xffaf61][type]).multiplyScalar((.49+t*.72)*(v?1.36:.55))
     vertex(pos,normal,c,(atlas%2+u)*.5,(Math.floor(atlas/2)+v)*.5)
    }
    idx.push(j,j+1,j+2,j,j+2,j+3)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [key,arr] of Object.entries({position:p,normal:n,color,uv}))geo.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
  geo.setIndex(idx)
  return [geo,material]
 })
}
