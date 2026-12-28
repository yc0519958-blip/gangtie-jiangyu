import * as T from 'three'

// Pigment lives in each articulated part's rest space. Instance id only
// varies the coat, so markings stay attached while the herd moves.
export const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
fur.onBeforeCompile=s=>{
 s.vertexShader='attribute float hideKind; varying vec4 hideP; varying float breed;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  hideP=vec4(position,hideKind);breed=float(gl_InstanceID);
 `)
 s.fragmentShader=`varying vec4 hideP; varying float breed;
 float fleck(vec3 p){
  p=fract(p*vec3(.1317,.1681,.1437));p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
 }
 float mottled(vec3 p){
  vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
  return mix(mix(mix(fleck(a),fleck(a+x),f.x),mix(fleck(a+y),fleck(a+x+y),f.x),f.y),
    mix(mix(fleck(a+z),fleck(a+x+z),f.x),mix(fleck(a+y+z),fleck(a+x+y+z),f.x),f.y),f.z);
 }
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 q=hideP.xyz;
  float strand=fleck(floor(q*vec3(137.,123.,66.)))-.5;
  if(hideP.w>.5 && hideP.w<2.5){
   vec3 a=q*vec3(1.52,1.34,1.67)+vec3(breed*1.97,2.81,1.26);
   float m=.68*mottled(a)+.21*mottled(a*2.73)+.08*mottled(a*6.17)+.03*mottled(a*16.)+.028*strand;
   float ink=smoothstep(.468,.495,m+.068*(q.y-1.25)+.052*sin(breed*4.2));
   vec3 coat=hideP.w<1.5?mix(vec3(.87,.813,.69),vec3(.019,.016,.014),ink):
    mix(vec3(.168,.043,.014),vec3(.425,.145,.044),.82*m+.19*cos(breed*3.)+.18);
   // Blend the shoulder into the moving neck without a hard colour seam.
   vec3 throat=hideP.w<1.5?vec3(.022,.019,.022):vec3(.292,.065,.018);
   coat=mix(coat,throat,smoothstep(.43,.97,q.z+.19*(m-.5)));
   float rib=.031*cos(32.*q.z+2.6*q.y)*(1.-smoothstep(.1,.49,abs(q.z-.18)));
   diffuseColor.rgb*=coat*(1.+rib);
  }else if(hideP.w>2.5 && hideP.w<4.5){
   float blaze=abs(q.x+.019*sin(q.z*12.+breed*1.59));
   float width=.017+.042*smoothstep(.15,.49,q.y)+.037*cos(3.*breed);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.691,.54),smoothstep(.79,1.00,q.z)*(1.-smoothstep(width,width+.015,blaze)));
  }
  diffuseColor.rgb*=1.+strand*.21;
 `)
}
const V=T.Vector3,pi=Math.PI
const ball=new T.SphereGeometry(1,10,7),cache=new Map()
const cream=0xeee1c9,ink=0x211c19,hoof=0x3b3129,ochre=0xd79032
// A loft is a sequence of asymmetric, elliptical cross sections. The radii
// above and below the spine can vary independently through shoulder and hip.
function section(){
 const p=[],c=[],mask=[],index=[]
 function vertex(v,col,ao,kind=0){
  const rgb=new T.Color(col).multiplyScalar(ao)
  p.push(...v);c.push(rgb.r,rgb.g,rgb.b);mask.push(kind)
 }
 function loft(color,rows,vertical=false,kind=0,count=16){
  const start=p.length/3
  rows.forEach(([at,center,w,r,b=r,offset=0,paint=color],i)=>{
   for(let j=0;j<count;j++){
    const a=j*pi*2/count,h=Math.sin(a),x=offset+w*Math.cos(a)
    const v=center+(vertical?-1:1)*h*(h>0?r:b)
    vertex(vertical?[x,at,v]:[x,v,at],paint,vertical?.67+.33*i/(rows.length-1):.78+.23*h,kind)
    if(i){
     const u=start+(i-1)*count+j,t=start+(i-1)*count+(j+1)%count
     index.push(u,t,u+count,t,t+count,u+count)
    }
   }
  })
  const end=start+(rows.length-1)*count
  for(let j=2;j<count;j++)index.push(start,start+j,start+j-1,end,end+j-1,end+j)
 }
 function oval(color,x,y,z,w,h,d,rx=0,rz=0,ry=0){
  const base=p.length/3,rot=new T.Euler(rx,ry,rz,'YXZ'),a=ball.attributes.position
  // Weld the UV seam and poles; this geometry uses no UVs.
  for(let i=0;i<a.count;i++){
   const v=new V().fromBufferAttribute(a,i),l=.82+.21*v.y
   vertex(v.set(v.x*w,v.y*h,v.z*d).applyEuler(rot).add(new V(x,y,z)),color,l)
  }
  for(const i of ball.index.array)index.push(base+(i<11?0:i>=77?77:i%11===10?i-10:i))
 }
 function profile(fn){
  for(let j=0;j<p.length;j+=3){
   const [x,y,z]=fn(p[j],p[j+1],p[j+2]);p[j]=x;p[j+1]=y;p[j+2]=z
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [k,arr,n] of [['position',p,3],['color',c,3],['hideKind',mask,1]])g.setAttribute(k,new T.Float32BufferAttribute(arr,n))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 return {loft,oval,profile,finish}
}

function cattle(part,dairy,calf){
 const body=part('body'),head=part('head'),tail=part('tail')
 const dark=dairy?0x292426:0x934822,skin=dairy?0xc68e7b:0x52403a,coat=dairy?cream:0x9a522b
 body.loft(0xffffff,[
  [-1.32,1.47,.115,.19,.19],[-1.25,1.47,.322,.319,.43],[-1.08,1.44,.449,.435,.581],
  [-.882,1.41,.493,.485,.64],[-.611,1.358,.485,.49,.645],[-.31,1.3,.52,.526,.65],
  [.03,1.291,.541,.537,.638],[.35,1.32,.5,.518,.61],[.569,1.374,.453,.526,.633],
  [.745,1.389,.429,.551,.621],[.91,1.371,.371,.478,.519],[1.055,1.37,.277,.337,.372],
  [1.13,1.38,.18,.217,.226]],false,dairy?1:2,24)
 if(dairy&&!calf){
  body.oval(0xdba88b,0,.72,-.657,.276,.214,.355)
  for(const side of [-1,1])for(const z of [-.76,-.55])body.oval(0xb87968,.103*side,.514,z,.032,.076,.039,.08)
 }
 // Taper the brisket into the neck and angle the brow down to the nose.
 head.loft(dark,[[-.21,.016,.251,.249,.357],[.013,.048,.35,.396,.503],
  [.265,.129,.319,.384,.486],[.492,.223,.267,.321,.421],[.705,.302,.23,.313,.36],
  [.819,.31,.212,.279,.235]])
 head.loft(dark,[[.588,.338,.155,.18,.158],[.727,.312,.225,.317,.225],
  [.846,.315,.252,.343,.304],[.987,.276,.244,.313,.281],[1.073,.224,.208,.27,.274],
  [1.191,.102,.174,.232,.185],[1.323,.006,.159,.174,.156],[1.41,-.064,.166,.135,.11]],false,dairy?3:4)
 head.loft(skin,[[1.286,-.036,.146,.107,.121],[1.35,-.056,.204,.132,.144],
  [1.438,-.082,.211,.146,.113],[1.501,-.071,.152,.093,.081],[1.51,-.057,.101,.076,.07]])
 head.oval(0x402722,0,-.146,1.446,.162,.011,.059,.11)
 for(const s of [-1,1]){
  head.oval(dark,s*.335,.477,.787,.197,.069,.091,.18,s*.32,-s*.18)
  head.oval(0xa56854,s*.353,.494,.837,.139,.039,.047,0,s*.32,-s*.18)
  if(!calf)head.loft(0xd3b584,[[.541,.788,.066,.067,.066,.155*s],[.648,.79,.047,.05,.05,.219*s],
    [.731,.818,.028,.026,.026,.247*s],[.792,.864,.006,.006,.006,.246*s,0x604839]],true,0,9)
  head.oval(ink,s*.228,.329,1.018,.031,.046,.059,0,0,s*.42)
  head.oval(0xffead3,s*.253,.349,1.04,.009,.009,.011)
  head.oval(0x33231e,s*.11,-.019,1.488,.047,.029,.024,0,-s*.42,s*.48)
  head.oval(0xc7973b,s*.422,.443,.829,.035,.047,.011,0,s*.12)
 }
 // Broad poll, cheek and muzzle; the throat folds down from the brisket.
 head.oval(dark,0,-.064,.33,.142,.361,.534,-.31)
 head.profile((x,y,z)=>[x*(1.035+.218*Math.min(1,Math.max(0,z+.18))),y*1.074,z*.877])
 body.profile((x,y,z)=>[x*1.072,y+.058*Math.cos(z*3.9+.43),z])
 tail.loft(coat,[[-1.149,-.143,.021,.022],[-.876,-.119,.035,.028],[-.457,-.091,.03,.032],
   [-.068,-.052,.055,.048],[.023,.04,.067,.074]],true,0,9)
 tail.loft(dark,[[-1.399,-.163,.007,.014],[-1.25,-.139,.069,.071],[-1.137,-.124,.075,.072],[-1.012,-.129,.03,.035]],true)
 for(const hind of [false,true]){
  const leg=part(hind?'hind':'leg'),joint=hind?-.116:.028
  leg.loft(coat,[[.129,.009,.07,.074],[.209,-.018,.078,.076],[.301,-.037,.061,.063],
    [.509,joint,.073,.083],[.599,joint,.094,.099],[.682,joint*.61,.093,.12,undefined,0,dark],
    [.831,hind?.046:0,.122,.194],[1.038,hind?.075:0,.183,hind?.29:.21,undefined,0,dark],
    [1.264,0,.182,.231,undefined,0,dark],[1.46,0,.077,.101,undefined,0,dark]],true,0,12)
  for(const side of [-1,1])leg.loft(hoof,[[.009,.053,.053,.129,.129,.055*side],
   [.061,.055,.054,.122,.126,.055*side],[.146,.016,.04,.084,.093,.041*side,0x594838]],true,0,9)
 }
}


function poultry(part,style){
 const chick=style==='chick',cock=style==='rooster',white=style==='white'
 const chest=chick?0xf1c164:cock?0x41211b:white?0xeee4cc:0x99441f
 const tip=chick?0xb77935:cock?0x173436:white?0xcabfa9:0x4a231d
 const neck=chick?0xffdfa4:white?0xfff7e4:cock?0xb55019:0xd58639
 const body=part('body'),head=part('head'),tail=part('tail'),leg=part('leg')
 body.loft(chest,[[-.535,.741,.081,.095],[-.383,.644,.219,.212],[-.15,.588,.312,.29],
  [.08,.563,.318,.323],[.269,.573,.266,.305],[.393,.648,.193,.211],[.453,.69,.083,.112]])
 head.loft(neck,[[-.221,.028,.155,.143],[-.063,.056,.243,.209],[.102,.106,.199,.186],
  [.26,.146,.141,.14],[.391,.188,.127,.121],[.461,.203,.082,.086]],true)
 head.oval(neck,0,.431,.212,.157,.164,.184)
 for(const s of [-1,1]){
  const wing=part(s===1?'right':'left')
  wing.oval(chest,-s*.033,-.103,-.08,.103,.205,.334,-.19)
  for(let i=0;i<9;i++){
   const f=i/8
   wing.oval(i%2?tip:chest,s*(.013+.034*f),-.176+.196*f,-.157-.116*f,.034,.041,.281,-.34+.28*f,0,s*.218)
   wing.oval(i%2?neck:chest,s*.047,-.193+.177*f,.034-.097*f,.031,.045,.164,-.58,0,s*.14)
   if(!chick)head.oval(i%3?neck:chest,s*(.125+.041*Math.sin(f*pi)),.163-.115*f,.172-.251*f,.038,.168,.052,.41,s*.285)
  }
  head.oval(ochre,.143*s,.463,.265,.023,.039,.038)
  head.oval(ink,.157*s,.463,.27,.017,.027,.024)
  head.oval(0xffffff,.169*s,.473,.276,.006,.007,.006)
  if(!chick)head.oval(0xb42715,s*.046,cock?.256:.304,.337,.049,cock?.138:.072,.052,-.22)
 }
 head.loft(ochre,[[.34,.41,.077,.062],[.413,.407,.065,.041],[.526,.376,.004,.005]],false,0,9)
 if(!chick)for(let i=0;i<6;i++){
  const y=.559+.035*Math.sin(i*.67)
  head.oval(0xc42412,0,y,.079+i*.049,.037,(cock?.134:.067)*(1-.054*i),.057,-.24)
 }
 for(let i=-3;i<=3;i++){
  const f=Math.abs(i)/3
  tail.oval(i%2?tip:chest,.041*i,.109,-.099,.055,.066,(chick?.14:cock?.383:.234)-f*.044,.933-f*.37,0,i*.151)
  if(cock)tail.oval(i%2?0x214c42:0x192530,.052*i,.316-f*.075,-.409,.034,.053,.267,-.23-f*.28,0,i*.102)
 }
 leg.loft(ochre,[[.024,.013,.024,.023],[.116,-.014,.018,.018],[.21,-.049,.023,.026],
   [.292,.003,.033,.051],[.426,.033,.087,.091,undefined,0,chest]],true,0,7)
 for(let i=-1;i<=1;i++)leg.oval(ochre,i*.037,.021,.071,.014,.014,.103,0,0,i*.482)
 leg.oval(ochre,0,.026,-.041,.013,.014,.052)
}
export function shapes(style){
 if(cache.has(style))return cache.get(style)
 const sections={},part=name=>sections[name]=section()
 if(['brown','dairy','calf'].includes(style))cattle(part,style!=='brown',style==='calf')
 else poultry(part,style)
 for(const [name,mesh] of Object.entries(sections))sections[name]=mesh.finish()
 cache.set(style,sections)
 return sections
}
