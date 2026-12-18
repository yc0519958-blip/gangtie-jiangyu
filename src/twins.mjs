import * as T from 'three'
export function twinCannon(src){
 let p=src.attributes.position,ids=src.index.array,bins=[[],[]]
 for(let k=0;k<ids.length;k+=3){
 let a=ids[k],b=ids[k+1],c=ids[k+2],z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3,x=(p.getX(a)+p.getX(b)+p.getX(c))/3
 bins[+(z>.88&&Math.abs(x)<1.048)].push(a,b,c)
 }
 let cnt=bins[0].length+2*bins[1].length
 let g=new T.BufferGeometry()
 for(let [name,attr] of Object.entries(src.attributes)){
 let size=attr.itemSize,data=new Float32Array(size*cnt),i=0
 for(let side of [0,1,-1])for(let n of bins[+!!side]){
 let a=attr.getX(n),b=attr.getY(n),c=size>2?attr.getZ(n):0
 if(name=='position'){
 if(side){a=a*.77+side*.732;b=3.04+(b-3.04)*.91;c=.887+(c-.887)*1.12}else a*=1.124
 }
 data[i++]=a;if(size>1)data[i++]=b;if(size>2)data[i++]=c
 }
 g.setAttribute(name,new T.BufferAttribute(data,size))
 }
 g.computeBoundingBox()
 return g
}
export function missileDeck(source){
 return source.clone().scale(1.224,1.034,1.15).translate(0,-.535,0)
}
