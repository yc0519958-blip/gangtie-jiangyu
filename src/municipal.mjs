import * as T from 'three'
import {masonry,slates,flags} from './oldtown.mjs'
import {services} from './utilities.mjs'

const drum=new T.CylinderGeometry(.5,.5,1,24),spire=new T.ConeGeometry(.71,1,4,1,false,Math.PI/4)
const dome=new T.SphereGeometry(.5,20,10),ring=new T.TorusGeometry(.5,.022,5,32)
const cream=0xf4e2bc,slate=0x34495d,iron=0x27373f,brick=0xad5034,brass=0xd49a48,teal=0x367a78,steel=0x819296,red=0xb72f20
export function municipal(id,part,kit,tree,plumes){
 const box=(x,y,z,w,h,d,c,m=0,rz=0,rx=0)=>part(x,y,z,w,h,d,c,undefined,rz,rx,0,m)
 const pipe=(x,y,z,w,h,c,g=drum,rz=0,rx=0)=>part(x,y,z,w,h,w,c,g,rz,rx,0,7)
 const hoop=(x,y,z,w,c)=>part(x,y,z,w,w,w,c,ring,0,Math.PI/2,0,7)
 function window(x,y,z,w,h){
  box(x,y,z,w+.27,h+.3,.26,cream)
  box(x,y,z+.14,w,h,.14,0x456377,8)
  box(x,y,z+.23,.079,h,.08,iron,7)
  box(x,y+h*.21,z+.23,w,.075,.08,iron,7)
  box(x,y-h*.5-.12,z+.14,w+.47,.146,.49,cream)
 }
 function hall(x,z,w,d,h,c,roof){
  box(x,h/2,z,w,h,d,c,masonry)
  for(const y of [.55,h-.31,h])box(x,y,z,w+.39,.253,d+.33,y===h-.31?iron:cream)
  for(const s of [-1,1]){
   for(const j of [-1,1])box(x+s*(w/2-.128),h/2,z+j*d/2,.421,h,.375,cream)
   for(let i=-1;i<=1;i++){
    box(x+s*w/2,h*.54,z+i*d*.275,.19,h*.52,d*.19,cream)
    box(x+s*(w/2+.11),h*.54,z+i*d*.275,.132,h*.47,d*.15,0x405e67,8)
    box(x+s*(w/2+.19),h*.54,z+i*d*.275,.06,.106,d*.16,cream)
   }
  }
  kit.roof(x,h+.19,z,w+.93,d+.73,Math.min(d*.31,2.86),roof,c)
 }
 function vessel(x,z,w,h,c){
  pipe(x,.58,z,w+.5,.68,iron)
  pipe(x,h*.5+.48,z,w,h,c)
  pipe(x,h+.48,z,w+.04,w*.37,steel,dome)
  for(let j=0;j<5;j++)hoop(x,.91+j*(h-.52)/4,z,w,iron)
  pipe(x,h+.48+w*.18,z,w*.31,.31,brass)
  for(const s of [-1,1])box(x+s*.36,h*.5+.62,z+w*.5+.08,.078,h+.4,.09,iron)
  for(let j=1;j<h+.71;j+=.47)box(x,j,z+w*.5+.102,.75,.059,.092,cream)
 }
 function garage(x,z,c){
  kit.arch(x,.33,z,3.29,4.46,cream)
  kit.arch(x,.33,z+.094,2.94,4.21,iron)
  for(const s of [-1,1]){
   box(x+.689*s,1.953,z+.23,1.318,3.2,.139,c,5)
   window(x+.691*s,2.623,z+.326,.847,.839)
   box(x+.179*s,1.57,z+.357,.085,.421,.097,brass,7)
  }
  box(x,3.657,z+.23,3.23,.182,.398,cream)
  for(let i=-1;i<=1;i++)box(x+i*.554,3.968,z+.225,.069,.643,.072,brass)
 }
 box(0,.138,0,15.96,.276,15.96,0xaf9e84,flags)
 kit.lantern(-6.931,6.96)
 if(services[id]){
  const fire=id==='fire',care=id==='clinic',paint=fire?red:care?teal:slate
  const wall=fire?brick:care?0xe8d8af:0x9b8c76
  hall(0,-1.37,12.18,8,8.33,wall,care?teal:slate)
  box(0,4.981,-1.37,12.66,.244,8.44,cream)
  for(const s of [-1,1]){
   for(let k=1;k<=2;k++)window(s*(k*1.88+.88),6.618,2.72,1.22,1.971)
   if(fire)garage(s*3.781,2.712,paint)
   else for(let k=1;k<=2;k++)window(s*(k*1.88+.88),2.65,2.72,1.194,2.48)
   box(s*4.51,.498,5.88,3.61,.43,1.38,cream)
   for(let i=-3;i<=3;i++)pipe(s*4.51+i*.46,.965,5.88,.827,.846,i%2?0x486a33:0x648448,dome)
   tree(s*6.72,-4.76,5.37)
  }
  box(0,5.832,1.56,3.76,11.19,4.186,wall,masonry)
  for(const y of [4.98,8.312,10.76,11.46])box(0,y,1.56,4.22,.242,4.61,cream)
  garage(0,3.706,paint)
  window(0,6.644,3.72,1.95,2.1)
  if(care){
   box(0,9.557,3.756,1.85,.52,.23,teal)
   box(0,9.557,3.756,.52,1.85,.241,teal)
  }else{
   pipe(0,9.542,3.723,1.996,.243,iron,drum,0,Math.PI/2)
   pipe(0,9.542,3.87,1.742,.082,cream,drum,0,Math.PI/2)
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(.714*Math.sin(a),9.542+.714*Math.cos(a),3.934,.07,.169,.04,iron,0,-a)
   }
   box(-.166,9.731,3.971,.09,.533,.061,iron,0,.741)
   box(.27,9.687,3.971,.09,.71,.061,iron,0,-1.12)
  }
  pipe(0,13,1.56,4.559,3.112,paint,spire)
  pipe(0,14.822,1.56,.116,1.764,brass)
  box(.783,15.236,1.56,1.458,.762,.078,paint)
  return
 }
 if(id==='well'){
  vessel(-4.92,-4.71,3.66,4.12,brass)
  vessel(4.84,-4.58,3.66,4.12,steel)
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    part(s*1.747,7,j*1.747,.36,13.928,.362,iron,undefined,s*.167,-j*.167)
    for(let i=0;i<5;i++){
     const d=2.91-i*.475
     box(0,1.81+i*2.662,s*d,d*1.81,.181,.189,brick,7,j*Math.atan2(2.56,d*1.55))
    }
   }
  }
  for(let j=0;j<=5;j++){
   const w=6.229-j*.905
   box(0,.5+j*2.661,0,w,.244,w,j%2?iron:brass,7)
  }
  pipe(0,7,0,.495,14,steel)
  pipe(0,14.606,0,2.5,1.437,brick,spire)
  for(const x of [-4,4])pipe(x,1.21,1,.395,8,brass,drum,0,Math.PI/2)
  pipe(0,1.21,5,.469,8.41,brass,drum,Math.PI/2)
 }else if(id==='pump'||id==='filter'){
  const dual=id==='filter'
  hall(0,-3.944,12.18,4.362,4.64,dual?cream:brick,teal)
  for(let i=-2;i<=2;i++)window(i*2.3,2.632,-1.72,1.383,2.339)
  for(const x of dual?[-3.392,3.392]:[-2.61]){
   pipe(x,1.16,2.84,6.29,1.781,steel)
   hoop(x,2.041,2.84,6.18,cream)
   pipe(x,2.066,2.84,5.868,.049,0x3996a0)
   pipe(x,2.383,2.84,.774,.738,cream)
   box(x,2.51,2.84,6.57,.225,.598,iron,7)
   for(const s of [-1,1])box(x,2.908,2.84+s*.278,6.313,.075,.066,brass,7)
   for(let j=-3;j<=3;j++)box(x+j*.965,2.701,2.84,.071,.455,.562,iron)
  }
  if(!dual){
   vessel(4.32,2.55,3.96,6.36,teal)
   pipe(1.39,1.277,2.75,.737,3.76,brass,drum,Math.PI/2)
  }
 }else if(id==='freight'){
  hall(0,-2.49,12.48,7.22,5.44,brick,slate)
  for(let i=-1;i<=1;i++)garage(i*3.887,1.192,teal)
  for(let i=-1;i<=1;i++){
   box(i*3.886,.341,4.19,3.591,.068,5.678,0x555759)
   for(const s of [-1,1])box(i*3.886+s*1.639,.395,4.19,.092,.049,5.568,brass)
  }
 }else{
  const power=id==='turbine'
  hall(-2.68,2.781,7.556,6.076,5.667,brick,slate)
  for(let j=-1;j<=1;j++)window(-2.68+2.15*j,3.012,5.883,1.398,3.33)
  for(const x of [-4.54,.139]){
   vessel(x,-3.87,3.427,power?4:8.528,power?steel:brass)
   pipe(x,2.24,-1.025,.561,3.54,brass,drum,0,Math.PI/2)
  }
  if(power){
   for(const z of [-3.76,1.237]){
    pipe(4.701,7,z,2.192,13.72,brick)
    for(let i=0;i<4;i++)pipe(4.701,10+i*1.042,z,2.229,.532,cream)
    pipe(4.701,13.853,z,2.45,.492,iron)
    plumes.push([4.701,14,z])
   }
   for(let i=0;i<4;i++)pipe(3.166+i*.962,1.196,5,.716,1.833,steel)
  }else{
   vessel(4.853,-3.784,2.97,13.47,steel)
   vessel(4.559,2.74,4.855,5.12,cream)
   for(const y of [3.83,5.12,7.27])pipe(2.43,y,-3.7,.378,4.745,brass,drum,Math.PI/2)
  }
 }
}
