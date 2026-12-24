// Prices change on the town clock, never on browser reload or wall time.
export const seasonLength=12
export const lanes=[
 {name:'粮运',site:11,goods:['food'],kind:'money'},
 {name:'民生',site:8,goods:['clothes','bread'],kind:'money'},
 {name:'军工',site:5,goods:['steel','ration'],kind:'fund'}
]
const lots={
 food:{qty:60,prices:[240,204,216,192],source:'wheat'},
 clothes:{qty:8,prices:[640,704,592,768],source:'tailor'},
 bread:{qty:12,prices:[480,540,444,588],source:'bakery'},
 steel:{qty:6,prices:[144,168,120,156],source:'mill'},
 ration:{qty:12,prices:[180,156,204,168],source:'food'}
}

export function reserves(t,a,catalog){
 const steel=['repair','engine','plate','track','turret','frame','dial']
  .reduce((sum,k)=>sum+a.count(k)*(catalog[k].use.steel||0),0)
 return {food:3*Math.ceil(t.pop/24),bread:3*a.life.demand.bread+2*a.count('school')+3*a.count('college'),
  clothes:3*a.life.demand.clothes,steel,ration:10}
}

// Only delivered totals and receipts go into a save. An open quote is
// recomputed from the current turn and ownership on every transaction.
export function readLedger(raw,turn){
 if(raw===undefined)return {}
 const {done,delivered,cash,funds}=raw
 const round=Math.floor(turn/seasonLength)
 const paid=Array.isArray(done)?done.filter(Boolean).length:0
 if(!Array.isArray(done)||done.length!==lanes.length||!done.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=1000)||
    ![delivered,cash,funds].every(v=>Number.isSafeInteger(v)&&v>=0)||
    delivered<paid||delivered>round*lanes.length+paid||cash+funds>delivered*1000||
    cash<done[0]+done[1]||funds<done[2])throw Error('商会记录异常')
 return {ledger:{done:[...done],delivered,cash,funds}}
}

export function offers(t,a,catalog,controls){
 const round=Math.floor(t.turn/seasonLength),keep=reserves(t,a,catalog)
 return lanes.map(({name,goods,site,kind},slot)=>{
  const key=goods[(round+Math.floor(round/3)*slot)%goods.length]
  const {qty,prices,source}=lots[key]
  const base=prices[(round+Math.floor(round/4)+slot*2)%prices.length]
  const bonus=controls(site)
  const price=base+(bonus?Math.round(base/4):0)
  const receipt=t.ledger?.done[slot]||0
  const reserve=keep[key],stock=t.stock[key],available=Math.max(0,stock-reserve)
  const missing=Math.max(0,reserve+qty-stock)
  const token=[round,slot,price].join('-')
  const reason=receipt?'已交付':!a.count('market')?'需要营业的集市':missing?'还缺 '+missing:
   kind==='fund'&&t.stock.fund+price>a.limits.fund?'先拨付战备金':
   kind==='money'&&t.money+price>1e13?'资金已满':''
  return {token,slot,site,name,key,kind,qty,source,bonus,price,receipt,reserve,stock,available,missing,reason}
 })
}

export function deliver(t,a,catalog,controls,token){
 const offer=offers(t,a,catalog,controls).find(o=>o.token===token)
 if(!offer)return {error:'报价已变化，请确认新订单'}
 if(offer.reason)return {error:offer.reason}
 const {slot,key,kind,qty,price}=offer
 const record=t.ledger??={done:lanes.map(()=>0),delivered:0,cash:0,funds:0}
 t.stock[key]-=qty
 if(kind==='fund'){t.stock.fund+=price;record.funds+=price}
 else{t.money+=price;record.cash+=price}
 record.delivered++
 record.done[slot]=price
 return {offer}
}
