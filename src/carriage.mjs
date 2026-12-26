import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {fleet} from './freight.mjs'

const pi=Math.PI,H=pi/2,both=[-1,1]
const black=0x171c1c,steel=0x566264,gun=0x343d40,cream=0xffe6b1,brass=0xcd9350,wood=0xb17441,
 darkWood=0x754024,glass=0x24434e,tire=0x1c1d1f,red=0xc33021,chrome=0xbcc8c3
const cube=new T.BoxGeometry(),soft=new RoundedBoxGeometry(1,1,1,1,.105)
const drum=new T.CylinderGeometry(.5,.5,1,16),small=new T.CylinderGeometry(.5,.5,1,8)
const nugget=new T.IcosahedronGeometry(.5,0),bag=new T.SphereGeometry(.5,10,7)
const hoop=new T.TorusGeometry(.407,.093,6,22)
const cache=new Map()
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:.12})
paint.onBeforeCompile=s=>{
 s.vertexShader='attribute float finish;varying float surface;varying vec3 partP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurface=finish;partP=position;')
 s.fragmentShader='varying float surface;varying vec3 partP;\n'+s.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=floor(partP*97.);
   float grain=fract(sin(dot(p,vec3(1.23,4.51,2.14)))*1573.2);
   float fleck=fract(sin(dot(floor(partP*37.),vec3(31.9,5.12,7.09)))*12637.);
   float dust=(1.-smoothstep(.6,1.27,partP.y))*(.18+.24*fleck);
   diffuseColor.rgb*=.85+.23*grain+.067*fleck;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.091,.047),dust*.65);
   if(surface==4.)diffuseColor.rgb*=.88+.13*sin(partP.y*152.+partP.x*4.+sin(partP.z*8.));
   if(surface==3.)totalEmissiveRadiance+=diffuseColor.rgb*1.12;`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(surface==1.){metalnessFactor=.62;roughnessFactor=.42;}
   if(surface==2.){
    roughnessFactor=.23;
    float sky=smoothstep(1.47,2.22,partP.y);
    float line=smoothstep(.87,.99,sin(6.*(partP.x+partP.y*1.27+partP.z)));
    totalEmissiveRadiance+=vec3(.17,.27,.32)*(.52*sky+.13*line);
   }`)
}

// Merge the small fittings once for each variant. Only independently moving
// pieces (axles, load, tipper) have their own draw calls.
function builder(){
 const pos=[],normal=[],rgb=[],surface=[],index=[],o=new T.Object3D(),p=new T.Vector3(),v=new T.Vector3(),c=new T.Color()
 function part(x,y,z,w,h,d,color,g=cube,rx=0,ry=0,rz=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');o.updateMatrix()
  const offset=pos.length/3,a=g.attributes
  c.set(color)
  const kind=color===glass?2:color===0xffc855||color===0xe63213?3:[chrome,brass,steel,gun].includes(color)?1:[wood,darkWood].includes(color)?4:0
  for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix)
   v.fromBufferAttribute(a.normal,i).divide(o.scale).normalize().applyQuaternion(o.quaternion)
   const ao=.858+.145*a.position.getY(i)+.047*v.y
   pos.push(p.x,p.y,p.z);normal.push(v.x,v.y,v.z);surface.push(kind)
   rgb.push(c.r*ao,c.g*ao,c.b*ao)
  }
  if(g.index)for(const i of g.index.array)index.push(i+offset)
  else for(let i=0;i<a.position.count;i++)index.push(i+offset)
 }
 function finish(){
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['normal',normal,3],['color',rgb,3],['finish',surface,1]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(index);g.computeBoundingSphere()
  return g
 }
 return {part,finish}
}
function axle(){
 const {part:b,finish}=builder()
 for(const s of both){
  const wheel=(x,r,w,c)=>b(s*x,0,0,r,w,r,c,drum,0,0,H)
  wheel(.895,.96,.315,tire);wheel(1.042,.79,.06,black)
  wheel(1.08,.601,.072,steel);wheel(1.13,.456,.044,gun);wheel(1.16,.22,.092,brass)
  for(let i=0;i<24;i++){
   const a=i*pi/12
   b(.896*s,.472*Math.cos(a),.472*Math.sin(a),.34,.056,.078,0x262522,cube,a)
   if(i%4===0)b(1.164*s,.168*Math.cos(a),.168*Math.sin(a),.058,.045,.058,chrome,small,0,0,H)
  }
 }
 return finish()
}
function make(id){
 const {body,paint:color}=fleet[id]
 const heavy=['long','low','tipper','tank','coach','crane'].includes(body)
 const low=body==='low',flat=heavy||body==='canvas'
 const length=low?8.28:heavy?6.86:5.77,F=length/2,R=-F
 const C=F-1.728,L=length-2.61,M=R+L*.5
 const {part:b,finish}=builder(),bed=builder(),freight=builder()
 const axles=heavy?[F-.974,R+.753,R+1.823]:[F-.974,R+.99]
 const accent=['canvas','low'].includes(body)?0xb9b699:cream
 // Ladder frame, bumper and running boards.
 b(0,.712,0,1.63,.336,length-.17,gun)
 b(0,.92,R+.11,2.21,.286,.135,black)
 for(const s of both){
  b(s*.89,.92,R+.027,.337,.162,.071,0xe63213)
  b(s*.894,.82,C,.387,.097,1.176,steel)
  b(s*.907,.615,C,.43,.103,.968,black)
  for(const z of axles){
   b(s*.896,1.062,z,.487,.148,1.173,color,soft)
   b(s*.906,.773,z-.602,.407,.626,.073,black)
  }
  b(s*.807,.69,C-1.046,.581,.542,.91,steel,soft)
  for(const k of both)b(s*.813,.686,C-1.046+k*.301,.603,.574,.065,black)
 }
 if(flat){
  // Forward-control cab for industrial tractors. The wide front keeps the
  // load deck clear; tractor and trailer share the street's 2.2 m envelope.
  const mid=F-1.242
  b(0,1.331,mid,2.12,1.097,2.318,color,soft)
  b(0,2.136,mid,2.018,.991,2.167,glass,soft)
  b(0,2.675,mid,2.21,.232,2.391,color,soft)
  b(0,2.569,F-.114,2.178,.091,.52,gun,cube,.132)
  b(0,2.12,F-.132,.069,.922,.082,steel)
  b(0,1.341,F-.048,1.53,.719,.165,black,soft)
  for(let j=0;j<6;j++)b(0,1.071+j*.101,F+.047,1.394,.039,.066,steel)
  b(0,.848,F+.016,2.238,.291,.33,gun,soft)
  b(0,.843,F+.193,.563,.158,.044,brass)
  for(const s of both){
   b(1.011*s,2.165,mid+.978,.128,.947,.192,color)
   b(.998*s,2.034,mid-.845,.146,1.271,.531,color)
   b(1.016*s,2.144,mid-.253,.073,.954,.072,steel)
   b(1.063*s,1.692,mid,.049,.115,2.181,cream)
   b(1.064*s,1.463,mid+.17,.073,.37,1.135,gun)
   for(let j=0;j<4;j++)b(1.112*s,1.366+.075*j,mid+.166,.033,.024,1.012,chrome)
   b(1.071*s,1.276,mid-.859,.088,.084,.269,chrome)
   b(.865*s,1.311,F-.052,.411,.443,.169,gun,soft)
   for(const k of both)b(.861*s,1.318+k*.102,F+.045,.296,.142,.057,0xffc855,soft)
   b(.985*s,1.717,F-.089,.167,.117,.098,0xe63213)
   b(.556*s,1.965,F-.112,.698,.037,.046,black,cube,0,0,.196)
   b(1.143*s,2.177,mid+.639,.383,.064,.064,gun)
   b(1.296*s,2.167,mid+.621,.122,.481,.183,black,soft)
   b(1.296*s,2.167,mid+.523,.109,.404,.038,chrome)
   b(.803*s,2.845,mid+.587,.271,.148,.262,gun,drum)
   b(.803*s,2.956,mid+.587,.189,.159,.191,0xffc855,drum)
   for(let j=-1;j<=1;j++)b(s*.561,2.795,mid+j*.213,.648,.053,.112,gun)
  }
 }else{

 // Enamel cab with a split screen, rain visor and brass coachline.
 b(0,1.253,C,1.98,.886,1.49,color,soft)
 b(0,1.993,C,1.847,.873,1.351,glass,soft)
 b(0,2.49,C,2.105,.21,1.663,body==='coach'?cream:color,soft)
 b(0,2.375,C+.643,2.073,.095,.524,black,cube,.1)
 b(0,1.992,C+.693,.064,.814,.071,chrome)
 for(const s of both){
  for(const z of [-.665,.665])b(.928*s,1.983,C+z,.119,.905,.127,color)
  b(.982*s,1.494,C,.062,.091,1.387,accent)
  b(.987*s,1.32,C-.444,.077,.072,.272,chrome)
  b(1.049*s,2.081,C+.508,.533,.046,.047,steel)
  b(1.291*s,2.081,C+.508,.126,.381,.191,black,soft)
  b(1.296*s,2.081,C+.411,.095,.301,.028,chrome)
  b(.427*s,1.851,C+.709,.382,.033,.046,black,cube,0,0,s*.44)
  b(.995*s,1.245,C+.082,.324,.055,.324,accent,drum,0,0,H)
  b(1.025*s,1.245,C+.082,.208,.033,.208,color,drum,0,0,H)
  b(1.046*s,1.245,C+.082,.055,.075,.519,accent)
 }
 // Rounded bonnet and radiator surround.
 b(0,1.314,F-.55,1.412,.86,1.174,color,soft)
 b(0,1.77,F-.481,.069,.053,1.041,brass)
 b(0,1.289,F+.018,1.274,.79,.123,chrome,soft)
 b(0,1.287,F+.08,1.147,.666,.068,black)
 for(let j=-5;j<=5;j++)b(.093*j,1.285,F+.118,.028,.642,.063,steel)
 b(0,.784,F+.123,2.192,.224,.237,steel,soft)
 b(0,.797,F+.256,.587,.137,.029,black)
 for(let j=-2;j<=2;j++)b(j*.086,.796,F+.277,.046,.072,.017,cream)
 for(const s of both){
  for(let j=0;j<5;j++)b(.708*s,1.437,F-.321-j*.115,.061,.309,.051,black,cube,-.21)
  b(.834*s,1.252,F-.138,.416,.333,.416,black,drum,H)
  b(.834*s,1.252,F+.035,.367,.087,.367,brass,drum,H)
  b(.834*s,1.252,F+.09,.281,.084,.281,0xffc855,drum,H)
  for(let j=-1;j<=1;j++)b(.834*s,1.25+j*.093,F+.148,.309,.02,.029,gun)
  b(.924*s,.807,F+.24,.132,.326,.081,black)
 }
 }
 if(heavy){
  b(.852,1.801,C-.851,.154,2.047,.154,steel,drum)
  b(.852,1.621,C-.851,.238,1.194,.238,gun,drum)
  b(.852,2.82,C-.851,.176,.056,.176,black,drum)
 }
 // Bed and load share a hinge at the rear crossmember.
 const y=low?1.109:1.181
 const on=(f)=>(x,h,z,...rest)=>f(x,h,z+L/2,...rest)
 const deck=on(bed.part),load=on(freight.part)
 deck(0,0,0,2.175,.144,L,gun)
 deck(0,.092,0,2.08,.083,L-.06,low?0x444d4c:darkWood)
 for(const s of both){
  for(let j=0;j<6;j++)deck(s*1.09,.018,L*(j-2.5)/6,.024,.073,L*.153,j%2?accent:color)
 }
 const shipping=loadout(id,body,color,L,deck,load)
 return {frame:finish(),bed:bed.finish(),load:shipping?freight.finish():null,y,R,M,axles,tip:body==='tipper'||body==='hopper'}
}

function loadout(id,body,color,L,b,c){
 const end=L/2
 const military=['army','gun','camp'].includes(id)
 const crate=(x,z,w,d,side=wood,h=.588,y=.15)=>{
  c(x,y+h/2,z,w,h,d,side,soft)
  for(const s of both){
   c(x+s*w*.34,y+h*.5,z,.079,h+.024,d+.036,gun)
   for(const k of both)c(x+s*w*.49,y+h*.78,z+k*d*.29,.069,.114,d*.24,brass)
  }
 }
 if(body==='tipper'||body==='hopper'){
  const tip=body==='tipper',clr=tip?color:0xb88b4e
  for(const s of both){
   b(.99*s,.653,0,.111,1.143,L,clr,cube,0,0,-s*.131)
   b(1.075*s,1.22,0,.186,.103,L+.09,steel)
   for(let i=0;i<=5;i++)b(1.067*s,.672,L*(i/5-.48),.105,1.136,.119,clr,cube,0,0,-s*.131)
   b(0,.64,s*(end-.02),2.017,1.074,.102,clr)
  }
  b(0,1.422,end-.118,2.214,.53,.121,clr)
  const tone={quarry:0xa59e8d,mine:0x9c4c2c,coal:0x27282a,corn:0xe7a125,silo:0xc79b53}[id]
  c(0,.928,0,1.899,.448,L-.12,tone)
  for(let i=0;i<85;i++){
   const x=.848*Math.sin(i*87.78),z=(end-.218)*Math.sin(i*31.118)
   const size=tip?.325+.217*Math.sin(i*2.72):.236
   c(x,1.123+(.4-.337*Math.abs(x))*(.5+.5*Math.cos(z))+size*.21,z,size,size*.97,size*1.23,
    new T.Color(tone).multiplyScalar(.65+.6*Math.abs(Math.sin(i*27))),nugget,i,i*1.2)
  }
 }else if(body==='tank'){
  const air=id==='air'
  b(0,1.012,0,1.933,L-.15,1.933,air?0xe6dfc7:0x83acba,drum,H)
  for(const s of both){
   b(0,1.012,s*(end-.118),1.921,1.921,.4,color,bag)
   for(const i of [.31,.82])b(0,1.012,s*i*end,1.98,.114,1.98,chrome,drum,H)
   b(s*.965,.966,0,.069,.26,L-.346,air?color:cream)
   if(air){
    for(let i=0;i<12;i++)for(let j=0;j<2;j++)
     b(s*1.016,1.091-j*.176,(i-5.5)*.176,.036,.177,.177,(i+j)%2?black:0xf5be22)
    b(s*.64,1.974,0,.064,.063,L-.39,gun)
    for(const j of [-1,0,1])b(s*.64,1.821,1.79*j,.063,.31,.063,gun)
   }
   b(s*.96,.369,0,.151,L,.151,brass,drum,H)
  }
  b(0,2.053,0,.855,.17,.855,gun,drum)
  b(0,1.08,-end-.237,.94,.94,.677,black,hoop)
  b(0,.421,-end-.18,.225,.21,.245,red)
 }else if(body==='coach'||body==='van'){
  const bus=body==='coach',boxColor=bus?color:cream
  b(0,1.083,0,2.064,1.95,L,boxColor,soft)
  b(0,2.075,0,2.144,.158,L+.015,bus?cream:color,soft)
  for(const s of both){
   b(1.037*s,.433,0,.047,.448,L-.165,color)
   b(1.044*s,.674,0,.061,.069,L-.19,bus?cream:brass)
   if(bus){
    for(let k=-2;k<=2;k++){
     b(1.043*s,1.401,k*L*.19,.055,.935,L*.163,glass,soft)
     b(1.074*s,1.564,k*L*.19,.027,.061,L*.164,chrome)
    }
   }else{
    b(1.053*s,1.323,0,.96,.047,.96,color,drum,0,0,H)
    b(1.084*s,1.323,0,.765,.046,.765,cream,drum,0,0,H)
    if(id==='dial')for(const a of [-.7,0,.7])b(s*1.11,1.314,0,.051,.61,.069,color,cube,a)
    else if(id==='cow'||id==='food'){
     for(const a of [0,1,2])b(s*1.11,1.314,0,.051,.61,.069,color,cube,a*1.047)
     if(s===1)b(0,2.198,end-.578,1.393,.329,.85,steel,soft)
    }else{
     b(s*1.119,1.301,0,.048,.316,.57,color)
     for(const a of both)b(s*1.151,1.329,a*.136,.024,.039,.334,cream,cube,-a*.56)
    }
   }
   b(s*.487,1.107,-end,.925,1.699,.087,bus?color:boxColor)
   b(s*.266,1.087,-end-.079,.051,1.53,.061,gun)
   for(const y of [.48,1.69])b(s*.896,y,-end-.063,.192,.096,.068,steel)
  }
 }else if(body==='canvas'){
  b(0,1.218,0,2.074,1.442,L,0x636347,soft)
  for(let i=0;i<5;i++)b(0,1.224,L*(i/4-.461),2.119,1.494,.099,0x423d2b,soft)
  b(0,1.199,-end-.017,1.811,1.213,.067,0x24291d)
  for(const s of both){
   b(s*.994,.497,0,.123,.784,L,color)
   b(s*1.052,.551,0,.05,.084,L-.121,cream)
   if(id==='army')crate(.459*s,-end+.304,.828,.857,0x676447,.797)
   else{
    c(.461*s,.94,.093-end,.481,.681,.396,color,soft)
    c(.461*s,1.426,.088-end,.322,.309,.323,0xb88858,bag)
    c(.461*s,1.573,.088-end,.413,.232,.402,color,bag)
   }
  }
  b(0,.392,-end-.055,2.043,.509,.09,color)
 }else if(body==='crane'){
  for(const s of both){
   b(.687*s,.49,end-.744,.701,.732,1.28,color,soft)
   for(let k=0;k<3;k++)b(1.046*s,.282+k*.22,end-.741,.029,.037,1.202,chrome)
  }
  b(0,.96,end-.8,.883,1.68,.888,gun,drum)
  b(0,1.888,end-1.011,.439,1.144,.45,color,cube,-.61)
  b(0,2.231,-.257,.388,.412,L*.78,color,cube,.121)
  b(0,2.36,-end+.59,.259,.26,1.27,steel)
  b(0,2.02,-end+.122,.045,.81,.048,black)
  b(0,1.62,-end+.122,.246,.238,.34,brass,hoop)
  if(id==='repair')for(const k of both){
   crate(k*.488,-.89,.919,1.618,0x96623b,.769)
   c(.488*k,.94,-.89,.608,.038,.156,cream)
   c(.488*k,.945,-.89,.15,.038,.609,cream)
  }else{
   c(0,.941,-.89,1.34,1.519,1.34,black,drum,0,0,H)
   for(const k of both)c(k*.786,.941,-.89,1.55,.128,1.55,wood,drum,0,0,H)
  }
 }else if(body==='long'||body==='low'){
  for(const s of both){
   for(let j=0;j<3;j++)b(1.092*s,.016,(j-1)*L*.33,.132,.219,.287,brass)
   if(body!=='long')b(s*.75,.35,-end,.498,.577,.165,steel,cube,.247)
  }
  if(body==='low'){
   for(const s of both){
    b(.76*s,.141,0,.552,.067,L-.16,0x262d30)
    for(let i=0;i<24;i++)b(.764*s,.182,(i-11.5)*.22,.465,.019,.045,0x686357)
    for(const j of both)b(.73*s,.297,1.816*j,.613,.34,.229,0xe3a22a,cube,-j*.42)
   }
  }else if(id==='turret'){
   b(0,.255,.41,1.914,.259,2.228,darkWood)
   b(0,.455,.41,1.944,.183,1.941,gun,drum)
   for(const s of both)b(s*.664,.341,-1.242,.176,.411,1.376,wood)
  }
  if(id==='mill'){
   for(const k of both){
    const z=k*.988
    for(let j=0;j<13;j++)c((j-6)*.136,1,z,1.717,1.717,1.6,j%5?steel:black,hoop,0,H)
    for(const s of both)c(0,.26,z+s*.749,1.931,.231,.241,darkWood)
   }
  }else if(id==='track'){
   for(const s of both){
    c(s*.526,.811,0,.858,1.205,3.821,black,soft)
    for(let k=-1;k<=1;k++){
     c(s*.97,.793,k*1.231,.918,.124,.918,steel,drum,0,0,H)
     c(s*1.029,.793,k*1.231,.472,.142,.472,brass,drum,0,0,H)
    }
    for(let j=-8;j<=8;j++)c(s*.526,1.426,j*.209,.874,.113,.154,gun)
   }
  }else if(id==='plate'){
   for(let k=0;k<6;k++)c(0,.251+k*.159,0,1.956,.147,L-.32,k%2?0x5a6465:0x394546)
   for(const s of both)c(0,.619,s*1.116,1.995,1.029,.112,0xbf772d)
  }else if(id==='engine'){
   for(const k of both){
    const z=k*.987
    c(0,.23,z,1.93,.15,1.793,wood)
    c(0,.795,z,1.27,1.032,1.568,gun,soft)
    for(const s of both){
     c(s*.49,1.273,z,.504,.469,1.623,red,soft,0,0,s*.29)
     for(let j=-2;j<=2;j++)c(s*.726,.931,z+j*.278,.158,.762,.158,chrome,small,0,0,-s*.415)
    }
    c(0,.836,z-.757,.91,.293,.91,black,drum,H)
    c(0,.836,z-.924,.559,.074,.559,brass,drum,H)
   }
  }else if(id==='frame'){
   c(0,.826,0,.991,1.06,L-.29,chrome,bag)
   c(0,1.489,-1.246,.163,1.324,.712,red,cube,-.42)
   for(const s of both){
    c(.711*s,.727,0,.184,1.172,3.4,steel,cube,.16)
    c(.716*s,1.212,-.42,.192,.243,2.206,red,cube,.16)
   }
  }
 }else{
  for(const s of both){
   const timber=body==='timber'
   for(const k of [-1,0,1])b(s*1.023,.692,k*(end-.169),.12,1.236,.129,gun)
   if(!timber)for(let j=0;j<(body==='stake'?3:2);j++)b(.967*s,.265+j*.232,0,.09,.189,L,j===1?color:wood)
   if(body==='awning'){
    for(const k of both)b(.968*s,1.176,k*(end-.085),.081,2.024,.083,brass)
    for(let j=-3;j<=3;j++)b(s*.544,2.092,j*L/7,1.121,.114,L/7,j%2?cream:color,cube,0,0,-s*.181)
   }
  }
  if(id==='wood'){
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
    const x=(i-1+j/2)*.63,y=.451+j*.536
    c(x,y,0,.628,L,.628,[0x62391f,0x75492c,0x583324][(j+i)%3],drum,H)
    for(const s of both){
     c(x,y,s*end,.53,.044,.53,0xd69b54,drum,H)
     c(x,y,s*(end+.025),.292,.011,.292,0xa86b35,drum,H)
    }
   }
   for(const k of both){
    c(0,1.987,k*.872,.391,.054,.112,black)
    for(const s of both){
     c(s*.62,1.307,k*.872,.067,1.651,.112,black,cube,0,0,s*.568)
     c(s*.994,.371,k*.872,.069,.557,.112,gun)
    }
   }
  }else if(['flax','wheat','wind'].includes(id)){
   for(let j=0;j<3;j++)for(const s of both){
    const x=s*.448,z=(j-1)*.974
    if(id==='wind'||id==='wheat'&&j===0){
     c(x,.853,z,.932,1.416,1.011,0xe7d4a4,bag)
     c(x,1.542,z,.263,.187,.278,cream,small)
     c(x,1.468,z,.325,.085,.323,darkWood,small)
     c(x,.856,z,.953,.158,1.028,color,bag)
    }else{
     c(x,.884,z,.84,1.448,.932,id==='flax'?0xaa9952:0xd69932,soft)
     for(const k of both)c(x+k*.21,.879,z,.057,1.479,.944,darkWood)
     for(let m=0;m<12;m++)c(x+(m%4-1.5)*.181,1.61,z+(Math.floor(m/4)-1)*.283,.109,.11,.344,0xf3c95a,small,H)
    }
   }
  }else if(id==='loom'){
   for(let j=0;j<6;j++){
    const x=0,z=(j%3-1)*.894,y=.619+Math.floor(j/3)*.797
    c(x,y,z,.856,1.958,.856,[0x316e80,cream,red,0xd39647,0x3b5778,0x8f3041][j],drum,0,0,H)
    for(const s of both)c(s*.978,y,z,.245,.084,.245,wood,small,0,0,H)
   }
  }else{
   for(let j=-1;j<=1;j++)for(const s of both){
    const x=s*.483,z=j*.962
    if(id==='depot'||military){crate(x,z,.875,.917,military?0x636443:wood,1.16);continue}
    crate(x,z,.889,.895,darkWood,.548)
    if(id==='bakery'){
     for(let k=-1;k<=1;k++)c(x+k*.238,1.024,z,.237,1.181,.243,0xedac51,bag,.275)
    }else for(let k=0;k<10;k++){
     const h=id==='hen',flower=id==='garden'
     const col=h?cream:flower?0x53743b:[0xb9281b,0xe98226,0x629139][j+1]
     const u=x+(k%3-1)*.243,v=z+(Math.floor(k/3)-1)*.192
     c(u,.741+(k%2)*.064,v,.259,h?.332:.34,.258,col,h?bag:nugget,k)
     if(flower)c(u,.924,v,.144,.142,.147,k%2?red:cream,nugget)
    }
   }
  }
 }
 return !['van','tank','coach','low'].includes(body)&&id!=='turret'
}


let wheelGeometry
export function carriage(id,vehicle,detail=false){
 if(!cache.has(id))cache.set(id,make(id))
 const g=cache.get(id),obj=new T.Group()
 const attach=(parent,geometry)=>{
  const mesh=new T.Mesh(geometry,paint)
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
  return mesh
 }
 attach(obj,g.frame)
 const bed=attach(obj,g.bed)
 bed.position.set(0,g.y,g.R)
 const cargo=new T.Group()
 bed.add(cargo)
 if(g.load)attach(cargo,g.load)
 const model={tank:0,heavy:5,turret:0}[id]
 if(model!==undefined){
  const part=vehicle(model,0,detail?0:2)
  const scale=id==='turret'?.324:.313
  if(id==='turret')part.body.visible=false
  part.obj.scale.setScalar(scale)
  part.obj.position.set(0,id==='turret'?-.227:.211,g.M-g.R+(id==='turret'?.398:.244))
  part.obj.rotation.y=pi
  cargo.add(part.obj)
 }
 const wheels=g.axles.map(z=>{
  const pivot=new T.Group()
  obj.add(pivot);pivot.position.set(0,.506,z)
  const wheel=attach(pivot,wheelGeometry??=axle())
  return {wheel,pivot}
 })
 function update(distance,steer,loaded,unload=0){
  for(const {wheel} of wheels)wheel.rotation.x+=distance/.506
  wheels[0].pivot.rotation.y=steer
  if(g.tip)bed.rotation.x=-unload*.56
  cargo.visible=loaded
  cargo.position.y=g.tip?-unload*.45:0
 }
 return {obj,update,cargo,bed}
}
