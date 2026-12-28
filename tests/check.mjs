import {roster} from '../src/fleet.mjs'
import fs from 'node:fs'
let s=fs.readFileSync('src/rts.js','utf8')
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
let js=cut('const clamp','const world')+fs.readFileSync('src/region.mjs','utf8').replaceAll('export ','')+cut('const WX','function oreBeds')+cut('const colors=','function say(')+cut('function fortress',' let obj=model(')+'return {i,x,z,name,team,base:true,big,r,hp,max:hp,obj:{},cd:.5,hit:0}}\n'+cut('function spawn',' let {obj,body')+'let obj={},axis,body,gun,rotors,shade;'+cut(' let u={x,z,team,obj','function finish')+cut('function reach','function resize')
new Function('roster',`let preferred=-1,pits=[],works=false,industryTick=dt=>{if(Math.floor(clock/10)>Math.floor((clock-dt)/10))gold+=income()},startIndustry=()=>{},beep=()=>{},tone=beep,say=beep,world={remove:beep},circle=beep,hud=beep,material=beep,cx=0,cz=0,scale=100,finish=w=>{mode=w?'win':'lost'};`+js+`
setup();mapGrid();mode='fight'
let route=pathFor(forts[0]);if(costs.some((c,i)=>c&&route[i]<0))throw Error('Disconnected map')
console.log('Disconnected',costs.filter((c,i)=>c&&route[i]<0).length,'Fort routes',forts.map(f=>route[openSpot(f.x,f.z)]),'Starting blockers',units.filter(u=>!u.air&&blocked(u.x,u.z)).map(u=>[u.x,u.z]))
if(units.some(u=>!u.air&&blocked(u.x,u.z)))throw Error('Blocked starting vehicle')
for(const [x,z,w,d] of towns)for(const dx of [-.5,0,.5])for(const dz of [-.5,0,.5]){
 if(roadDist(x+dx*w,z+dz*d)<9)throw Error('Building over pavement '+[x,z])
}
for(const path of roads)for(let i=1;i<path.length;i++){
 const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/4)
 for(let j=0;j<=n;j++){
  const a=x+(u-x)*j/n,b=z+(v-z)*j/n
  if(a>1780&&b>802&&bank(a,b)<6)throw Error('Gap on coastal road '+[a,b])
 }
}
for(let v of Wbridges){let u={x:Wriver(v)-69,z:v,stats:roster[0],angle:1.5,team:0},t={x:Wriver(v)+62,z:v};for(let k=0;k<650&&dist(u,t)>6;k++){steer(u,t,.04); if(wet(u.x,u.z))throw Error('fell in river '+JSON.stringify(u))}
if(dist(u,t)>6)throw Error('Bridge '+v)
console.log('Bridge',v,dist(u,t).toFixed(1))}

for(let v=0;v<5;v++){
 let flow=pathFor(forts[2],v),i=openSpot(forts[1].x,forts[1].z),p=pos(i),good=false
 for(let step=0;step<3000;step++){
  if(flow[i]===i)break
  i=flow[i];p=pos(i)
  if(Math.abs(p.x-Wriver(p.z))<5&&Math.abs(p.z-Wbridges[v])<18)good=true
 }
 if(!good)throw Error('Route '+v)
 console.log('Route',v,good,'end',p)
}
console.log('Total',costs.length,'Reachable',costs.filter(Boolean).length)
`)(roster)
