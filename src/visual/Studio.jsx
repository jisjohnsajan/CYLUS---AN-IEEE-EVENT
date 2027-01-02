import { forms } from './Geometry.jsx'
import { vertex, fragment } from './Lighting.jsx'

const { min, max, sin, cos, PI } = Math
const clamp = x => min(1,max(0,x))
function smooth(t) {
  t = clamp(t)
  return t*t*(3-2*t)
}

// The physical distance between chapters is constant. HTML may reflow independently.
function cameraPosition(stops, scroll) {
  for(let i=1;i<stops.length;i++) {
    if (scroll>stops[i]) continue
    const t=clamp((scroll-stops[i-1])/max(1,stops[i]-stops[i-1]))
    return i-1 + .28*t+.72*smooth(t)
  }
  return stops.length-1
}

function compileStudio(gl) {
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  return program
}

function createStudio(gl,program) {
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    console.warn('CYLUS lighting unavailable',gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const uniform={}
  for(const key of ['lens','eye','grade','placement','mode','angles','weight']){
    uniform[key]=gl.getUniformLocation(program,key)
  }
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  const noise=new Uint8Array(128*128)
  let seed=1741
  for(let i=0;i<noise.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    noise[i]=seed>>>24
  }
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,128,128,0,gl.RED,gl.UNSIGNED_BYTE,noise)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)

  const shapes=new Map()
  function upload(key) {
    if(shapes.has(key)) return shapes.get(key)
    const data=forms[key]()
    const vao=gl.createVertexArray(), vertices=gl.createBuffer(), indices=gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data.vertices),gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    const elements=new Uint32Array(data.indices.length+data.glows.length)
    elements.set(data.indices)
    elements.set(data.glows,data.indices.length)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,elements,gl.STATIC_DRAW)
    for(const [i,size,offset] of [[0,3,0],[1,3,12],[2,2,24],[3,1,32]]){
      gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset)
      gl.enableVertexAttribArray(i)
    }
    const shape={vao,vertices,indices,count:data.indices.length,glows:data.glows.length}
    shapes.set(key,shape)
    return shape
  }

  const lamps=[], translucent=[]
  function paint(key,x,y,z,size,rx=0,ry=0,rz=0,weight=1,mode=2){
    if(weight<.005) return
    const object=upload(key)
    gl.bindVertexArray(object.vao)
    gl.uniform1i(uniform.mode,mode)
    gl.uniform4f(uniform.placement,x,y,z,size)
    gl.uniform3f(uniform.angles,rx,ry,rz)
    gl.uniform1f(uniform.weight,weight)
    if(mode===4)gl.drawElements(gl.TRIANGLES,object.glows,gl.UNSIGNED_INT,4*object.count)
    else {
      gl.drawElements(gl.TRIANGLES,object.count,gl.UNSIGNED_INT,0)
      if(object.glows && z>-.5 && z<20)lamps.push([key,x,y,z,size,rx,ry,rz,weight,4])
    }
  }

  function frame(s,t,pan,tilt,labels,scroll,h) {
    const aspect=gl.drawingBufferWidth/gl.drawingBufferHeight
    const portrait=aspect<=1
    const dawn=smooth((s-5.2)*1.4)*(1-smooth((s-6.25)*.82))
    const show=smooth((s-8.97)*1.32)*(1-smooth((s-10.3)*.63))
    const hall=smooth((s-.45)*1.4)*(1-smooth((s-4.8)*1.84))
    const energy=.32+.65*smooth(s*1.8)-.28*smooth((s-11.1)*1.6)
    const pitch=.075+.1*dawn+.014*sin(s*3.7)+tilt*.018
    const sweep=sin(s*PI)*cos(s*1.8)
    const distance=14*s
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(uniform.lens,aspect,t,distance,pitch)
    gl.uniform4f(uniform.grade,dawn,show,energy,hall)
    const eyeY=tilt*.12+.16*sin(s*PI*2)
    gl.uniform3f(uniform.eye,pan*.19+sweep*(portrait ? .37 : 1.09),eyeY,sweep*.052)
    // Fill depth with the nearest solid props first. The expensive sky and
    // wet floor shaders can then skip the areas covered by the gates.
    gl.disable(gl.BLEND)
    translucent.length=0

    // Move through each object along Z. Objects to the side slide out of the
    // frustum. Open rings remain solid all the way through the lens.
    function shot(i,key,side,size,rx,ry,rz,depth=0,vertical=0,open=false){
      const gap=i-s
      if(gap>1.46||gap<-.87) return
      const z=7+14*gap+depth
      const scan=side!==0
      const paired=i===8||i===11
      const fadeIn=smooth(((i===7 ? 1.02 : 1.4)-gap)/(i===7 ? .79 : 1.1))
      const fadeOut=smooth((gap+(open ? .78 : portrait ? .34 : .52))/.28)
      const factor=portrait&&scan
        ? min(.68,aspect*1.1)*(paired ? .67 : 1)
        : paired && h<500 ? .83 : min(1,.82*aspect+.18)
      const x=side*(portrait&&!paired?0:min(5.7,aspect*2.07))
      // Give the text a clear reading area below the object on narrow displays.
      let lift=vertical-.37
      if((portrait&&scan)||paired){
        const space=(labels[i]-scroll)/h
        const radius=(portrait ? 2.52 : 1.84)*size*factor
        lift=max(portrait ? 1.39 : lift,eyeY+radius+z*((.535-space)/.795-pitch))
      }
      const opacity=fadeIn*fadeOut
      if(opacity>=.998)paint(key,x,lift,z,size*factor,rx,ry,rz)
      else if(opacity>.018)translucent.push([key,x,lift,z,size*factor,rx,ry,rz,opacity])
    }
    const twist=t*.14+s*1.47
    shot(1,'knot',1,.87,twist*.62,.34+sin(t*.32)*.26,twist)
    shot(1,'swarm',1,.98,1.14,.42+.22*sin(t*.27),.12)
    shot(2,'gate',0,1.06,.08,.22*sin(t*.22),twist,0,0,true)
    shot(2,'gate',0,.97,-.16,.23,-twist*.85,2.1,0,true)
    shot(2,'gate',0,.82,.21,-.13,twist*1.3,4,0,true)
    shot(3,'microphone',1,1.13,-1.21,.74+.28*sin(t*.4),-.51+.26*(s-3))
    const ax=.43+.16*sin(t*.23),ay=-.58+.18*cos(t*.39)
    shot(4,'chip',-1,1.1,ax,ay,.29+twist*.46)
    shot(4,'core',-1,1.1,ax,ay,.29+twist*.46)
    shot(5,'lattice',1,1.04,.48,twist,.21)
    if(dawn>.01)translucent.push(['birds',aspect*.58,1.46,12+(6-s)*4,portrait ? .6 : 1,.11,-.23,.12,dawn*dawn])
    const north=.16*sin(t*.34)+.31*(s-7)
    shot(7,'compass',1,1.13,-.38,.23,north)
    shot(7,'needle',1,1.13,-.38,.23,north+.45*sin(t*.87))
    shot(7,'swarm',1,1.04,-.34,.19,north)
    shot(8,'gamepad',1,portrait ? 1.03 : .94,.175+.092*cos(t*.6),-.32+.18*sin(t*.5),-.17+.056*sin(t*.87),0,1.08)
    shot(8,'discussion',-1,.86,.23,.32*cos(t*.41),.15,0,1.01)
    shot(9,'reel',1,1.12,-.24,.47*sin(t*.25),-twist)
    shot(10,'equalizer',0,1.27,0,0,twist*1.1,0,0,true)
    shot(10,'gate',0,1.11,.18,.13,-twist*.83,1.7,0,true)
    shot(10,'equalizer',0,1.25,.32,-.34,-twist,4.6,0,true)
    shot(11,'vinyl',-1,.85,-.42,.33,twist*3.3,0,1.03)
    shot(11,'tonearm',-1,.85,-.42,.33,.11*sin(t*.75),0,1.03)
    shot(11,'flame',1,.87,-.17,twist*.93,.12*sin(t),0,1.03)
    if(!portrait){
      shot(14,'knot',1,1.39,.47,-.55,twist*.41,0,.11)
      shot(14,'swarm',1,1.36,.45,-.48,-.33,0,.11)
    }
    paint(dawn>0?'landscape':'floor',0,0,0,1,0,0,0,1,1)
    gl.bindVertexArray(null)
    gl.uniform1f(uniform.weight,1)
    gl.uniform1i(uniform.mode,0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.BLEND)
    paint('colonnade',0,0,0,1,0,0,0,hall*.95,3)
    for(let i=translucent.length-1;i>=0;i--)paint(...translucent[i])
    // Only the tiny light cards need additive blending. No full-screen blur pass.
    gl.depthMask(false)
    gl.blendFunc(gl.ONE,gl.ONE)
    for(const lamp of lamps)paint(...lamp)
    lamps.length=0
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(true)
    gl.bindVertexArray(null)
  }

  function dispose(){
    for(const {vao,vertices,indices} of shapes.values()){
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(vertices)
      gl.deleteBuffer(indices)
    }
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
  return {frame,dispose,upload}
}


// No DOM access here. The same scene runs on a worker-owned OffscreenCanvas
// or, on browsers without transferable WebGL, on a normal HTML canvas.
export function startFlight(canvas,antialias,notify){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias,depth:true,powerPreference:'low-power'})
  if(!gl)return null

  let studio,program,parallel,raf=0,warmup=0,last=0,stillFrame=-1
  let view,scroll=0,visible=false,still=false,disposed=false
  let t=0,camera=0,tracking=0,x=0,y=0,pan=0,tilt=0
  const warm=Object.keys(forms)
  function schedule(){
    if(!raf && view && visible && !disposed && !gl.isContextLost())raf=requestAnimationFrame(render)
  }
  function update(message){
    if(message.layout){
      view=message.layout
      stillFrame=-1
    }
    if(message.visible!==undefined){
      if(!visible&&message.visible)last=0
      visible=message.visible
    }
    if(message.scroll!==undefined)scroll=message.scroll
    if(message.still!==undefined)still=message.still
    if(message.x!==undefined){x=message.x;y=message.y}
    schedule()
  }

  // Prepare one reusable buffer per task. A fast jump can still draw any
  // chapter immediately. Never keep building buffers in a background tab.
  function prepare(){
    warmup=0
    if(!studio||!warm.length||!visible||disposed||gl.isContextLost())return
    studio.upload(warm.shift())
    if(warm.length)warmup=setTimeout(prepare,75)
  }

  function render(now){
    raf=0
    if(!visible||disposed||gl.isContextLost())return
    if(!studio){
      if(!program){
        parallel=gl.getExtension('KHR_parallel_shader_compile')
        program=compileStudio(gl)
      }
      if(parallel&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR)){
        schedule()
        return
      }
      studio=createStudio(gl,program)
      program=null
      if(!studio){release();notify('failed');return}
    }
    const {height,bufferWidth,bufferHeight,markers,labels}=view
    const resized=canvas.width!==bufferWidth||canvas.height!==bufferHeight
    if(resized){
      if(canvas.width!==bufferWidth)canvas.width=bufferWidth
      if(canvas.height!==bufferHeight)canvas.height=bufferHeight
    }
    if(warm.length&&!warmup)warmup=setTimeout(prepare,100)
    const elapsed=now-last
    const dt=min(.1,elapsed/1000)
    const target=cameraPosition(markers,scroll)
    const delta=Math.abs(target-camera)
    const moving=delta>.0008||Math.abs(scroll-tracking)>.5
    if(!still&&!resized&&last&&!moving&&elapsed<31){schedule();return}
    const blend=still||!last||delta>1.4?1:1-Math.exp(-dt*14)
    camera=moving?camera+(target-camera)*blend:target
    tracking=moving?tracking+(scroll-tracking)*blend:scroll
    pan+=((still?0:x)-pan)*blend
    tilt+=((still?0:y)-tilt)*blend
    if(!still)t+=dt
    const first=!last
    last=now
    const shot=still?Math.round(camera):camera
    if(!still||first||stillFrame!==shot){
      studio.frame(shot,t,pan,tilt,labels,still?markers[shot]:tracking,height)
      stillFrame=still?shot:-1
      if(first)notify('ready')
    }
    const programme=camera>12.1&&camera<12.8
    if(!still&&(moving||(!programme&&camera>.002&&camera<14.84)))schedule()
  }
  function lost(event){
    event.preventDefault()
    notify('lost')
    studio=program=null
    last=0
    stillFrame=-1
    clearTimeout(warmup)
    warmup=0
  }
  function release(){
    if(disposed)return
    disposed=true
    cancelAnimationFrame(raf)
    clearTimeout(warmup)
    canvas.removeEventListener('webglcontextlost',lost)
    canvas.removeEventListener('webglcontextrestored',schedule)
    if(program)gl.deleteProgram(program)
    studio?.dispose()
  }
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',schedule)
  return {update,release}
}
