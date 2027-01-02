// Geometry for the decorative flight. Units are metres in camera space, +Z forward.
// Every surface shares one vertex format: position, normal, unwrapped UV and finish.
const { cos, sin, PI, hypot } = Math
const TAU = 2 * PI
const chrome = 0, graphite = 1, red = 2, porcelain = 3, mesh = 4, light = 5, lacquer = 6
const film = 7, rubyGlow = 8, whiteGlow = 9
const vinylFace = 10, ember = 11, satin = 12
// Shared identifiers for the articulated pieces in the vertex shader.
export const rig = {
  beat:1, iris:2, filament:3, signal:4, pins:5, chat:6, strip:7, die:8, key:9,
  wing:20, bird:80, cube:100
}
const sub = (a,b) => a.map((v,i) => v-b[i])
const unit = a => { const d = hypot(...a) || 1; return a.map(v => v/d) }
const cross = ([a,b,c],[d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d]
const circle = (r,a,z=0) => [r*cos(a), r*sin(a), z]
const repeat = (n,fn) => { for (let i=0; i<n; i++) fn(TAU*i/n,i) }

class Surface {
  vertices = []
  indices = []
  glows = []
  joint = 0

  // Match adjacent rings without merging the UV seam.
  grid(cols,rows,finish,point,include) {
    const base = this.vertices.length / 9
    const triangles=finish===rubyGlow||finish===whiteGlow ? this.glows : this.indices
    for (let y=0; y<=rows; y++) for (let x=0; x<=cols; x++) {
      const u=x/cols, v=y/rows
      const [p,n] = point(u,v,x,y)
      this.vertices.push(...p,...n,u,v,finish+16*this.joint)
      if (x && y && (!include || include(x-1,y-1))) {
        const k = base + y*(cols+1)+x
        triangles.push(k-cols-2,k-1,k, k-cols-2,k,k-cols-1)
      }
    }
    return this
  }

  // Small light cards use the same pivot and motion as their parent part.
  lamp(x,y,z,r,white=false,streak=1,bias=.09) {
    return this.grid(1,1,white?whiteGlow:rubyGlow,()=>[[x,y,z],[r,streak,bias]])
  }

  tube(curve, radius, finish, steps=112, sides=12) {
    const rings = []
    // Use a moving normal frame so curved cables keep their circular section.
    let ref = [0,0,1]
    for (let i=0; i<=steps; i++) {
      const t=i/steps, tangent=unit(sub(curve(t+.0001),curve(t-.0001)))
      if (hypot(...cross(tangent,ref))<.001) ref=[0,1,0]
      const x=unit(cross(tangent,ref))
      ref=cross(x,tangent)
      rings.push([curve(t),x,ref])
    }
    return this.grid(sides,steps,finish,(u,v,i,j)=>{
      const [p,x,y]=rings[j]
      const n=x.map((a,k)=>a*cos(u*TAU)+y[k]*sin(u*TAU))
      const r=typeof radius==='function'?radius(v):radius
      return [p.map((a,k)=>a+n[k]*r),n]
    })
  }

  hoop(r,tube,finish,z=0,start=0,span=TAU) {
    return this.tube(u=>circle(r,start+u*span,z),tube,finish,Math.max(5,Math.ceil(span*17)),tube>.08?14:7)
  }

  // Turn a radial profile around the z axis. Separate profiles allow sharp bevels.
  spin(profile,finish,x=0,y=0,segments=88) {
    return this.grid(segments,profile.length-1,finish,(u,v,i,j)=>{
      const [r,z]=profile[j], a=u*TAU
      const [dr,dz]=sub(profile[Math.min(j+1,profile.length-1)],profile[Math.max(0,j-1)])
      return [[x+r*cos(a),y+r*sin(a),z],unit(circle(dz,a,-dr))]
    })
  }

  block(x,y,z,w,h,d,finish,angle=0,bevel=.024) {
    const b=Math.min(w/3,h/3,d/3,bevel), c=cos(angle), s=sin(angle)
    const rotate=([a,b,k])=>[a*c-b*s,a*s+b*c,k]
    const half=[w/2,h/2,d/2]
    for (let axis=0;axis<3;axis++) for (const sign of [-1,1]) {
      const steps=b?3:1
      this.grid(steps,steps,finish,(u,v,i,j)=>{
        const p=[0,0,0]
        p[axis]=sign*half[axis]
        for (const [k,t] of [[(axis+1)%3,i],[(axis+2)%3,j]]) {
          p[k]=steps===1 ? (2*t-1)*half[k] : [-half[k],-half[k]+b,half[k]-b,half[k]][t]
        }
        const n=unit(p.map((a,k)=>Math.sign(a)*Math.max(0,Math.abs(a)-half[k]+b)))
        const q=rotate(b ? p.map((a,k)=>a-Math.sign(a)*Math.max(0,Math.abs(a)-half[k]+b)+n[k]*b) : p)
        const normal=[0,0,0]; normal[axis]=sign
        return [[q[0]+x,q[1]+y,q[2]+z],rotate(b?n:normal)]
      })
    }
    return this
  }
}

function knot() {
  const m=new Surface()
  const orbit=t=>{
    const a=TAU*t
    return circle(1.48+.63*cos(3*a),2*a,.91*sin(3*a))
  }
  m.tube(orbit,.39,chrome,360,32)
  m.tube(t=>orbit(t).map(v=>v*1.3),.032,red,320,8)
  for(let i=0;i<3;i++){
    const p=orbit((i+.07)/3).map(x=>x*1.3)
    m.lamp(...p,.57,false,2.5)
  }
  return m
}

// A stack of independently turning iris segments. The camera can fly through the aperture.
function gate() {
  const m=new Surface()
  m.hoop(3.86,.23,graphite).hoop(3.67,.052,chrome,-.13).hoop(3.58,.018,red,-.13)
    .hoop(4.34,.065,chrome,.16).hoop(4.61,.024,red,.26).hoop(5.26,.16,graphite,.59)
  m.joint=rig.iris
  repeat(48,(a,i)=>{
    m.block(...circle(4.12,a),.62,.41,.44,i%4===0?chrome:graphite,a,.035)
    m.block(...circle(4.01,a,-.243),.26,.048,.025,i%4===0?light:red,a,0)
    if(i%3===0)m.lamp(...circle(4.01,a,-.27),.49,i%12===0,1.7)
    if (i%3===0) m.block(...circle(4.81,a,.32),.93,.13,.17,graphite,a,.016)
  })
  m.joint=0
  repeat(8,a=>m.hoop(4.85,.045,red,.07,a,.57))
  return m
}

function microphone() {
  const m=new Surface()
  // A capsule, a milled yoke and a woven grille.
  m.spin([[0,-2.45],[.25,-2.41],[.31,-2.28],[.49,-.06],[.51,.45]],graphite)
  m.spin([[.49,.38],[.54,.42],[.54,.53],[.48,.54]],chrome)
  m.hoop(.51,.03,red,.29)
  m.spin(Array.from({length:33},(_,i)=>{
    const a=i*PI/32
    return [.86*sin(a),1.24-.94*cos(a)]
  }),mesh)
  m.hoop(.86,.046,chrome,1.22).hoop(.86,.025,graphite,1.16)
  m.hoop(.41,.026,chrome,-.89).hoop(.293,.03,red,-2.24)
  for(const dir of [-1,1]){
    m.block(.54*dir,0,-.53,.12,.21,.61,chrome)
    m.block(.66*dir,0,-.53,.14,.32,.32,graphite,0,.06)
    m.block(.737*dir,0,-.53,.012,.18,.18,red)
  }
  m.tube(t=>[.64*cos(Math.PI*t),.06,-.51-.89*sin(Math.PI*t)],.075,chrome,48)
  for(let i=0;i<6;i++)m.hoop(.33+i*.008,.016,chrome,-2.15+i*.096)
  for(let i=0;i<3;i++)m.hoop(.45,.011,red,.13-i*.055)
  m.lamp(-.36,0,.31,.7,false,1.9,.44)
  m.lamp(.7,0,1.2,.48,true,2.45,.45)
  // Machined audio level bars around the grille.
  m.joint=rig.signal
  repeat(60,(a,i)=>{
    m.block(...circle(1.09,a,1.24),.14,.018,.022,i%5?chrome:red,a,0)
  })
  m.joint=0
  m.hoop(1.06,.012,red,1.24)
  return m
}

function chip() {
  const m=new Surface()
  m.block(0,0,0,2.96,2.96,.28,graphite,0,.085)
  m.block(0,0,-.19,2.51,2.51,.08,chrome)
  m.block(0,0,-.26,2.39,2.39,.06,graphite)
  for(let i=-8;i<=8;i++) for(const d of [-1,1]){
    m.joint=rig.pins
    m.block(i*.154,d*1.61,0,.076,.34,.12,chrome,0,.012)
    m.block(d*1.61,i*.154,0,.34,.076,.12,chrome,0,.012)
    m.joint=0
    m.block(i*.12,d*.54,-.302,.018,1,.012,i%5?chrome:red,0,0)
    m.block(d*1.14,i*.12,-.306,.07,.072,.012,red,0,0)
  }
  return m
}

function core() {
  const m=new Surface()
  m.joint=rig.die
  m.block(0,0,0,2.03,2.03,.09,red)
  m.block(0,0,-.085,1.98,1.98,.115,chrome)
  m.block(0,0,-.165,1.89,1.89,.06,graphite)
  for(let i=-1;i<=1;i++) m.block(i*.29,0,-.22,.16,.82,.05,red,-.43)
  m.lamp(0,0,-.26,.92,false,1.7)
  for(const side of [-1,1]){
    m.lamp(side,side,-.12,.45,false,2.48)
    for(let i=-5;i<=5;i++)m.block(i*.15,side*.88,-.21,.066,.014,.04,chrome,0,0)
  }
  return m
}

function lattice() {
  const m=new Surface()
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) for(let k=-1;k<=1;k++){
    m.joint=rig.cube+9*(i+1)+3*(j+1)+k+1
    m.block(i*.93,j*.93,k*.93,.84,.84,.84,(i+j+k)%3?graphite:chrome,0,.075)
    m.block(i*.93,j*.93,k*.93,.86,.86,.079,red,0,.018)
    if(k===-1){
      m.block(i*.93,j*.93,-1.36,.56,.56,.026,graphite)
      for(let n=-1;n<=1;n++)m.block(i*.93+n*.116,j*.93,-1.39,.046,.21,.025,(i+j)%2?porcelain:red,-.41,0)
      if((i+j)%2===0)m.lamp(i*.93,j*.93,-1.4,.54,false,1.25)
    }
  }
  return m
}

function compass() {
  const m=new Surface()
  m.spin([[0,-.11],[1.8,-.11],[1.92,-.02],[1.92,.24],[1.84,.34],[0,.34]],graphite)
  m.hoop(1.84,.1,chrome,-.12).hoop(1.71,.018,red,-.15).hoop(1.2,.018,chrome,-.12)
  repeat(96,(a,i)=>m.block(...circle(1.49,a,-.14),i%4?.13:.34,i%4?.016:.032,.025,i%24?porcelain:red,a,0))
  repeat(8,a=>m.block(...circle(.71,a,-.14),.91,.027,.02,chrome,a,0))
  m.hoop(2.19,.036,chrome).hoop(2.29,.012,porcelain)
  // Compass rose inlaid into the annulus.
  const letters = [
    [[-.09,-.12,-.09,.12],[-.09,.12,.09,-.12],[.09,-.12,.09,.12]],
    [[.09,.12,-.09,.12],[-.09,.12,-.09,-.12],[-.09,0,.07,0],[-.09,-.12,.09,-.12]],
    [[.09,.12,-.09,.12],[-.09,.12,-.09,0],[-.09,0,.09,0],[.09,0,.09,-.12],[.09,-.12,-.09,-.12]],
    [[-.14,.12,-.08,-.12],[-.08,-.12,0,.04],[0,.04,.08,-.12],[.08,-.12,.14,.12]]
  ]
  letters.forEach((letter,i)=>{
    const [x,y]=circle(1.01,PI*(1-i)/2)
    m.block(x,y,-.181,.38,.33,.05,graphite)
    for(const [a,b,c,d] of letter)m.block(x+(a+c)*.5,y+(b+d)*.5,-.22,hypot(a-c,b-d)+.031,.034,.02,i===0?red:light,Math.atan2(d-b,c-a),0)
  })
  m.lamp(0,1.78,-.17,.51,false,2.1)
  return m
}

function needle() {
  const m=new Surface()
  for(const side of [-1,1]){
    const tip=[0,side*1.56,-.22]
    for(const dir of [-1,1]){
      const a=[dir*.28,0,-.22], b=[0,0,-.53]
      const n=unit(cross(sub(a,tip),sub(b,tip)))
      m.grid(1,1,side===1?red:chrome,(u,v)=>[u?tip:v?a:b,n])
    }
  }
  m.spin([[0,-.58],[.105,-.58],[.15,-.52],[.15,-.2]],chrome)
  m.lamp(0,1.54,-.26,.44,false,2.16)
  return m
}

function reel() {
  const m=new Surface()
  for (const z of [-.32,.32]) {
    m.spin([[1.79,z],[1.81,z-.055],[1.95,z-.055],[2,z],[1.92,z+.055],[1.79,z]],chrome)
    m.hoop(1.74,.023,red,z)
    // Five punched sectors. Join each circular aperture to the curved
    // perimeter so the second plate is visible through the first.
    repeat(5,a=>{
      const [cx,cy]=circle(1.079,a)
      m.grid(88,1,porcelain,(u,v,i)=>{
        const edge=Math.min(3,Math.floor(i/22))
        const f=i/22-edge
        const r=[1.8,1.8-f*1.41,.39,.39+f*1.41][edge]
        const theta=a+PI/5*[2*f-1,1,1-2*f,-1][edge]
        const [x,y]=circle(r,theta)
        const ratio=.487/hypot(x-cx,y-cy)
        const p=v?[x,y,z]:[cx+(x-cx)*ratio,cy+(y-cy)*ratio,z]
        return [p,[0,0,-1]]
      })
      m.spin([[.49,z+.06],[.47,z+.031],[.47,z-.028],[.49,z-.047],[.532,z-.018],[.54,z+.005]],chrome,cx,cy,48)
      m.block(...circle(1.19,a+PI/5,z-.027),.35,.056,.026,graphite,a+PI/5,0)
      m.block(...circle(1.19,a+PI/5,z-.043),.16,.028,.013,red,a+PI/5,0)
    })
    repeat(72,a=>m.block(...circle(1.87,a,z-.075),.085,.071,.016,graphite,a,0))
  }
  m.spin([[.15,-.4],[.42,-.4],[.48,-.35],[.48,.39],[.15,.39],[.15,-.4]],graphite)
  m.hoop(.27,.03,red,-.41)
  m.spin([[1.31,-.26],[1.34,.27]],graphite)
  for(let i=0;i<8;i++) m.hoop(1.34,.009,chrome,i*.06-.21)
  // The last frames of film peel away from the spool.
  m.lamp(1.72,0,-.41,.54,false,2.6)
  m.joint=rig.strip
  m.grid(192,6,film,(u,v,i,j)=>{
    const a=u*5.16-.63, r=1.37+u*u*1.51
    const edge=[-.5,-.451,-.362,0,.362,.451,.5][j]
    const twist=u*edge*Math.sin(u*6.8)*.79
    return [circle(r+twist,a,.83*edge-u*u*1.46),circle(1,a,-twist)]
  },(x,y)=>(y!==1&&y!==4)||x%4<2)
  return m
}

function discussion() {
  const m=new Surface()
  for(const side of [-1,1]) {
    const y=side*.72,z=side*.42
    m.block(side*.34,y,z,2.68,1.46,.37,chrome,0,.16)
    m.block(side*.34,y,z-.17,2.48,1.28,.18,satin,0,.06)
    m.block(side*1.15,y-side*.66,z,.56,.56,.26,chrome,.79,.05)
    m.joint=rig.chat
    for(const x of [-.58,0,.58]){
      m.spin([[0,z-.31],[.14,z-.31],[.16,z-.27],[.16,z-.1]],side===1?red:light,x+side*.34,y)
      m.lamp(x+side*.34,y,z-.34,.43,side!==1,1.12)
    }
    m.joint=0
  }
  return m
}

// Loft a housing along its spine. Each station is [height, lateral centre,
// half width, depth centre, half depth]. A superellipse gives a flat face and
// rounded sides, with a continuously changing profile down each hand grip.
function housing(m,stations,side,finish) {
  const last=stations.length-1
  function point(u,v){
    const s=Math.min(last,Math.max(0,v*last))
    const j=Math.min(last-1,Math.floor(s)),t=s-j
    const a=stations[Math.max(0,j-1)],b=stations[j],c=stations[j+1],d=stations[Math.min(j+2,last)]
    const [y,x,w,z,h]=b.map((n,i)=>{
      const l=(c[i]-a[i])*.5,r=(d[i]-n)*.5
      return n+t*(l+t*(3*(c[i]-n)-2*l-r+t*(2*(n-c[i])+l+r)))
    })
    const soft=q=>Math.sign(q)*Math.pow(Math.abs(q),.71)
    return [side*(x+w*soft(cos(TAU*u))),y,z+h*soft(sin(TAU*u))]
  }
  m.grid(40,last*4,finish,(u,v)=>{
    const du=sub(point(u+.001,v),point(u-.001,v))
    const dv=sub(point(u,v+.001),point(u,v-.001))
    return [point(u,v),unit(cross(du,dv))]
  })
}

function gamepad(){
  const m=new Surface()
  // Recessed graphite bridge with a high, slightly arched shoulder line.
  housing(m,[
    [-.65,0,.09,.12,.03],[-.61,0,.73,.08,.16],[-.44,0,1.04,.06,.33],
    [-.19,0,1.38,.02,.43],[.33,0,1.55,0,.455],[.85,0,1.48,.01,.43],
    [1.02,0,1.23,.02,.34],[1.105,0,.72,.02,.2],[1.12,0,.05,.02,.025]
  ],1,graphite)
  for(const side of [-1,1]){
    housing(m,[
      [-1.43,1.76,.023,.25,.024],[-1.39,1.75,.186,.24,.18],
      [-1.25,1.71,.327,.21,.316],[-.95,1.63,.408,.15,.397],
      [-.59,1.47,.526,.09,.437],[-.21,1.305,.626,.035,.467],
      [.25,1.24,.625,0,.487],[.63,1.195,.579,-.015,.452],
      [.87,1.15,.488,-.02,.367],[1.022,1.12,.319,.005,.232],
      [1.063,1.11,.041,.015,.04]
    ],side,13)
    housing(m,[
      [.79,1.15,.36,.01,.22],[.95,1.13,.46,0,.34],
      [1.115,1.11,.39,.04,.27],[1.18,1.1,.26,.059,.202],
      [1.195,1.1,.01,.058,.015]
    ],side,graphite)
    m.block(side*1.12,1.064,-.25,.49,.056,.047,chrome,side*-.15,.018)

    // Thumb cups: rubber tread, recessed centre, red gasket, polished rim.
    const x=side*.64,y=-.305
    const ring=(profile,finish)=>m.spin(profile,finish,x,y,44)
    ring([[0,-.463],[.29,-.47],[.39,-.507],[.43,-.448],[.456,-.36],[.41,.04]],graphite)
    ring([[.362,-.48],[.379,-.53],[.404,-.507],[.414,-.484]],chrome)
    ring([[.174,-.51],[.267,-.55],[.316,-.518],[.33,-.46]],red)
    ring([[0,-.8],[.12,-.81],[.213,-.851],[.274,-.833],[.294,-.795],[.29,-.728],
      [.245,-.68],[.142,-.665],[.14,-.493]],graphite)
    ring([[.223,-.845],[.23,-.854],[.241,-.851]],satin)
    repeat(32,a=>m.block(x+.288*cos(a),y+.288*sin(a),-.769,.021,.027,.058,satin,a,0))
    m.lamp(x,-.606,-.538,.32,false,1.4)
    // Pair of small menu keys flanking the central touch surface.
    m.block(side*.705,.673,-.478,.089,.21,.075,satin,.21*side,.028)
    for(let i=-1;i<=1;i++)m.block(side*.705,.673+.028*i,-.52,.044,.009,.015,porcelain,0,0)
  }
  m.block(0,.555,-.425,1.216,.817,.157,chrome,0,.051)
  m.block(0,.555,-.476,1.18,.781,.141,graphite,0,.046)
  m.block(0,.199,-.55,.895,.024,.026,red,0,0)
  for(let i=-1;i<=1;i++)m.block(i*.105,.579,-.551,.063,.246,.025,red,-.55,.009)
  m.lamp(0,.55,-.586,.352,false,1.86)
  for(let i=-3;i<=3;i++)m.block(i*.046,-.032,-.443,.019,.076,.035,satin,0,0)
  m.spin([[0,-.435],[.095,-.436],[.12,-.402],[.12,-.295]],chrome,0,-.255,30)
  m.spin([[0,-.458],[.054,-.455],[.072,-.43]],red,0,-.255,30)

  // Four directional keys in a common socket. Keep the silhouette readable
  // even when this prop shares a narrow screen with the conversation bubbles.
  const dx=-1.225,dy=.327
  m.spin([[0,-.504],[.38,-.505],[.422,-.487],[.439,-.372]],satin,dx,dy,48)
  m.block(dx,dy,-.584,.759,.235,.153,graphite,0,.047)
  m.block(dx,dy,-.587,.235,.759,.15,graphite,0,.047)
  repeat(4,(a,i)=>{
    m.block(dx+.263*cos(a),dy+.263*sin(a),-.668,.063,.117,.013,porcelain,a,0)
    const x=1.188+.293*cos(a),y=.328+.293*sin(a)
    m.spin([[0,-.51],[.16,-.503],[.18,-.471],[.183,-.349]],graphite,x,y,32)
    m.joint=rig.key
    m.spin([[0,-.655],[.093,-.65],[.129,-.626],[.141,-.591],[.14,-.47]],i===0?red:graphite,x,y,32)
    // Engraved cross, hollow ring, and two directional chevrons.
    if(i===0)m.spin([[.042,-.661],[.066,-.661],[.066,-.645]],light,x,y,20)
    else if(i===2)for(const sign of [-1,1])m.block(x,y,-.658,.147,.027,.013,light,sign*.785,0)
    else for(const sign of [-1,1])m.block(x+sign*.035,y,-.658,.112,.03,.013,light,-sign*sin(a)*.84,0)
    m.joint=0
  })
  return m
}

function equalizer() {
  const m=new Surface()
  m.joint=rig.beat
  repeat(108,(a,i)=>{
    const h=.56+.56*sin(13*a)**2+.92*cos(5*a)**6
    m.block(...circle(3.08+h/2,a),h,.105,.25,i%3?red:light,a,0)
    if(i%6===0)m.lamp(...circle(3.14,a,-.13),.92,i%12===0,1.32)
  })
  m.joint=0
  m.hoop(2.89,.06,chrome).hoop(2.77,.023,light)
  return m
}

function vinyl() {
  const m=new Surface()
  m.spin([[.07,0],[1.82,0]],vinylFace)
  m.spin([[1.82,0],[1.92,.08],[1.92,.23],[0,.23]],graphite)
  m.hoop(1.87,.042,chrome,.03).hoop(1.94,.018,red,.19)
  m.spin([[.06,-.04],[.65,-.04],[.65,0]],lacquer)
  m.hoop(.13,.02,chrome,-.052)
  repeat(24,(a,i)=>m.block(...circle(.55,a,-.059),.08,i%6?.019:.054,.018,porcelain,a,0))
  for(let i=-1;i<=1;i++)m.block(.3,i*.075,-.06,.16,.04,.04,porcelain,.43,0)
  m.lamp(1.92,0,.05,.63,false,2.05)
  return m
}

function tonearm(){
  const m=new Surface()
  const axle=[1.67,1.23]
  m.spin([[0,-.33],[.14,-.33],[.19,-.28],[.22,.25],[.18,.28],[0,.28]],chrome,...axle)
  m.spin([[.07,-.36],[.16,-.36],[.16,-.33]],red,...axle)
  m.tube(t=>[1.66-.45*t-.31*t**6,1.23-2.06*t,-.24],.045,chrome,40)
  m.block(.94,-.84,-.24,.26,.4,.22,satin,-.71,.043)
  m.block(.94,-.84,-.36,.17,.23,.032,chrome,-.71)
  m.block(.81,-.98,-.14,.16,.09,.17,red,-.71)
  m.lamp(.81,-.98,-.27,.38,false,2.6)
  return m
}

function flame() {
  const m=new Surface()
  repeat(14,(a,i)=>{
    const h=2.05+1.2*sin(a*3)
    m.joint=rig.filament
    m.tube(t=>[cos(a+t*5)*(1-t)*.89+.22*sin(t*5),-1.3+t*h,sin(a+t*5)*(1-t)*.89],
      t=>(i%2?.115:.17)*Math.pow(1-t,.56),i%4?ember:chrome,44,9)
    m.joint=0
    m.block(cos(a)*.95,-1.52,sin(a)*.95,.45,.33,.43,satin,.2*sin(a*5.),.09)
    if(i%2)m.lamp(cos(a)*.76,-.92,sin(a)*.76,1.35,false,1.0,.19)
  })
  for(let i=0;i<4;i++){
    const a=i*PI/2
    m.joint=rig.filament
    m.tube(t=>[cos(a+t*7)*(1-t)*.42,-1.33+2.73*t,sin(a+t*7)*(1-t)*.42],t=>.28*(1-t*t),ember,36,10)
  }
  m.joint=0
  m.lamp(0,.12,0,1.72,false,1.22,.7)
  return m
}

// Folded vanes with a polished leading edge. Each carries its own phase,
// so a whole flock is one draw call, including the banking motion.
function flock(count,first) {
  const m=new Surface()
  const fin=(a,b,c,material)=>{
    const n=unit(cross(sub(b,a),sub(c,a)))
    m.grid(1,1,material,(u,v)=>[u?a:v?b:c,n])
  }
  for(let i=0;i<count;i++){
    m.joint=first+i
    const distant=first===rig.bird
    const nose=[.43,0,0],tail=[-.36,0,0]
    for(const side of [-1,1]){
      const tip=[-.38,distant?.13:.088,side*(distant?.71:.28)]
      const ridge=[-.09,.094,side*.076]
      const edge=[.34,.012,side*.054]
      fin(nose,tip,ridge,distant?graphite:i%4===0?red:chrome)
      fin(tail,ridge,tip,distant?graphite:side>0?lacquer:graphite)
      if(!distant){
        fin(nose,tail,ridge,chrome)
        fin(nose,edge,tip,i%5===0?light:red)
      }
    }
  }
  return m
}
const swarm=()=>flock(48,rig.wing)
const birds=()=>flock(13,rig.bird)

function landscape() {
  const m=new Surface()
  // Far rows take larger steps. The vertex shader samples a world-stationary height field.
  return m.grid(212,152,graphite,(u,v)=>[[90*(u-.5)*(.23+v),0,.16+53*v*v],[0,1,0]])
}

function floor(){
  return new Surface().grid(1,1,graphite,(u,v)=>[[220*(u-.5),0,.16+49*v],[0,1,0]])
}

function colonnade() {
  const m=new Surface()
  for(let i=0;i<18;i++) {
    const x=6.3+1.5*sin(i*5)**2, h=6+9*sin(i*2.1)**2
    const z=i*2.6
    for(const side of [-1,1]){
      m.block(side*x,h/2-4,z,1.05,h,1.1,graphite,0,.09)
      m.block(side*(x-.54),h/2-4,z,.07,h-.1,.09,i%4?red:light,0,0)
      m.block(side*(x-.32),h/2-4,z-.56,.034,h-.1,.045,i%4?chrome:red,0,0)
      for(let n=0;n<4;n++)m.block(side*x,n*.17-1.65,z-.57,.63,.05,.04,n===0?red:chrome,0,0)
      m.block(side*x,-2.86,z,1.7,1.62,1.7,chrome,0,.07)
    }
  }
  return m
}

export const forms = { knot,swarm,gate,colonnade,microphone,chip,core,lattice,landscape,birds,compass,needle,discussion,gamepad,reel,equalizer,vinyl,tonearm,flame,floor }
