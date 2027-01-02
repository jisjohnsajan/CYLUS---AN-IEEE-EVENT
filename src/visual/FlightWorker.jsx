import { startFlight } from './Studio.jsx'

let flight
self.onmessage=({data})=>{
  if(data.canvas){
    if(typeof self.requestAnimationFrame!=='function'){
      self.postMessage('failed')
      return
    }
    flight=startFlight(data.canvas,data.antialias,state=>self.postMessage(state))
    if(!flight){self.postMessage('failed');return}
  }
  flight?.update(data)
}
