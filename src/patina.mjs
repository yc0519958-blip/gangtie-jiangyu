import {soil} from './meadow.mjs'
import * as T from 'three'
import {surfacing} from './oldtown.mjs'

// Rasterize local geometry once per shared mesh. Two scales of filtered occupancy
// shade recesses under eaves, caps and footings, independent of camera angle.
function occlusion(geo){
 geo.computeBoundingBox()
 const lo=geo.boundingBox.min.clone().addScalar(-1.44),extent=geo.boundingBox.getSize(new T.Vector3()).addScalar(2.88)
 const [nx,ny,nz]=extent.toArray().map(n=>Math.ceil(n*3.4))
 const f=new T.Vector3(nx,ny,nz).divide(extent)
 const grid=new Uint8Array(nx*ny*nz),tmp=new Float32Array(grid.length)
 const p=geo.attributes.position,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<p.count;i+=3){
  if(geo.attributes.crop?.getX(i)>.5)continue
  a.fromBufferAttribute(p,i).sub(lo).multiply(f)
  b.fromBufferAttribute(p,i+1).sub(lo).multiply(f).sub(a)
  c.fromBufferAttribute(p,i+2).sub(lo).multiply(f).sub(a)
  const n=Math.ceil(b.length()*1.36)||1,m=Math.ceil(c.length()*1.36)||1
  for(let j=0;j<=n;j++)for(let k=0;k<=(1-j/n)*m;k++){
   const x=Math.floor(a.x+b.x*j/n+c.x*k/m),y=Math.floor(a.y+b.y*j/n+c.y*k/m),z=Math.floor(a.z+b.z*j/n+c.z*k/m)
   grid[x+nx*(y+ny*z)]=255
  }
 }
 function blur(src,dst,stride,len,r){
  for(let base=0;base<src.length;base+=len*stride)for(let i=base;i<base+stride;i++){
   let acc=0
   for(let j=-r;j<len;j++){
    if(j+r<len)acc+=src[i+(j+r)*stride]
    if(j>r)acc-=src[i+(j-r-1)*stride]
    if(j>=0)dst[i+j*stride]=acc/(2*r+1)
   }
  }
 }
 const broad=new Float32Array(grid.length)
 let shortAO
 for(let r of [1,3]){
  blur(grid,tmp,1,nx,r);blur(tmp,broad,nx,ny,r);blur(broad,tmp,nx*ny,nz,r)
  if(r===1)shortAO=tmp.slice()
 }
 for(let i=0;i<grid.length;i++)grid[i]=Math.min(255,tmp[i]*.94+shortAO[i]*.82)
 const volume=new T.Data3DTexture(grid,nx,ny,nz)
 volume.format=T.RedFormat;volume.minFilter=volume.magFilter=T.LinearFilter;volume.needsUpdate=true
 return {volume,lo,extent}
}

export function patina(geo){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
 const {volume,lo,extent}=occlusion(geo)
 m.onBeforeCompile=s=>{
  s.uniforms.hollows={value:volume};s.uniforms.lo={value:lo};s.uniforms.extent={value:extent}
  s.vertexShader='varying vec3 localP;varying vec3 localN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localP=position;localN=normal;')
  s.fragmentShader=`uniform highp sampler3D hollows;
   uniform vec3 lo,extent;
   varying vec3 localP,localN;
   `+s.fragmentShader
  surfacing(s);soil(s)
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec3 n=normalize(localN);
   vec3 P=(localP-lo+.33*n)/extent;
   float dirt=texture(hollows,P).r;
   float ao=1.-.76*smoothstep(.26,.98,dirt);
   float kind=facade.z;
   vec2 uv=facade.xy;
   float brushed=grain2(floor(uv*vec2(14.,2.)));
   float grain=grain2(floor(uv*39.));
   float mottling=grain2(floor(uv*5.));
   float stain=.85+.11*brushed+.18*grain+.085*mottling;
   float fade=1.-smoothstep(.0,.18,length(fwidth(uv)));
   diffuseColor.rgb*=mix(1.,stain,fade);
   if(kind>.5&&kind<2.){
    float soot=.8+.18*smoothstep(0.,1.4,localP.y-.2)+.08*brushed;
    diffuseColor.rgb*=soot;
   }
   if(kind>9.5&&kind<10.5){
    vec2 panel=uv*vec2(1.59,.52);
    vec2 seam=min(fract(panel),1.-fract(panel));
    float lines=1.-smoothstep(.01,.045,seam.x);
    float rim=smoothstep(.93,.98,fract(panel.x));
    float cap=1.-smoothstep(.01,.04,seam.y);
    diffuseColor.rgb*=mix(1.,(.87+.27*grain2(floor(panel))-.5*lines-.31*cap+.39*rim),fade);
    roughnessFactor=.51;
   }
   if(kind>6.5&&kind<7.5)roughnessFactor=.45;
   diffuseColor.rgb*=ao;
   if(kind>7.5&&kind<9.5){
    vec2 panel=uv/vec2(.6,.84);
    float v=grain2(floor(panel));
    vec2 seam=min(fract(panel),1.-fract(panel));
    float bars=smoothstep(.025,.059,min(seam.x,seam.y));
    diffuseColor.rgb*=mix(.18,.47+.6*v,bars)*(.8+.18*fract(panel.y));
    if(kind>8.5)totalEmissiveRadiance+=vec3(1.,.38,.065)*bars*(.34+v*.76)*ao;
    else totalEmissiveRadiance+=vec3(.064,.112,.166)*bars*(.43+.5*v)*ao;
    roughnessFactor=.23;
   }
   // Residential panes use local 0..1 coordinates. Draw drapes behind the
   // actual mullions and a sky reflection that moves with the camera.
   if(kind>11.5){
    vec2 frame=min(uv,1.-uv);
    float edge=smoothstep(0.,.105,min(frame.x,frame.y));
    float curtain=1.-smoothstep(.095,.129,frame.x-.127*pow(abs(uv.y-.36)*1.5,2.));
    float weave=.5+.5*cos(uv.x*90.+uv.y*2.);
    vec3 drape=vec3(.91,.72,.49)*(.34+.48*weave);
    vec3 view=normalize(vViewPosition);
    vec3 reflected=inverseTransformDirection(reflect(-view,normalize(vNormal)),viewMatrix);
    float sky=smoothstep(-.91,.28,reflected.y+uv.y*.56);
    float streak=smoothstep(.92,.99,sin(uv.x*8.+uv.y*4.+reflected.x*3.));
    vec3 outside=mix(vec3(.012,.035,.043),vec3(.17,.31,.405),sky);
    outside+=vec3(.082,.102,.114)*streak;
    float trim=1.-smoothstep(.008,.022,abs(uv.y-.335));
    if(kind>12.5){
     vec3 light=vec3(1.,.46,.106)*(.36+.88*uv.y+.26*edge);
     totalEmissiveRadiance+=mix(light,drape*1.33,curtain)*(.44+.53*ao)*(.54+.46*edge)*(1.-.7*trim);
    }else{
     totalEmissiveRadiance+=mix(outside,drape*.42,curtain)*(.43+.57*edge)*ao*(1.-.49*trim);
    }
    diffuseColor.rgb*=.29;
    roughnessFactor=.19;
   }

   if(kind>10.5&&kind<11.5)totalEmissiveRadiance+=vec3(2.,.84,.13);
   `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    if(kind>6.5&&kind<10.5)metalnessFactor=kind<7.5?.44:.22;`)
 }
 return m
}
