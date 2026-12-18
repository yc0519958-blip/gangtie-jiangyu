import {hill} from '../src/region.mjs'
import fs from 'node:fs'
let s=fs.readFileSync('src/rts.js','utf8')
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
let test=new Function('hill',`const Whill=(x,z)=>1.65*hill(x/2,z/2),W=1166,H=900,az=.42,tilt=.62,scale=748,cx=1416,cz=-2640
`+cut('function unproject','function resetCamera')+cut('function pickLand','function terrain')+`
let max=0,h=0
for(let x=100;x<W;x+=19)for(let y=125;y<820;y+=19){
 let p=pickLand(x,y),d=Whill(p.x,p.z),z=(p.x-cx)*Math.sin(az)+(p.z-cz)*Math.cos(az)
 let e=Math.abs((H/2+(z*Math.sin(tilt)-d*Math.cos(tilt))*H/scale)-y)
 if(e>max)max=e
 if(e>7)h++
}
if(h)throw Error('Picking error')
console.log({max,h})`)
test(hill)
