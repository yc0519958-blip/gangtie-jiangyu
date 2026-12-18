import {roster} from '../src/fleet.mjs'
import fs from 'node:fs'
let s=fs.readFileSync('src/rts.js','utf8')
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
let js=cut('const clamp','const world')+fs.readFileSync('src/region.mjs','utf8').replaceAll('export ','')+cut('const WX','function oreBeds')+cut('const colors=','function say(')+cut('function fortress',' let obj=model(')+'return {i,x,z,name,team,base:true,big,r,hp,max:hp,obj:{},cd:.5,hit:0}}\n'+cut('function spawn',' let {obj,body')+'let obj={},axis,body,gun,rotors,shade;'+cut(' let u={x,z,team,obj','function finish')+cut('function reach','function resize')
new Function('roster',`let preferred=-1,pits=[],works=false,industryTick=dt=>{if(Math.floor(clock/10)>Math.floor((clock-dt)/10))gold+=income()},startIndustry=()=>{},beep=()=>{},tone=beep,say=beep,world={remove:beep},circle=beep,hud=beep,material=beep,cx=0,cz=0,scale=100,finish=w=>{mode=w?'win':'lost'};`+js+`
setup();mapGrid();mode='fight'
console.log('Size',WX*2,WZ*2,costs.length,'Reachable',costs.filter(Boolean).length, 'HQ distance', dist(forts[0],forts[4]))
`)(roster)
