import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const enamel=new RoundedBoxGeometry(1,1,1,2,.15),disc=new T.CylinderGeometry(.5,.5,1,24)
const tire=new T.TorusGeometry(.355,.114,9,28).rotateY(Math.PI/2)
const apple=new T.IcosahedronGeometry(.5,1)
const rubber=0x252427,chrome=0xd2c8aa,black=0x23282d,cream=0xffe2ac
export function axle(part){
 for(const s of [-1,1]){
  part(.91*s,0,0,1,1,1,rubber,tire)
  const hub=(offset,r,c)=>part(s*(.91+offset),0,0,r,.082,r,c,disc,Math.PI/2,0,0,7)
  hub(0,.58,black);hub(.04,.51,chrome);hub(.07,.393,black);hub(.097,.207,chrome)
  for(let i=0;i<6;i++)part(s*1.004,0,0,.05,.445,.037,chrome,undefined,0,i*Math.PI/6,0,7)
 }
}
export function coach(part,style){
 const paint=[0x913926,0x1d605c,0x365071,0xc97c21,0xbc3020,0x347e78,0x25415a][style],wood=0xa05a30
 const box=(x,y,z,w,h,d,c,m=0,rx=0)=>part(x,y,z,w,h,d,c,undefined,0,rx,0,m)
 const curve=(x,y,z,w,h,d,c)=>part(x,y,z,w,h,d,c,enamel,0,0,0,7)
 const lamp=(x,y,z,w,d,c,m)=>part(x,y,z,w,d,w,c,disc,0,Math.PI/2,0,m)
 box(0,.57,0,1.56,.24,4.54,black)
 curve(0,1.11,1.79,1.27,.84,1.37,paint)
 curve(0,1.18,.49,1.74,1.03,1.27,paint)
 curve(0,1.93,.48,1.64,.76,1.11,0x457087)
 box(0,1.95,1.058,.052,.68,.06,chrome,7)
 curve(0,2.34,.48,1.96,.176,1.48,black)
 curve(0,1.11,2.457,1.19,.85,.16,chrome)
 box(0,1.11,2.55,1.02,.718,.056,black)
 for(let i=-6;i<=6;i++)box(i*.078,1.11,2.59,.027,.69,.043,chrome,7)
 curve(0,.56,2.51,2.19,.151,.19,chrome)
 curve(0,.58,-2.32,2.13,.137,.15,chrome)
 lamp(0,1.55,2.44,.15,.18,0xebaf47,7)
 for(const s of [-1,1]){
  for(const z of [-1.51,1.53]){
   curve(.91*s,1.033,z,.475,.128,1.02,black)
   for(const j of [-1,1])box(.91*s,.85,z+j*.587,.476,.122,.533,black,0,j*.85)
  }
  box(.929*s,.52,0,.443,.118,1.632,black)
  box(1.15*s,.53,0,.047,.072,1.63,chrome,7)
  for(let i=0;i<7;i++)box(.639*s,1.25,1.49+.086*i,.039,.306,.037,black,0,.17)
  for(const z of [-.044,1.033])box(.812*s,1.94,z,.115,.748,.105,paint)
  box(.873*s,1.572,.507,.074,.068,1.13,chrome,7)
  box(.894*s,1.425,.186,.059,.056,.237,chrome,7)
  box(.958*s,1.886,.94,.359,.04,.048,chrome,7)
  curve(1.134*s,1.979,.94,.177,.259,.077,black)
  lamp(.824*s,1.277,2.27,.403,.315,black,7)
  lamp(.824*s,1.277,2.449,.354,.085,chrome,7)
  lamp(.824*s,1.277,2.498,.298,.045,cream,11)
  lamp(.781*s,.798,-2.359,.17,.084,0xd62f17,0)
 }
 if(style===3){
  box(0,.84,-1.23,1.83,.26,2.28,black,7)
  lamp(0,1.67,-1.25,1.738,2.165,0xe9c179,7)
  for(const z of [-2.297,-1.23,-.26])lamp(0,1.67,z,1.794,.116,paint,7)
  box(0,2.557,-1.27,.553,.173,.56,black,7)
 }else if(style===1||style>=4){
  if(style>=4){
   const mark=style===5?0x187766:paint
   for(const s of [-1,1]){
    box(.993*s,1.837,-1.252,.063,.166,.646,mark)
    box(.994*s,1.837,-1.252,.061,.646,.166,mark)
   }
   box(0,2.526,.433,.957,.181,.298,style===4?0xf24819:0x3597dd)
   if(style===4){
    for(const s of [-1,1])box(s*.312,2.667,-1.13,.083,.094,2.67,chrome)
    for(let i=0;i<8;i++)box(0,2.674,-2.345+i*.34,.664,.073,.083,chrome)
   }
  }
  curve(0,1.59,-1.26,1.924,1.829,2.239,cream)
  curve(0,2.468,-1.26,2.063,.194,2.316,paint)
  for(const s of [-1,1]){
   box(.971*s,1.38,-1.26,.03,.24,2.12,paint)
   box(.474*s,1.651,-2.384,.887,1.359,.07,paint)
   box(.473*s,1.98,-2.43,.707,.503,.034,black)
   box(.092*s,1.436,-2.45,.073,.192,.055,chrome,7)
  }
 }else{
  box(0,.861,-1.24,1.86,.219,2.187,wood,5)
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    box(.919*s,1.069+j*.217,-1.245,.096,.187,2.17,wood,5)
    box(0,1.069+j*.217,-1.245+s*1.04,1.763,.187,.085,wood,5)
    box(.985*s,1.263,-2.226+j*.964,.081,.838,.102,black)
   }
   for(const z of [-1.8,-.77]){
    if(!style){
     part(.436*s,1.494,z,.844,1.083,.844,0xc88342,disc,0,0,0,5)
     for(const y of [1.146,1.877,2.033])part(.436*s,y,z,.877,.066,.877,black,disc)
    }else{
     box(.434*s,1.42,z,.832,.871,.928,0x96502c,5)
     for(let k=0;k<9;k++)part(s*(.19+.24*(k%3)),1.893,z+.27*(Math.floor(k/3)-1),.275,.292,.276,k%3?0xf2a72a:0xc13b1e,apple)
    }
   }
  }
 }
}

// Round the centreline corners, then offset the two lanes along their normals.
export function circuit(route){
 const pts=route.map(p=>new T.Vector3(p.x,0,p.z)),lane=1.46
 const curve=new T.CurvePath()
 let prev=pts[0]
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i],a=p.clone().lerp(pts[i-1],.32),b=p.clone().lerp(pts[i+1],.32)
  curve.add(new T.LineCurve3(prev,a));curve.add(new T.QuadraticBezierCurve3(a,p,b))
  prev=b
 }
 curve.add(new T.LineCurve3(prev,pts.at(-1)))
 const road=curve.getSpacedPoints(Math.ceil(curve.getLength()/1.35)),loop=[]
 for(let k=0;k<2;k++){
  for(let i=0;i<road.length;i++){
   const dir=road[Math.min(road.length-1,i+1)].clone().sub(road[Math.max(0,i-1)]).normalize()
   const side=new T.Vector3(dir.z,0,-dir.x)
   for(let j=0;j<(i===road.length-1?8:1);j++){
    const a=j*Math.PI/8
    loop.push(road[i].clone().addScaledVector(side,lane*Math.cos(a)).addScaledVector(dir,lane*Math.sin(a)))
   }
  }
  road.reverse()
 }
 const path=new T.CatmullRomCurve3(loop,true)
 path.arcLengthDivisions=loop.length*2
 return path
}
