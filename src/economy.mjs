import {landSkills} from './armor.mjs'
// Personnel are residents with qualifications, not consumable inventory.
export const training={
 school:{turns:2,output:4,bread:2,cap:24,job:'tech'},
 college:{turns:3,output:2,bread:3,cap:12,job:'eng'}
}
export const professions={tech:'技工',eng:'工程师'}
export const crops={wheat:18,corn:24,veg:8,flax:10}
export const seasons=['播种','拔节','开花','成熟']
export const skills={...landSkills,frame:{tech:3},engine:{tech:3,eng:1},dial:{tech:2,eng:2},air:{tech:6,eng:3}}
export const parts={frame:'机体',engine:'发动机',dial:'仪表组',compost:'堆肥'}
export function farmYield(b,t,a){
 const irrigated=a.irrigated.has(b)
 const enriched=b.fertilize!==false&&t.stock.compost>=b.lv
 const base=crops[b.id]*4*b.lv
 return {irrigated,enriched,total:Math.floor(base*(irrigated?1:.5)*(enriched?1.25:1)),key:b.id==='flax'?'flax':'food'}
}
export function fieldStep(b,t,a,notices){
 if((b.phase||0)<3){b.phase=(b.phase||0)+1;return}
 const {total,key,enriched}=farmYield(b,t,a)
 // Lock the batch at the first transfer. Later changes to irrigation, level
 // or fertilizer must not grow the remainder or charge more compost.
 const left=b.pending??total
 const amount=Math.min(left,a.limits[key]-t.stock[key])
 if(amount<=0){notices.set(b,'仓储不足，作物保留在田里');return}
 if(!b.pending&&enriched)t.stock.compost-=b.lv
 t.stock[key]+=amount
 if(amount<left){
  b.pending=left-amount
  notices.set(b,'已入库 '+amount+'，余下 '+b.pending+' 等待仓位')
  return
 }
 delete b.pending
 b.phase=0
}
export function teach(b,t,a,notices){
 const {turns,output,bread,cap,job}=training[b.id]
 const seats=cap*a.count(b.id)-t.staff[job]
 const candidates=job==='eng'?t.staff.tech-a.taken.tech:t.pop-t.staff.tech-t.staff.eng
 const n=Math.min(output*b.lv,seats,candidates)
 if(n<=0){
  notices.set(b,seats<=0?'已达培训上限':job==='eng'?'等待空闲技工':'等待新居民')
  return
 }
 if(t.stock.bread<bread*b.lv){notices.set(b,'缺面包，建磨坊和面包房');return}
 b.phase=(b.phase||0)+1
 if(b.phase===turns){
  t.stock.bread-=bread*b.lv
  if(job==='eng')t.staff.tech-=n
  t.staff[job]+=n
  b.phase=0
 }
}
export function phaseOf(b){
 return b.phase??((b.x+2*b.z+10)%4)
}
