import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function buildCity(kind='Headquarters'){
let list=[],S=[-1,1],H=Math.PI/2,pi=Math.PI
let tiles={
 ivory:[1071,464,1164,461,1188,483,1088,482],
 white:[609,412,646,411,594,478,558,475],
 iron:[906,482,1034,486,1030,505,898,502],
 red:[923,227,942,224,924,323,893,321],
 red2:[963,190,1018,183,1009,254,947,260],
 band:[1238,573,1315,571,1351,643,1279,646],
 base:[1175,645,1285,651,1293,711,1178,695],
 roof:[1189,661,1263,665,1262,693,1201,693],
 wall:[133,488,251,491,201,600,79,592],
 side:[1213,485,1304,482,1389,640,1295,647],
 pipe:[1425,530,1476,531,1473,629,1426,628],
 vent:[1190,373,1222,374,1246,423,1216,422],
 floor:[694,755,921,754,940,821,700,826],
 glass:[462,278,602,252,628,334,492,347],
 glass2:[621,251,903,247,884,333,629,334],
 window:[974,392,1107,393,1115,422,964,420],
 cab:[616,132,664,123,666,166,611,171],
 door:[453,504,545,505,551,607,448,611],
 hall:[786,532,1142,537,1144,663,784,676],
 chevrons:[738,572,761,573,761,676,737,678],
 crate:[140,626,244,625,244,669,137,674],
 truss:[791,522,1125,526,1122,551,788,545],
 hatch:[462,442,543,442,533,476,449,476],
 rim:[1168,655,1270,659,1265,690,1169,687],
 garage:[779,551,869,543,861,646,783,655],
 grille:[990,267,1008,274,1006,312,989,309],
 steps:[394,632,460,633,432,677,348,676],
 sign:[695,100,733,97,729,161,691,163]
}
const white=0xe5dac0,metal=0x575556,dark=0x292729,black=0x141315,orange=0xffb043,gold=0xd6942b,red=0xb72b1b
function add(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 let g=geo.index?geo.toNonIndexed():geo,t=tiles[m],c=new T.Color(t?0xffffff:m)
 g.computeVertexNormals()
 let p=g.attributes.position,uv=g.attributes.uv,cs=[],lamp=[]
 for(let i=0;i<p.count;i++){
 let u=uv.getX(i),v=1-uv.getY(i)
 if(t){
 let val=k=>((1-u)*t[k]+u*t[k+2])*(1-v)+((1-u)*t[k+6]+u*t[k+4])*v
 uv.setXY(i,val(0)/1672,1-val(1)/941)
 }else uv.setXY(i,-1,0)
 cs.push(c.r,c.g,c.b);lamp.push(m===orange?1:['glass','glass2','hall','window','door','truss'].includes(m)?.45:0)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setAttribute('lamp',new T.Float32BufferAttribute(lamp,1))
 g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))).translate(x,y,z)
 list.push(g)
}
function box(m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz)}
function rod(m,x,y,z,r,h,rx=0,rz=0,n=16,r2=r){add(new T.CylinderGeometry(r2,r,h,n),m,x,y,z,rx,0,rz)}
function link(m,a,b,r){
 let A=new T.Vector3(...a),B=new T.Vector3(...b),L=B.clone().sub(A),C=A.clone().lerp(B,.5)
 add(new T.CylinderGeometry(r,r,L.length(),8).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),L.normalize())),m,C.x,C.y,C.z)
}
function face(m,a,b,c,d){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d].flat(),3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,1,1,0,0,0],2))
 add(g,m)
}
function tier(x,z,w,d,y,h,k,m,mt='iron',f=m){
 let row=(y,u,v)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[x+a,y,z+b])
 let a=row(y,w/2,d/2),b=row(y+h,w/2-k,d/2-k)
 for(let j=0;j<4;j++)face(j==1?f:m,b[j],b[(j+1)%4],a[(j+1)%4],a[j])
 face(mt,b[1],b[2],b[3],b[0])
}
function rail(x,y,z,w){
 for(let i=0;i<=Math.ceil(w/.52);i++)box(metal,x-w/2+i*w/Math.ceil(w/.52),y+.14,z,.024,.28,.024)
 for(let h of [.09,.255])box(gold,x,y+h,z,w,.026,.024)
}
function glow(x,y,z,w=.26){box(dark,x,y,z,w+.11,.125,.15);box(orange,x,y,z+.082,w,.05,.041)}
function aerial(x,y,z,h){
 rod(metal,x,y+h*.23,z,.074,h*.46);rod(dark,x,y+h*.61,z,.027,h*.78)
 for(let v of [.17,.28,.41])rod(black,x,y+h*v,z,.096,.082)
 rod(orange,x,y+h,z,.026,.08)
}
function fan(x,y,z,r){
 box('rim',x,y,z,r*2.26,.18,r*2.26,.04);rod(black,x,y+.105,z,r,.07)
 for(let i=0;i<8;i++)box(metal,x,y+.16,z,r*1.91,.036,r*.069,0,0,i*pi/8)
 rod(metal,x,y+.19,z,r*.25,.082)
 for(let s of [.5,.77,.97])add(new T.TorusGeometry(s*r,.016,4,24),metal,x,y+.186,z,H)
}
function doorFrame(x,y,z,w,h){
 for(let s of S){
 box('base',x+s*w*.5,y+h*.39,z,.24,h*.78,.42,.035)
 link(dark,[x+s*w*.5,y+h*.78,z],[x+s*w*.41,y+h,z],.153)
 box('chevrons',x+s*(w*.5-.06),y+h*.34,z+.223,.191,h*.71,.022)
 }
 box('rim',x,y+h,z,w*.85,.298,.42,.035)
 for(let i of [-1,0,1])glow(x+i*w*.286,y+h-.054,z+.219,w*.067)
}
if(kind=='Factory'||kind=='Gate'){
 const factory=kind=='Factory'
 if(factory){
 box('rim',0,-.075,0,20.7,.354,16.7,.11)
 for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++)box('floor',j*2.28,.104,k*2.36,2.257,.054,2.342)
 tier(0,-2.16,13.51,10.97,.14,5.941,.543,'wall','roof','base')
 tier(0,-2.42,13.39,10.627,6.014,.411,.135,'iron','roof')
 box('hall',0,2.752,3.424,10.401,5.146,.144)
 doorFrame(0,.158,3.619,10.629,5.357)
 box('truss',0,5.107,3.786,8.773,.489,.427)
 box('glass2',0,6.213,3.692,9.979,1.121,.38)
 box('rim',0,6.867,3.765,10.293,.218,.789)
 for(let j=-5;j<=5;j++)box(metal,j*.935,6.163,3.92,.08,1.04,.165)
 rail(0,6.985,4.029,10)
 for(let j=-4;j<=4;j++)box('rim',0,6.517,-2.347+j*.911,9.782,.192,.837,.051)
 for(let j of [-1,1]){
 box('red2',j*5.52,6.727,-1.84,.867,.626,10.664,.061)
 box('red2',0,6.792,-1.84+j*3.672,11.133,.486,.689,.081)
 box('wall',j*5.948,3,3.128,1.046,5.685,1.725,.083,-.084)
 box('chevrons',j*5.315,1.95,3.954,.406,3.587,.121)
 for(let i=0;i<10;i++)box(gold,j*4.897,.153,4.108+i*.435,.66,.032,.166,0,0,-j*.457)
 for(let i=0;i<4;i++)glow(j*(1.495+i*.473),4.937,4.011,.273)
 for(let i=0;i<3;i++){
 let x=j*8.044,z=-5.93+i*3.037
 tier(x,z,3.821,3.007,.102,4.433,.275,'side','iron')
 rod('rim',x,4.619,z,1.189,.58)
 rod('base',x,6.307,z,1.033,3.422)
 for(let y of [5,6.6,7.74,8.31])rod(y==7.74?'red2':'iron',x,y,z,1.12,y==7.74?.812:.168)
 rod(black,x,8.424,z,.981,.107)
 for(let t of S)link(metal,[x+t*.86,4.77,z+.75],[x+t*.86,8.39,z+.75],.046)
 }
 tier(j*8.294,3.116,3.734,5.867,.139,3.743,.316,'side','iron','wall')
 box('grille',j*8.29,2.112,5.952,2.53,2.691,.098,0,-.083)
 glow(j*8.298,3.465,5.886,1.663)
 fan(j*8.292,3.9,3.264,1.22)
 rail(j*8.29,3.901,5.71,3.1)
 aerial(j*9.499,3.9,1.627,3.297)
 }
 }else{
 box('roof',0,-.08,0,12,.233,9.936)
 for(let i=-4;i<=4;i++)box(gold,0,.062,i*1.047,.097,.032,.551)
 for(let s of S){
 let x=s*7.539
 tier(x,0,4.983,8.74,.004,1.4,.198,'base')
 tier(x,0,4.585,8.319,1.388,5.548,.401,'side','iron','wall')
 box('grille',x,3.47,4.044,2.537,3.291,.154,0,-.077)
 box('rim',x,7.126,0,4.239,.487,7.93,.067)
 box('chevrons',s*5.355,3.208,4.169,.475,4.981,.229)
 for(let t of S){
 tier(s*10.98,t*1.78,2.26,3.53,0,4.177,.24,'wall','iron')
 rod('red2',s*11,4.284,t*1.78,.68,.192)
 rod(orange,s*11,4.483,t*1.78,.32,.213)
 link('rim',[s*5.78,7.404,t*2.79],[s*5.78,11.201,t*.614],.343)
 box('red2',s*5.76,9.136,t*1.708,.93,4.42,1.224,.089,-.54*t)
 }
 fan(x,7.411,1.47,1.127)
 aerial(x,7.412,-1.621,3.428)
 rail(x,7.401,3.873,4.13)
 glow(x,6.091,4.051,1.623)
 for(let j=-2;j<=2;j++)box(orange,s*4.835,.075,j*1.785,.186,.053,.887)
 }
 box('rim',0,6.937,0,13.262,1.12,5.471,.112)
 tier(0,0,10.932,5.579,7.483,1.98,.323,'glass','roof','glass2')
 for(let j=-5;j<=5;j++)box(dark,j*.945,8.44,2.689,.082,1.917,.103,0,-.16)
 box('white',0,9.609,0,10.943,.429,5.534,.074)
 rail(0,9.833,2.591,10.19)
 for(let j=-3;j<=3;j++)glow(j*1.221,6.879,2.809,.769)
 fan(0,9.865,0,1.393)
 }
 return mergeGeometries(list)
}
if(kind=='TankFarm'){
 rod('base',0,.34,0,4.22,.68,0,0,32)
 rod('cab',0,4.24,0,3.986,7.32,0,0,32)
 rod('red2',0,5.456,0,4.034,2.108,0,0,32)
 for(let y of [.69,1.877,4.422,6.518,7.84])rod('rim',0,y,0,4.12,.189,0,0,32)
 rod('iron',0,8.082,0,4.124,.328,0,0,32,3.547)
 fan(0,8.24,0,1.76)
 for(let i=0;i<24;i++){
 let a=i*pi/12
 let p=(a,y,r=3.54)=>[r*Math.cos(a),y,r*Math.sin(a)]
 link(metal,p(a,8.21),p(a,9.01),.041)
 for(let y of [8.56,8.96])link(gold,p(a,y),p(a+pi/12,y),.036)
 if(i%2==0)link(metal,p(a,.63,4.047),p(a,7.884,4.047),.052)
 }
 for(let j of S){
 rod(metal,.48*j,4.488,4.227,.071,8.976)
 link('rim',[4.3,8.67,j*.514],[2.59,8.67,j*.514],.224)
 rod('rim',4.344,4.389,j*.514,.224,8.797)
 for(let y of [1,3,5,7,8.4])rod('red',4.344,y,j*.514,.292,.235)
 }
 for(let i=0;i<17;i++)box(gold,0,.46+i*.51,4.226,1.027,.069,.074)
 return mergeGeometries(list)
}
// Mechanical details on command block
for(let s of S){
 for(let i=0;i<7;i++){
 let x= -1.02+s*(2.26+i*.217)
 box('rim',x,3.855,3.754,.111,.96,.211)
 }
 for(let i=0;i<5;i++){
 let z=-4.991+i*1.192
 box('rim',-.95+s*5.413,5.154,z,.546,2.36,.107)
 }
 for(let i=0;i<3;i++)glow(-.931+s*(.782+i*1.119),4.214,3.693,.267)
}


// Service apron
box('rim',0,-.058,0,24.4,.44,19.5,.134)
for(let a=-5;a<=5;a++)for(let b=-4;b<=4;b++)box('floor',a*2.2,.16,b*2.135,2.184,.045,2.126)
for(let s of S){
 for(let i=-5;i<=5;i++){box('base',i*2.18,.198,9.57*s,2.16,.064,.23);if(i%2)glow(i*2.18,.252,9.54*s,.16)}
 for(let j=-4;j<=4;j++){box('iron',12*s,.193,j*2.1,.24,.07,2.08);if(j%2==0)glow(12*s,.27,j*2.1,.11)}
 for(let j=0;j<15;j++)box(gold,5.41+s*2.62,.191,3.43+j*.409,.049,.015,.241)
}
for(let j=0;j<9;j++)box(gold,-1.76+j*.44,.191,9.068,.18,.012,.44,0,0,-.48)
// Armored command block
tier(-.95,-1.22,11.8,10.34,.19,3.55,.82,'base','roof')
tier(-.95,-1.28,10.51,9.21,3.72,2.66,.36,'white','iron','iron')
tier(-.95,-1.31,9.81,8.71,6.39,.35,.11,'rim','iron')
tier(-1.33,-1.6,7.55,6.49,6.72,.91,.17,'cab','iron','window')
tier(-1.57,-1.95,4.14,4.11,7.62,1.3,.14,'cab','iron','cab')
for(let s of S){
 box('red',-1.53+s*.39,8.42,.04,.796,1.47,.39,.065)
 box('hatch',-1.46+s*1.32,8.2,.046,.7,.66,.149)
 for(let j=0;j<3;j++)aerial(-1.5+s*(1.6-.46*j),8.944,-1.13-j*.75,2.23-j*.41)
 fan(-1.13+s*2.74,7.69,-2.11,.56)
 rail(-1.12+s*3.01,6.74,2.32,2.57)
}
rod('rim',-1.49,9.215,-1.71,.34,.59);add(new T.SphereGeometry(.336,16,10),white,-1.49,9.54,-1.71)
rail(-1.22,7.67,1.44,7.11)
for(let j=-3;j<=3;j++)box('rim',-1.24+j,7.23,1.646,.077,.76,.24)
// Sloping glazed bridge, three distinct spans
let A=[[-5.17,2.65],[-3.09,4.19],[1.21,4.19],[3.26,2.65]]
for(let j=0;j<3;j++){
 let [x,z]=A[j],[u,v]=A[j+1],pad=(p,h,a,b)=>[a+(b-a)*p,h,z+(v-z)*p]
 function line(t,h,k=1){return [-.95+(x+.95+(u-x)*t)*k,h,(z+(v-z)*t)*k]}
 for(let [a,b,k,l,m] of [[4.5,4.86,.89,.93,'rim'],[4.86,6.34,.93,1,j==1?'glass2':'glass'],[6.34,6.66,1.04,1,'iron']]){
 face(m,line(0,b,l),line(1,b,l),line(1,a,k),line(0,a,k))
 }
 face('roof',line(0,6.66,.58),line(1,6.66,.58),line(1,6.66),line(0,6.66))
 let n=j==1?5:3
 for(let i=0;i<=n;i++)link(metal,line(i/n,4.78,.931),line(i/n,6.34,1.005),.041)
 link(dark,line(0,6.32,1.01),line(1,6.32,1.01),.051)
 for(let i=0;i<n;i++){let [x,y,z]=line((i+.5)/n,4.475,.915);glow(x,y,z)}
}
rail(-.935,6.67,4.076,4.24)
// Sculpted swept fins, each a closed rib with tapered sections
for(let s of S){
 let prev
 const rows=[[2.7,5.85,1.27,.98],[3.59,5.52,.93,.96],[4.13,4.62,.76,.87],[4.8,4.04,.43,.812],[6.84,3.56,-.21,.737],[7.91,2.73,-.658,.648],[8.91,1.54,-.875,.51],[9.63,-.58,-.89,.32]]
 for(let [y,z,f,w] of rows){
 let x=-.95+s*(4.31+(y-4)*.031)
 let r=[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,f],[x-w/2,y,f]]
 if(prev)for(let i=0;i<4;i++){
 let j=(i+1)%4;face(i==0?'red':'red2',r[i],r[j],prev[j],prev[i])
 link(0x611f18,r[i],prev[i],.018)
 if(i==0||i==2)link(0x7b1d17,r[i],r[j],.016)
 }
 prev=r
 }
 face('red',...prev)
}
// Entrance stair tower
const X=-1.45
tier(X,4.1,5.47,3.94,.184,.85,.14,'base')
tier(X,4.05,4.87,3.16,1.025,3.16,.83,'base','iron')
box('hatch',X,3.56,5.27,1.95,.98,.59,.1)
box('door',X,1.966,5.98,1.64,1.92,.092)
doorFrame(X,1.01,6.046,1.89,2.01)
for(let s of S){
 let x=X+s*1.33
 box('white',x,2.074,5.98,.62,2.16,.57,.065)
 box('white',x,3.52,5.799,.62,1.432,.514,.053,-.61)
 box('iron',x,2.252,6.281,.277,.834,.026)
 box(orange,x,2.19,6.304,.041,.24,.026)
 box('cab',x,1.28,6.615,.834,.87,.966,.098)
 rail(X+s*1.93,1.04,6.137,1.21)
}
for(let j=0;j<9;j++)box('rim',X,1.015-j*.093,6.507+.195*j,2.04,.111,.215)
for(let s of S)link('iron',[X+1.16*s,1.12,6.37],[X+1.16*s,.29,8.25],.123)

// Motor pool. Recessed work bays with individual arches.
for(let s of S){
 let x=s>0?6.71:-8.48,w=s>0?8.94:6.47,z=s>0?.52:.1,d=s>0?10.54:9.38
 tier(x,z,w,d,.184,.71,.093,'base','base')
 tier(x,z,w-.185,d-.18,.892,2.596,1.09,'side','roof','wall')
 tier(x,z,w-2.31,d-2.36,3.485,.266,.096,'rim','roof')
 let b=s>0?6.88:-8.23
 tier(b,-1.19,w-2.52,6.89,3.74,1.3,.561,'white','iron','window')
 tier(b,-1.19,w-3.43,5.918,5.04,.184,.068,'rim','iron')
 rail(x,3.78,z+d/2-1.352,w-2.8)
 rail(b,5.23,1.507,w-4.11)
 for(let t of S){
 box('grille',b+t*(w-4.58)*.44,4.51,2.014,.64,1.14,.08,.018,-.416)
 fan(b+t*1.022,5.25,-.027,.582)
 }
 for(let j=0;j<3;j++){
 let a=x+s*(w/2-.134),v=1.02-j*1.86
 rod('pipe',a,1.56,v,.491,2.425)
 for(let y of [.45,1.05,2.28,2.74])rod('rim',a,y,v,.517,.102)
 rod(metal,a,2.923,v,.268,.33)
 link(dark,[a,3.11,v],[a-s*1.524,3.13,v],.11)
 }
 for(let i=0;i<5;i++)glow(x+(i-2)*1.31,.488,z+d/2+.023,.18)
 tier(x,-5.663,w-1.22,4.166,.184,3.09,.387,'wall','roof')
 for(let t of S)fan(x+1.43*t,3.32,-5.876,.943)
}
for(let s of S){
 box('grille',-8.21+s*1.16,2.248,4.21,1.55,1.98,.055,0,-.417)
 if(s==1)for(let j=0;j<3;j++)aerial(-8.72+j*.44,5.248,-2.817,2.13-.343*j)
}
let ax=5.254
box('hall',ax,1.508,5.958,5.687,2.674,.102)
doorFrame(ax,.22,6.232,5.94,2.62)
box('truss',ax,2.721,6.25,4.73,.211,.32)
for(let s of S){
 let p=ax+s*3.598
 box('wall',p,1.739,5.457,1.011,2.965,1.211,.078,-.181)
 box('rim',p,.584,5.787,1.102,.747,1.209,.079)
 box('base',ax+s*2.906,1.083,6.607,.215,1.895,.182)
 box('chevrons',ax+s*2.909,1.087,6.721,.186,1.67,.027)
 for(let j=0;j<3;j++)glow(ax+s*(1.38+j*.467),2.405,6.254,.19)
}
box('vent',9.795,2.123,5.466,.871,1.938,.085,0,-.394)
box('white',ax,3.201,5.39,6.525,.5,1.251,.065,-.087)
rail(ax,3.528,5.876,6.26)
// Parabolic dish with ribbed back and illuminated feed
let dish=new T.Group(),saved=list;list=[]
let rings=[]
for(let j=0;j<=12;j++)rings.push(new T.Vector2(j*.189,.00494*j*j))
add(new T.LatheGeometry(rings,48),0xe9dfcd)
for(let j=0;j<16;j++){
 let a=j*pi/8
 for(let k=0;k<6;k++){
 let pt=i=>[Math.cos(a)*i*.378,.01976*i*i-.021,Math.sin(a)*i*.378]
 link(metal,pt(k),pt(k+1),.024)
 }
}
for(let i of [1,2,3])add(new T.TorusGeometry(.754*i,.027,5,48),metal,0,.079*i*i,0,H)
rod(metal,0,1.081,0,.076,2.182)
rod('rim',0,2.22,0,.247,.456)
rod(orange,0,2.473,0,.19,.052)
for(let i=0;i<3;i++)link(dark,[1.8*Math.sin(i*pi*2/3),.431,1.8*Math.cos(i*pi*2/3)],[0,2.021,0],.032)
let geom=mergeGeometries(list);list=saved
geom.rotateZ(-.69).rotateX(-.133).translate(8.19,6.99,-2.51);list.push(geom)
rod('cab',7.96,5.572,-2.51,1.394,.785)
rod('red2',7.96,5.692,-2.51,1.405,.174)
rod('iron',7.96,6.116,-2.51,1.021,.502,0,0,16,.697)
rod(dark,7.76,6.542,-2.51,.392,.764)
rod(metal,7.78,6.661,-2.51,.323,1.035,H)
rod(gold,7.78,6.661,-1.98,.147,.048,H)
link(dark,[7.79,6.65,-2.51],[8.2,6.99,-2.51],.29)
// Yard crates and utility trucks
for(let [x,z] of [[-9,6.21],[-7.74,6.24],[-8.36,7.416],[1.11,6.94],[2,7.13],[-6.66,6.155],[9.88,7.031]]){
 box('crate',x,.608,z,1.086,.837,.847,.034)
 for(let s of S)box('rim',x+.31*s,.608,z,.062,.868,.878)
}
for(let [x,z] of [[-.1,8.72],[8.25,8.067],[-6.12,7.93]]){
 box(dark,x,.467,z,.86,.163,1.81)
 box('cab',x,.747,z+.471,.823,.596,.702,.043)
 box(black,x,.857,z+.83,.672,.211,.041)
 box('crate',x,.754,z-.412,.758,.516,.94,.021)
 for(let s of S){
 for(let t of S){rod(black,x+s*.419,.398,z+t*.546,.209,.139,0,H,12);rod(metal,x+s*.493,.398,z+t*.546,.088,.026,0,H,10)}
 box(orange,x+s*.288,.621,z+.842,.121,.068,.033)
 }
}
for(let x of [-10.83,-5.195,1.529,10.856]){
 for(let z of [7.879,8.888]){
 box(dark,x,.417,z,.1,.448,.1);box(orange,x,.652,z,.141,.089,.141)
 }}
const g=mergeGeometries(list)
g.computeBoundingBox()
console.log('HQ',g.attributes.position.count/3,g.boundingBox)
return g
}

