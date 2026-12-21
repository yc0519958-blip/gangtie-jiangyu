const $=id=>document.getElementById(id)
const paths={
 book:'M3 5l9-2 9 2v16l-9-2-9 2zM12 3v16M6 9l3-1m6 0 3 1M6 13l3-1m6 0 3 1',
 select:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M7 12l5-5 5 5-5 5z',
 attack:'M3 6l8 6-8 6M12 6l8 6-8 6',
 close:'M3 17h18v-5H3zm4-5V8h8l2 4M14 8l7-4M6 20h12',
 base:'M3 21h18V8l-4 3V6l-5-3-5 3v5L3 8zm6 0v-6h6v6',
 gallery:'M3 6l9-4 9 4-9 4zm0 6 9 4 9-4M3 18l9 4 9-4'
}
const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
export function setupConsole(){
 for(const [id,d] of Object.entries(paths))$(id).insertAdjacentHTML('afterbegin',glyph(d)+(id==='gallery'?'<br>':''))
 for(const name of ['factory','locations']){
  $(name+'Tab').onclick=()=>{
   for(const panel of ['factory','locations']){
    $(panel).hidden=panel!==name
    $(panel+'Tab').setAttribute('aria-pressed',String(name===panel))
   }
   $('rail').scrollTop=0
  }
 }
}
export function banner(c,u,x,y,color,wide,goal){
 c.save()
 const w=wide?82:Math.max(u.name.length*13+24,58),h=wide?21:24
 let tx=x-w*.5,ty=y-h
 c.fillStyle='#071321ed'
 c.strokeStyle=goal?'#ffc55c':'#95bed65c'
 c.lineWidth=1
 c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+w-5,ty);c.lineTo(tx+w,ty+5);c.lineTo(tx+w,y);c.lineTo(tx,y);c.closePath()
 c.fill();c.stroke()
 c.fillStyle=color;c.fillRect(tx,ty,3,h)
 c.fillStyle=goal?'#ffcf70':'#f1f5ed'
 c.textAlign='center';c.textBaseline='middle';c.font='600 '+(wide?12:13)+'px Microsoft Yahei'
 c.fillText(u.name,x+1,ty+h*.5)
 if(!wide){
  c.fillStyle='#050b12';c.fillRect(tx,y,w,4)
  c.fillStyle=color;c.fillRect(tx,y,w*Math.max(0,u.hp/u.max),3)
 }
 c.restore()
}
export function pin(c,x,y,color,major,priority){
 c.save();c.translate(x,y)
 const r=major?7.5:4.7
 c.shadowColor='#08131a';c.shadowBlur=4
 c.lineWidth=1.5;c.strokeStyle=priority?'#ffca6b':'#ecf7f7'
 c.fillStyle='#0a1621';c.beginPath()
 for(let i=0;i<6;i++){
  let a=(i+.5)*Math.PI/3;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 c.closePath();c.fill();c.stroke()
 c.fillStyle=color;c.beginPath();c.arc(0,0,r*.62,0,Math.PI*2);c.fill()
 if(priority){
  c.lineWidth=2;c.strokeStyle='#ffc567';c.beginPath()
  for(let i=0;i<4;i++){let a=i*Math.PI*.5;c.moveTo(11*Math.cos(a-.42),11*Math.sin(a-.42));c.arc(0,0,11,a-.42,a+.42)}
  c.stroke()
 }
 c.restore()
}
export function flare(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.1,color);g.addColorStop(.32,color+'7d');g.addColorStop(1,color+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}

let smoke
function puff(){
 // Soft billows use a private seed so changing visuals never alters combat.
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d')
 for(let i=0;i<43;i++){
  const a=i*2.39996,k=32*Math.sqrt(i/43),x=64+Math.sin(a)*k,y=64+Math.cos(a)*k,r=14+Math.cos(i)*7+10
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,i%2?'#342d2aca':'#4f46428f');f.addColorStop(1,'#27242700')
  g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return c
}
export function burst(c,screen,p,zoom){
 const [x,y]=screen(p,p.y)
 const smokeTrail=p.c==='#363332',repair=p.c==='#8dfbaf'
 const t=1-p.life/p.span,r=Math.min(130,p.w*zoom)
 if(r<.3)return
 c.save()
 if(smokeTrail){
  smoke??=puff()
  const w=(1.9+3.2*t)*r
  c.globalAlpha=Math.min(t*6,1)*(1-t)*.88
  c.translate(x,y);c.rotate(p.vx*.25+t*.51)
  c.drawImage(smoke,-w/2,-w/2,w,w)
 }else{
  c.globalCompositeOperation='lighter'
  c.globalAlpha=(1-t)**1.5
  if(repair||t<.33)flare(c,x,y,r*(repair?.73:1.18),p.c)
  if(!repair){
   const [u,v]=screen({x:p.x-.064*p.vx,z:p.z-.064*p.vz},p.y-.064*p.vy)
   const tail=c.createLinearGradient(x,y,u,v)
   tail.addColorStop(0,'#fff6b8');tail.addColorStop(.17,'#ffba47');tail.addColorStop(1,'#ff502400')
   c.strokeStyle=tail;c.lineWidth=Math.max(.9,Math.min(4,r*.19))
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
   flare(c,x,y,.33*r,p.c)
  }
 }
 c.restore()
}
