import { rig } from './Geometry.jsx'

// Local, procedural studio lighting. All surfaces use the same view space and fog.
const common = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 lens;   // viewport aspect, time, distance, pitch
uniform vec4 grade;  // daylight, stage, ambient light, portal opacity
uniform vec3 eye;    // lateral displacement, altitude, camera bank
uniform int mode;
uniform sampler2D noiseMap;
float noise2(vec2 p) { return textureLod(noiseMap,p/128.,0.).r; }
mat2 turn(float a) { float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
`

export const vertex = common + `
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in float material;
uniform vec4 placement;
uniform vec3 angles;
out vec3 P;
out vec3 N;
out vec2 coord;
flat out int finish;

vec3 rotateObject(vec3 p) {
  p.xy=turn(angles.z)*p.xy;
  p.yz=turn(angles.x)*p.yz;
  p.xz=turn(angles.y)*p.xz;
  return p;
}

// All joints work in model space. The scroll-driven term is reversible,
// while the time term keeps the mechanisms moving between camera moves.
void articulate(inout vec3 p,int id) {
  if(id==0)return;
  float s=lens.z/14.,t=lens.y;
  if(id>=${rig.cube}) {
    float n=float(id-${rig.cube});
    vec3 cell=vec3(floor(n/9.),mod(floor(n/3.),3.),mod(n,3.))-1.;
    float travel=smoothstep(.045,.61,abs(5.-s));
    float expansion=.06+.075*sin(t*1.32+n*.26)+travel*(.67+.48*cos(n));
    p+=expansion*cell;
    mat2 twist=turn(travel*(cell.y+.23*cell.z)*1.39);
    p.xz=twist*p.xz;
    N.xz=twist*N.xz;
  } else if(id>=${rig.bird}){
    float n=float(id-${rig.bird})-6.;
    float flap=sin(t*5.1+n*2.4);
    p.y+=abs(p.z)*(.77*flap-.09);
    p*=.25+.038*sin(n);
    p+=vec3(n*.57,.42*sin(.78*n+t*.62),abs(n)*.76);
    p.x+=sin(t*.21+s*4.1)*2.65;
    p.y+=cos(n*2.)*.23;
  } else if(id>=${rig.wing}){
    float n=float(id-${rig.wing});
    float lane=floor(n/16.)-1.,trail=mod(n,16.)/15.;
    float phase=lane*2.094+t*.59+s*2.26;
    float a=phase-trail*1.71-.13*sin(trail*3.);
    float exitWave=smoothstep(.15,.52,abs(fract(s+.5)-.5));
    float radius=2.85+.17*sin(phase*3.1-trail*2.)+.18*lane;
    radius+=exitWave*(.74+.76*trail+.53*cos(n*2.3));
    p*=mix(.48,.105,trail);
    p.y+=abs(p.z)*sin(t*2.+n)*.48;
    p.yz=turn(.73+.54*sin(a*3.+t))*p.yz;
    p.y-=radius;
    p.xy=turn(a)*p.xy;
    N.xy=turn(a)*N.xy;
    p.z+=.43*sin(2.*a+t*.46)+lane*.23+exitWave*sin(n*4.)*.53;
  } else if(id==${rig.beat}){
    float a=atan(p.y,p.x);
    float amp=.62+pow(.5+.5*cos(8.*a+3.5*t),2.)*.55+.18*sin(5.*a-3.5*t);
    p.xy+=normalize(p.xy)*(length(p.xy)-3.08)*(amp-1.);
  } else if(id==${rig.iris}){
    float a=atan(p.y,p.x);
    p.xy*=1.+.027*sin(a*6.+t*1.4)+.076*smoothstep(2.,2.38,s);
  } else if(id==${rig.filament}){
    float h=coord.y;
    float u=t*2.05+h*3.;
    p.xz=turn(.37*h*sin(u))*p.xz;
    p.y+=.32*h*sin(u+3.*p.x);
    p.x+=h*h*.24*cos(u*1.76);
  } else if(id==${rig.signal}){
    float a=atan(p.y,p.x);
    float wave=.48+.37*sin(5.*a+t*3.8)+.26*cos(13.*a-1.9*t);
    p.xy+=normalize(p.xy)*max(0.,length(p.xy)-1.)*wave;
  } else if(id==${rig.pins}){
    float n=abs(p.x)>abs(p.y)?p.y:p.x;
    float travel=smoothstep(.06,.5,abs(4.-s));
    p.xy+=normalize(p.xy)*travel*(.64+.41*cos(n*14.));
    p.z+=travel*.42*sin(n*5.+t);
  } else if(id==${rig.die}){
    p.z-=.59+.23*sin(t*1.17)+.46*smoothstep(.06,.5,abs(4.-s));
  } else if(id==${rig.chat}){
    p.z-=.15*pow(.5+.5*sin(t*3.2-3.3*p.x),3.);
  } else if(id==${rig.strip}){
    p.z+=coord.x*coord.x*.43*sin(coord.x*7.+t);
  } else if(id==${rig.key}){
    float quadrant=floor(.5+atan(p.y-.34,p.x-1.224)*.63662);
    p.z+=.089*pow(max(0.,cos(t*2.7+quadrant*1.571)),10.);
  }
}

float rangeHeight(vec2 p) {
  float track=sin(p.y*.32)*1.6+sin(p.y*.74)*.58;
  float valley=abs(p.x-track);
  float mountain=sin(p.y*.62+p.x*.11)*.73+sin(p.x*.55+p.y*.49)*.48;
  mountain+=sin(p.y*1.6-p.x*1.15)*.28+sin(p.x*2.+p.y*2.8)*.105;
  mountain+=.11*sin(p.x*4.9-p.y*.47)*sin(p.y*3.8);
  float coast=smoothstep(.15,3.,valley);
  return (.52+mountain*.65)*coast+1.72*smoothstep(3.,12.,valley)+.33*sin(p.y*.47);
}
void main(){
  coord=uv;
  int code=int(material+.1);
  int id=code/16;
  finish=code-id*16;
  N=normal;
  if(mode==0){
    vec2 plane=vec2(gl_VertexID & 1,gl_VertexID>>1)*4.-1.;
    P=vec3(plane.x*lens.x,plane.y,1.59);
    gl_Position=vec4(plane,1.,1.);
    return;
  }
  vec3 p=pos;
  if(mode==1){
    vec2 world=pos.xz+vec2(0,lens.z);
    float altitude=grade.x>0.?rangeHeight(world):0.;
    p.y=-2.88+grade.x*altitude;
    coord=world;
    N=vec3(altitude,0.,0.);
  } else {
    if(mode==3){
      // Wrap whole columns, including their footings, once behind the viewer.
      float row=2.6*round(pos.z/2.6);
      p.z=mod(row-lens.z+2.,46.8)-2.+pos.z-row;
      p.x+=sign(p.x)*1.3*abs(sin(.085*(p.z+lens.z)));
    } else {
      articulate(p,id);
      p=rotateObject(p*placement.w)+placement.xyz;
      N=rotateObject(N);
    }
  }
  P=p-vec3(eye.xy,0.);
  vec3 view=P;
  view.yz=turn(-lens.w)*view.yz;
  view.xy=turn(eye.z)*view.xy;
  if(mode==4){
    // Facing the camera keeps the glare independent of the light's orientation.
    view.z-=normal.z*placement.w;
    view.xy+=(uv*2.-1.)*normal.x*placement.w*vec2(normal.y,1.);
  }
  gl_Position=vec4(view.x*1.59/lens.x,view.y*1.59,1.004*view.z-.20,view.z);
}
`

export const fragment = common + `
in vec3 P;
in vec3 N;
in vec2 coord;
flat in int finish;
out vec4 color;
uniform float weight;
const vec3 signal=vec3(1.,.072,.021);
const vec3 white=vec3(1.,.955,.865);
const vec3 metal=vec3(.69,.77,.88);
float square(float x) { return x*x; }
float band(float x,float edge,float soft) { return 1.-smoothstep(edge,edge+soft,abs(x)); }
float hash(vec2 p) { return fract(52.982*fract(dot(p,vec2(.06711,.005837)))); }
vec3 sunDir() { return normalize(vec3(min(.43,.33*lens.x),.164,1.)); }

vec3 sky(vec3 d) {
  float t=lens.y;
  float day=grade.x, show=grade.y;
  float up=max(0.,d.y);
  float horizon=exp(-abs(d.y)*4.);
  vec3 sun=sunDir();
  float l=length(d-sun);
  vec2 cloud=d.xy*vec2(3.,6.)+vec2(t*.025,lens.z*.008);
  float mist=noise2(cloud)*.58+noise2(cloud*2.4)*.27+noise2(cloud*5.7)*.12+noise2(cloud*13.)*.03;
  float light=.32*mist+.68;
  vec3 sky=mix(vec3(.014,.016,.026),vec3(.11,.14,.18),.56*horizon+.3*mist);
  sky+=vec3(.76,.083,.025)*light*(.1+.68*horizon)*exp(-2.5*abs(d.x+.13*sin(lens.z*.1)));
  float axis=abs(d.x+.18*d.y-.18*sin(lens.z*.08));
  sky+=metal*.21*pow(max(0.,up),.6)*light*band(axis,.005,.54);
  sky+=vec3(.96,.19,.055)*.22*pow(max(0.,mist),2.);
  float lab=grade.w*smoothstep(28.,50.,lens.z);
  sky=mix(sky,sky.bgr*vec3(.55,.87,1.18)+vec3(.02,.06,.14)*light,lab*.85);
  if(show>0.){
    float beams=atan(d.x,.19+d.y);
    float shaft=pow(abs(cos(12.*beams+t*.56)),15.)+pow(abs(cos(7.*beams-t*.37)),58.);
    sky+=show*vec3(.89,.025,.006)*(.46*light+.48*shaft);
  }
  if(day==0.)return sky;
  vec3 dawn=mix(vec3(1.,.72,.43),vec3(.12,.245,.32),smoothstep(-.01,.6,up));
  dawn+=vec3(.8,.43,.15)*(.62*exp(-l*3.)+exp(-l*13.));
  dawn+=.28*vec3(1.,.91,.72)*(mist-.5);
  dawn+=white*1.32*band(l,.049,.004);
  dawn+=vec3(1.,.63,.3)*(.18*band(abs(l-.086),.00032,.00084)+.076*band(abs(l-.093),.0003,.0007));
  // Distant layers of hills, with a different parallax rate for each ridge.
  for(int i=0;i<3;i++){
    float f=float(i);
    float x=d.x*(5.+f*2.)+lens.z*(.018+.019*f);
    float ridge=.054-.052*f+.135*abs(d.x);
    ridge+=.095*(noise2(vec2(x,3.+f*11.))-.5)+.036*(noise2(vec2(x*3.2,f))-.5);
    ridge+=.014*(noise2(vec2(x*11.,f))-.5)+.004*(noise2(vec2(x*41.,f))-.5);
    vec3 mistColor=mix(vec3(.71,.46,.29),vec3(.055,.098,.099),.34*f);
    mistColor+=vec3(.91,.51,.19)*exp(-l*4.2);
    dawn=mix(dawn,mistColor,1.-smoothstep(ridge-.004,ridge+.002,d.y));
  }
  return mix(sky,dawn,day);
}

// Environment seen in the chrome: a dark flag, broad softboxes and moving strip lights.
vec3 studio(vec3 r, float brushed) {
  float yaw=lens.y*.13+lens.z*.054;
  r.xz=turn(yaw)*r.xz;
  float h=r.y+.13*sin(r.x*4.+r.z*1.8)+brushed;
  vec3 c=mix(vec3(.032,.038,.049),metal*.9,smoothstep(-.22,.98,h));
  c=mix(c,vec3(.019,.015,.018),band(h-.39,.105,.035));
  c+=white*1.3*band(h-.22,.031,.066);
  c+=vec3(1.,.82,.71)*.98*band(h+.76,.065,.25);
  c+=signal*(1.28*band(h+.33,.012,.059)+.86*band(h+.405,.013,.013));
  c+=signal*pow(max(0.,dot(r,normalize(vec3(.1,-.3,1.)))),6.);
  c+=metal*1.32*band(r.x+.23*r.z,.054,.072)*smoothstep(-.5,.4,r.y);
  c+=white*2.3*pow(max(0.,dot(r,normalize(vec3(-.31,.6,.82)))),38.);
  return c;
}

vec3 surface(vec3 d) {
  vec3 n=normalize(N);
  if(dot(n,d)>0.)n=-n;
  if(mode==3){
    if(finish==2)return signal;
    if(finish==5)return white*1.3;
    float edge=1.-abs(dot(d,n));
    float beam=band(n.x*.4+n.y-d.y,.06,.3);
    return (.048+.14*edge+.08*beam)*metal+(finish==0?.14:.012)*signal;
  }
  float rim=pow(1.-abs(dot(d,n)),3.);
  vec3 r=reflect(d,n);
  float grain=hash(gl_FragCoord.xy)-.5;
  vec3 env=studio(r,.012*grain);
  float l=max(0.,dot(n,normalize(vec3(-.4,1.,-.3))));
  float detail=1.;
  if(finish==4) {
    vec2 weave=turn(.55)*(coord*vec2(92.,47.));
    vec2 cell=abs(fract(weave)-.5);
    detail=.08+.92*smoothstep(.23,.48,max(cell.x,cell.y));
  }
  vec3 c=env;
  if(finish==1||finish==4||finish==12) {
    float gloss=pow(max(0.,dot(r,normalize(vec3(-.1,.76,-.5)))),35.);
    c=(.092+.45*rim)*env+metal*(.05+.17*l+.02*grain)+gloss*.45;
    c+=signal*.32*max(0.,-n.y)*(.34+rim);
    c*=detail;
    if(finish==12) c+=metal*(.107+.15*l+.12*rim)+.19*env;
  }
  if(finish==2) c=signal*(1.05+.45*l)+vec3(.61,.29,.16)*rim;
  if(finish==3) c=white*(.28+l*.6)+env*.31;
  if(finish==5) c=vec3(1.9,1.35,1.15);
  if(finish==6) c=signal*(.45+.48*l)+.25*env;
  if(finish==7) {
    float frame=fract(coord.x*16.);
    c=env*.29+signal*.4*band(frame-.5,.14,.29);
    if(abs(coord.y-.5)>.31 || frame<.069)c=metal*.64+env*.29;
  }
  if(finish==10) {
    // A brushed radial anisotropic highlight across the record. Attenuate
    // the high frequencies before the grooves approach subpixel size.
    float angle=coord.x*6.2831853+1.27*lens.y+P.x*.29;
    float radius=coord.y;
    float shine=pow(abs(cos(angle)),14.)+.35*pow(abs(sin(angle)),36.);
    float grooves=.5+.5*cos(286.*radius)*exp(-30.*fwidth(radius));
    float tracks=.65+.35*cos(64.*radius);
    c=vec3(.035,.044,.067)+metal*(.037+.071*grooves+.064*tracks);
    c+=mix(metal,white,.4)*shine*(.36+.35*grooves)+signal*.12*tracks;
  }
  if(finish==11) {
    float heat=clamp(1.18-coord.y+.1*sin(4.*lens.y+coord.y*8.),0.,1.);
    c=mix(vec3(1.,.045,.002),vec3(1.52,1.16,.56),heat*heat);
    c+=vec3(.27,.32,.17)*rim+env*.17;
  }
  if(finish==13) {
    // Pearl polymer, with a dark textured palm pad and painted racing stripe.
    vec3 pearl=white*(.65+.31*l)+metal*rim*.32+env*.103;
    float grip=coord.y+.045*sin(coord.x*6.2831853);
    float tread=.5+.5*cos(coord.x*332.)*cos(coord.y*370.);
    vec3 pad=metal*(.074+.072*l+.035*tread)+env*.089;
    c=mix(pad,pearl,smoothstep(.216,.219,grip));
    if(abs(grip-.20)<.012 || abs(grip-.247)<.006)c=signal;
  }
  c+=metal*.33*rim;
  return c;
}

vec3 floorLight(vec3 d){
  vec2 p=coord;
  float t=lens.y;
  float grain=noise2(p*vec2(2.4,17.)+t*.09)-.5;
  grain+=.47*(noise2(p*vec2(8.,48.))-.5);
  float gleam=sin(p.y*4.+sin(p.x*1.9+t*.57)*1.37+t*.44+grain*2.);
  float path=p.x-1.6*sin(p.y*.32)-.58*sin(p.y*.74);
  float light=exp(-.35*abs(path))*(.38+.27*gleam+.52*grain);
  vec2 tile=abs(fract(p*.43)-.5);
  float seams=smoothstep(.492,.498,max(tile.x,tile.y));
  vec3 night=vec3(.039,.045,.056)+metal*(.18+grain*.1)*exp(-.52*abs(p.x+2.));
  night+=signal*light*(.75+.4*grade.y);
  night+=signal*exp(-.58*abs(abs(p.x)-5.8))*(.5+grain*.37+.16*gleam);
  float stripe=abs(abs(p.x)-4.-grain*.46);
  night+=grade.w*mix(signal,metal,.77)*(.2+.28*gleam+.22*grain)*exp(-stripe*1.16);
  night+=grade.w*metal*band(stripe,.022,.16)*(.19+.25*grain);
  night+=vec3(.07,.13,.23)*grade.w*smoothstep(28.,50.,lens.z)*(.76+grain);
  night*=1.-.64*seams;
  float line=abs(path);
  vec3 thread=signal*(.54*exp(-line*5.)+1.15*band(line,.041,.018));
  thread+=white*band(line,.004,.013)*(.64+.33*cos(3.*p.y-2.*t));
  if(grade.x==0.)return night+thread;
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  n*=sign(n.y);
  float contour=abs(fract(N.x*5.)-.5);
  float key=max(dot(n,sunDir()),0.);
  vec3 grass=mix(vec3(.027,.113,.115),vec3(.43,.52,.26),key);
  grass+=vec3(.87,.48,.17)*pow(key,4.)+.11*vec3(.43,.73,.52)*n.y;
  grass*=.85+.24*grain+.16*noise2(p*2.);
  grass+=vec3(.87,.81,.48)*.26*band(contour,.016,.032)*(1.-smoothstep(9.,29.,P.z));
  return mix(night,grass,grade.x)+thread;
}

void main() {
  if(mode==4) {
    vec2 p=coord*2.-1.;
    float r=dot(p,p);
    float halo=.59*exp(-6.1*r)+.62*exp(-42.*r);
    halo+=.31*exp(-6.*p.x*p.x-2700.*p.y*p.y);
    vec3 tint=finish==8?vec3(1.,.036,.006):vec3(.76,.81,1.);
    float fade=smoothstep(1.,3.,P.z)*(1.-smoothstep(8.,21.,P.z));
    color=vec4(tint*halo*weight*grade.z*fade,1.);
    return;
  }
  vec3 d=normalize(P);
  vec3 c;
  if(mode==0) {
    d.xy=turn(-eye.z)*d.xy;
    d.yz=turn(lens.w)*d.yz;
    c=sky(d);
  } else {
    c=mode==1?floorLight(d):surface(d);
    float fog=1.-exp(-square(length(P)*mix(.056,.064,grade.x)));
    vec3 air=mix(vec3(.137,.071,.076)+signal*.23*grade.y,vec3(.981,.74,.527),grade.x);
    if(mode==1 && P.z>11.) air=mix(air,sky(d),smoothstep(11.,32.,P.z));
    if(mode==3){
      air=mix(air,vec3(.16,.25,.36),smoothstep(28.,50.,lens.z));
      c*=.78;
    }
    c=mix(c,air,fog);
  }
  if(grade.w>0.){
    float angle=d.x-.38*d.y-.17*sin(lens.z*.053);
    float shafts=band(angle+.56,.012,.14)+.55*band(angle-.31,.003,.06);
    float occlusion=mode==0?1.:smoothstep(3.,20.,P.z);
    c+=metal*grade.w*shafts*occlusion*(.09+.26*max(d.y,0.));
  }
  float vignette=smoothstep(.11,.89,length(d.xy));
  c*=grade.z*(1.-.72*vignette);
  c+=.014*(hash(gl_FragCoord.xy)-.5);
  color=vec4(c,weight);
}
`
