import * as T from 'three'
import {masonry,flags} from './oldtown.mjs'

// Local +Z is the loading apron. Every frame, mullion and floor stripe is
// batched with the shell. Moving vehicles and hoist are attached separately.
const metal=7,glass=8,lit=9,sheet=10,lamp=11
const frame=0x293137,black=0x131b20,slate=0x50616a,zinc=0x91a1a0,cream=0xdacdb0
const brick=0xa24930,brown=0x713522,oxide=0xb63521,ochre=0xe79b29,brass=0xb67034
const pane=0x507081,glow=0xffcb79,paint=0xffe5ae,green=0x386560
const tube=new T.CylinderGeometry(.5,.5,1,12)
const sides=[-1,1]
export function armory(id,lv,{part,box,beam,pipe,wheel,rails,plumes,barrel,crate,badge}){
 const main=id==='tank',w=main?47.85:15.87,d=main?31.85:15.87
 box(0,.15,0,w,.3,d,0x827b6f,flags)
 for(const s of sides)box(0,.302,s*(d*.5-.23),w-.04,.055,.37,0x4c4d48,metal)
 function duct(x,y,z,len,r,c,alongZ=false){
  part(x,y,z,r,len,r,c,tube,alongZ?0:Math.PI/2,alongZ?Math.PI/2:0,0,metal)
 }
 function window(x,y,z,width,h,hot=false,side=false){
  const skin=(a,b,c,e,f,g,k,t=metal)=>side?box(x+c,y+b,z+a,g,f,e,k,t):box(x+a,y+b,z+c,e,f,g,k,t)
  skin(0,0,0,width+.16,h+.22,.22,frame)
  skin(0,0,0,width,h,.25,hot?0xffbb69:pane,hot?lit:glass)
  const n=Math.ceil(width/1.65)
  for(let i=1;i<n;i++)skin(width*(i/n-.5),0,0,.073,h,.32,black)
  skin(0,.19*h,0,width,.075,.32,frame)
  skin(0,-h*.5-.14,0,width+.4,.13,.45,zinc)
 }
 function fan(x,y,z,r){
  box(x,y,z,r*2.36,.44,r*2.36,slate,metal)
  pipe(x,y+.26,z,r*2.11,.29,zinc)
  pipe(x,y+.4,z,r*1.92,.12,black)
  for(let j=0;j<4;j++)box(x,y+.49,z,r*1.76,.11,r*.24,slate,metal,0,Math.PI*j*.25)
  pipe(x,y+.58,z,r*.52,.21,zinc)
  for(let j=-3;j<=3;j++)box(x,y+.65,z+j*r*.24,r*1.48,.044,.04,frame)
 }
 function flue(x,z,h,r){
  pipe(x,h*.48,z,r,h*.96,slate)
  for(let i=0;i<6;i++)pipe(x,h*(.23+i*.12),z,r+.125,.13,black)
  for(let j=0;j<3;j++)pipe(x,h-2.6+j*.93,z,r+.08,.93,j===1?cream:oxide)
  pipe(x,h+.25,z,r+.29,.19,frame)
  pipe(x,h+.35,z,r*.85,.05,black)
  plumes.push([x,h+.4,z])
 }
 function warning(x,y,z,width){
  box(x,y,z,width,.39,.14,black)
  const n=Math.floor(width/.66)
  for(let j=0;j<n;j++)box(x+(j-(n-1)*.5)*.66,y,z+.081,.28,.44,.04,ochre,0,0,0,-.53)
 }
 function strip(x,y,z,width){
  box(x,y,z,width+.27,.28,.43,frame)
  box(x,y-.073,z+.124,width,.156,.292,glow,lamp)
 }
 function number(x,y,z,n,k=1){
  // Enamel bay plaques with stencil numerals.
  box(x,y,z,3.54*k,2.38*k,.15,oxide)
  for(const s of sides)box(x,y+s*k*1.09,z+.09,3.35*k,.063*k,.038,cream)
  for(let j=0;j<2;j++){
   const a=x+(j-.5)*1.41*k
   for(const m of [[0,1,2,4,5,6],[2,5],[0,2,3,4,6],[0,2,3,5,6],[1,2,3,5],[0,1,3,5,6],[0,1,3,4,5,6]][j?n:0]){
    const hor=m%3===0
    box(a+(hor?0:m%3===1?-.464:.464)*k,y+(hor?1-m/3:m<3?.5:-.5)*k*.792,z+.11,(hor?1.04:.211)*k,(hor?.19:.722)*k,.046,paint)
   }
  }
 }
 function stairs(x,z,h,n,width){
  for(let j=0;j<n;j++)box(x,.32+(j+.5)*h/n,z-j*.32,width,h/n,.36,slate,metal)
  for(const s of sides){
   const u=x+s*(width/2-.08)
   beam(u,.31,z,u,h+.22,z-(n-1)*.32,.12,frame)
   beam(u,1.21,z,u,h+1.12,z-(n-1)*.32,.081,ochre)
   for(let j=0;j<n;j+=3)box(u,.74+j*h/n,z-j*.32,.075,.97,.075,frame)
  }
 }
 function lane(x,z,width,len){
  box(x,.323,z,width,.04,len,0x474a48,flags)
  for(const s of sides){
   box(x+s*(width/2-.21),.35,z,.136,.041,len,ochre)
   box(x+s*width*.278,.36,z,.22,.066,len,black)
   box(x+s*width*.278,.4,z,.079,.027,len,zinc)
   for(let i=0;i<5;i++)box(x+s*(width/2-.555),.367,z+len/2-.61-i*.71,.47,.034,.24,paint,0,0,s*.31)
  }
 }
 function portal(x,z,width,height){
  for(const s of sides){
   const a=x+s*(width/2+.19)
   box(a,height/2+.22,z,.44,height,.5,frame,metal)
   box(a,1.74,z+.3,.5,2.88,.23,ochre)
   for(let j=0;j<4;j++)box(a,.74+j*.6,z+.442,.5,.246,.07,black)
   box(a,1.05,z+1.01,.34,1.55,.34,frame)
   box(a,1.69,z+1.01,.38,.33,.38,ochre)
  }
  box(x,height-.15,z,width,.61,.48,zinc,sheet)
  box(x,height+.56,z+.64,width+1.65,.24,1.84,frame,metal)
  warning(x,height+.5,z+1.56,width+1.7)
  strip(x,height+.1,z+1.24,width*.68)
 }
 function shell(x,z,width,depth,h,wall,open){
  const front=z+depth/2,back=z-depth/2,n=Math.max(3,Math.round(depth/3.87))
  box(x,h/2,back,width,h,.49,wall,masonry)
  box(x,h/2+open/2,front,width,h-open,.56,wall,masonry)
  for(const s of sides){
   const a=x+s*(width/2-.18)
   box(a,h/2,z,.49,h,depth,wall,masonry)
   box(a,.88,z,.74,1.22,depth+.29,slate,flags)
   for(let i=0;i<=n;i++){
    const u=back+i*depth/n
    box(a,h*.5,u,.75,h,.32,frame,metal)
    if(i<n)window(a+s*.28,h*.63,u+depth/n*.5,depth/n-.77,h*.32,i%3===1,true)
   }
   box(a,h-.15,z,.89,.32,depth+.67,cream)
   box(x,h-.16,z+s*depth/2,width+.53,.32,.78,cream)
   box(x,1.04,back,width+.28,1.44,.82,slate,flags)
  }
  for(let j=-1;j<=1;j++)window(x+j*width*.31,h*.64,back-.27,width*.26,h*.28,j===0)
  box(x,h,z,width+.64,.29,depth+.72,frame,metal)
 }
 function truss(x,y,z,w,h,n,color){
  for(const s of sides)box(x,y+s*h/2,z,w,.18,.32,color,metal)
  for(let i=0;i<n;i++){
   const a=x-w/2+i*w/n,sg=i%2?1:-1
   beam(a,y+sg*h/2,z,a+w/n,y-sg*h/2,z,.138,color)
  }
 }
 function barrelRoof(x,z,y,width,depth){
  const N=12,rise=3.72
  for(let i=0;i<N;i++){
   const a=(i/N-.5)*Math.PI,b=((i+1)/N-.5)*Math.PI
   const u=Math.sin(a)*width/2,v=Math.sin(b)*width/2,p=rise*Math.cos(a),q=rise*Math.cos(b)
   const cx=x+(u+v)/2,cy=y+(p+q)/2,span=Math.hypot(v-u,p-q),angle=Math.atan2(q-p,v-u)
   box(cx,cy,z,span+.07,.23,depth,slate,sheet,0,0,angle)
   for(let j=-3;j<=3;j++)box(cx,cy+.13,z+j*(depth-.37)/6,span+.08,.26,.2,frame,metal,0,0,angle)
   if(i>=2&&i<10)for(const s of sides){
    const zz=z+s*(depth*.5-.36)
    box(cx,y+(p+q)*.25-.14,zz,v-u+.07,(p+q)*.5+.42,.22,frame)
    box(cx,y+(p+q)*.25,zz+s*.13,v-u-.14,Math.min(p,q)-.21,.14,pane,glass)
   }
  }
  box(x,y+rise+.2,z,3.43,.52,depth-3.1,frame,metal)
  for(const s of sides)box(x+s*1.59,y+rise+.77,z,.12,.91,depth-3.44,pane,glass)
  box(x,y+rise+1.26,z,3.86,.21,depth-2.97,frame,sheet)
  const panels=main?5:2,len=(depth-3.3)/panels
  for(let i=0;i<panels;i++){
   const a=z+len*(i-(panels-1)/2)
   box(x,y+rise+1.39,a,3.42,.094,len-.19,pane,glass)
   box(x,y+rise+1.47,a,.122,.09,len-.19,zinc,metal)
   if(main)for(const s of sides){
    const slope=-s*.37
    box(x+s*4.61,y+3.22,a,2.43,.15,len-.46,frame,metal,0,0,slope)
    box(x+s*4.61,y+3.33,a,2.19,.104,len-.72,pane,glass,0,0,slope)
   }
  }
 }


 if(main){
  // Twin high bays, south apron and outboard service buildings.
  for(const s of sides){
   const x=s*8,z=-4.55
   shell(x,z,15.62,20.32,12.86,brick,8.56)
   barrelRoof(x,z,13,15.92,21.69)
   lane(x,2.11,10.46,26.61)
   box(x,.329,-4.38,15.04,.034,19.69,0x383636,flags)
   box(x,.356,-8.54,9.88,.05,10.06,0x302e2b,flags)
   for(const j of sides){
    const u=x+j*6.63
    box(u,4.47,5.61,2.44,8.88,.72,brown,masonry)
    box(u,1.24,5.62,2.66,2.11,.97,slate,flags)
    box(x+j*7.69,6.69,5.76,.52,13.31,.94,frame,metal)
    box(u,5.38,6.05,.667,5.25,.25,oxide)
    for(let k=0;k<3;k++)box(u,6.98-k*.44,6.19,.57,.17,.08,cream,0,0,0,.42)
    for(let k=0;k<4;k++){
     box(u,1.38,3.99-3.22*k,2.08,2.1,2.9,green,metal)
     window(x+j*5.76,3.23,3.99-3.22*k,2.52,1.26,true,true)
     strip(u,2.29,5.57-3.22*k,1.39)
    }
    strip(u,8.46,6.24,1.24)
    box(u,4.18,-4.44,1.47,1.73,18.5,slate,metal)
    rails(u,5.07,-4.44,18,true)
    for(let i=0;i<5;i++){
     const a=-12.71+i*4.33
     box(x+j*7.14,5.13,a,.42,10.12,.49,frame,metal)
     box(x+j*6.66,6.8,a,1.68,.22,.28,ochre)
     box(x+j*6.25,6.79,a,.69,.18,.31,paint,lamp)
    }
   }
   window(x,10.99,5.94,14.06,2.55,true)
   box(x,9.51,6.13,15.61,.29,1.44,slate,metal)
   rails(x,9.65,6.75,15.4)
   box(x,12.95,6.03,15.91,.39,.87,frame,metal)
   portal(x,5.83,10.39,8.41)
   number(x-4.31,11.09,6.31,s<0?1:2)
   for(let i=0;i<3;i++)truss(x,8.94,3.6-i*7.51,14.73,1.13,10,brass)
   for(let i=0;i<5;i++)box(x,2.62+i*.55,-14.27,9.1,.12,.16,zinc)
   strip(x,6.08,-14.11,6.98)
   for(let j=0;j<5;j++)box(x+(j-2)*1.95,.369,14.69,.93,.03,.2,cream)
  }
  // Outdoor crane runway continues the internal rails of bay 02.
  for(const s of sides){
   const x=8+s*6.19
   box(x,4.55,13.49,.54,8.58,.66,ochre,metal)
   box(x,.92,13.49,.98,1.1,1.12,slate)
   box(x,8.74,10.16,.66,.59,9.12,ochre,metal)
   box(x,9.1,10.16,.5,.16,9.18,black)
   beam(x,6.4,13.49,x,8.62,11.13,.27,ochre)
   beam(x,6.37,13.49,x-s*2.29,8.73,13.49,.26,ochre)
   for(let j=0;j<4;j++)box(x,1.39+j*.54,13.49,.59,.21,.71,black)
   for(const j of sides)box(x,9.36,8.48+j*.68,.79,.59,.91,frame)
   box(8,9.73,8.48+s*.69,13.19,.75,.35,ochre,metal)
   box(8,10.09,8.48+s*.69,13.26,.13,.55,cream)
  }
  truss(8,8.82,13.52,12.94,.78,12,ochre)
  warning(8,8.4,13.73,12.88)
  box(8,9.79,8.49,3.61,1.15,2.32,oxide,metal)
  duct(8,10.58,8.49,2.94,.92,frame)
  for(const s of sides){
   duct(8+s*1.43,10.58,8.49,.22,1.16,ochre)
   box(8+s*1.24,9.78,9.71,.22,.96,.11,cream)
   strip(8+s*4.64,9.42,9.44,1.55)
  }
  for(let j=0;j<7;j++)duct(7.1+j*.3,10.58,8.49,.086,.99,zinc)
  // Glazed control block and elevated operator's gallery.
  shell(19.44,-3.12,6.59,21.88,8.69,brown,0)
  for(let i=0;i<3;i++)fan(19.48,8.96,-10.85+4.18*i,1.37)
  box(19.39,6.69,6.11,7.49,4.14,6.5,oxide,masonry)
  window(19.39,6.78,9.39,7.48,2.52,false)
  for(const s of sides)window(19.39+s*3.78,6.78,6.02,6.28,2.52,false,true)
  box(19.39,9.04,6.07,8.14,.44,7.41,frame,sheet)
  for(const s of sides)box(19.39+s*3.95,8.68,6.08,.26,.36,7.46,oxide)
  box(19.39,8.68,9.71,8.18,.36,.33,oxide)
  for(const s of sides){
   box(19.39+s*3.42,9.84,3.23,.108,1.95,.12,frame)
   box(19.39+s*3.42,10.92,3.23,.21,.23,.21,glow,lamp)
  }
  box(19.39,5.16,9.52,7.99,.24,1.39,slate)
  rails(19.39,5.26,10.11,7.92)
  for(const s of sides)box(19.39+s*3.14,2.48,9.01,.33,4.76,.34,frame,metal)
  box(19.47,2.58,8.17,2.87,3.68,.39,frame,metal)
  window(19.47,3.53,8.39,2.19,1.13,true)
  stairs(19.49,10.17,.74,5,3.27)
  box(19.4,1.01,8.83,3.31,.22,1.66,slate)
  badge(19.43,10.66,8.21,1,1.46)
  for(const j of sides)box(19.43+j*.7,9.69,8.17,.12,1.66,.12,frame)
  for(let j=-3;j<=3;j++)box(19.39+j*.84,9.37,4.94,.68,.18,3.18,slate,metal)
  for(let i=0;i<3;i++)crate(17.55+i*1.96,13.95,.32,1.69)
  // Exhaust treatment on the west side.
  shell(-19.48,-5.06,6.47,18.96,7.28,brick,0)
  for(const s of sides){
   const x=-19.46+s*1.62
   flue(x,-10.71,18.82+s*1.38,1.79)
   pipe(x,8.48,-10.71,2.47,2.22,frame)
   duct(x,8.41,-4.17,11.74,.94,s<0?brass:zinc,true)
   for(let j=0;j<6;j++)duct(x,8.41,-8.46+j*1.87,.17,1.12,frame,true)
   pipe(x,4.32,1.71,.93,8.3,brass)
   pipe(x,3.22,6.97,2.87,5.84,s<0?green:slate)
   for(const y of [.56,1.04,4.45,5.78])pipe(x,y,6.97,3.04,.19,frame)
   pipe(x,6.19,6.97,1.42,.32,zinc)
   duct(x,5.91,4.51,5,.45,brass,true)
  }
  box(-19.47,7.64,-10.7,6.66,.26,4.1,slate)
  for(const j of sides)rails(-19.47,7.74,-10.7+j*2.05,6.61)
  for(let j=0;j<4;j++)crate(-22.2+j*1.73,13.76,.34,1.55)
  for(let j=0;j<5;j++)barrel(-22.61+1.24*j,11.89,j%2?oxide:slate)
  if(lv>0)for(const j of sides)fan(19.49,9.72,5+j*1.48,1.07)
  if(lv>1)for(let j=0;j<3;j++)crate(-21.54+1.73*j,13.76,1.67,1.37)
  return
 }


 // The four one-lot suppliers use different plant layouts and roof profiles.
 const roll=id==='plate',motor=id==='engine',gun=id==='turret'
 const h=roll?8.74:gun?8.17:motor?7.31:6.76
 const span=roll?9.62:motor?9.78:gun?13.74:13.95
 const x=roll||motor?-2.04:0,front=gun?1.18:motor?3.38:roll?2.12:2.53
 const depth=front+6.82,z=front-depth/2
 const color=roll?brick:motor?0xba7044:gun?brown:0x92503b
 const gate=gun?7.32:5.14
 shell(x,z,span,depth,h,color,4.39)
 for(const s of sides){
  const a=x+s*(span+gate)*.25,wing=(span-gate)*.5
  box(a,2.39,front,wing,4.46,.59,color,masonry)
  box(a,.83,front,wing,1.13,.78,slate,flags)
  box(x+s*(span/2-.09),h*.5,front,.39,h,.82,frame,metal)
  if(wing>2.03)window(a,2.82,front+.32,wing-.91,1.88,false)
 }
 window(x,(h+4.96)*.5,front+.33,span-1.22,h-5.51,roll||motor)
 portal(x,front+.26,gate,4.21)
 number(x-span*.29,h-1.33,front+.63,roll?3:motor?4:gun?6:5,.7)
 strip(x,3.64,-5.78,4.24)
 for(const s of sides){
  box(x+s*2.07,2.16,-2.64,.38,3.69,6.62,slate,metal)
  for(let i=0;i<3;i++)box(x+s*1.84,2.95,.32-2.33*i,.32,.24,.71,glow,lamp)
 }
 if(roll){
  // Soaking furnace, paired flues and a roller table carrying hot stock.
  box(x,9.58,z,5.84,1.86,depth-.68,frame,sheet)
  window(x,9.65,front-.27,5.46,1.02,true)
  box(x,10.56,z,6.33,.25,depth,slate,sheet)
  for(const s of sides){
   flue(5.12,-3.76+s*1.92,13.73+s*1.21,1.47)
   pipe(5.12,3.69,-3.76+s*1.92,2.64,6.91,0x84432b)
   for(let j=0;j<4;j++)pipe(5.12,1.01+j*1.83,-3.76+s*1.92,2.72,.17,frame)
   duct(3.82,6.31,-3.76+s*1.92,3.22,.66,brass)
   box(x+s*1.73,.86,3.35,.29,1.09,7.85,frame,metal)
   box(x+s*1.9,1.9,3.96,.64,3.15,.83,oxide,metal)
   wheel(x+s*1.9,2.39,4.49,.53,.42,black)
  }
  for(let i=0;i<13;i++)duct(x,1.23,.35+i*.55,3.42,.47,zinc)
  for(let i=0;i<2;i++)duct(x,1.09+i*1.33,3.97,3.37,.92,frame)
  box(x,1.59,2.39,2.62,.19,7.62,0xff6a19)
  box(x,1.7,2.39,2.25,.065,7.45,glow,lamp)
  for(let i=0;i<6;i++)box(4.58,.58+i*.26,4.71,4.48,.21,4.46,i%2?zinc:slate,metal)
  for(const s of sides)box(4.58+s*1.56,1.21,4.71,.16,1.73,4.53,brass)
  rails(4.55,.34,1.88,5.28)
 }else if(motor){
  // Engine test cell with cooling pipework, air receivers and roof extractors.
  box(x,h+.21,z,9.79,.26,depth+.32,green,sheet)
  for(const j of sides){
   for(const k of sides)fan(x+j*1.89,h+.62,z+k*2.05,1.51)
   rails(x,h+.43,z+j*4.88,9.44)
  }
  for(let i=0;i<3;i++){
   const u=-5.25+3.04*i
   pipe(5.14,3.36,u,2.79,6.02,green)
   for(const y of [.61,1.37,5.22,6.31])pipe(5.14,y,u,2.88,.17,frame)
   pipe(5.14,6.61,u,1.91,.49,zinc)
   pipe(5.14,7.31,u,.43,1.07,brass)
   duct(3.86,4.92,u,2.51,.51,brass)
  }
  duct(5.14,7.85,-2.25,6.78,.51,brass,true)
  lane(x,4.88,4.62,5.37)
  for(const u of [3.62,5.92]){
   box(u,1.22,5.02,1.93,1.37,3.66,slate,metal)
   for(let j=0;j<5;j++)for(const s of sides)box(u+s*.44,2.14,3.74+j*.64,.65,1.04,.54,zinc,metal,0,0,-s*.43)
   duct(u,2.73,5.02,3.47,.38,brass,true)
   wheel(u,1.54,6.97,1.48,.44,frame)
   wheel(u,1.54,7.21,.81,.12,brass)
  }
 }else if(gun){
  barrelRoof(x,z,h,14.04,depth+.96)
  lane(x,3.34,6.81,8.09)
  for(const s of sides){
   const a=s*5.32
   box(a,3.41,5.63,.43,6.52,.44,ochre,metal)
   box(a,6.7,3.98,.54,.53,5.04,ochre,metal)
   beam(a,4.71,5.64,a-s*1.61,6.81,5.64,.26,ochre)
   beam(a,5.02,5.64,a,6.68,3.84,.21,ochre)
   box(a,.71,5.63,.85,.81,.96,slate)
   for(let j=0;j<3;j++)crate(a+s*1.23,1.68+1.97*j,.31,1.37)
  }
  truss(0,6.88,5.68,11.19,.71,10,ochre)
  box(0,6.7,4.21,11.17,.66,.57,ochre,metal)
  box(0,6.98,4.21,2.64,1,1.38,oxide)
  for(const j of sides)pipe(j*.59,5.34,4.21,.07,2.45,frame)
  wheel(0,4.36,4.21,.77,.5,ochre)
  // Fixture and machined bearing ring await the selected turret.
  pipe(0,.69,4.65,5.28,.73,frame)
  pipe(0,1.16,4.65,4.92,.37,zinc)
  pipe(0,1.36,4.65,4.43,.13,black)
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   box(2.31*Math.sin(a),1.51,4.65+2.31*Math.cos(a),.46,.34,.47,brass,metal,0,a)
  }
 }else{
  // North-light sawtooth roof and pallets of coiled track links.
  for(let j=0;j<3;j++){
   const a=-5.17+j*3.11
   box(0,h+.9,a,14.28,1.62,3.03,frame,metal)
   box(0,h+1.87,a,14.46,.26,3.47,green,sheet,-.39)
   window(0,h+1.36,a+1.48,13.86,1.58,false)
   for(const s of sides)box(6.93*s,h+1.32,a,.19,1.09,3.03,slate,metal)
  }
  lane(0,5.12,4.69,4.91)
  for(const a of [-4.78,4.78]){
   box(a,.61,5.18,3.54,.54,3.69,brass,metal)
   for(const s of sides){
    const u=a+s*.83
    wheel(u,1.88,5.16,2.14,1.34,black)
    for(let j=0;j<16;j++){
     const angle=j*Math.PI/8
     box(u,1.91+1.13*Math.cos(angle),5.16+1.13*Math.sin(angle),1.51,.26,.36,j%2?slate:frame,metal,angle)
    }
    duct(u,1.9,5.16,1.47,1.26,zinc)
    duct(u,1.9,5.16,1.51,.62,black)
   }
  }
 }
 if(lv>0)for(const s of sides)barrel(x+2.75*s,6.83,oxide)
 if(lv>1)for(const s of sides)strip(x+s*span*.41,h-.13,front+.51,1.34)
}
