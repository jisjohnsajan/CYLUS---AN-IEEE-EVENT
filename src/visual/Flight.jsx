// Only layout and native scroll input live on the page. The 3D clock samples
// the latest position each frame and never queues a series of scroll steps.
class CylusFlight extends HTMLElement {
  connectedCallback(){
    const start=requestAnimationFrame(()=>this.mount())
    this.release=()=>cancelAnimationFrame(start)
  }

  mount(){
    const scope=this.closest('.journey')
    const stops=[...scope.querySelectorAll('[data-shot]')]
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const events=new AbortController()
    const options={passive:true,signal:events.signal}
    let canvas,worker,local,layout,measureFrame,resizeTimer
    let visible=true,disconnected=false
    const antialias=innerWidth>720

    function send(message){
      if(worker)worker.postMessage(message)
      else local?.update(message)
    }
    function state(){
      return {layout,scroll:scrollY,still:motion.matches,visible:visible&&!document.hidden}
    }
    function display(result){
      canvas.classList.toggle('active',result==='ready')
    }
    const replaceCanvas=()=>{
      canvas=document.createElement('canvas')
      this.replaceChildren(canvas)
    }
    const fallback=async()=>{
      worker?.terminate()
      worker=null
      if(disconnected||local)return
      replaceCanvas()
      try {
        const {startFlight}=await import('./Studio.jsx')
        if(disconnected)return
        local=startFlight(canvas,antialias,display)
        send(state())
      }catch{
        display('failed')
      }
    }

    const measure=()=>{
      measureFrame=0
      const width=this.clientWidth,height=this.clientHeight
      if(!width||!height)return
      // Resolution is tied to the viewport, not frame times. Never resize the
      // backing store in the middle of a shot just because a frame was late.
      const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(1640000/(width*height)))
      const top=scrollY
      const labels=[],markers=[]
      stops.forEach((el,i)=>{
        const r=el.getBoundingClientRect()
        const label=el.querySelector('.label')
        labels.push(top+(label?label.getBoundingClientRect().top:r.top))
        const offset=(r.height-height)*.5
        const focus=el.matches('#about,.spread')?Math.min(offset,height*(width<=height ? .04 : .085)):offset
        markers.push(i===0?0:top+r.top+focus)
      })
      layout={width,height,bufferWidth:Math.round(width*ratio),bufferHeight:Math.round(height*ratio),labels,markers}
      send(state())
    }
    const resize=()=>{
      clearTimeout(resizeTimer)
      if(measureFrame)return
      // Browser chrome on a phone changes the viewport repeatedly during a
      // swipe. Let it settle before allocating a new full-resolution buffer.
      if(layout&&layout.width===this.clientWidth&&layout.height!==this.clientHeight){
        resizeTimer=setTimeout(()=>{measureFrame=requestAnimationFrame(measure)},140)
      }else measureFrame=requestAnimationFrame(measure)
    }
    replaceCanvas()
    measure()
    if(typeof Worker!=='undefined'&&canvas.transferControlToOffscreen){
      try{
        worker=new Worker(new URL('./FlightWorker.jsx',import.meta.url),{type:'module'})
        worker.onmessage=({data})=>data==='failed'?fallback():display(data)
        worker.onerror=()=>fallback()
        const surface=canvas.transferControlToOffscreen()
        worker.postMessage({canvas:surface,antialias,...state()},[surface])
      }catch{fallback()}
    }else fallback()

    const observer=new ResizeObserver(resize)
    observer.observe(this)
    observer.observe(scope)
    stops.forEach(el=>observer.observe(el))
    const visibility=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      send(state())
    })
    visibility.observe(scope)
    window.addEventListener('scroll',()=>send({scroll:scrollY}),options)
    window.addEventListener('resize',resize,options)
    window.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch'||motion.matches||document.hidden)return
      send({x:event.clientX/innerWidth*2-1,y:event.clientY/innerHeight*2-1})
    },options)
    document.addEventListener('visibilitychange',()=>send(state()),options)
    motion.addEventListener('change',()=>send(state()),options)
    this.release=()=>{
      disconnected=true
      events.abort()
      observer.disconnect()
      visibility.disconnect()
      clearTimeout(resizeTimer)
      cancelAnimationFrame(measureFrame)
      worker?.terminate()
      local?.release()
    }
  }
  disconnectedCallback(){this.release?.()}
}

if(!customElements.get('cylus-flight')) customElements.define('cylus-flight',CylusFlight)
