import * as T from 'three'

// One reduced-resolution pass for the static landscape, never for the animated
// water itself. A stationary camera reuses the reflection as waves move.
const level=-2.34*1.65
const target=new T.WebGLRenderTarget(576,400,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
const reflected=new T.OrthographicCamera()
const clip=new T.Plane(new T.Vector3(0,1,0),-level-.04)
const look=new T.Vector3()
let last=''
export const waterUniforms={
 reflectionImage:{value:target.texture},
 reflectionMatrix:{value:new T.Matrix4()},
 reflectionGain:{value:0}
}
export function reflect(renderer,scene,camera,scale,viewing,atWater){
 waterUniforms.reflectionGain.value=0
 if(viewing||scale>990||!atWater)return
 const hash=[camera.position.x,camera.position.y,camera.position.z,camera.left,camera.top].join('/')
 waterUniforms.reflectionGain.value=1-T.MathUtils.smoothstep(scale,740,990)
 if(hash===last)return
 reflected.copy(camera)
 reflected.layers.set(1)
 camera.getWorldDirection(look)
 reflected.position.y=2*level-camera.position.y
 look.y*=-1
 reflected.up.set(0,-1,0)
 reflected.lookAt(look.add(reflected.position))
 reflected.updateMatrixWorld()
 waterUniforms.reflectionMatrix.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
 const previous=renderer.getRenderTarget(),color=scene.background,planes=renderer.clippingPlanes
 const shadow=renderer.shadowMap.enabled
 try {
  renderer.shadowMap.enabled=false
  renderer.clippingPlanes=[clip]
  renderer.setRenderTarget(target)
  scene.background=null
  renderer.render(scene,reflected)
  last=hash
 }finally{
  scene.background=color
  renderer.clippingPlanes=planes
  renderer.setRenderTarget(previous)
  renderer.shadowMap.enabled=shadow
 }
}
