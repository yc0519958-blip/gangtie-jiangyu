// Only gameplay state crosses the save boundary. Meshes, paths and target
// references are rebuilt against the current map after validation.
export function snapshotBattle({forts,units,selection,production,bombs,pits,project,...state}){
 const indexes=new Map([...forts,...units].map((actor,i)=>[actor,i]))
 return {...state,version:1,
  forts:forts.map(({team,hp,cd})=>({team,hp,cd})),
  units:units.map(u=>{
   const {team,id,x,z,angle,aim,hp,cd}=u
   let order=u.order,goal=null
   if(order==='move')goal={x:u.goal.x,z:u.goal.z}
   if(order==='focus'){
    if(!indexes.has(u.goal)||u.goal.team===team)order='push'
    else goal=indexes.get(u.goal)
   }
   return {team,id,x,z,angle,aim,hp,cd,order,goal,selected:selection.has(u)}
  }),
  bombs:bombs.filter(p=>!p.done&&indexes.has(p.target)&&p.target.team!==p.team)
   .map(({x,z,y,initial,travel,target,team,id,damage})=>({x,z,y,initial,travel,target:indexes.get(target),team,id,damage})),
  production:production.map(({id,at})=>({id,at})),
  mines:pits.map(p=>p.plant?p.phase:null),
  project:project?{mine:project.pit?.i??-1,end:project.end}:null
 }
}

export function validateBattle(b,{roster,fortCount,pitCount,width,depth,bridges,reserve}){
 function check(ok){if(!ok)throw Error('战役记录异常')}
 const num=(v,min=0,max=1e9)=>Number.isFinite(v)&&v>=min&&v<=max
 const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max)
 const unit=id=>int(id,0,roster.length-1)
 const point=p=>p&&num(p.x,-width-30,width+30)&&num(p.z,-depth-30,depth+30)
 const alive=(p,max)=>int(p.team,0,1)&&num(p.hp,0,max)&&p.hp>0&&num(p.cd,-1e9,10)
 check(b?.version===1&&typeof b.started==='boolean'&&num(b.clock)&&(b.started||!b.clock))
 check(int(b.gold,0,1e13)&&int(b.lvl,1,3)&&int(b.wallBonus,0,600)&&b.wallBonus%100===0)
 check(num(b.cd,0,b.clock+12)&&int(b.casualties)&&num(b.enemyWave,b.clock,b.clock+93))
 check(int(b.seed,0,4294967295)&&int(b.preferred,-1,bridges-1)&&unit(b.chosen))
 check(Array.isArray(b.forts)&&b.forts.length===fortCount&&b.forts[0].team===0&&b.forts[4].team===1)
 b.forts.forEach((p,i)=>check(alive(p,i===0?1450+350*(b.lvl-1)+b.wallBonus:i===4?1450:480)))
 check(Array.isArray(b.units)&&b.units.length<=512&&Array.isArray(b.production)&&b.production.length<=5)
 check(b.units.filter(u=>u.team===0).length+b.production.length<=20)
 const actors=[...b.forts,...b.units]
 const target=(id,team)=>int(id,0,actors.length-1)&&actors[id].team!==team
 for(const u of b.units){
  check(unit(u.id)&&point(u)&&alive(u,Math.round(roster[u.id].hp*(u.team?.71:1))))
  check(num(u.angle,-1e8)&&num(u.aim,-1e8)&&typeof u.selected==='boolean'&&(!u.selected||!u.team))
  check(u.order==='move'?point(u.goal):u.order==='focus'?target(u.goal,u.team):
   ['guard','push','hold'].includes(u.order)&&u.goal===null)
 }
 check(Array.isArray(b.bombs)&&b.bombs.length<=2048)
 for(const p of b.bombs){
  check(point(p)&&int(p.team,0,1)&&target(p.target,p.team)&&(p.id===undefined||unit(p.id)))
  check(num(p.y,-50,500)&&num(p.initial,-50,500)&&num(p.travel,1,300)&&num(p.damage,0,100))
 }
 let last=b.clock
 for(const job of b.production){
  check(unit(job.id)&&!reserve[job.id]&&num(job.at,last,last+10))
  last=job.at
 }
 check(typeof b.works==='boolean'&&Array.isArray(b.mines)&&b.mines.length===pitCount&&b.mines[0]!==null)
 check(b.mines.every(t=>t===null||num(t,0,10)))
 if(b.project!==null){
  const {mine,end}=b.project
  check(int(mine,-1,pitCount-1)&&num(end,b.clock,b.clock+7)&&(mine===-1?!b.works:b.mines[mine]===null))
 }
 return b
}
