// Changed for Daily sail, see CHANGES.md
// Every shader of nalu.js, unchanged, in one file so a phone makes one request instead of forty.
export const glsl = {
'air': String.raw`in vec2 uv;
layout(location=0) out vec4 frag;
#ifdef GEOMETRY
layout(location=1) out vec4 relief;
#endif
uniform sampler2D simScene;
void main(){
#ifdef GEOMETRY
  relief=vec4(0.);
#endif
  vec3 light=simCamera(textureLod(simScene,uv,0.).rgb);
  if(blood>0.)light=embers(light,atan(((uv.y-.5)*540.-270.+level)/focal)+pitch,spin+atan((uv.x-.5)*540.*size.x/size.y/focal));
  frag=vec4(encode(light),clamp(dot(light,LUMA)-1.5,0.,60.));
}
`,
'bloom': String.raw`// Light far brighter than the picture can show spreads in every lens and eye. Take that
// light out, halve the picture again and again, and add the sizes up on the way back:
// each octave of width gets a little less energy than the last, as in the glare of a real lens.
in vec2 uv;
out vec4 frag;
uniform sampler2D source,wider;
uniform int step_;
void main(){
  vec2 t=1./vec2(textureSize(source,0));
  if(step_==2){ // up: this size, and all wider ones smoothed
    vec2 w=1./vec2(textureSize(wider,0));
    float s=0.;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)
      s+=float((2-abs(x))*(2-abs(y)))/16.*textureLod(wider,uv+vec2(x,y)*w,0.).r;
    frag=vec4(textureLod(source,uv,0.).r+.72*s,0.,0.,1.);
    return;
  }
  float s=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 p=uv+vec2(x,y)*t*(step_==0?.75:1.);
    float k=float((2-abs(x))*(2-abs(y)))/16.;
    s+=k*(step_==0?max(0.,textureLod(source,p,0.).a):textureLod(source,p,0.).r);
  }
  frag=vec4(s,0.,0.,1.);
}
`,
'glow': String.raw`// Lamps, stars and the moon as a camera sees them at night: a small bright middle and the light it spreads in the eye.
// Written for Daily sail. Every light is one square; sparkAt places it.
in vec2 q;               // from the middle, in units of 1/540 of the picture's height
flat in vec4 hue,more;
flat in vec3 right,ahead;
flat in int kind;
flat in float reach;
out vec4 frag;
void main(){
  float r=length(q),px=540./size.y;
  if(kind==2){
    // The moon: a ball with the sun on it, so its phase and its tilt are the real ones.
    float R=more.w;vec2 p=q/R;
    float disc=smoothstep(R+px*.7,R-px*.7,r);
    vec3 up=cross(ahead,right),n=p.x*right+p.y*up-sqrt(max(0.,1.-dot(p,p)))*ahead;
    float day=smoothstep(-.06,.16,dot(n,more.xyz)),marks=.84+.3*fbm(p*2.3+4.);
    vec3 c=hue.rgb*(disc*(.035+day*marks)+hue.a*(.17*exp(-r*r/(5.*R*R))+.05*exp(-r/(5.*R)))*smoothstep(reach,reach*.55,r));
    frag=vec4(min(c,vec3(1.)),0.);return;
  }
  if(kind==3){
    // The path of a light far off, broken by the waves.
    float t=.5+.5*q.y/reach,s=(1.-t)*reach;       // 0 at the light's end
    float wide=more.x*(1.+1.6*(1.-t));
    float broken=smoothstep(-.12,.3,noise(vec2(more.z+q.x*.05,s*(1.6-.7*(1.-t))+clock*1.1)));
    float k=exp(-q.x*q.x/(2.*wide*wide))*smoothstep(0.,.04,1.-t)*pow(t,1.6)*mix(1.,broken,.85);
    frag=vec4(hue.rgb*hue.a*k,0.);return;
  }
  if(kind==4){
    // A flame. q runs from its foot, in heights of the flame: it sways, licks upward and leans with the wind.
    float t=more.w<0.?1.7:clock,y=max(q.y,0.),fine=noise(vec2(q.x*8.+more.z,y*5.-t*6.5)),rough=noise(vec2(q.x*3.+more.z+9.,y*9.-t*9.)),slow=noise(vec2(more.z,y*1.5-t*2.3));
    float x=q.x-more.y*.42*y*y-.3*slow*y+.16*rough*y,top=y*(1.+.7*fine);
    float wide=.4*pow(max(0.,q.y+.07),.45)*pow(max(0.,1.-top),.8)*(1.+.35*rough),in_=wide>.004?1.-abs(x)/wide:0.;
    float body=smoothstep(0.,.3,in_),heat=smoothstep(.3,.95,in_*(1.3-1.1*y));
    vec2 h=vec2(q.x-more.y*.2,q.y-.4);float l=dot(h,h);
    vec3 glow=hue.rgb*abs(more.w)*(.42*exp(-2.4*l)+.16*exp(-1.1*sqrt(l)))*smoothstep(reach,.5*reach,sqrt(l));
    body*=mix(1.,.9,y);
    frag=vec4(min(mix(hue.rgb,vec3(1.,.96,.74),heat)*body+glow*(1.-body),vec3(1.))*hue.a,body*hue.a);return;
  }
  float core=max(more.x,.62*px),s=more.y;
  float k=smoothstep(core+.6*px,max(0.,core-.6*px),r);
  float halo=(.62*exp(-r*r/(1.1*s*s))+.3/pow(1.+r*r/(s*s),1.5))*smoothstep(reach,.45*reach,r);
  vec3 c=mix(hue.rgb,vec3(1.),more.z)*k+hue.rgb*halo*(kind==1?.35:1.);
  frag=vec4(min(c*hue.a,vec3(1.)),0.);
}
`,
'sparkAt': String.raw`uniform sampler2D sparks;   // three texels a light: place and kind, color and strength, sizes
uniform int fire;           // flames have a round of their own
out vec2 q;
flat out vec4 hue,more;
flat out vec3 right,ahead;
flat out int kind;
flat out float reach;
void main(){
  vec4 a=texelFetch(sparks,ivec2(0,gl_InstanceID),0);
  hue=texelFetch(sparks,ivec2(1,gl_InstanceID),0);more=texelFetch(sparks,ivec2(2,gl_InstanceID),0);
  kind=int(a.w+.5);
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  bool sky=kind==1||kind==2;
  vec3 view=sky?a.xyz*1000.:a.xyz-vec3(boat.x,height,boat.y);
  if(kind==3){ // mirrored where the water lies between the light and the eye
    float far=length(view.xz),k=height/(height+a.y);
    view=vec3(view.x*k,-height,view.z*k);
  }
  gl_Position=projectView(view);
  float d=max(.3,length(view)),w=gl_Position.w;
  right=vec3(0.);ahead=vec3(0.);
  if(w<.3||hue.a<=0.||(kind==4)!=(fire==1)){gl_Position=vec4(2.,2.,2.,1.);q=vec2(0.);reach=1.;return;}
  float seen=1.;
  if(kind==0){
    // more: how big the lamp is, how strong, how white its middle is, and its own beat in the air.
    float light=more.y*900./(d*d)*exp(-d/7000.);
    if(d>300.)light*=1.+.22*sin(clock*7.3+more.w*17.)*sin(clock*4.1+more.w*5.);
    float s=5.6*pow(light,.18);
    seen=min(1.,1.7*pow(light,.13));
    more=vec4(clamp(more.x/d*focal,.45,1.9)*min(1.,.55+.4*pow(light,.2)),s,more.z,0.);
    reach=6.*s;
    // A little nearer than it is, so the rail it stands on doesn't cut it.
    gl_Position.z-=min(.25,.02*w);
  }else if(kind==4){
    // more: how high the flame is in metres, how it leans, its own beat, and how much it lights the dark around it.
    float s=more.x/d*focal;
    seen=smoothstep(1.2,4.,s);
    more.x=min(max(s,5.),300.);reach=2.6;
    gl_Position.z-=min(.25,.02*w);
  }else if(kind==1)reach=6.*more.y;
  else if(kind==2){right=normalize(vec3(a.z,0.,-a.x));ahead=normalize(a.xyz);reach=17.*more.w;}
  else reach=more.y*focal/300.;
  vec2 far=kind==3?vec2(4.*more.x,reach):vec2(reach);
  q=corner*far;
  if(kind==4)q.y+=.4;
  vec2 at=kind==3?vec2(q.x,q.y-reach):kind==4?q*more.x:q;
  hue.a*=seen;
  gl_Position.xy+=at/vec2(270.*size.x/size.y,270.)*w;
  // It lies on the water all the way toward the eye, so it's as near as its near end.
  if(kind==3){float close=max(30.,.3*w);gl_Position.z=(close-.2)/close*w;}
  if(sky)gl_Position.z=w*.999999;
}
`,
'coc': String.raw`// Inverse camera depth is linear in the depth attachment. Convert to
// signed blur in pixels. Infinity maps to zero inverse depth. Positive
// values are in front of the plane of focus.
uniform sampler2D sceneDepth;
uniform float focusInv,pupil;
in vec2 uv;
out float radius;
float defocus(vec2 p){
  float invZ=10.*(1.-textureLod(sceneDepth,p,0.).r);
  return clamp((invZ-focusInv)*pupil,-8.,8.)*size.y/540.;
}
void main(){
  float c=defocus(uv);
  // MSAA resolves one depth sample while the color may cover only part
  // of a pixel. Include that coverage at blurred foreground boundaries.
  float nearEdge=c;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    nearEdge=max(nearEdge,defocus(uv+vec2(x,y)/size));
  }
  radius=mix(c,nearEdge,smoothstep(.75,1.75,nearEdge));
}
`,
'common': `uniform float capillaryStrength,microTile;
uniform sampler2D dispMicro,slopeMicro;
uniform vec2 size, boat;
uniform vec3 tiles;
uniform float rippleStrain,advection;
#ifdef WATER_GUIDE
uniform float fineDrift;
#else
const float fineDrift=.68;
#endif
float shortAmplitude(float compression){
  return clamp(1.+rippleStrain*compression,.42,1.65);
}
uniform float pitch, swellAngle, swellDrift;
uniform sampler2D dispLong,slopeLong;
uniform bool hasTrain;
uniform float trainAngle,trainTile,trainSpread;
uniform sampler2D trainMap;
uniform float clock, spin, focal, level, roll, height, dusk, sunX, sunH, glow;
uniform sampler2D noiseMap,dispMap0,dispMap1,slopeMap0,slopeMap1;
const float PI=3.14159265;
// The wind-wave tile repeats every few dozen metres, which shows as a
// regular pattern at a distance. Beyond a few tiles from the eye, each
// point instead blends three copies of the tile shifted by amounts
// that change from cell to cell of a triangular grid. Every copy is the
// same sea, so the blend is still a valid wave field with the same
// spectrum, and nothing repeats. Weights are normalised so the variance
// of a sum of independent fields is preserved.
// Copies are also turned, each its own way. One tile holds few long waves, and copies that
// were only shifted would show the same few directions everywhere: parallel lines from above.
struct Untiled{float near;vec3 weight;vec2 shift[3];vec2 middle[3];mat2 turned[3];};
uniform float loosen; // the widest turn of a copy, radians; 0 where renders are compared with footage
vec2 tileShift(vec2 cell){
  return fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5453);
}
Untiled scatter(vec2 world,float tile,float far,float most){
  Untiled u;
  u.near=sqrt(1.-far*far);
  u.weight=vec3(0.);
  if(far==0.)return u;
  float size=.8*tile;
  vec2 q=mat2(1.,0.,-.57735027,1.15470054)*(world/size+.33*sin(world.yx/size*vec2(1.31,1.73)+vec2(.4,2.1))+.21*sin(world/size*2.9));
  vec2 cell=floor(q),f=q-cell;
  float rest=1.-f.x-f.y;
  vec3 w;
  vec2 c[3];
  if(rest>0.){
    w=vec3(rest,f.y,f.x);
    c[0]=cell;c[1]=cell+vec2(0,1);c[2]=cell+vec2(1,0);
  }else{
    w=vec3(-rest,1.-f.y,1.-f.x);
    c[0]=cell+vec2(1);c[1]=cell+vec2(1,0);c[2]=cell+vec2(0,1);
  }
  for(int i=0;i<3;i++){
    u.shift[i]=tileShift(c[i]);
    u.middle[i]=size*vec2(c[i].x+.5*c[i].y,.8660254*c[i].y);
    float a=most*(2.*fract(u.shift[i].x*7.31+u.shift[i].y*3.17)-1.);
    u.turned[i]=mat2(cos(a),-sin(a),sin(a),cos(a));
  }
  w=w*w*w;
  u.weight=far*w/length(w);
  return u;
}
// Where copy i of the tile is read. What it says of directions is turned back by the transpose.
vec2 copyAt(Untiled u,int i,vec2 world,float tile){
  return u.turned[i]*(world-u.middle[i])+u.middle[i]+u.shift[i]*tile;
}
// From high up even the nearest water shows several tiles at once.
Untiled untile(vec2 world,float range){
  float up=loosen>0.?smoothstep(8.,35.,height):0.;
  return scatter(world,tiles.x,smoothstep(mix(2.,.3,up),mix(5.,1.4,up),range/tiles.x),loosen);
}
// The long waves too, though only from far above: near the sea they stay where boats feel them.
float aloft(float range,float tile){
  return loosen>0.?smoothstep(15.,60.,height)*smoothstep(.12,.5,range/tile):0.;
}
// Displacement and compression of the wind sea are linear in the field.
vec4 windField(sampler2D field,vec2 world,float mip,Untiled u){
  vec4 sum=u.near>0.?u.near*textureLod(field,world/tiles.x,mip):vec4(0.);
  if(u.near<1.)for(int i=0;i<3;i++){
    vec4 part=textureLod(field,copyAt(u,i,world,tiles.x)/tiles.x,mip);
    part.xz=transpose(u.turned[i])*part.xz;
    sum+=u.weight[i]*part;
  }
  return sum;
}
// How far a wave has turned in all past epochs (spectrum.js). In 24 bits of a turn the count
// is exact however long the clock has run.
float turnedBy(float perEpoch,int epoch){
  return 2.*PI*float((uint(perEpoch)*uint(epoch))&0xffffffu)/16777216.;
}
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float bell(float v){return exp(-v*v);}
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
// Swells travel in a separate, undistorted frame. A straight wavefront
// stays straight even where the short-wave coordinates drift.
vec2 swellCoords(vec2 xz){return turn(-swellAngle)*xz;}
vec2 trainCoords(vec2 xz){
  // Gently vary the wavefronts over hundreds of metres so the crossing
  // pattern doesn't repeat across the drone's kilometre-wide view.
  vec2 q=turn(-trainAngle)*xz;
  vec2 bend=vec2(4.1,3.7)*sin(q*.015+q.yx*.009)+2.6*sin(q.yx*.026-q*.011);
  return q+smoothstep(0.,.3,trainSpread)*bend;
}
vec2 film(vec2 uv){return (uv-.5)*vec2(540.*size.x/size.y,540.);}
// Vertical and forward components of the camera ray.
vec2 elevation(vec2 p){
  return turn(pitch)*vec2(p.y+level-270.+roll*p.x,focal);
}
float above(vec2 p){return elevation(p).x;}
vec3 ray(vec2 p){
  vec2 yz=elevation(p);
  vec2 r=turn(spin)*vec2(p.x,yz.y);
  return normalize(vec3(r.x,yz.x,r.y));
}
// Identical near plane, principal point and depth for water and geometry.
vec4 projectView(vec3 v){
  vec2 camera=turn(-spin)*v.xz;
  vec2 upForward=turn(-pitch)*vec2(v.y,camera.y);
  camera.y=upForward.y;
  vec2 px=vec2(camera.x,upForward.x-roll*camera.x)*focal;
  px.y+=(270.-level)*camera.y;
  return vec4(px/vec2(270.*size.x/size.y,270.),camera.y-.2,camera.y);
}
float noise(vec2 p){
  vec2 f=fract(p);
  return textureLod(noiseMap,(floor(p)+f*f*(3.-2.*f)+.5)/256.,0.).x;
}
float fbm(vec2 p,float footprint){
  float s=0.,a=.54;
  for(int i=0;i<7;i++){
    if(footprint>=.85)break;
    s+=a*(noise(p)-.5)*(1.-smoothstep(.28,.85,footprint));
    p=mat2(1.76,1.09,-1.09,1.76)*p+vec2(82.5,3);
    footprint*=2.07;
    a*=.53;
  }
  return s;
}
float fbm(vec2 p){return fbm(p,0.);}
float az(vec3 v){return atan(v.x,v.z);}
vec3 sun(){return vec3(sin(sunX)*cos(sunH),sin(sunH),cos(sunX)*cos(sunH));}
uniform bool boatEnabled,motorBoat;
uniform float drift;
// The camera's response, from linear light to code values and back
// (analysis/camera_curve.py). 0 is a power curve, 1 is HLG, 2 the Rec.709 look of the same camera: a tone
// curve on log2 light and one saturation, 3 the drone's own curve
// (analysis/drone_exposure.py), 4 a plain camera. Light is in the camera's BT.2020 primaries
// for 1 and 2, so clips of one sea share one water colour. All run on past full signal, so light brighter than the sensor's limit survives
// until the lens has spread it.
#ifdef RESPONSE
const float response=RESPONSE;
#else
uniform float response;
#endif
const vec3 LUMA=vec3(.2126,.7152,.0722);
const float LOOK_X[11]=float[11](-10.0000,-8.5000,-7.0000,-6.0000,-5.0000,-4.0000,-3.0000,-2.0000,-1.2000,-0.5000,0.3000);
const float LOOK_Y[11]=float[11](-0.0799,0.0076,0.0388,0.0836,0.1583,0.2720,0.4177,0.5965,0.7740,0.8767,0.9965);
const float LOOK_SAT=1.1094;
const float DRONE_X[11]=float[11](-12.3906,-8.5303,-6.3882,-5.0282,-3.8189,-2.8453,-2.0080,-1.2869,-0.5978,-0.0199,0.5595);
const float DRONE_Y[11]=float[11](0.0157,0.0627,0.1255,0.1961,0.2941,0.4118,0.5490,0.6667,0.7843,0.8824,0.9725);
float lookUp(float x){
  int i=0;
  for(int j=1;j<10;j++)if(x>LOOK_X[j])i=j;
  return mix(LOOK_Y[i],LOOK_Y[i+1],(x-LOOK_X[i])/(LOOK_X[i+1]-LOOK_X[i]));
}
float droneUp(float x){
  int i=0;
  for(int j=1;j<10;j++)if(x>DRONE_X[j])i=j;
  return mix(DRONE_Y[i],DRONE_Y[i+1],(x-DRONE_X[i])/(DRONE_X[i+1]-DRONE_X[i]));
}
float droneDown(float y){
  int i=0;
  for(int j=1;j<10;j++)if(y>DRONE_Y[j])i=j;
  return exp2(mix(DRONE_X[i],DRONE_X[i+1],(y-DRONE_Y[i])/(DRONE_Y[i+1]-DRONE_Y[i])));
}
float lookDown(float y){
  int i=0;
  for(int j=1;j<10;j++)if(y>LOOK_Y[j])i=j;
  return exp2(mix(LOOK_X[i],LOOK_X[i+1],(y-LOOK_Y[i])/(LOOK_Y[i+1]-LOOK_Y[i])));
}
vec3 decode(vec3 c){
  if(response>3.5){ // a plain camera: sRGB with a soft shoulder
    c=clamp(c,0.,.9998);
    return -log(1.-mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)))/1.35;
  }
  if(response>2.5)return vec3(droneDown(c.r),droneDown(c.g),droneDown(c.b));
  if(response>1.5){
    float l=dot(c,LUMA);
    c=l+(c-l)/LOOK_SAT;
    return vec3(lookDown(c.r),lookDown(c.g),lookDown(c.b));
  }
  if(response>.5)return mix(max(c,0.)*c/3.,(exp((min(c,vec3(2.))-.55991073)/.17883277)+.28466892)/12.,step(.5,c));
  return pow(max(c,vec3(0.)),vec3(2.2));
}
vec3 encodeAs(vec3 x,float response){
  if(response>3.5){
    x=1.-exp(-1.35*max(x,vec3(0.)));
    return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
  }
  if(response>2.5){
    vec3 e=log2(max(x,vec3(1.e-5)));
    return max(vec3(droneUp(e.r),droneUp(e.g),droneUp(e.b)),vec3(0.));
  }
  if(response>1.5){
    vec3 e=log2(max(x,vec3(1.e-4)));
    vec3 c=vec3(lookUp(e.r),lookUp(e.g),lookUp(e.b));
    float l=dot(c,LUMA);
    return max(l+(c-l)*LOOK_SAT,vec3(0.));
  }
  if(response>.5)return mix(sqrt(3.*max(x,vec3(0.))),.17883277*log(max(12.*x-.28466892,vec3(1.e-6)))+.55991073,step(1./12.,x));
  return pow(max(x,vec3(0.)),vec3(1./2.2));
}
vec3 encode(vec3 x){return encodeAs(x,response);}
// Boat paint and spray were matched as code values at the flight's usual
// exposure, \`paintStop\` times the one the sea is rendered at.
uniform float paintStop;
vec3 fromPaint(vec3 c){return paintStop==1.?c:encode(decode(c)/paintStop);}
// The simulated sky (sky-sim.js): its dome in physical light, taken to the
// camera's own by three rows of a matrix that hold exposure and white balance.
uniform sampler2D simDome,simLight;
const int LEVELS=9; // samples of the sky at eye level, after the three lights in simLight
uniform vec3 simR,simG,simB;
uniform float simTurn,blood,bled,drained; // bled and drained: while the sea turns, how far the blood has come and how much light is left
// The camera's saturation can ask for less than nothing of a channel. Cut off there, a sunset
// turns into flat patches of pure red or yellow. Ease the strongest colours toward grey instead.
vec3 inGamut(vec3 c){
  float grey=max(dot(c,LUMA),0.),low=min(c.r,min(c.g,c.b)),most=1.-low/max(grey,1.e-12);
  const float KNEE=.9;
  if(most<=KNEE)return c;
  return grey+(c-grey)*(1.-(1.-KNEE)*exp((KNEE-most)/(1.-KNEE)))/most;
}
vec3 simCamera(vec3 x){
  return max(inGamut(vec3(dot(simR,x),dot(simG,x),dot(simB,x))),vec3(0.));
}
// While the sea is blood: black above, deep red haze on the horizon, and more of it round the low moon. For Daily sail.
vec3 embers(vec3 c,float e,float a){
  float low=exp(-6.*max(e,0.)),moon=max(0.,cos(a-sunX)*cos(e-.157));
  return mix(c,dot(c,LUMA)*vec3(.16,.016,.011)+drained*(vec3(.0005,.00006,.00007)+vec3(.030,.0019,.0008)*low*(.42+.9*pow(moon,5.))+vec3(.045,.0045,.0014)*pow(moon,40.)),blood);
}
vec3 skyLight(float a,float e,float blur){
  vec2 uv=vec2(.5+(a+simTurn)/(2.*PI),sqrt(clamp(e,.0002,.5*PI)/(.5*PI)));
  // \`blur\` counts in texels of the filmed maps, 800 to a radian. The dome has 163.
  vec3 c=simCamera(textureLod(simDome,uv,max(0.,blur-2.3)).rgb);
  return blood>0.?embers(c,e,a):c;
}
vec3 sky(float a,float e,float blur){return encode(skyLight(a,e,blur));}
#ifdef FRAME_LIGHT
// The same for the whole picture: water.glsl's three vertices read them for every pixel.
flat in vec3 frameSun,frameSea;
vec3 simSun(){return frameSun;}
vec3 seaLight(){return frameSea;}
#else
vec3 simSun(){return simCamera(texelFetch(simLight,ivec2(0),0).rgb)*mix(vec3(1.),vec3(1.5,.13,.06),blood);}
vec3 seaLight(){return texelFetch(simLight,ivec2(1,0),0).rgb*mix(vec3(1.),vec3(.42,.05,.04),blood);}
#endif
// What the sun adds to a white surface facing it, as displayed light.
vec3 sunShown(){return 1.6*pow(encode(simSun()/PI),vec3(2.2));}
// Non-repeating sea coordinates. Vary phase slowly over long distances
// and carry the short waves with broad orbital motion. The identical
// map is used for vertices, normals and hull sampling.
vec2 seaCoords(vec2 p){
  // Backtrace the short waves by the horizontal orbital excursion.
  // Leave the swell in its linear frame, including in the isolated view.
  if(swellDrift>0.){
    vec2 orbit=textureLod(dispLong,swellCoords(p)/tiles.z,0.).xz;
    p-=swellDrift*turn(swellAngle)*orbit;
  }
  vec2 q=turn(.274)*p;
  if(drift>0.){
    q+=drift*(vec2(23.,19.)*sin(q.yx*vec2(.0131,.0173)+q*vec2(.021,.0087))
      +vec2(6.2,7.7)*sin(q*vec2(.066,.054)-q.yx*.044)
      +vec2(1.36,1.09)*cos(q.yx*.37+q*.21));
  }
  return q;
}
`,
'contact': String.raw`// Break the surface itself in turbulent water, before computing normals
// and filtering. Height is independent of the amount of visible whiteness.
uniform sampler2D wavePatch,facePatch;
uniform float wakeStep;
in vec2 uv;
layout(location=0) out vec4 frag;
layout(location=1) out vec4 bubbles;
vec4 wave(ivec2 p){
  vec4 w=texelFetch(wavePatch,p,0);
  vec2 front=texelFetch(facePatch,p,0).rg;
  if(front.y>0.&&wakeTurbulence>0.){
    vec2 pos=(vec2(p)+.5)*wakeStep-.5*wakeGrid.z+wakeGrid.xy;
    // Fresh entrained air drives the chop. Draining foam does not lift
    // the surface again or slide with the passing crest.
    float strength=wakeTurbulence*(1.-exp(-1.43*front.y));
    vec2 twist=vec2(noise(pos*1.18+clock*.43),noise(turn(1.91)*pos*1.61-clock*.29))-.5;
    vec2 displaced=wakeUV(pos+twist*.18*strength);
    w.rg=textureLod(wavePatch,displaced,0.).rg;
    front.x=textureLod(facePatch,displaced,0.).r;
    float roll=noise(turn(.37)*pos*1.74+vec2(.38,-.48)*clock)-.5;
    float boil=noise(turn(-.85)*pos*3.42+vec2(-.92,.71)*clock+1.43*roll)-.5;
    w.r+=strength*wakeHeight*(.112*roll+.073*boil);
    w.g*=1.+strength*(.55*roll+.36*boil);
  }
  // Converging waves break instead of piling up without bound.
  return vec4(.49*tanh(w.r/.49),w.ga,front.x);
}
void main(){
  int n=textureSize(wavePatch,0).x;
  ivec2 p=ivec2(uv*float(n));
  if(p.x==0||p.x==n-1||p.y==0||p.y==n-1){frag=bubbles=vec4(0.);return;}
  ivec2 x=ivec2(1,0),z=x.yx;
  vec4 c=wave(p);
  vec2 dx=(wave(p-x).xz-wave(p+x).xz)/(2.*wakeStep);
  vec2 dz=(wave(p-z).xz-wave(p+z).xz)/(2.*wakeStep);
  vec2 slope=vec2(dx.x,dz.x);
  // Other steep water whitens too, but never the face of a wave.
  float face=min(1.,c.w);
  c.y=(c.y+breaking*.26*smoothstep(.29,.67,length(slope))*smoothstep(.005,.14,c.x))*(1.-.95*face);
  frag=vec4(c.x,slope,c.y);
  bubbles=vec4(face,c.z,dx.y,dz.y);
}
`,
'crest': String.raw`// Bound harmonics in the local frame of a wave group. The imaginary
// (orbital) displacement is the quadrature component of each progressive
// wave. H² - D·D gives the second harmonic without advancing a second
// clock, so it stays locked to the crest even in crossing seas.
uniform sampler2D inputMap;
uniform float crestFocus,rippleFocus,swellSharp;
uniform vec3 crestScale;
out vec4 frag;
vec2 orbital(ivec2 p,int c){
  return texelFetch(inputMap,(p+N)%N+ivec2(0,c*N),0).zw;
}
void main(){
  ivec2 st=ivec2(gl_FragCoord.xy),p=st%N;
  int c=st.y/N;
  frag=texelFetch(inputMap,st,0);
  // Wind waves, the short gravity waves in the ripple band and swells
  // develop bound crests. Capillaries stay linear.
  float strength=c==0?crestFocus:c==1?rippleFocus:c==2?swellSharp:0.;
  if(strength<=0.)return;
  float scale=crestScale[c];
  ivec2 dx=ivec2(1,0),dz=dx.yx;
  float r=.5*float(N)/tiles[c];
  vec2 u=(orbital(p+dx,c)-orbital(p-dx,c))*r;
  vec2 v=(orbital(p+dz,c)-orbital(p-dz,c))*r;
  // Strongest compressive strain, even if expansion on the second
  // axis would cancel it in the divergence. Limit growth at a fold.
  float compression=.5*(length(vec2(u.x-v.y,u.y+v.x))-u.x-v.y);
  float h=frag.x;
  vec2 d=frag.zw;
  float power=h*h+dot(d,d);
  float envelope=sqrt(2.*sq(scale)+.42*power);
  float squeeze=smoothstep(.005,.19,compression);
  float bound=(h*h-dot(d,d))/envelope;
  frag.x+=strength*(.27*bound+.23*squeeze*max(0.,h)-.041*scale);
  frag.zw*=1.+strength*(.31*h/envelope+.14*squeeze)*(1.-smoothstep(.18,.38,compression));
}
`,
'crossing': String.raw`// One texel per boat. Fit the displaced water plane under the running
// surface to the older waves only. The fresh pressure field is already
// supporting the boat, so feeding it back here would lift the hull twice.
uniform sampler2D wavePatch;
uniform float historyPhase;
out vec4 frag;
void main(){
  vec4 pose=mix(texelFetch(bowState,ivec2(0,0),0),texelFetch(bowState,ivec2(1,0),0),historyPhase);
  vec2 beam=vec2(0.);
  float pitchChange=0.;
  for(int j=0;j<4;j++){
    vec2 h;
    for(int side=0;side<2;side++){
      vec2 pos=yacht.xy+turn(yacht.z)*stationAt(side,j);
      float field=textureLod(wavePatch,wakeUV(pos),0.).b;
      h[side]=.49*tanh(field/.49);
    }
    beam+=vec4(.18,.37,.29,.16)[j]*h;
    pitchChange+=vec4(-.19,-.04,.08,.15)[j]*(h.x+h.y)*.5;
  }
  pose.xyz+=vec3(.5*(beam.x+beam.y),.86*atan(pitchChange),.48*atan((beam.x-beam.y)/(1.55*waterline.x)));
  frag=pose;
}
`,
'drops': String.raw`in vec2 disc;
flat in vec4 mist;
layout(location=0) out vec4 frag;
#ifdef GEOMETRY
layout(location=1) out vec4 relief;
#endif
void main(){
  // Soft coverage of a cluster of droplets. Preserve the water and hull depth.
  frag=vec4(mist.rgb,mist.a*sq(max(0.,1.-dot(disc,disc))));
#ifdef GEOMETRY
  relief=vec4(0.);
#endif
}
`,
'emission': String.raw`// Shared by pressure waves, the air shed from the flanks and airborne spray.
uniform sampler2D voyage;
uniform float historyPhase,historyRate;
struct Emission{
  vec2 pos;
  float speed,angle;
  vec4 motion;
  vec2 hit;
  vec4 velocity;
};
Emission emitted(float time,float side){
  int i=int(time);
  vec4 a=texelFetch(voyage,ivec2(i,0),0);
  vec4 b=texelFetch(voyage,ivec2(i+1,0),0);
  vec2 pos=mix(a.xy,b.xy,fract(time));
  float speed=mix(a.w,b.w,fract(time));
  float angle=a.z+atan(sin(b.z-a.z),cos(b.z-a.z))*fract(time);
  vec2 uv=vec2((time+.5)/float(textureSize(bowState,0).x),.125);
  vec4 motion=textureLod(bowState,uv,0.);
  vec4 impact=textureLod(bowState,uv+vec2(0.,.25),0.);
  vec4 v=textureLod(bowState,uv+vec2(0.,side<0.?.5:.75),0.);
  return Emission(pos,speed,angle,motion,side<0.?impact.rb:impact.ga,v);
}
float chineStart(Emission e){
  // The forward end of the wetted surface retreats as the bow lifts.
  float froude2=sq(e.speed)/(9.81*waterline.y);
  return pressure.x-1.72*froude2/(.25+froude2)+.54*e.hit.x;
}
`,
'evolve': String.raw`uniform sampler2D seed;
uniform float seedTime; // seconds into the present epoch
uniform int epoch;
out vec4 frag;
vec2 wave(ivec2 st){
  vec4 s=texelFetch(seed,st,0);
  float a=s.z*seedTime+turnedBy(s.w,epoch);
  return mat2(cos(a),-sin(a),sin(a),cos(a))*s.xy;
}
void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy), index=cell%N;
  // The seed has fixed slots so phases are independent of the active
  // bands. Close the gap before the FFT when only the cross sea is on.
  if(cell.y>=3*N && capillaryStrength==0.)cell.y+=N;
  ivec2 k=(index+N/2)%N-N/2;
  vec2 d=vec2(k)/max(1.,length(vec2(k)));
  vec2 h=.5*(wave(cell)+wave((N-index)%N+cell-index)*vec2(1,-1));
  if(cell.y>=4*N){
    // Transform height + i |k| height and the two negative derivatives.
    // Analytic slopes retain the short end of this longer wavelength band.
    float w=2.*PI*length(vec2(k))/trainTile;
    frag=vec4(h+w*vec2(-h.y,h.x),w*vec2(d.x*h.y+d.y*h.x,-d.x*h.x+d.y*h.y));
    return;
  }
  // Pack the horizontal Gerstner displacements into a single complex FFT.
  frag=vec4(h,vec2(-d.x*h.y-d.y*h.x,d.x*h.x-d.y*h.y));
}
`,
'fft': String.raw`// Stockham inverse transform. Each N-row block holds an independent wave band.
uniform sampler2D inputMap;
uniform int stride;
uniform bool vertical;
out vec4 frag;
void main(){
  ivec2 st=ivec2(gl_FragCoord.xy);
  int i=vertical?st.y%N:st.x;
  int j=i%stride;
  int k=i/stride*(stride/2) + j%(stride/2);
  ivec2 ax=vertical?ivec2(0,1):ivec2(1,0);
  vec4 a=texelFetch(inputMap,st+ax*(k-i),0);
  vec4 b=texelFetch(inputMap,st+ax*(k+N/2-i),0);
  float angle=6.283185307*float(j)/float(stride);
  frag=a+cos(angle)*b+sin(angle)*b.yxwz*vec4(-1,1,-1,1);
}
`,
'froth': String.raw`// Air trapped below the surface, a broken white sheet on top, and the
// small-scale relief of that sheet. These affect reflection as well as colour.
struct Froth{
  vec2 slope;
  float air,cover,light;
};
const Froth clearWater=Froth(vec2(0.),0.,0.,1.);
// Crests that the wind breaks: the white lip now, and the foam it leaves behind.
float windLip=0.,windFilm=0.;

Froth aeration(vec2 pos,vec2 parcel,float footprint){
  if(foam<=0.)return clearWater;
  float reach=max(footprint,.55);
  if(wakeField(pos,reach,0.).w+wakeField(pos,reach,1.).y+windLip+windFilm<.001)return clearWater;
  // Parcel coordinates ride the orbital motion of the sea. Shear the
  // residue slowly in this frame while the white lip moves through it.
  vec2 v=turn(.76)*parcel;
  vec2 eddy=vec2(fbm(.83*v+.061*clock,.83*footprint),fbm(turn(-1.31)*v*1.08-.054*clock,1.08*footprint));
  vec2 p=v+1.19*eddy;
  float swirl=fbm(p*1.96+vec2(.05,-.06)*clock,2.7*footprint);
  float micro=fbm(p*6.2+.075*clock+1.18*swirl,8.*footprint);
  vec2 drift=.68*eddy+.13*vec2(swirl,micro);
  vec4 film=wakeField(parcel+drift,footprint,1.);
  // The lip and the face move with the wave. Tie both to its crest and
  // lift old foam off the face, whichever wave or hull it came from.
  vec2 crest=pos+.16*drift;
  float lip=foam*(wakeField(crest,footprint,0.).w+windLip);
  float face=wakeField(crest,footprint,1.).x;
  float residue=foam*(film.y+windFilm)*(1.-.94*face);
  float depth=(lip+.58*residue)*max(.05,.86+1.56*swirl+1.08*micro);
  if(depth<.002)return clearWater;

  // A blue-green cloud of suspended bubbles shows through open water.
  // Much less of the old air still reaches the surface as white foam.
  float air=1.-exp(-1.46*depth);
  float strength=depth*(lip+.34*residue)/max(.001,lip+.58*residue);
  vec2 local=parcel+.18*eddy+.031*vec2(swirl,micro);
  vec3 coarse=lumps(local,11.7,.38,vec2(.47,-.31),footprint);
  vec3 fine=lumps(local,29.3,-.95,vec2(-.81,.67),footprint);
  vec3 grain=lumps(local,71.,1.25,vec2(1.38,1.12),footprint);

  // Drain the sheet into tangled ribbons around clear cells. Pull the
  // ribbons along the edge of the deposited foam. Unresolved strands
  // contribute fractional coverage rather than glittering in and out.
  vec2 warp=film.zw/(1.+length(film.zw));
  vec2 lattice=p*vec2(2.72,1.82)+.27*warp+1.45*vec2(swirl,micro)+.032*clock;
  float seam=abs(noise(lattice)-.5+.25*micro+.18*coarse.z+.12*fine.z);
  float graininess=.37*coarse.z+.48*fine.z+.52*grain.z;
  // Thinner patches open up first. Integrate the edge over the pixel
  // so a line can thin to a faint trace without snapping on and off.
  float wet=smoothstep(-.24,.28,.68*micro+swirl+graininess);
  float thickness=mix(.016,.116,wet);
  float blur=.035+1.45*footprint;
  float web=1.-smoothstep(thickness-blur,thickness+blur,seam);
  web=mix(web,.17,smoothstep(.043,.19,footprint));
  float strands=web*smoothstep(.015,.59,depth)*(.48+.52*wet);
  float islands=smoothstep(.19,1.23,strength+sqrt(strength)*(1.05*micro+graininess));
  float holes=smoothstep(.07,.42,seam-graininess)*(.77-.48*smoothstep(.48,2.7,strength));
  float cover=max(islands*(1.-holes),.82*strands);
  float agitation=wakeTurbulence*(.28*air+.72*cover);
  vec2 slope=agitation*(.14*coarse.xy+.2*fine.xy+.24*grain.xy);
  return Froth(slope,air,cover,1.+.18*micro+.41*graininess);
}

vec3 bubbleLight(){return simCamera(seaLight())/PI;}

vec3 churn(vec3 col,vec3 surfacePoint,Froth froth,vec3 n,vec3 reflected){
  vec2 pos=surfacePoint.xz;
  vec2 q=turn(-yacht.z)*(pos-yacht.xy);
  float sunlit=1.;
  if(dot(q,q)<(motorBoat?81.:900.)){
    vec3 eyeRay=normalize(surfacePoint-vec3(boat.x,height,boat.y));
    float distanceAhead=dot(yacht.xy-pos,eyeRay.xz)/max(.02,dot(eyeRay.xz,eyeRay.xz));
    if(distanceAhead>0.){
      vec3 bounce=mix(eyeRay,reflected*vec3(1.,-1.,1.),.81);
      vec4 uv=projectView(surfacePoint-vec3(boat.x,height,boat.y)+bounce*distanceAhead);
      vec2 tex=.5+.5*uv.xy/max(.02,uv.w);
      if(all(lessThan(abs(tex-.5),vec2(.496)))){
        vec4 mirror=textureLod(hullMirror,tex,clamp(log2(1.+distanceAhead*.54),.3,4.));
        float F=.16+.58*pow(1.-sat(-dot(eyeRay,n)),4.);
        // The hull reflection is stored premultiplied in paint space.
        vec3 paint=mirror.rgb/max(.001,mirror.a);
        vec3 hull=decode(paint*vec3(.65,.706,.78))/paintStop;
        col=mix(col,hull,F*mirror.a);
      }
    }
    float shadow=bell(q.x/1.55)*bell(q.y/3.52);
    sunlit=sailLight(surfacePoint,n.y);
    col*=1.-.52*shadow-.28*(1.-sunlit)*smoothstep(.0,.28,sunH);
  }
  if(froth.cover==0.)return col;
  // The white surface rafts scatter light diffusely. Their gaps still
  // show the actual Fresnel reflection, sun glint and submerged bubbles.
  vec3 beam=simSun()/PI;
  vec3 sky=max(vec3(0.),bubbleLight()-beam*max(0.,sun().y));
  vec3 light=sky*(.8+.2*n.y)+beam*sunlit*max(0.,dot(n,sun()));
  return mix(col,.81*light*froth.light,.92*froth.cover);
}
`,
'ground': String.raw`// The height of the water right under the eye. Waves also move sideways, so look for the
// point of the sea that has been carried there.
out vec4 frag;
void main(){
  vec2 from=vec2(0.);
  vec3 to=vec3(0.);
  float lod=log2(.02*float(N));
  for(int i=0;i<5;i++){
    to=heave(from,0.,.04,lod);
    from=-to.xz;
  }
  if(boatEnabled)to.y+=wakeSurface(boat,.04).x;
  frag=vec4(to.y,0.,0.,1.);
}
`,
'heave': `// How far the waves carry the point of the sea that rests at \`pos\`, seen from \`range\` metres,
// without anything finer than exp2(lod) texels of a one-metre tile.
uniform float swellSharp,peak;
vec3 heave(vec2 pos,float range,float cell,float lod){
  vec2 world=seaCoords(pos+boat),swellPos=swellCoords(pos+boat);
  vec4 windSea=windField(dispMap0,world,lod-log2(tiles.x),untile(world,range));
  // Where the mesh is coarser than the waves, its corners would pick crests at random and
  // draw chevrons on the sea. The shading carries those waves instead.
  if(loosen>0.)windSea*=1.-smoothstep(8.,32.,height)*smoothstep(.3,.9,cell/max(peak,.5));
  vec3 offset=windSea.xyz;
  mat2 rot=turn(.49);
  vec2 capillary=world-advection*windSea.xz;
  vec3 ripple=textureLod(dispMap1,transpose(rot)*capillary/tiles.y,lod-log2(tiles.y)).xyz;
  ripple*=shortAmplitude(windSea.w);
  ripple.xz=rot*ripple.xz;
  offset+=ripple;
  vec3 swell=textureLod(dispLong,swellPos/tiles.z,lod-log2(tiles.z)).xyz;
  Untiled apart=scatter(swellPos,tiles.z,aloft(range,tiles.z),.22*loosen);
  if(apart.near<1.){
    swell*=apart.near;
    for(int i=0;i<3;i++){
      vec3 part=textureLod(dispLong,copyAt(apart,i,swellPos,tiles.z)/tiles.z,lod-log2(tiles.z)).xyz;
      part.xz=transpose(apart.turned[i])*part.xz;
      swell+=apart.weight[i]*part;
    }
  }
  offset.y+=swell.y;
  if(hasTrain){
    vec2 q=trainCoords(pos+boat);
    Untiled other=scatter(q,trainTile,aloft(range,trainTile),.3*loosen);
    offset.y+=other.near*textureLod(trainMap,q/trainTile,lod-log2(trainTile)).x;
    if(other.near<1.)for(int i=0;i<3;i++)
      offset.y+=other.weight[i]*textureLod(trainMap,copyAt(other,i,q,trainTile)/trainTile,lod-log2(trainTile)).x;
  }
  if(capillaryStrength>0.){
    mat2 microRot=turn(-.92);
    vec2 shortPos=transpose(microRot)*(capillary-fineDrift*ripple.xz);
    vec3 fine=textureLod(dispMicro,shortPos/microTile,lod-log2(microTile)).xyz;
    fine.xz=microRot*fine.xz;
    offset+=fine*shortAmplitude(windSea.w);
  }
  offset.xz=turn(-.274)*offset.xz+swellSharp*(turn(swellAngle)*swell.xz);
  return offset;
}
`,
'hull': String.raw`uniform sampler2D soundings,voyage;
out vec4 frag;
uniform float historyRate;
// Balance the hull with twelve readings per second, while the sources
// themselves and the sampled station pressures run at the full rate.
const int stride=3;
vec2 pairAt(int i,int j){
  return vec2(texelFetch(soundings,ivec2(i,j),0).r,texelFetch(soundings,ivec2(i,j+1),0).r);
}
vec2 courseRate(int i){
  vec4 a=texelFetch(voyage,ivec2(i,0),0);
  vec3 b=texelFetch(voyage,ivec2(i+1,0),0).xyz;
  return vec2(a.w,historyRate*atan(sin(a.z-b.z),cos(a.z-b.z)));
}
// Causal response to the plane under the hull. The light skiff reacts
// more quickly and banks under power, the yacht heels under sail.
vec3 attitudeAt(int i,vec2 rate){
  vec3 sum=vec3(0.),total=vec3(0.);
  vec3 damping=motorBoat?vec3(15.,11.,7.):vec3(8.3,6.1,3.8);
  for(int k=0;k<16;k++){
    float t=(float(k)+.5)/12.;
    vec3 w=t*exp(-t*damping);
    vec2 aft=pairAt(i+k*stride,0),mid=pairAt(i+k*stride,2),fore=pairAt(i+k*stride,4);
    vec2 beam=mix(mid,.5*(aft+fore),motorBoat?.54:.5);
    sum+=w*vec3(.5*(beam.x+beam.y),.5*dot(fore-aft,vec2(1.)),beam.x-beam.y);
    total+=w;
  }
  vec3 sea=sum/total;
  sea.y/=stationAt(0,2).y-stationAt(0,0).y;
  sea.z/=motorBoat?1.25:1.53;
  if(!motorBoat)return vec3(sea.x-immersion,atan(sea.y),radians(heel)+.85*atan(sea.z));
  float plane=smoothstep(2.,8.,rate.x);
  float trim=.04*plane+.83*atan(sea.y);
  float lift=sea.x+.86*trim+.025*plane+.235-immersion;
  float bank=radians(heel)+.53*atan(rate.x*rate.y/9.81)+.58*atan(sea.z);
  return vec3(lift,trim,bank);
}
// A uniform lift (a long swell) produces little radiation.
vec4 relativeWater(int i,int side,vec3 plane){
  vec4 water;
  for(int k=0;k<4;k++){
    vec2 xz=stationAt(side,k);
    water[k]=pairAt(i,2*k)[side]-dot(vec3(1.,xz),vec3(plane.x,-sin(plane.z),sin(plane.y)));
  }
  return water;
}
vec2 contactAt(int i,vec3 plane){
  vec2 lip=stationAt(1,3);
  return pairAt(i,6)-(plane.x+lip.y*sin(plane.y)+vec2(lip.x,-lip.x)*sin(plane.z));
}
void main(){
  int i=min(int(gl_FragCoord.x),textureSize(soundings,0).x-20*stride);
  vec2 rate=courseRate(i);
  vec3 plane=attitudeAt(i,rate);
  if(gl_FragCoord.y<1.){frag=vec4(plane,rate.y);return;}
  vec3 prior=attitudeAt(i+2*stride,courseRate(i+2*stride));
  if(gl_FragCoord.y>2.){
    int side=int(gl_FragCoord.y)-2;
    vec4 v=(relativeWater(i,side,plane)-relativeWater(i+2*stride,side,prior))*6.;
    frag=.4*tanh(v/.4);
    return;
  }
  // Pressure head and entrained air on each side of the flared bow.
  vec2 depth=contactAt(i,plane);
  vec2 entry=6.*(depth-contactAt(i+2*stride,prior));
  vec2 face=(pairAt(i,6)-pairAt(i,4))/(stationAt(0,3).y-stationAt(0,2).y)-plane.y;
  if(motorBoat){
    depth+=.17;
    vec2 impact=max(vec2(0.),rate.x*(.19+face)+.45*entry);
    vec2 head=clamp(.66*depth+impact*impact/19.62,0.,.36);
    frag=vec4(smoothstep(-.02,.16,head)*smoothstep(-.17,.02,depth),head);
  }else{
    vec2 impact=max(vec2(0.),rate.x*(.69+.57*face)+1.72*entry);
    vec2 jet=clamp(.53*impact*impact/19.62+.31*(depth-.15),.002,.24);
    frag=vec4(smoothstep(.026,.128,jet)*smoothstep(.05,.23,depth),jet);
  }
}
`,
'inspect': String.raw`// Additional output only in the guide. Geometry and shading share the usual pass.
layout(location=1) out vec4 probe;
uniform int fieldView;
uniform float splitAt, heightRange;
uniform bool rawSlopes,throughLens;

// Unpolarized Fresnel reflectance for a smooth air / water boundary.
// This is a reference quantity, not the renderer's empirical color weight.
float boundaryFresnel(float mu){
  const float eta=1.333;
  float t=sqrt(1.-(1.-mu*mu)/(eta*eta));
  float s=(mu-eta*t)/(mu+eta*t);
  float p=(eta*mu-t)/(eta*mu+t);
  return .5*(s*s+p*p);
}
vec3 scaleColor(float u){
  vec3 dark=vec3(.025,.103,.202), mid=vec3(.081,.56,.6), light=vec3(1.,.936,.68);
  return mix(mix(dark,mid,sat(2.*u)),light,sat(2.*u-1.));
}
void inspectWater(inout vec4 color,float elevation,float gradient,float mu,float convergence,float footprint,float weight){
  float tilt=degrees(atan(gradient));
  float fresnel=boundaryFresnel(sat(mu));
  float level=dot(clamp(color.rgb,0.,1.),vec3(.2126,.7152,.0722));
  probe=vec4(elevation,tilt,level,fieldView==3?convergence:fieldView==5?footprint:fieldView==6?weight:fresnel);
  // The lens reads the sun's highlights from this channel.
  if(throughLens)return;
  // The opaque guide has a free channel for the incidence angle plot.
  color.a=sat(mu);
  if(fieldView==0||gl_FragCoord.x/size.x<splitAt)return;
  float u=.5+.5*elevation/heightRange;
  if(fieldView==2)u=tilt/20.;
  if(fieldView==3)u=.5+convergence;
  if(fieldView==4)u=fresnel;
  if(fieldView==5)u=log2(max(1.e-6,footprint)*1000.)/log2(1000.);
  if(fieldView==6)u=weight;
  color.rgb=scaleColor(u);
}
`,
'lens': `uniform sampler2D source,prior,radiusMap;
uniform bool horizontal;
uniform float blur, exposure, sensorWidth, lensBlur, vignette;
uniform float displayHlg,falloff;
uniform sampler2D displayLut;
uniform sampler2D bloomMap;
uniform float vivid; // saturation, relative to what the sky was made with
uniform float bloom,rods; // how much of the spread light to add; how far night has taken colour from the eye
// Keep the beam on the GPU. Reading it back to tint bloom forced the
// browser to finish drawing the sky before it could submit the water.
vec3 bloomTint(){
  vec3 beam=simSun();
  float grey=dot(beam,LUMA);
  return grey>1.e-9?.35+.65*beam/grey:vec3(1.);
}
// The HLG recordings are stored converted to SDR. Send the rendered
// camera code values through the same conversion (analysis/sdr.py),
// stored as a 33-cube with blue slices side by side.
vec3 shown(vec3 c){
  c=clamp(c,0.,1.)*32.;
  float b=floor(min(c.b,31.));
  vec2 p=vec2((b*33.+c.r+.5)/1089.,(c.g+.5)/33.);
  return mix(textureLod(displayLut,p,0.).rgb,textureLod(displayLut,p+vec2(33./1089.,0.),0.).rgb,c.b-b);
}
in vec2 uv;
out vec4 frag;

uniform bool useFocus;
uniform float stop;
// Spread light, not code values: a glint brighter than the sensor's limit
// then stays white over the width of the blur.
vec4 light4(vec2 p){
  vec4 c=texture(source,p);
  return response>.5?vec4(decode(c.rgb),c.a):c;
}
float defocus(vec2 p){
  return textureLod(radiusMap,p,0.).r;
}
// Soften stair-steps along edges, after Timothy Lottes' FXAA: look at how the light changes
// around the pixel, and average along the edge instead of across it.
float edgeLuma(vec2 p){return dot(min(texture(source,p).rgb,vec3(1.)),vec3(.299,.587,.114));}
vec4 smoothEdges(vec4 center){
  vec2 t=1./vec2(textureSize(source,0));
  float nw=edgeLuma(uv-t),ne=edgeLuma(uv+t*vec2(1.,-1.)),sw=edgeLuma(uv+t*vec2(-1.,1.)),se=edgeLuma(uv+t),m=edgeLuma(uv);
  float lo=min(m,min(min(nw,ne),min(sw,se))),hi=max(m,max(max(nw,ne),max(sw,se)));
  if(hi-lo<max(.045,hi*.11))return center;
  vec2 dir=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));
  float ease=max((nw+ne+sw+se)*.03125,.0078125);
  dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+ease),-6.,6.)*t;
  vec4 near=.5*(light4(uv-dir/6.)+light4(uv+dir/6.));
  vec4 wide=.5*near+.25*(light4(uv-.5*dir)+light4(uv+.5*dir));
  float l=response>.5?dot(min(encode(wide.rgb),vec3(1.)),vec3(.299,.587,.114)):dot(min(wide.rgb,vec3(1.)),vec3(.299,.587,.114));
  return l<lo||l>hi?near:wide;
}
vec4 lensSample(vec2 axis){
  vec4 center=light4(uv);
  if(!useFocus && lensBlur==0.)return smoothEdges(center);
  float reduction=clamp(1080./size.y-.5,0.,1.5);
  float sigma=mix(sensorWidth,.305,smoothstep(0.,.55,reduction));
  // lensBlur 0 leaves every pixel as drawn, 1 is the softness of the recording.
  float sensor=max(.001,lensBlur*sqrt(max(0.,sigma*sigma+dusk*(.055*reduction-.005)))*size.y/540.);
  float coc=useFocus?defocus(uv):0.;
  float width=sqrt(sensor*sensor+coc*coc);
  vec2 dp=axis/size;
  float spread=width;
  if(useFocus){
    // Look for a closer, blurred silhouette covering this pixel. The
    // radius tapers to zero beyond three sigmas from its own contour.
    for(int i=0;i<5;i++){
      float d=exp2(float(i))*size.y/540.;
      float nearCoc=max(defocus(uv+dp*d),defocus(uv-d*dp));
      spread=max(spread,min(nearCoc,1.5*nearCoc-.5*d));
    }
  }
  if(!useFocus || (spread<.72 && abs(coc)<.32)){
    // Same sensor response with the aperture closed or in focus.
    vec4 sum=center*.24;
    for(int i=1;i<=4;i++){
      float w=i==1?.20:i==2?.12:i==3?.05:.01;
      vec2 o=float(i)*dp*width*.6;
      sum+=w*(light4(uv+o)+light4(uv-o));
    }
    return sum;
  }
  // Gather in two axes. Weight foreground coverage with its own footprint,
  // keeping distant light out of in-focus rigging. Expand the integration
  // steps away from the centre for large kernels and thin foreground edges.

  float outer=max(1.,spread*3.);
  float step0=min(1.,outer/10.);
  float curve=(outer-10.*step0)/100.;
  float centerWeight=min(1.,(step0+curve)*.39894228/width);
  vec4 sum=center*centerWeight;
  float norm=centerWeight;
  for(int i=1;i<=10;i++){
    float k=float(i);
    float dist=k*(step0+k*curve);
    float stepWidth=step0+2.*k*curve;
    for(int j=-1;j<=1;j+=2){
      vec2 pos=uv+dp*float(j)*dist;
      float z=defocus(pos);
      // A nearer surface covers only the area illuminated by its own
      // point spread function. A sharp foreground masks the far field.
      float w0=max(coc,z);
      float sigma=sqrt(sensor*sensor+w0*w0);
      float w=exp(-.5*sq(dist/sigma))*stepWidth*.39894228/sigma;
      sum+=w*light4(pos);
      norm+=w;
    }
  }
  return sum/norm;
}
void main(){
  vec2 p=film(uv);
  vec2 axis=horizontal?vec2(1.,0.):vec2(0.,1.);
  vec4 color=lensSample(axis);
  // The camera changed its exposure during some flights: \`stop\` is the light
  // it let in against the exposure the scene is rendered at.
  if(!horizontal&&response>.5){
    float night=rods*(1.-max(blood,min(1.,bled)));
    if(bloom>0.)color.rgb+=bloom*bloomTint()*textureLod(bloomMap,uv,0.).r;
    if(night>0.)color.rgb=mix(color.rgb,dot(color.rgb,vec3(.11,.62,.27))*vec3(.94,1.,1.12),.93*night);
    color.rgb*=stop;
  }
  if(!horizontal&&vivid!=1.){
    float grey=dot(color.rgb,LUMA);
    color.rgb=inGamut(grey+(color.rgb-grey)*vivid);
  }
  vec3 linearLight=color.rgb;
  if(response>.5)color.rgb=encode(linearLight);
  if(horizontal){frag=vec4(color.rgb,0.);return;}
  vec3 col=min(color.rgb,vec3(1.));
  // A picture wider than 16:9 spreads the same shade over its width.
  vec2 off=p*vec2(min(1.,16.*size.y/(9.*size.x)),1.)/vec2(530.,475.);
  float corner=vignette*dot(off,off);
  col*=exposure*max(.42,1.-falloff*corner);
  if(displayHlg>0.)col=mix(col,shown(col),displayHlg);
  // Stable sub-LSB dither rather than animated grain.
  col+=(noise(gl_FragCoord.xy)-.5)*.0039;
  if(blur>0.)col=mix(col,texture(prior,uv).rgb,blur);
  frag=vec4(col,1.);
}
`,
'light': String.raw`// Covers the picture, and reads the light that is the same for all of it.
flat out vec3 frameSun,frameSea,frameLevel[LEVELS];
void main(){
  frameSun=simSun();
  frameSea=seaLight();
  for(int i=0;i<LEVELS;i++)frameLevel[i]=simCamera(texelFetch(simLight,ivec2(3+i,0),0).rgb);
  gl_Position=vec4(vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.,0.,1.);
}
`,
'mesh': String.raw`uniform ivec2 grid;
uniform float debugView;
uniform float clearance; // the eye above the water right under it
uniform float skim;      // 1 for a free camera close over the waves, which stand all around it
uniform float lowest;    // how far the deepest troughs lie below the mean sea
// One pixel per corner of the mesh. sea.glsl draws its triangles from this and water.glsl
// shades them, so a corner shared by six triangles is only worked out once.
layout(location=0) out vec4 corner; // position from the eye, and the size of a mesh cell
layout(location=1) out vec4 rest;   // where that point of the sea rests, for the wind waves and the swell
void main(){
  vec2 uv=floor(gl_FragCoord.xy)/vec2(grid);
  float x=(uv.x-.5)*540.*size.x/size.y*1.16;
  // Pointing straight down, tan(-pi/2) can wrap to the opposite infinity.
  float top=pitch< -1.5707?315.:min(315.,270.-level-focal*tan(pitch));
  float refine=.68*(1.-smoothstep(254.,315.,top));
  float f=mix(uv.y,uv.y*uv.y,refine);
  vec2 yz=elevation(vec2(0.,mix(top,-350.,f)));
  float y=max(.04,-yz.x);
  // Close over the waves, lay the rows out from the water under the eye instead of the mean sea,
  // and let them reach some metres past every side of the view: waves lean in from there.
  float over=mix(height,clearance,skim);
  vec2 flat_=vec2(x,yz.y)*over/y;
  float spread=1.;
  if(skim>0.){
    // Where the sea lies lower than the water under the eye, the edges of the view meet it further
    // out. Rows that go on to the horizon already reach far enough.
    float drop=max(0.,height+lowest-over),down=smoothstep(290.,315.,top);
    float near=smoothstep(.62,1.,uv.y),far=smoothstep(.38,0.,uv.y);
    float ahead=max(top<315.?3.:0.,drop*max(0.,yz.y)/y*down);
    float behind=max(3.,drop*max(0.,-yz.y)/y);
    float more=max(0.,ahead-3.)*far;
    float aside=3.+down*abs(x)/focal*(drop*max(0.,-sin(pitch))+more*cos(pitch));
    spread+=skim*(more+max(0.,behind-3.)*near)/max(1.,length(flat_));
    flat_.x+=skim*aside*(2.*uv.x-1.);
    flat_.y+=skim*(ahead*far-behind*near);
  }
  vec2 pos=turn(spin)*flat_;
  rest=vec4(seaCoords(pos+boat),swellCoords(pos+boat));
  // Project the actual vertex spacing onto the mean sea plane. Each
  // displacement is band limited to the size of a mesh cell in metres.
  float dx=1.16*540.*size.x/(size.y*float(grid.x));
  float dy=(top+350.)*mix(1.,2.*uv.y,refine)/float(grid.y);
  float cell=spread*over/y*max(dx,dy*length(vec2(x*cos(pitch),focal))/y);
  // Far off, the edge of a wave is finer than a pixel and would flicker as the camera moves.
  // The mesh keeps only what is broader than a few of its cells there; the shading has the rest.
  float coarser=loosen>0.?mix(.48,5.,smoothstep(.13,1.,cell)*smoothstep(24.,68.,length(pos))):.48;
  float lod=log2(max(coarser*cell,.00001)*float(N));
  vec3 offset=heave(pos,length(pos),cell,lod);
  if(boatEnabled)offset.y+=wakeSurface(pos+boat+offset.xz,cell).x;
  // Keep a closed perimeter off screen even with the lens just above
  // the crests. Only the extra rows and columns outside the view taper.
  offset*=1.-(1.-skim)*smoothstep(.90,1.,abs(uv.x*2.-1.));
  offset*=1.-(1.-skim)*smoothstep(.84,1.,uv.y);
  if(top>=315.)offset*=smoothstep(0.,.055,uv.y);
  offset.y=min(offset.y,mix(.91*height,1e4,skim));
  vec3 v=vec3(pos.x,-height,pos.y)+offset;
  if(motorBoat&&debugView==0.&&length(v.xz+boat-yacht.xy)<4.5){
    // Deflect overtopping peaks just outside the gunwale. The dry hull
    // cut in sea.glsl can then meet the side below the rubbing strip.
    vec3 local=skiffLocal(v);
    vec3 shape=skiffAt(local.z);
    float end=texelFetch(skiffShape,ivec2(0),0).x;
    float gap=max(abs(local.x)-shape.x,abs(local.z)+end);
    v.y-=max(0.,local.y-shape.z+.075)*(1.-smoothstep(.06,.47,gap));
  }
  corner=vec4(v,lod);
}
`,
'normal': String.raw`uniform sampler2D inputMap;
uniform float chop,rippleChop,swellSharp;
uniform bool longOnly;
layout(location=0) out vec4 disp0;
layout(location=1) out vec4 disp1;
layout(location=2) out vec4 normal0;
layout(location=3) out vec4 normal1;
vec3 at(ivec2 p,int c){
  float shape=c==0?chop:c==1?rippleChop:1.;
  return texelFetch(inputMap,(p+N)%N+ivec2(0,c*N),0).zxw*vec3(shape,1,shape);
}
void field(int c,out vec4 disp,out vec4 slope){
  ivec2 p=ivec2(gl_FragCoord.xy);
  ivec2 x=ivec2(1,0),z=x.yx;
  float m=(c==3?microTile:tiles[c])/float(N);
  vec3 dx=(at(p+x,c)-at(p-x,c))*(.5/m);
  vec3 dz=(at(p+z,c)-at(p-z,c))*(.5/m);
  vec3 n=cross(dz+vec3(0,0,1),dx+vec3(1,0,0));
  // n.y is the area Jacobian of the horizontal displacement.
  // Positive compression concentrates the shorter waves near a crest.
  disp=vec4(at(p,c),1.-n.y);
  vec2 s=n.xz/max(.3,n.y);
  if(c==2){
    // The stored orbital displacement and its convergence are those of the
    // whole swell: they carry the wind sea and modulate the shorter waves.
    // The shape itself moves sideways only by the swell's sharpness.
    disp.w=-dx.x-dz.z;
    dx.xz*=swellSharp;
    dz.xz*=swellSharp;
    n=cross(dz+vec3(0,0,1),dx+vec3(1,0,0));
    s=n.xz/max(.3,n.y);
  }
  // Store the second moments in the plane of incidence and across it.
  // All cascades use the same axes when their variances are combined.
  float angle=c==0?0.:(c==1?.49:c==2?swellAngle+.274:-.92);
  vec2 component=turn(angle-.274-sunX)*s;
  slope=vec4(s,component*component);
}
void main(){
  if(longOnly){
    field(2,disp0,disp1);
    if(capillaryStrength>0.)field(3,normal0,normal1);
    return;
  }
  field(0,disp0,normal0);
  field(1,disp1,normal1);
}
`,
'packets': String.raw`// Integrate moving sources in the water's frame. Every time sample on
// the course excites both divergent and transverse gravity waves.
out vec2 offset;
flat out vec4 energy; // height, air, age, half width
flat out vec2 phase;  // front speed and decay, transverse wavenumber and travel, or room ahead
flat out int source;
flat out float share;    // of this sample in the sum along its crest
out vec2 place;          // on the water, in metres
void main(){
  int strip=gl_InstanceID/9,lane=gl_InstanceID%9;
  source=lane/2; // bow, stern, transverse pair, flank foam, centre wash
  float side=lane%2==0?-1.:1.;
  float sampleIndex=float(strip+1);
  float age=(sampleIndex-historyPhase)/historyRate;
  Emission e=emitted(sampleIndex,side);
  float speed=e.speed,beam=waterline.x;
  if(speed==0.){
    gl_Position=vec4(2.,2.,0.,1.);
    return;
  }
  float u2=sq(speed),drive=u2/(u2+.82*9.81*beam);
  float impact=.72+.41*e.hit.x+1.12*e.hit.y;
  // At small Froude number the envelope spreads with the Kelvin wedge.
  // At speed the finite beam limits the short waves the hull can make.
  float c0=sqrt(9.81*.56*beam);
  float wedge=.34*speed;
  float driftSpeed=wakeWidth*wedge*inversesqrt(sqrt(1.+sq(sq(wedge/c0))));
  vec2 origin,normal=vec2(1.,0.);
  float h,air,width,spread=.51+.084*age;
  phase=vec2(0.);
  if(source<2){
    bool bow=source==0;
    float z=bow?chineStart(e):pressure.y;
    float x=bow?mix(pressure.z,.86*beam,drive):pressure.w;
    float c=driftSpeed*(bow?1.:.79);
    // Include the sideways velocity of each end as the boat turns.
    float forward=clamp((c-side*e.motion.w*z)/max(speed,.25),-.75,.82);
    normal=vec2(side*sqrt(1.-forward*forward),forward);
    origin=vec2(side*x,z)+normal*c*age;
    float load=bow?impact:1.+.18*side*e.motion.w;
    width=mix(.175,bow?.29:.34,drive)+(.037+.052*drive)*age;
    float velocity=bow?dot(e.velocity.zw,vec2(.58,.42)):dot(e.velocity.xy,vec2(.78,.22));
    float lift=drive*load*(bow?.235:.255)*smoothstep(0.,.11,age);
    h=lift*exp(-.145*age)-.071*velocity*exp(-1.6*age);
    // Keep the initial strength. The wake at every point swept by this
    // front depends on its strength when it reached that point.
    air=drive*load*(bow?1.52:.96);
    phase=vec2(c,bow?.73:.59);
  }else if(source==2){
    // Deep water: k=g/U², group velocity U/2. The two signed ends
    // interfere according to the waterline length and speed at emission.
    float k=9.81/max(.04,u2),travel=.5*speed*age;
    origin=vec2(0.,(lane==4?chineStart(e):pressure.y)+travel);
    phase=vec2(k,travel);
    width=(.67*beam+.34*travel)*wakeWidth;
    spread=.65+.08*age;
    float depth=waterline.z;
    float response=beam*depth*k*exp(-.42*k*depth-sq(.14*k));
    h=-side*.32*drive*response*exp(-.22*age)*beam/width;
    air=0.;
  }else if(source==3){
    // Air shed from the bow is carried outward, slows down and diffuses.
    // Unlike the pressure crest it stays behind in the water.
    float outflow=4.*driftSpeed*(1.-exp(-age*.25));
    float flank=sqrt(sqrt(sq(sq(beam+.046))+sq(sq(outflow))));
    origin=vec2(side*flank,chineStart(e));
    width=.127+.14*pow(age,.7);
    h=0.;
    // More of the deep hull shears past the water. A broad, low energy
    // sheet persists after the fresh white lip has collapsed.
    float shear=sqrt(waterline.z/beam)*speed/(speed+.72);
    // Keep this sheet behind the bow wave. On a straight course the
    // front passes this far outside the sheet's own centre line.
    float forward=clamp(driftSpeed/max(speed,.25),0.,.82);
    phase.x=mix(pressure.z,.86*beam,drive)+driftSpeed*age*inversesqrt(1.-forward*forward)-flank;
    phase.y=side; // outward is along +x or -x
    air=shear*(1.32+1.1*e.hit.x)*(.86+1.08*exp(-age*1.34));
  }else{
    // The stern leaves a turbulent core. The outboard adds momentum
    // along the shaft axis and entrains extra air in this same core.
    float thrust=waterline.w!=0.?drive:0.;
    origin=vec2(e.motion.w*1.1*(1.-exp(-age*3.)),waterline.w!=0.?waterline.w:pressure.y);
    origin.y-=1.75*thrust*(1.-exp(-age*1.8));
    width=wakeWidth*(.45*beam+(.21+.39*thrust)*sqrt(age)+.077*age);
    spread=.59+.23*age;
    h=(.052*drive+.046*thrust)*exp(-1.21*age);
    float drag=drive*sqrt(waterline.z/beam);
    air=(1.57*drag+1.68*thrust)*exp(-.28*age)+.35*thrust;
  }
  // Normalize along a crest by distance travelled and drain the last
  // seconds of history smoothly, including after a change of throttle.
  float interval=min(age,1./historyRate);
  float weight=speed*interval*.56419/spread*(1.-smoothstep(8.,12.,age));
  share=weight;
  energy=vec4(weight*h*wakeHeight,weight*air*breaking,age,width);
  vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  offset=vec2((source<2?4.7:2.45)*width,2.55)*corner;
  // Cover the full path back to the original contact point. The wave
  // travels on, the film deposited on the sea has its own lifetime.
  if(source<2&&corner.x<0.)offset.x=min(offset.x,-phase.x*age-.35);
  vec2 q=origin+normal*offset.x+vec2(-normal.y,normal.x)*offset.y*spread;
  place=e.pos+turn(e.angle)*q;
  gl_Position=vec4(2.*wakeUV(place)-1.,0.,1.);
}
`,
'paint': String.raw`in vec3 pWorld;
in vec3 normalWorld;
in vec4 pigment;
in vec3 local;
in float cover;
layout(location=0) out vec4 frag;
#ifdef GEOMETRY
layout(location=1) out vec4 relief;
#endif
uniform float mirrorBoat;
uniform sampler2D decals;
// The boat's own lamps on her rails and in the cockpit.
uniform int spillCount;
uniform vec4 spillAt[4];
uniform vec3 spillLight[4];
float thread(float u,float w){
  float px=max(.0002,fwidth(u));
  return (1.-smoothstep(w,w+px,abs(fract(u+.5)-.5)))*(1.-smoothstep(.16,.52,px));
}
// Surface gradient bump in world space, independent of seam orientation.
vec3 bump(vec3 n,float heightSample){
  vec3 dp=dFdx(pWorld),dq=dFdy(pWorld);
  vec3 a=cross(dq,n),b=cross(n,dp);
  float det=dot(dp,a);
  vec3 g=dFdx(heightSample)*a+dFdy(heightSample)*b;
  return normalize(n-clamp(sign(det)/max(1.e-8,abs(det)),-1.e6,1.e6)*g);
}
float smith(float d,float a2){return 2.*d/(d+sqrt(d*d*(1.-a2)+a2));}
void main(){
#ifdef GEOMETRY
  relief=vec4(0.);
#endif
  if(mirrorBoat>1.5){frag=vec4(0.);return;}
  if(mirrorBoat>.5&&pWorld.y<0.)discard;
  vec3 viewer=vec3(boat.x,mirrorBoat>.5?-height:height,boat.y);
  vec3 v=normalize(viewer-pWorld);
  vec3 n=normalize(normalWorld);
  // Of a widened wire only the near side counts, or it would cover the picture twice.
  if(cover<.999&&!gl_FrontFacing)discard;
  if(dot(n,v)<0.)n=-n;
  int finish=int(pigment.a+.5);
  vec3 albedo=pigment.rgb;
  vec2 st=vec2(local.z+.32*local.x,local.y+.69*local.x);
  float scale=max(length(dFdx(local)),length(dFdy(local)));
  float micro=(noise(st*116.)-.5)*(1.-smoothstep(.002,.018,scale));
  float grain=fbm(st*vec2(2.,39.));
  float stain=fbm(st*2.2);
  float rough=.29,metalness=0.,spec=.041,transmission=0.,bumpH=.00041*micro;
  float seam=thread(1.11*local.y+.183*local.z,.006);
  float weft=(thread(152.*st.x,.14)+thread(145.*st.y,.14))*(1.-smoothstep(.0007,.0022,scale));
  float plank=thread(local.x*8.,.022);
  float cells=thread(local.x*10.8,.028)+thread(local.z*12.,.038)+.35*thread(local.z*36.,.014);
  float wet=1.-smoothstep(-.08,.185,pWorld.y+.038*stain);
  float sail=finish==2?1.:0.;
  if(finish==12){
    vec4 decal=texture(decals,pigment.xy);
    if(decal.a<.45)discard;
    albedo=decal.rgb;
    rough=.28;
  }else if(finish==13){
    // Satin glass inside the open skiff, dark at the feet of the frames.
    float rib=abs(fract((local.z+.29)/1.02+.5)-.5);
    float cove=(1.-smoothstep(.055,.17,rib))*(1.-smoothstep(.04,.18,local.y));
    albedo*=1.-.17*cove+.037*stain;
    rough=.48;
    bumpH+=.0006*grain;
  }else if(finish==0||finish==5||finish==15){
    // A clear coat over aged GRP. The wet band follows the actual sea.
    rough=mix(.272+.034*stain,.125,wet);
    albedo*=1.-.081*wet+.024*stain;
    if(local.y<.241 && finish==0)albedo=mix(albedo,vec3(.16,.214,.254),smoothstep(0.,.054,.241-local.y));
    bumpH+=.00012*grain;
  }else if(finish==1){
    albedo*=1.+.17*grain+.12*stain;
    rough=.372+.068*grain;spec=.056;bumpH=.00088*grain;
  }else if(finish==2||finish==9){
    float fabric=finish==2?1.:0.;
    rough=mix(.78,.64,fabric);spec=.024;
    transmission=mix(.075,.62,fabric);
    float crease=sin(7.04*local.y+1.14*local.z+.59*stain);
    float stitch=fabric*seam;
    if(finish==2)albedo*=.943+.065*stain;
    bumpH=.0021*stitch+.00012*weft+.0042*crease+.0024*(1.-fabric)*grain;
    albedo*=1.-.09*stitch-.018*weft+.014*crease+.03*stain;
    if(finish==9)albedo=mix(albedo,vec3(.89,.86,.766),.16*smoothstep(1.48,2.12,local.y));
  }else if(finish==3){
    rough=.735;
    albedo*=1.-.061*plank+.032*grain;
    bumpH=.0013*(micro-.33*plank);
  }else if(finish==7){
    rough=.216+.061*grain;metalness=.97;
    albedo*=.94+.054*stain;
  }else if(finish==10||finish==11){
    rough=.133;spec=.078;
    if(finish==11)albedo+=vec3(.31,.316,.327)*cells;
  }else{
    rough=finish==6?.4:.72;albedo*=1.+.14*grain;
    bumpH+=.0009*grain;
  }
  n=bump(n,bumpH);
  if(finish==14){
    // A rail fixing is often smaller than a pixel. Light it diffusely,
    // without a mirror lobe or a subpixel flash from a polished dome.
    // Shores and hills use this too: trees and grass in patches, and haze with distance.
    float away=length(pWorld.xz-boat.xy),ground=smoothstep(120.,260.,away);
    float wood=fbm(local.xz*.0052),patchy=fbm(local.xz*.021+7.);
    float trees=smoothstep(.06,.22,wood+.35*patchy)*ground*smoothstep(3.,14.,local.y);
    albedo=mix(albedo*(1.+.34*ground*patchy),albedo*vec3(.5,.58,.52),.75*trees);
    n=normalize(n+ground*.9*vec3(fbm(local.xz*.012+3.),0.,fbm(local.xz*.012+31.)));
    vec3 light=skyIrradiance()+directLight()*.32*max(0.,dot(n,sun()));
    vec3 paint=albedo*sqrt(light);
    paint=mix(paint,sky(az(-v),.012,2.),ground*(1.-exp(-away/mix(2600.,11000.,smoothstep(4.,70.,local.y)))));
    frag=vec4(mirrorBoat>.5?paint:fromPaint(paint),cover);
    return;
  }
  vec3 l=sun(),h=normalize(l+v),r=reflect(-v,n);
  float nv=max(.001,dot(n,v)),nl=dot(n,l),nh=max(0.,dot(n,h)),lh=max(0.,dot(l,h));
  // Cloth is a single sheet: seen from its dark side it would otherwise shade itself in stripes.
  float lit=sailLight(pWorld+(sail>0.?l*.09:n*.02),nl);
  float direct=max(.0,nl);
  float a2=max(.001,sq(sq(rough)));
  vec3 base=pow(max(vec3(.001),albedo),vec3(2.2));
  vec3 f0=mix(vec3(spec),base,metalness);
  vec3 f=f0+(1.-f0)*pow(1.-sat(lh),5.);
  float D=a2/(PI*sq(1.-(1.-a2)*nh*nh));
  float G=smith(nv,a2)*smith(direct,a2);
  vec3 gloss=f*min(16.,D*G/(4.*nv));
  vec3 diffuse=base*(1.-metalness);
  vec3 env=sky(az(r),asin(clamp(r.y,.01,1.)),rough*4.);
  env=mix(mix(vec3(.115,.184,.278),vec3(.036,.049,.084),dusk),env,smoothstep(-.18,.12,r.y));
  vec3 grazing=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-sat(nv),5.);
  vec3 reflectance=env*env*grazing*(1.-.49*rough);
  float low=1.-smoothstep(1.23,1.67,local.y);
  float ao=1.-low*(.13+.28*(1.-smoothstep(.43,1.12,abs(local.x))));
  ao*=1.-.26*wet;
  vec3 bounce=skyIrradiance()*mix(.44,1.08,.5+.5*n.y);
  // Thin sailcloth transmits diffuse skylight from the other side too.
  if(sail>0.)bounce+=transmission*skyIrradiance()*mix(1.08,.44,.5+.5*n.y);
  bounce+=vec3(.048,.077,.105)*smoothstep(-.04,.55,sunH)*low;
  if(finish==15){
    // The outside of the skiff sees open water down to the chine.
    // Reserve the dark cockpit occlusion for the liner and frames.
    ao=1.-.13*wet;
    // Indirect sun from the surrounding white water fills the shaded side.
    float fill=.26*max(0.,l.y)*(.97-.23*n.y)*(1.-smoothstep(0.,.65,direct*lit));
    bounce+=skyIrradiance()*vec3(.16,.14,.105)+fill*directLight();
  }
  float thin=transmission*max(-nl,0.);
  vec3 color=(diffuse*bounce+reflectance)*ao;
  color+=directLight()*lit*(diffuse*(direct+thin)+gloss);
  color+=sail*vec3(.084,.072,.052)*directLight()*pow(max(dot(-v,l),0.),6.);
  for(int i=0;i<4;i++){
    if(i>=spillCount)break;
    vec3 to=spillAt[i].xyz-pWorld;float d2=dot(to,to);
    color+=spillLight[i]*(diffuse+.04*metalness)*(.3+.7*max(0.,dot(n,to)/sqrt(d2)))/(d2+spillAt[i].w)*smoothstep(mix(9.,60.,blood),1.,d2)*mix(1.,5.,blood);
  }
  vec3 result=pow(max(color,vec3(0.)),vec3(1./2.2));
  frag=vec4(mirrorBoat>.5?result:fromPaint(result),cover);
}
`,
'range': String.raw`// WebGL does not expose a depth texture to readPixels. Copy one sample
// losslessly into RGB8 when the user picks a focus point.
uniform sampler2D sceneDepth;
uniform vec2 pickUV;
out vec4 frag;
void main(){
  float d=floor((1.-textureLod(sceneDepth,pickUV,0.).r)*16777215.+.5);
  frag=vec4(floor(d/65536.),mod(floor(d/256.),256.),mod(d,256.),255.)/255.;
}
`,
'rollers': String.raw`in vec2 offset,place;
flat in vec4 energy;
flat in vec2 phase;
flat in int source;
flat in float share;
uniform float foamLifetime,wakeStep;
layout(location=0) out vec4 frag;
layout(location=1) out vec2 front; // clean face, turbulence behind the lip
float remaining(float seconds){
  return foamLifetime>0.?exp(-seconds/foamLifetime):0.;
}
// How hard a crest breaks as it passes a point on the water. It steepens
// first, then spills all along, then only in shrinking stretches. The
// pattern belongs to the water, so the lip and its trail always agree.
float spilling(float seconds){
  float patches=noise(place*.83)*.65+noise(turn(.7)*place*1.9)*.35;
  float limit=mix(-.2,.56,smoothstep(.2,3.4,seconds));
  return mix(.3,1.,smoothstep(.08,.65,seconds))*smoothstep(limit-.16,limit+.16,patches);
}
void main(){
  float d=offset.x/energy.w,age=energy.z;
  float h,air,film=0.,face=0.,chop=0.;
  if(source<2){
    // The ridge peels off the hull with a tight tip over a longer back.
    // Let that tip spread into the shoulder as the wave travels out.
    float young=(1.-smoothstep(.18,2.1,age))*smoothstep(2.5,4.5,energy.w/wakeStep);
    float shoulder=bell(d*(d>0.?1.48+.2*young:.76));
    float crest=mix(shoulder,bell(d*3.1),.29*young);
    float rebound=.29*bell(d+3.5)*smoothstep(-4.7,-4.,d);
    h=crest-.13*bell((d-1.45)*1.6)-.6*bell((d+1.95)*.92)+rebound;
    // Integrate the lip and clean face over a texel. Otherwise the thin
    // strip of air switches on and off as it travels between samples.
    float tongue=d-mix(.16,.42,smoothstep(.08,.7,age))*(noise(place*3.1)-.38);
    float edge=length(vec2(.13,wakeStep/energy.w));
    float lip=(1.-smoothstep(.07-edge,.07+edge,tongue))*exp(1.7*min(0.,d));
    float spill=spilling(age)*exp(-age*phase.y*.7);
    air=2.3*lip*spill;
    // Drive the chop with a broader band behind the crest. The sharp
    // foam edge would jerk the surface sideways as it passes a point.
    chop=spill*bell((d+.66)*1.22);
    // Integrate deposition along the normal to this moving front. For
    // any fixed water parcel, passage stays constant as age increases.
    // Unlike storing rendered frames this also works after a seek.
    float distanceRun=phase.x*age+offset.x;
    float passage=max(0.,distanceRun)/max(.001,phase.x);
    float elapsed=max(0.,age-passage);
    float swept=smoothstep(-.23,.24,distanceRun)*(1.-smoothstep(-.7,-.05,d));
    film=.72*exp(-phase.y*.7*passage)*spilling(passage)*swept*remaining(elapsed);
    face=smoothstep(.11-edge,.11+edge,tongue)*(1.-smoothstep(1.,2.1,tongue));
    face*=smoothstep(.1,.6,age)*(1.-smoothstep(4.,9.,age));
  }else if(source==2){
    float across=.5*sq(offset.x)/max(.65,phase.y);
    float along=offset.y*(.65+.08*age);
    h=bell(d)*cos(phase.x*(along-phase.y+across));
    air=0.;
  }else{
    // A depression just off the transom and a rising turbulent boil.
    h=bell(d)*(-1.37+2.28*smoothstep(.05,.49,age));
    float jet=bell(.89*d);
    if(source==3)jet*=mix(1.,1.-smoothstep(-.3,.02,offset.x*phase.y-phase.x),smoothstep(.05,.4,age));
    float broken=exp(-age*.94);
    air=jet*broken*exp(-age*.28);
    chop=air;
    film=jet*(1.-broken)*remaining(age);
  }
  float along=bell(offset.y);
  vec2 wave=vec2(h,air)*energy.xy*along;
  frag=vec4(wave,wave.x*smoothstep(.8,1.6,age),film*energy.y*along);
  front=vec2(share*face,energy.y*chop*smoothstep(0.,.36,age))*along;
}
`,
'sailing': String.raw`layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 material;
layout(location=3) in float radius; // of a tube, or 0
out vec3 pWorld;
out vec3 normalWorld;
out vec4 pigment;
out vec3 local;
out float cover; // how much of its drawn width a thin tube really fills
uniform float mirrorBoat;
vec3 orient(vec3 p,float trim,float list){
  p.xy=turn(list)*p.xy;
  p.yz=turn(trim)*p.yz;
  p.xz=turn(yacht.z)*p.xz;
  return p;
}
void main(){
  vec4 motion=texelFetch(hullPose,ivec2(0,0),0);
  float heave=motion.x,trim=motion.y,list=motion.z;
  vec3 p=position,n=normal;
  pigment=material;
  if(pigment.w>=16.){
    pigment.w-=16.;
    mat2 steering=turn(clamp(-.5*motion.w,-.46,.46));
    vec2 pivot=vec2(0.,-3.67);
    p.xz=pivot+steering*(p.xz-pivot);
    n.xz=steering*n.xz;
  }
  if(material.w==2.){
    float flap=.022*sin(p.y*4.1-clock*4.6+p.z)*sin(clock*1.4+p.y);
    p.x+=flap*smoothstep(.3,1.5,abs(p.z-.7));
  }
  local=p;
  cover=1.;

  pWorld=orient(p,trim,list)+vec3(yacht.x,heave,yacht.y);
  normalWorld=orient(n,trim,list);
  vec3 pos=pWorld;
  if(mirrorBoat>1.5){gl_Position=vec4(solarProject(pWorld),1.);return;}
  if(mirrorBoat>.5)pos.y=-pos.y;
  pos-=vec3(boat.x,height,boat.y);
  gl_Position=projectView(pos);
  if(radius>0.&&mirrorBoat<.5){
    // A wire thinner than a pixel would show as dashes. Draw it a pixel wide and let as much
    // of the picture behind it through as it is too wide.
    float needed=.6*gl_Position.w*540./(focal*size.y);
    if(needed>radius){
      cover=radius/needed;
      gl_Position=projectView(pos-normalWorld*(needed-radius)); // The normals of tubes point inward.
    }
  }
}
`,
'sea': String.raw`// Which triangle of the sea each pixel shows. Most triangles cover only a few pixels, and a
// GPU shades whole 2x2 blocks for each one, so shading while drawing them would run
// water.glsl several times per pixel. Draw only their numbers here and shade once after.
// One strip per row of the mesh, two triangles per cell.
#ifdef SEA_VERTEX
uniform sampler2DArray corners;
uniform ivec2 grid;
flat out uint number;
#ifdef OPEN_HULL
out vec3 local;
#endif
void main(){
  ivec2 at=ivec2(gl_VertexID>>1,gl_InstanceID+(gl_VertexID&1));
  vec3 v=texelFetch(corners,ivec3(at,0),0).xyz;
  gl_Position=projectView(v);
#ifdef OPEN_HULL
  local=skiffLocal(v);
#endif
  // LEADING is the place of the flat vertex in each triangle: 0 the first, 2 the last.
  number=uint(gl_InstanceID*2*grid.x+gl_VertexID-LEADING+1);
}
#else
flat in uint number;
out uvec4 frag;
#ifdef OPEN_HULL
in vec3 local;
// Cut through the thickness of the flared side. A constant breadth
// leaves a sliver of sea inside the liner when the boat rolls.
bool inSkiff(){
  if(abs(local.x)>.91||local.y<-.06||abs(local.z)>=-texelFetch(skiffShape,ivec2(0),0).x)return false;
  vec3 shape=skiffAt(local.z);
  float h=local.y-shape.y;
  float width=shape.x*(.83+.102*smoothstep(.02,.34,h));
  return h>.02&&abs(local.x)<width;
}
#endif
void main(){
#ifdef OPEN_HULL
  if(inSkiff())discard;
#endif
  frag=uvec4(number);
}
#endif
`,
'skiff': String.raw`uniform sampler2D skiffShape;
vec3 skiffLocal(vec3 v){
  // Invert sailing.glsl, including the roll and trim on the crossing.
  vec3 motion=texelFetch(hullPose,ivec2(0,0),0).xyz;
  vec3 local=v+vec3(boat.x-yacht.x,height-motion.x,boat.y-yacht.y);
  local.xz=turn(-yacht.z)*local.xz;
  local.yz=turn(-motion.y)*local.yz;
  local.xy=turn(-motion.z)*local.xy;
  return local;
}
// Half breadth, chine height and gunwale height at this point along
// the loft. The stations are spaced by cosine, the panels are straight.
vec3 skiffAt(float z){
  int last=textureSize(skiffShape,0).x-1;
  float bow=texelFetch(skiffShape,ivec2(last,0),0).x;
  float u=acos(clamp(-z/bow,-1.,1.))/PI;
  int i=min(int(u*float(last)),last-1);
  vec4 a=texelFetch(skiffShape,ivec2(i,0),0),b=texelFetch(skiffShape,ivec2(i+1,0),0);
  return mix(a.yzw,b.yzw,sat((z-a.x)/(b.x-a.x)));
}
`,
'sky-air': String.raw`// The clear atmosphere: air, aerosol and ozone round a spherical Earth.
// Each stage fills one small table; they rerun only when the air or sun changes.
in vec2 uv;
uniform sampler2D passA,passB,multiA,multiB;
uniform float albedo; // of the sea
Spectrum outA(vec3 n){return Spectrum(n.x*rayleigh[0]+n.y*hazeOut[0]+n.z*ozone[0],n.x*rayleigh[1]+n.y*hazeOut[1]+n.z*ozone[1]);}
// Share of sunlight that arrives at height h, per wavelength.
Spectrum arriving(float h,float mu){
  vec2 q=lightUV(h,mu,vec2(256.,64.));
  float up=sunUp(h,mu);
  return Spectrum(textureLod(passA,q,0.)*up,textureLod(passB,q,0.)*up);
}
Spectrum multiple(float h,float mu){
  vec2 q=texel(vec2(.5+.5*sign(mu)*sqrt(abs(mu)),sqrt(clamp(h/TOP,0.,1.))),vec2(48.,32.));
  return Spectrum(textureLod(multiA,q,0.),textureLod(multiB,q,0.));
}
#ifdef PASS
// What is left of a beam between height h and space.
layout(location=0) out vec4 a;
layout(location=1) out vec4 b;
void main(){
  vec2 u=(uv*vec2(256.,64.)-.5)/vec2(255.,63.);
  float rho=u.y*EDGE,r=max(sqrt(rho*rho+R0*R0),R0+.0005),h=r-R0;
  float least=TOP-h,d=least+u.x*(rho+EDGE-least);
  float mu=d<1e-4?1.:clamp((EDGE*EDGE-rho*rho-d*d)/(2.*r*d),-1.,1.);
  Spectrum t=Spectrum(vec4(0.),vec4(0.));
  for(int i=0;i<80;i++){
    float x=(float(i)+.5)/80.,s=d*x*x;
    Spectrum o=outA(density(sqrt(r*r+s*s+2.*r*mu*s)-R0));
    t.a+=o.a*2.*x*d/80.;t.b+=o.b*2.*x*d/80.;
  }
  a=exp(-t.a);b=exp(-t.b);
}
#endif
#ifdef SUNLIGHT
out vec4 frag;
void main(){frag=vec4(rgbOf(Spectrum(textureLod(passA,uv,0.),textureLod(passB,uv,0.))),1.);}
#endif
#ifdef MULTI
// Light scattered twice or more, assumed even in direction (Hillaire 2020).
layout(location=0) out vec4 a;
layout(location=1) out vec4 b;
void main(){
  vec2 u=(uv*vec2(48.,32.)-.5)/vec2(47.,31.);
  float m=2.*u.x-1.,mu=sign(m)*m*m,h=max(.0005,u.y*u.y*TOP),r=R0+h;
  vec3 s=vec3(sqrt(1.-mu*mu),mu,0.);
  Spectrum second=Spectrum(vec4(0.),vec4(0.)),again=second;
  for(int k=0;k<64;k++){
    float y=1.-(2.*float(k)+1.)/64.,p=float(k)*2.39996323;
    vec3 d=vec3(sqrt(1.-y*y)*cos(p),y,sqrt(1.-y*y)*sin(p));
    float sea=toSea(r,d.y),L=sea>=0.?sea:leave(r,d.y,R0+TOP);
    vec4 ta=vec4(1.),tb=vec4(1.);
    for(int i=0;i<24;i++){
      float x=(float(i)+.5)/24.,t=L*x*x,dt=2.*x*L/24.;
      float rr=sqrt(r*r+t*t+2.*r*d.y*t);
      vec3 n=density(rr-R0);
      Spectrum o=outA(n),lit=arriving(rr-R0,(r*mu+t*dot(d,s))/rr);
      vec4 sa=n.x*rayleigh[0]+n.y*hazeSca[0],sb=n.x*rayleigh[1]+n.y*hazeSca[1];
      vec4 wa=ta*(1.-exp(-o.a*dt))/max(o.a,1e-7),wb=tb*(1.-exp(-o.b*dt))/max(o.b,1e-7);
      second.a+=wa*sa*lit.a/(4.*PI);second.b+=wb*sb*lit.b/(4.*PI);
      again.a+=wa*sa;again.b+=wb*sb;
      ta*=exp(-o.a*dt);tb*=exp(-o.b*dt);
    }
    if(sea>=0.){
      float mg=(r*mu+L*dot(d,s))/R0;
      Spectrum lit=arriving(.0005,mg);
      second.a+=ta*lit.a*max(mg,0.)*albedo/PI;second.b+=tb*lit.b*max(mg,0.)*albedo/PI;
    }
  }
  a=second.a/64./max(1.-again.a/64.,.05);
  b=second.b/64./max(1.-again.b/64.,.05);
}
#endif
#if defined(VIEW)||defined(DEPTH)
layout(location=0) out vec4 air;
layout(location=1) out vec4 haze;
uniform float slice;
void main(){
  float e,far=0.;
#ifdef VIEW
  vec2 u=(uv*vec2(128.,160.)-.5)/vec2(127.,159.);
  e=u.y*u.y*(.5*PI+dip())-dip()+2e-5;
  const int N=48;
#else
  vec2 u=(uv*vec2(48.,96.)-.5)/vec2(47.,95.);
  float m=2.*u.y-1.;
  e=clamp(sign(m)*m*m*.5*PI-dip(),-.5*PI,.5*PI);
  far=REACH*sq(slice/31.);
  const int N=28;
#endif
  float w=u.x*u.x*PI,elevation=asin(clamp(sun.y,-1.,1.));
  float mu=sin(e),c=mu*sun.y+cos(e)*cos(elevation)*cos(w),r=R0+max(eye,.0005);
  float sea=toSea(r,mu),L=sea>=0.?sea:leave(r,mu,R0+TOP);
#ifdef VIEW
  if(e>-dip())L=leave(r,mu,R0+TOP);
#else
  L=min(L,far);
#endif
  float ray=3./(16.*PI)*(1.+c*c);
  Spectrum clear=Spectrum(vec4(0.),vec4(0.)),dust=clear;
  vec4 ta=vec4(1.),tb=vec4(1.);
  for(int i=0;i<N;i++){
    float x=(float(i)+.5)/float(N),t=L*x*x,dt=2.*x*L/float(N);
    float rr=sqrt(r*r+t*t+2.*r*mu*t),h=rr-R0,ms=(r*sun.y+t*c)/rr;
    vec3 n=density(h);
    Spectrum o=outA(n),lit=arriving(h,ms),more=multiple(h,ms);
    vec4 wa=ta*(1.-exp(-o.a*dt))/max(o.a,1e-7),wb=tb*(1.-exp(-o.b*dt))/max(o.b,1e-7);
    clear.a+=wa*(n.x*rayleigh[0]*(lit.a*ray+more.a)+n.y*hazeSca[0]*more.a);
    clear.b+=wb*(n.x*rayleigh[1]*(lit.b*ray+more.b)+n.y*hazeSca[1]*more.b);
    dust.a+=wa*n.y*hazeSca[0]*lit.a;dust.b+=wb*n.y*hazeSca[1]*lit.b;
    ta*=exp(-o.a*dt);tb*=exp(-o.b*dt);
  }
  air=vec4(max(rgbOf(clear),0.),1.);
  haze=vec4(max(rgbOf(dust),0.),1.);
}
#endif
#ifdef REACHED
out vec4 frag;
void main(){
  vec2 u=(uv*vec2(64.,96.)-.5)/vec2(63.,95.);
  float m=2.*u.y-1.,e=clamp(sign(m)*m*m*.5*PI-dip(),-.5*PI,.5*PI),mu=sin(e),r=R0+max(eye,.0005);
  float sea=toSea(r,mu),L=min(sea>=0.?sea:leave(r,mu,R0+TOP),REACH*u.x*u.x);
  Spectrum t=Spectrum(vec4(0.),vec4(0.));
  for(int i=0;i<32;i++){
    float s=L*(float(i)+.5)/32.;
    Spectrum o=outA(density(sqrt(r*r+s*s+2.*r*mu*s)-R0));
    t.a+=o.a*L/32.;t.b+=o.b*L/32.;
  }
  frag=vec4(clamp(rgbOf(Spectrum(exp(-t.a),exp(-t.b)))/rgbOf(Spectrum(vec4(1.),vec4(1.))),0.,1.),1.);
}
#endif
#ifdef AMBIENT
// Cosine-weighted mean radiance of the clear sky, and what the sea returns of it and the sun.
out vec4 frag;
void main(){
  vec3 s=vec3(0.);
  for(int i=0;i<96;i++){
    float q=(float(i)+.5)/96.,p=float(i)*2.39996323;
    s+=clearSky(vec3(sqrt(q)*cos(p),sqrt(1.-q),sqrt(q)*sin(p)))/96.;
  }
  if(gl_FragCoord.x>1.)s=albedo*(s+sunlight(.0005,sun.y)*max(sun.y,0.)/PI);
  frag=vec4(s,1.);
}
#endif
`,
'sky-cloud': String.raw`// The cloud layers. Ice and the middle sheet are thin and met at one point;
// the low clouds have depth and are marched through.
uniform sampler2D weather,iceMap,dryMap;
uniform highp sampler3D billows;
uniform float clock;
// --- ice, near 9 km ---
uniform float iceHeight,iceDepth,iceVeil,iceCover,icePatch,iceHeading,iceContrast,iceForward,iceHalo,iceTile,iceFine;
uniform vec2 iceShift,iceDrift; // Drift: how far the wind has carried a layer by now, km
uniform vec4 trailLine[4];   // contrails: two ends on the map, km
uniform vec3 trailShape[4];  // width in km, optical depth, raggedness
// --- the middle sheet ---
uniform float sheetHeight,sheetDepth,sheetVary,sheetSize,sheetBreak;
uniform vec2 sheetShift,sheetDrift;
// --- low clouds ---
uniform float lowBase,lowThick,lowCover,lowPatch,lowPatchSize,lowCell,lowSoft,lowDense,lowTower,lowFray,lowBillow;
uniform vec2 lowShift,lowWind,lowDrift;
uniform float lowReach; // how far the deck stretches, km
uniform float edgeAt,edgeBearing,edgeWave; // where the deck ends, km from the eye
// How much diffuse light a cloud of this optical depth lets through (two-stream).
float diffused(float tau){return 1./(1.+.115*tau);}
float iceAmount(vec2 at,float blur){
  vec2 q=turn(-iceHeading)*(at-iceShift-iceDrift);
  float lod=max(0.,log2(max(blur,1e-4)*2048./iceTile));
  vec4 a=textureLod(iceMap,q/iceTile,lod);
  // Turbulence curls the threads (the curl noise of Schneider and Vos).
  float e=.004;vec2 s=q/(iceTile*.21);float sl=max(0.,lod+2.25-1.);
  float n0=textureLod(weather,s,sl).b,nx=textureLod(weather,s+vec2(e,0.),sl).b,ny=textureLod(weather,s+vec2(0.,e),sl).b;
  q+=vec2(ny-n0,n0-nx)/e*iceTile*.0011*iceFine;
  // The same trails at smaller sizes thread through the large ones.
  vec4 b=textureLod(iceMap,turn(.23)*q/(iceTile*.37)+.37,lod+1.43);
  vec4 c=textureLod(iceMap,turn(-.17)*q/(iceTile*.141)+.71,lod+2.83);
  float broad=textureLod(weather,q/(iceTile*1.7)+.19,max(0.,lod-1.)).r;
  float some=smoothstep(1.-iceCover-icePatch*.5,1.-iceCover+icePatch*.5+.05,broad);
  float strand=a.r+.8*a.g,small=b.r+.8*b.g,fine=c.r+.8*c.g;
  strand=mix(strand,(.62*strand+.3*small)*(.55+.55*small+.4*fine),iceFine);
  // Finest of all: threads a few tens of metres wide, seen only well overhead.
  vec4 f=textureLod(iceMap,turn(.11)*q/(iceTile*.052)+.13,lod+4.27);
  strand*=mix(1.,.45+1.5*(f.r+.8*f.g),.6*iceFine);
  strand=pow(max(strand,0.)*1.6,iceContrast);
  float tau=iceDepth*strand*some+iceVeil*(.3+a.b*(.5+broad))*(.4+mix(1.1,.9*small+.9*fine,iceFine));
  for(int i=0;i<4;i++){
    if(trailShape[i].y<=0.)continue;
    vec4 l=trailLine[i]+vec4(iceDrift,iceDrift);
    vec2 d=l.zw-l.xy,p=at-l.xy;
    float len=length(d);d/=len;
    float along=dot(p,d),off=p.x*d.y-p.y*d.x;
    if(along<-2.||along>len+2.)continue;
    float rag=trailShape[i].z;
    // Read at the size of a pixel on the layer, so far trails do not break into combs.
    float puff=textureLod(weather,vec2(along*.11,float(i)*.37+.1),max(0.,log2(blur*.11*1024.))).a,puff2=textureLod(weather,vec2(along*.031,off*.03+float(i)*.21),max(0.,log2(blur*.031*1024.))).b;
    off+=rag*trailShape[i].x*2.*(puff2-.5);
    float w=trailShape[i].x*(1.+rag*(puff-.5));
    w=sqrt(w*w+blur*blur);
    tau+=trailShape[i].y*trailShape[i].x/w*exp(-sq(off/w))*(1.-.75*rag*(1.-puff))*smoothstep(0.,1.2,along)*smoothstep(0.,1.2,len-along);
  }
  return max(tau,0.);
}
// Ice crystals throw most light forward, more in a ring 22 degrees out.
float icePhase(float c){
  float a=acos(clamp(c,-1.,1.))*57.29578;
  float ring=exp(-sq((a-23.)/(a<23.?.9:4.5)))/(4.*PI);
  return .42*hg(iceForward,c)+.40*hg(.62,c)+.18/(4.*PI)+iceHalo*ring;
}
float sheetAmount(vec2 at,float blur){
  if(sheetDepth<=0.)return 0.;
  vec2 q=at-sheetShift-sheetDrift;
  float lod=max(0.,log2(max(blur,1e-4)*1024./(sheetSize*6.)));
  float a=textureLod(weather,q/(sheetSize*6.),lod).r,b=textureLod(weather,turn(.7)*q/(sheetSize*2.3)+.4,lod+1.4).a;
  float c=textureLod(weather,turn(1.9)*q/(sheetSize*3.7),lod+.7).b;
  float n=.5*a+.25*b+.25*c;
  float tau=sheetDepth*exp(sheetVary*(n-.5)*4.);
  if(sheetBreak<=0.)return tau;
  // Where it breaks up it thins out into rags first. A small part of the full depth already
  // hides the sky, so let the light that comes through change evenly instead of the depth.
  float rag=textureLod(weather,turn(.4)*q/(sheetSize*.83)+.17,lod+2.86).a;
  n+=.16*(rag-.5)*sat(sheetBreak*3.);
  float cover=smoothstep(sheetBreak-.15,sheetBreak+.15,n+.12);
  float body=smoothstep(sheetBreak-.1,sheetBreak-.1+.5*sat(sheetBreak*3.),n+.12);
  return -log(1.-cover*(1.-exp(-min(tau,3.))))+max(0.,tau-3.)*body*body;
}
// Sunlight and skylight under the sheet, as shares of what reaches it.
float sheetDirect(){return sheetDepth>0.?mix(1.,exp(-sheetDepth/max(sun.y,.05)),1.-sat(sheetBreak*1.6)):1.;}
vec3 sheetGlow(){ // mean radiance of its lower side
  float mu=max(sun.y,.02);
  return (sunlight(sheetHeight,sun.y)*mu/PI+skyMean())*diffused(sheetDepth)*.86;
}
// --- low clouds: how much water is at a point ---
const float CELLS=16.; // convection cells across one tile of cloudscape
uniform highp sampler3D modelMap,sdfMap,glowMap;
uniform sampler2D moistureMap;
uniform vec2 moistureFrame; // span in km and wind time relative to the map
uniform float lowStreets;
uniform vec2 lowHome; // the place on the tile where the scene was set
// World position relative to the origin of the moving weather map, in km.
vec2 cloudFrame(vec2 at){
  return at-lowShift-lowHome*(CELLS*lowCell)-lowWind*moistureFrame.y;
}
// One tile of cloudscape would repeat across the sky. Away from the start, the sky is laid
// out in patches, each with the tile moved somewhere else. Where patches meet, both wear
// thin and whatever is left of either shows, so there is no seam. This only removes cloud
// from each copy, which keeps the distances safe.
struct Patches{vec2 at[3];vec3 worn,angle;}; // angle: how far each patch is turned
Patches patchesAt(vec2 at){
  vec2 q=(at-lowShift-lowDrift)/(CELLS*lowCell);
  Patches P;
  vec2 k=mat2(1.,0.,-.57735027,1.15470054)*((q-lowHome)/1.15);
  vec2 cell=floor(k),f=k-cell;
  float rest=1.-f.x-f.y,side=rest>0.?0.:1.;
  vec3 w=rest>0.?vec3(rest,f.y,f.x):vec3(-rest,1.-f.x,1.-f.y);
  vec2 c[3]=vec2[3](cell+side,cell+(rest>0.?vec2(0.,1.):vec2(0.,1.)),cell+vec2(1.,0.));
  for(int i=0;i<3;i++){
    vec2 middle=c[i];
    middle=vec2(middle.x+.5*middle.y,.8660254*middle.y)*1.15;
    vec2 move=fract(sin(vec2(dot(c[i],vec2(127.1,311.7)),dot(c[i],vec2(269.5,183.3))))*43758.5453);
    // A translation alone repeats the same groups at the same bearing.
    // Rigid rotations preserve the precomputed distances to the cloud.
    bool home=length(middle)<.9;
    P.angle[i]=home?0.:6.2831853*fract(move.x+move.y);
    P.at[i]=home?q:(lowStreets>0.?turn(P.angle[i])*(q-middle):q)+move;
  }
  P.worn=clamp((max(w.x,max(w.y,w.z))-w)*3.2,0.,1.);
  return P;
}
// The same patches a short way on, in km. Within a small part of a cell their wear
// barely changes, so they only have to move.
Patches nudged(Patches P,vec2 by){
  by/=CELLS*lowCell;
  for(int i=0;i<3;i++)P.at[i]+=lowStreets>0.?turn(P.angle[i])*by:by;
  return P;
}
// The model at a point: how deep in cloud, and wisp or billow.
vec2 modelAt(Patches P,float h,float lod){
  vec2 best=vec2(0.);
  for(int i=0;i<3;i++){
    if(P.worn[i]>=1.)continue;
    vec2 m=textureLod(modelMap,vec3(P.at[i],h),lod).rg;
    m.x-=P.worn[i];
    if(m.x>best.x)best=m;
  }
  return best;
}
float clearAt(Patches P,float h){
  float d=.12*CELLS; // a new patch may begin this far on
  for(int i=0;i<3;i++)if(P.worn[i]<1.)d=min(d,textureLod(sdfMap,vec3(P.at[i],h),0.).r);
  return d;
}
vec4 glowAt(Patches P,float h){
  vec4 s=vec4(0.);float n=0.;
  for(int i=0;i<3;i++)if(P.worn[i]<1.){float w=sq(1.-P.worn[i]);s+=w*textureLod(glowMap,vec3(P.at[i],h),0.);n+=w;}
  return s/n;
}
uniform float lowLife,lowWisp;
// Broad dry air wears clouds away. This is not part of the tile, so it hides the repeats
// and can end the deck anywhere. It only ever removes, which keeps the distances safe.
float dryness(vec2 at){
  vec2 q=at-lowShift-lowDrift,r=q;
  if(lowStreets>0.){
    // Let broad airflow bend smaller convection cells in the wind frame.
    vec2 flow=textureLod(dryMap,turn(.41)*q/393.+.48,0.).rg-.5;
    r+=smoothstep(18.,38.,length(q))*flow*17.*lowStreets;
  }
  float broad=textureLod(dryMap,r/(lowPatchSize*4.),0.).r;
  float lumps=textureLod(dryMap,turn(1.2)*r/(lowCell*13.)+.3,0.).g;
  float dry=lowPatch*1.5*sat((1.-lowCover-broad)*2.4+.45)+.22*sat(1.25-lowCover)*(1.-lumps);
  if(lowStreets>0.){
    float bands=textureLod(dryMap,turn(-.52)*r/vec2(171.,82.)+.42,0.).r;
    dry+=lowStreets*smoothstep(6.,33.,length(q))*(.64-.72*bands);
  }
  // A host can place weather in the same frame as the cloud columns.
  // Only erode existing cells, preserving their distance bounds.
  if(moistureFrame.x>0.){
    vec2 uv=cloudFrame(at)/moistureFrame.x;
    float fade=1.-smoothstep(.45,.5,max(abs(uv.x),abs(uv.y)));
    float amount=textureLod(moistureMap,uv+.5,0.).r;
    dry=max(0.,dry+fade*(128./255.-amount)*2.7);
  }
  if(edgeAt<900.){
    vec2 n=vec2(sin(edgeBearing),cos(edgeBearing));
    float past=dot(at,n)-edgeAt+edgeWave*((broad-.5)*2.+.55*(lumps-.5));
    dry+=1.3*smoothstep(-.5*edgeWave,.65*edgeWave+.05,past);
  }
  if(lowReach<900.)dry+=1.3*smoothstep(lowReach*.85,lowReach*1.1,length(at)+(broad-.5)*lowReach*.25+(lumps-.5)*lowReach*.12);
  return dry;
}
float erode(float x,float n){return sat((x-n)/(1.-n));}
// Droplets grow as air climbs, so a cloud is thin at its base and dense near its top.
float thicker(float h){return .45+.75*sat(h*1.6);}
// Water without the fine detail, as a share of the full density.
float bulk(vec2 m,float h){
  float x=erode(m.x,.30*lowFray);
  return (1.-exp(-3.2*x))*thicker(h);
}
float lowBulk(vec2 at,float h,float lod){
  if(h<=0.||h>=1.)return 0.;
  vec2 m=modelAt(patchesAt(at),h,lod);
  if(m.x<=0.)return 0.;
  m.x-=dryness(at);
  return m.x>0.?bulk(m,h):0.;
}
float inside; // depth in the cloud at the last point asked about, 0 at its skin
// The model fixes the outline to some tens of metres. Noise eats into it from
// there down to a metre or so: webs of vapour where the cloud mixes with dry
// air, round billows where it is still growing (the up-rez step of Nubis Cubed).
float sampleDensity(Patches patches,vec2 at,float h,float foot,float dry){
  inside=0.;
  if(h<=0.||h>=1.)return 0.;
  vec2 m=modelAt(patches,h,clamp(log2(foot*512./(CELLS*lowCell)),0.,3.));
  m.x-=dry;
  if(m.x<=0.)return 0.;
  inside=m.x;
  // Detail drifts with the cloud and boils slowly up through it.
  vec3 q=vec3(at-lowShift-lowDrift,h*lowThick-.0009*clock)/(lowBillow*.5);
  // The warp must travel with the model too. 'at' alone is eye-relative.
  q.xy+=.9*(textureLod(weather,(at-lowShift-lowDrift)/(lowBillow*9.),2.).rb-.5);
  float lod=log2(foot*128./(lowBillow*.5));
  vec4 a=textureLod(billows,q,max(0.,lod));
  vec4 b=textureLod(billows,q*3.17+a.a*.06,max(0.,lod+1.66));
  float web=mix(.55*a.r+.45*b.r,.4*a.g+.6*b.g,m.x);
  float swell=1.-(.38*a.b+.30*a.a+.32*b.b);
  // Folding the finest noise over itself doubles its frequency twice for free.
  float close=sat(1.-foot*90./lowBillow);
  web=mix(web,1.-pow(abs(abs(b.g*2.-1.)*2.-1.),4.),.10*close);
  swell=mix(swell,pow(abs(abs(b.a*2.-1.)*2.-1.),2.),.08*close);
  float n=lowFray*mix(web*.80,swell*.95,sat(m.y-lowWisp));
  float x=erode(m.x,min(n,.96));
  return (1.-exp(-mix(16.,3.,sat(lowSoft))*x))*thicker(h);
}
float lowDensity(vec2 at,float h,float foot,float dry){
  return sampleDensity(patchesAt(at),at,h,foot,dry);
}
// How a cloud throws sunlight on, for light that has met one droplet.
float dropPhase(float c){return .55*hg(.86,c)+.30*hg(.5,c)+.15*hg(-.25,c);}
// What the light inside a cloud depends on. Call this right after sampleDensity at the same
// point. The path tracer in offline/ calls it too, so the network learns from these very numbers.
struct Setting{float front;vec4 a,b;}; // front: optical depth toward the sun
Setting settingAt(Patches patches,vec2 here,float h,float foot,float dry,float rho,float left,float c){
  float deep=inside;
  // The nearest stretch toward the sun with every detail, the rest from the voxels.
  float near=min(.09*lowCell,.35*lowThick),up=near*sun.y/lowThick,tau=near*rho*lowDense;
  float wet=1.-sat(dryness(here+sun.xz*lowCell*.8));
  vec4 far=glowAt(nudged(patches,sun.xz*near),h+up),g=glowAt(patches,h)*(1.-dry);
  // Deep in shade, or behind nearly opaque cloud, the detail would not be seen.
  if(far.x*wet<4.&&left>.12){
    tau=0.;
    for(int j=0;j<2;j++){
      float x=j==0?.18:.62,w=j==0?.36:.64;
      vec2 by=sun.xz*near*x;
      tau+=w*near*lowDense*sampleDensity(nudged(patches,by),here+by,h+up*x,foot+near*.10,dry);
    }
  }
  Setting s;
  s.front=tau+far.x*wet;
  // Depths toward the sun, twice, then away from it, up and down; how far inside the skin;
  // the angle between the line of sight and the sun; and how high the sun stands.
  s.a=1./(1.+vec4(1.,.15,.15,.15)*vec4(s.front,s.front,g.w,g.y));
  s.b=vec4(1./(1.+.15*g.z),deep,sqrt(max(0.,.5-.5*c)),sun.y);
  return s;
}
#ifdef USE_SHADOW
// The low clouds along sunbeams, stored where each beam leaves the cloud base: optical depth,
// and the share of light that gets through. Blurring depth would let one thick cloud darken the
// gaps around it, so anything that needs light over a wide area must average the light.
uniform sampler2D shadowMap;
uniform vec2 shadowDrift;
const float SHADE=80.;
vec2 shadowAt(vec2 at,float blur){
  vec2 u=(at-shadowDrift)/(2.*SHADE)+.5;
  float edge=max(abs(u.x-.5),abs(u.y-.5));
  float lod=log2(max(1.,blur*768./(2.*SHADE)));
  return textureLod(shadowMap,edge<.5?u:vec2(.5),edge<.5?lod:8.).rg;
}
// Share of light that still reaches the air under the sheet. In the open the air scatters the
// beam and the light of the whole sky; under the sheet it has the sheet's own glow.
float underSheet(){
  if(sheetDepth<=0.)return 1.;
  float open=dot(sunlight(0.,sun.y)/(4.*PI)+.5*skyMean()+.5*seaMean(),vec3(.2126,.7152,.0722));
  float glow=.5*dot(sheetGlow(),vec3(.2126,.7152,.0722));
  return min(1.,sheetDirect()+max(1.5*diffused(sheetDepth)*max(sun.y,.05),glow/max(open,1.e-9)));
}
// The same at any point: direct beam plus what the cloud spreads.
float lit(vec3 p,float h,float blur,float under){
  float v=h<sheetHeight?under:1.;
  // Clouds over the sheet cast no shadows under it.
  if(lowCover>0.&&h<lowBase+.5*lowThick&&!(sheetDepth>0.&&h<sheetHeight&&lowBase>sheetHeight)){
    float t=max(0.,lowBase-h)/max(sun.y,.03);
    vec2 s=shadowAt(p.xz+sun.xz*t,blur);
    // With a low sun the light under a sheet comes from all of it, and reaches in from the sides.
    float around=sheetDepth>0.?(1.-.6*sat(lowCover))*(1.-smoothstep(.15,.6,sun.y)):0.;
    v*=s.y+(1.-s.y)*min(1.,max(.12,around)+1.5*diffused(s.x)*max(sun.y,.05));
  }
  return v;
}
#endif
`,
'sky-common': String.raw`// Shared by every stage of the sky. Distances are in kilometres, radiance in
// kcd/m2 as linear BT.709, y is up and azimuth runs from +z toward +x.
const float PI=3.14159265,R0=6371.,TOP=80.,REACH=260.;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
uniform vec3 sun;          // direction toward the sun
uniform float eye;         // height of the eye
uniform float hazeHeight;  // scale height of the aerosol
// Eight wavelengths from 400 to 700 nm travel as two vec4.
struct Spectrum{vec4 a,b;};
uniform vec4 rayleigh[2],hazeOut[2],hazeSca[2],ozone[2];
uniform vec3 toRGB[8];     // sunlight times the CIE observer, per wavelength
vec3 rgbOf(Spectrum s){
  return s.a.x*toRGB[0]+s.a.y*toRGB[1]+s.a.z*toRGB[2]+s.a.w*toRGB[3]
        +s.b.x*toRGB[4]+s.b.y*toRGB[5]+s.b.z*toRGB[6]+s.b.w*toRGB[7];
}
// Height above the sea after going s along a ray that starts at height h.
float climb(float h,float mu,float s){return h+s*mu+s*s*(1.-mu*mu)/(2.*(R0+h+s*mu));}
vec3 density(float h){
  h=max(h,0.);
  return vec3(exp(-h/8.),exp(-h/hazeHeight),max(0.,1.-abs(h-25.)/15.));
}
// Distance from radius r along a direction to the sphere of radius R, far side.
// Written with R*R-r*r factored: subtracting the squares loses metres in 32 bits.
float leave(float r,float mu,float R){
  float gap=(R-r)*(R+r),q=sqrt(max(r*r*mu*mu+gap,0.));
  return mu>0.?gap/(r*mu+q):q-r*mu;
}
// Distance to the sea, or -1 for a ray that misses it.
float toSea(float r,float mu){
  float gap=(r-R0)*(r+R0),d=r*r*mu*mu-gap;
  return mu<0.&&d>0.?gap/(-r*mu+sqrt(d)):-1.;
}
float horizonMu(float r){return -sqrt(max(0.,1.-sq(R0/r)));}
// Table coordinates that keep detail where the light changes fastest.
vec2 texel(vec2 u,vec2 n){return (.5+clamp(u,0.,1.)*(n-1.))/n;}
const float EDGE=1012.75; // sqrt((R0+TOP)^2-R0^2)
vec2 lightUV(float h,float mu,vec2 n){
  float r=R0+max(h,.0005),rho=sqrt(r*r-R0*R0);
  mu=max(mu,horizonMu(r));
  float d=leave(r,mu,R0+TOP),least=TOP-h,most=rho+EDGE;
  return texel(vec2((d-least)/(most-least),rho/EDGE),n);
}
// Part of the sun's disc above the horizon seen from height h.
float sunUp(float h,float mu){
  float m=horizonMu(R0+max(h,.0005));
  return smoothstep(-.0047,.0047,mu-m);
}
uniform sampler2D sunTable;
uniform float boost;
// Illuminance of the sun at height h on a surface facing it, klx.
vec3 sunlight(float h,float mu){
  return boost*textureLod(sunTable,lightUV(h,mu,vec2(256.,64.)),0.).rgb*sunUp(h,mu);
}
// Directions: azimuth away from the sun, elevation above the visible horizon.
float dip(){return acos(R0/(R0+max(eye,.0002)));}
float awayFromSun(vec3 d){
  float a=abs(atan(d.x,d.z)-atan(sun.x,sun.z));
  return a>PI?2.*PI-a:a;
}
uniform sampler2D airMap,hazeMap;     // clear sky to space: air, and haze without its phase
uniform highp sampler3D airDepth,hazeDepth; // the same up to a distance
uniform sampler2D reachMap;           // what is left of light after a distance
uniform sampler2D ambientMap;         // mean sky radiance, and light rising from the sea
uniform float hazeForward;
float hg(float g,float c){return (1.-g*g)/(4.*PI*pow(max(1.+g*g-2.*g*c,1e-5),1.5));}
float hazePhase(float c){return .9*hg(hazeForward,c)+.1*hg(-.3,c);}
vec3 clearSky(vec3 d){
  float e=max(0.,asin(clamp(d.y,-1.,1.))+dip());
  vec2 uv=texel(vec2(sqrt(awayFromSun(d)/PI),sqrt(e/(.5*PI+dip()))),vec2(128.,160.));
  return textureLod(airMap,uv,0.).rgb+textureLod(hazeMap,uv,0.).rgb*hazePhase(dot(d,sun));
}
vec3 depthUV(vec3 d,float s){
  float e=asin(clamp(d.y,-1.,1.))+dip();
  return vec3(texel(vec2(sqrt(awayFromSun(d)/PI),.5+.5*sign(e)*sqrt(min(1.,abs(e)/(.5*PI)))),vec2(48.,96.)),
              (.5+sqrt(clamp(s/REACH,0.,1.))*31.)/32.);
}
// Light scattered into the ray by the air in its first s kilometres.
vec3 airlight(vec3 d,float s){
  vec3 q=depthUV(d,s);
  return textureLod(airDepth,q,0.).rgb+textureLod(hazeDepth,q,0.).rgb*hazePhase(dot(d,sun));
}
vec3 reach(vec3 d,float s){
  vec3 q=depthUV(d,s);
  return textureLod(reachMap,texel(vec2((q.z*32.-.5)/31.,(q.y*96.-.5)/95.),vec2(64.,96.)),0.).rgb;
}
uniform vec3 nightMean;             // light of the moonless sky itself
vec3 skyMean(){return texelFetch(ambientMap,ivec2(0),0).rgb+nightMean;}
vec3 seaMean(){return texelFetch(ambientMap,ivec2(1,0),0).rgb+.06*nightMean;}
// Repeatable noise. Every lattice wraps, so the textures tile.
uvec3 pcg(uvec3 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;
  v^=v>>16u;
  v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;
  return v;
}
vec3 hash(ivec3 p,int wrap){
  p=((p%wrap)+wrap)%wrap;
  return vec3(pcg(uvec3(p)+uvec3(wrap*17,wrap*3,7)))/4294967295.;
}
float gradientNoise(vec3 p,int wrap){
  ivec3 i=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  float s=0.;
  for(int k=0;k<8;k++){
    ivec3 c=ivec3(k&1,(k>>1)&1,k>>2);
    vec3 w=mix(1.-u,u,vec3(c));
    s+=w.x*w.y*w.z*dot(normalize(hash(i+c,wrap)*2.-1.+1e-4),f-vec3(c));
  }
  return s;
}
// Distance to the nearest of scattered points, 1 at a point and 0 far away.
float cellNoise(vec3 p,int wrap){
  ivec3 i=ivec3(floor(p));vec3 f=fract(p);
  float d=9.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
    ivec3 c=ivec3(x,y,z);
    vec3 r=vec3(c)+hash(i+c,wrap)-f;
    d=min(d,dot(r,r));
  }
  return 1.-min(1.,sqrt(d));
}
`,
'sky-grow': String.raw`// The low clouds as voxels, after Nubis Cubed (Schneider 2023): one tile of
// cloudscape is modelled in 3D, then measured twice. The tile is CELLS
// convection cells wide, as tall as the layer, and repeats sideways.
in vec2 uv;
uniform float slice,bornAt;
const float FINE=512.,TALL=64.,COARSE=128.,LOW=32.; // voxels: model, then distance and light
#ifdef MODEL
// Each cell of rising air is a heap of bubbles: a broad base, then turrets that
// climb from it. x: how deep inside the cloud, 0 at its skin. y: 0 where air
// mixes in and tears wisps, 1 where it swells into billows.
float join(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
void main(){
  float H=lowThick/lowCell,h=(slice+.5)/TALL,y=h*H;      // lengths in cells from here on
  vec2 at=uv*CELLS;
  // Rough the shape with bubbles of half a cell and less; the noise repeats with the tile.
  // The noise has a short period of its own, which would show as rows of equal billows across
  // a deck. Bend it by far more than a billow over several cells.
  vec2 stray=(textureLod(weather,uv,3.5).rb-.5)*1.4+(textureLod(weather,uv*2.+.41,3.).gb-.5)*.6;
  vec3 q=vec3(at+stray,y)/2.;
  vec4 n1=textureLod(billows,q,0.),n2=textureLod(billows,q*2.+.31,0.);
  vec2 bend=(vec2(textureLod(billows,q*.25+.13,0.).b,textureLod(billows,q*.25+.57,0.).b)-.35)*.5;
  vec2 p=at+bend*mix(1.,.5,lowTower);
  float deep=-1.,crown=.01;
  ivec2 home=ivec2(floor(p));
  for(int cx=-1;cx<=1;cx++)for(int cy=-1;cy<=1;cy++){
    ivec2 c=home+ivec2(cx,cy);
    vec3 r=hash(ivec3(c,1),int(CELLS)),r2=hash(ivec3(c,2),int(CELLS));
    vec2 o=vec2(c)+.5+(r.xy-.5)*.85;
    // Cells near each other share moist air. A cell swells and shrinks over its life.
    float moist=textureLod(weather,(vec2(c)+.5)/CELLS*vec2(1.,1.),3.).b;
    float rank=mix(r.z,moist,.55*(1.-lowPatch));
    rank+=.16*sin(6.2832*(bornAt/lowLife+r2.x));
    float s=clamp((lowCover-rank*(1.-.75*lowPatch))*1.6+.12,0.,1.5);
    if(s<=0.)continue;
    float R=mix(.20,.66,s)*mix(1.05,.95,lowTower);
    float top=H*mix(mix(.62,1.,r2.y),sat(.30+s*1.2)*mix(.45,1.,r2.y),lowTower);
    if(length(p-o)>R*1.7)continue;
    crown=max(crown,top);
    // The broad base.
    float lift=top*mix(.42,.26,lowTower);
    vec3 e=vec3(p-o,(y-lift)*(y<lift?.45:1.))/vec3(R,R,max(lift*1.25,.02));
    float f=(1.-length(e))*min(R,top*.6);
    for(int j=0;j<7;j++){
      vec3 b=hash(ivec3(c,5+j),int(CELLS));
      float a=6.2832*b.x,out_=sqrt(float(j)+.2)/2.7,rb=R*mix(.50,.27,out_)*(.75+.5*b.y);
      float reachUp=mix(top,top*.40,out_*out_)*mix(.8,1.,b.z);
      float rv=min(rb,reachUp*.55);
      // Turrets lean with the wind as they climb.
      vec3 at3=vec3(o+R*.74*out_*vec2(cos(a),sin(a)),max(reachUp-rv,rv*.7));
      vec3 g=vec3(p-at3.xy,(y-at3.z)*(y<at3.z?.75:1.))/vec3(rb,rb,rv);
      f=join(f,(1.-length(g))*min(rb,rv),.10*R);
      // A thick stem carries the turret up from the base.
      if(at3.z>rv*1.5){vec3 st=vec3((p-at3.xy)/(rb*.82),max(y-at3.z,0.)/rv);f=join(f,(1.-length(st))*rb*.7,.08*R);}
    }
    deep=join(deep,f,.05+.20*(1.-lowTower));
  }
  // Where the air cannot climb, the cells spread under a lid and join into a deck:
  // thick where air rises, thin or open in the seams between.
  float spread=smoothstep(.5,.15,lowTower);
  if(spread>0.){
    vec4 w=textureLod(weather,uv,1.),w2=textureLod(weather,uv*2.+.37,1.);
    float full=(lowCover-.62)*1.1+.55*(w.g-.45)+.30*(w2.g-.45)+.75*(w.b-.5)+.34*(n1.b-.3)+.16*(n2.b-.3);
    float half_=.5*H*sat(.35+full)*spread;
    deep=max(deep-spread*.35*1.,min(half_-abs(y-.06*H-half_),full*.5));
    crown=max(crown,H*sat(.35+full));
  }
  float t=y/crown;
  // Bubbles bulge out where the air rises, and the flat base stays calm.
  float bulge=(n1.b-.3)*.22+(n2.b-.3)*.15+(n2.a-.3)*.08;
  deep+=bulge*mix(.45,1.,lowTower)*smoothstep(.02,.35,t)*mix(min(1.,2.2*H),1.,lowTower)*(bulge>0.?smoothstep(-.12,.02,deep):1.); // no crumbs in clear air
  // The air reaches its dew point at one height, give or take.
  float floor_=(h-.02-.10*(n1.a-.35))/mix(.16,.06,lowTower);
  float profile=sat(deep/(.06+.34*lowSoft*min(1.,1.6*H)))*smoothstep(0.,1.,floor_)*smoothstep(1.,.93,h);
  frag=vec4(profile,sat(1.35*t-.12)*mix(.55,1.,lowTower),0.,1.);
}
#endif
#ifdef OCCUPIED
// Which coarse voxels hold any cloud. Four taps at corners reach every fine voxel inside.
out vec4 frag;
void main(){
  float m=0.;
  for(int i=0;i<4;i++)m=max(m,textureLod(modelMap,vec3(uv+(vec2(i&1,i>>1)-.5)*2./FINE,(slice+.5)/LOW),0.).r);
  frag=vec4(m>.002?0.:99.);
}
#endif
#ifdef SPREAD
// Exact squared distance to the nearest cloud, one axis at a time, in cells.
uniform highp sampler3D nearMap;
uniform ivec3 axis;
uniform float gap,margin; // margin: set on the last axis, to allow for the size of a voxel
out vec4 frag;
void main(){
  ivec3 at=ivec3(gl_FragCoord.xy,int(slice)),n=ivec3(int(COARSE),int(COARSE),int(LOW));
  float best=99.;
  for(int i=-14;i<=14;i++){
    ivec3 q=at+axis*i;
    if(q.z<0||q.z>=n.z)continue;
    best=min(best,texelFetch(nearMap,ivec3((q.xy+n.xy)%n.xy,q.z),0).r+sq(float(i)*gap));
  }
  frag=vec4(margin>0.?max(0.,sqrt(best)-margin):best);
}
#endif
#ifdef GLOW
// Optical depth from each coarse voxel to the open sky in four directions:
// toward the sun, straight up, straight down, and away from the sun. Working
// this out per voxel instead of per pixel lets shade reach across many clouds.
out vec4 frag;
float across(vec3 at,vec3 d,int n){
  float up=abs(d.y)/lowThick,L=min((d.y>0.?1.-at.z:at.z)/max(up,1e-4),7.*lowCell);
  float s=0.;
  for(int i=0;i<n;i++){
    float x=(float(i)+.5)/float(n),t=L*x*x;
    vec3 q=at+vec3(d.xz*t/(CELLS*lowCell),d.y*t/lowThick);
    s+=bulk(textureLod(modelMap,q,min(2.,8.*x)).rg,q.z)*2.*x*L/float(n);
  }
  return s*lowDense;
}
void main(){
  vec3 at=vec3(uv,(slice+.5)/LOW);
  frag=vec4(across(at,sun,20),across(at,vec3(0.,1.,0.),10),across(at,vec3(0.,-1.,0.),10),across(at,-sun,14));
}
#endif
`,
'sky-ice': String.raw`// Cirrus grown the way it forms. Small cells high up shed ice crystals. The
// crystals sink through air that moves at a different speed, so each cell
// leaves a trail along the wind shear that thins as the ice evaporates.
in vec2 uv;
uniform float iceBend,iceTrail;
#ifdef FLOW
// Direction of the shear: a steady wind bent by broad, slow eddies.
out vec4 frag;
float swirl(vec2 p,float z){
  return gradientNoise(vec3(p*3.,z),3)+.55*gradientNoise(vec3(p*6.,z),6)+.3*gradientNoise(vec3(p*13.,z),13)+.12*gradientNoise(vec3(p*29.,z),29);
}
void main(){frag=vec4(swirl(uv,.21),swirl(uv,.63),0.,1.);}
#endif
#ifdef SEED
out vec4 frag;
float cover(vec2 p,int f,float z){
  return gradientNoise(vec3(p*float(f),z),f)+.6*gradientNoise(vec3(p*float(f*2),z),f*2)+.36*gradientNoise(vec3(p*float(f*4),z),f*4)+.2*gradientNoise(vec3(p*float(f*8),z),f*8);
}
void main(){
  // Cells gather in families; within one, a few shed far more ice than the rest.
  vec3 speck=hash(ivec3(gl_FragCoord.xy,3),2048);
  float lump=gradientNoise(vec3(uv*110.,.4),110)+.8*gradientNoise(vec3(uv*290.,.7),290);
  float a=smoothstep(-.12,.75,cover(uv,5,.11)+.42*lump);
  float b=smoothstep(-.05,.8,cover(uv,9,.47)-.42*lump);
  frag=vec4(a*pow(speck.x,7.)*3.,b*pow(speck.y,7.)*3.,a*.6,1.);
}
#endif
#ifdef GROW
uniform sampler2D seedMap,flowMap;
out vec4 frag;
// Walk from a point back up its trail and add the ice that fell from each cell passed.
float trail(vec2 p,float side,float len,bool first){
  float s=0.,n=0.;
  float jitter=hash(ivec3(gl_FragCoord.xy,11),2048).y-.5;
  const int N=128;
  for(int i=0;i<N;i++){
    float x=(float(i)+.5+jitter)/float(N);
    vec4 f=textureLod(flowMap,p,0.);
    float a=iceBend*(first?f.x:f.y)*3.2+side;
    p-=vec2(sin(a),cos(a))*len/float(N);
    // A cell's head is dense and its tail fades and spreads.
    float w=exp(-2.2*x)*(1.-exp(-14.*x));
    vec4 v=textureLod(seedMap,p,.2+1.3*x);
    s+=w*(first?v.r:v.g);n+=w;
  }
  return s/n;
}
void main(){
  float veil=gradientNoise(vec3(uv*4.,.9),4)+.55*gradientNoise(vec3(uv*9.,.9),9)+.3*gradientNoise(vec3(uv*19.,.9),19)+.17*gradientNoise(vec3(uv*41.,.9),41);
  // Threads average to about .3 where cells are plentiful.
  frag=vec4(4.5*trail(uv,0.,iceTrail,true),5.*trail(uv,.5,iceTrail*.55,false),sat(.5+veil),textureLod(seedMap,uv,3.).b);
}
#endif
`,
'sky-march': String.raw`in vec2 uv;
#ifdef DECK
// The very same cumulus model viewed from above. Each channel records the
// opacity of one vertical quarter, bottom to top. Store opacities so the
// mip chain averages fractional coverage, preserving holes in distant decks.
layout(location=0) out vec4 frag;
layout(location=1) out vec2 projection;
uniform float deckSpan;
vec4 projectCloud(vec2 at){
#ifndef CUSTOM_CUMULUS
  Patches patches=patchesAt(at);
  float dry=dryness(at);
#endif
  vec4 column=vec4(0.);
  for(int i=0;i<12;i++){
    float h=(float(i)+.5)/12.;
#ifdef CUSTOM_CUMULUS
    column[i/3]+=cumulusSample(at,h,deckSpan/2048.).x;
#else
    column[i/3]+=sampleDensity(patches,at,h,deckSpan/2048.,dry);
#endif
  }
  return 1.-exp(-column*(lowDense*lowThick/12.));
}
void main(){
  // One finite patch of the moving volume. Opposite edges belong to
  // different places, so keep their real columns even in the coarse mips.
  vec4 column=projectCloud((uv-.5)*deckSpan);
  // Integrate before reducing the image. The four slices are strongly
  // correlated: filtering them first closes the gaps between small clouds.
  // Keep the visible height premultiplied so empty sky has zero weight.
  frag=column;
  projection=vec2(0.);
  for(int i=3;i>=0;i--){
    projection+=(1.-projection.x)*column[i]*vec2(1.,(float(i)+.5)*.25);
  }
}
#endif
#ifdef SHADOW
out vec4 frag;
void main(){
  vec2 at=(uv-.5)*160.;
  float s=0.,mu=max(sun.y,.03),L=min(lowThick/mu,30.);
  for(int i=0;i<20;i++){
    float t=L*(float(i)+.5)/20.;
#ifdef CUSTOM_CUMULUS
    s+=cumulusSample(at+sun.xz*t,t*mu/lowThick,160./768.).x;
#else
    s+=lowBulk(at+sun.xz*t,t*mu/lowThick,1.5);
#endif
  }
  s=min(s*L/20.*lowDense,40.);
  frag=vec4(s,exp(-s),0.,1.);
}
#endif
#ifdef TRANSMISSION
// The sea needs considerably finer shadows than the air. Start at the
// actual water point and follow the sun through the curved cloud shell.
// Store transmission before filtering. One opaque wisp should only
// obscure its own share of the solar disc, even in the coarse mips.
out float frag;
uniform vec2 surfaceCentre;
uniform float surfaceSpan;
void main(){
  vec2 at=(uv-.5)*surfaceSpan;
  vec2 up=(at+surfaceCentre)/R0;
  float mu=max(.03,dot(sun.xz,up)+sun.y*sqrt(max(0.,1.-dot(up,up))));
  float start=leave(R0,mu,R0+lowBase);
  float end=leave(R0,mu,R0+lowBase+lowThick);
#ifdef CUSTOM_CUMULUS
  const int count=256;
#else
  const int count=80;
#endif
  float stepKm=max(.022,(end-start)/float(count));
  // Anchor the substep to the wind frame even when the map recentres.
  float phase=fract(52.9829189*fract(dot(at+surfaceCentre,vec2(3.436,.29886))));
  float tau=0.;
  for(int i=0;i<count;i++){
    float t=start+(float(i)+phase)*stepKm;
    if(t>=end||tau>6.)break;
    vec2 here=at+sun.xz*t;
    float h=(climb(0.,mu,t)-lowBase)/lowThick;
#ifdef CUSTOM_CUMULUS
    vec2 sampleAt=cumulusSample(here,h,.45*stepKm);
    i+=int(.85*sampleAt.y/stepKm);
    float rho=sampleAt.x;
#else
    float rho=lowDensity(here,h,.45*stepKm,dryness(here));
#endif
    tau+=rho*lowDense*stepKm;
  }
  frag=exp(-tau);
}
#endif
#ifdef PENUMBRA
// Project the angular radius of the sun onto level water. At a low
// elevation the disc stretches in the direction of the light.
out float frag;
uniform float surfaceSpan;
uniform sampler2D directMap;
void main(){
  float mu=max(.03,sun.y);
  float radius=.00465*(lowBase+.35*lowThick)/(surfaceSpan*mu);
  vec2 along=normalize(sun.xz+vec2(1.e-6,0.));
  mat2 axes=mat2(vec2(along.y,-along.x),along/mu);
  float light=0.;
  for(int i=0;i<24;i++){
    float angle=float(i)*2.39996323;
    vec2 p=sqrt((float(i)+.5)/24.)*vec2(cos(angle),sin(angle));
    light+=textureLod(directMap,uv+radius*(axes*p),0.).r;
  }
  frag=light/24.;
}
#endif
#ifdef MARCH
// Light of the low clouds and the shade they cast in the air, for one view ray.
layout(location=0) out vec4 frag; // radiance to add, and what is left of the light behind
layout(location=1) out vec4 info; // distance to the cloud
uniform float jitter,pixel;       // size of a pixel, radians
uniform float separate,volumeEnd;
uniform int steps;
uniform float shafts;             // 1 lets the clouds shade the air
uniform vec2 frameSize,nudge;     // nudge: where in its pixel this frame's ray goes
// Compress distance for a nearly uniform grid nearby and wider steps in
// the distance. Both directions are needed to jump over unoccupied cells.
float falloffDistance;
float gridAt(float s){return s/(1.+abs(s)/falloffDistance);}
float distanceAt(float u){return u/max(1.e-6,1.-abs(u)/falloffDistance);}
void main(){
  vec2 at=uv+nudge/frameSize;
  vec3 d=viewRay(at);
  vec3 air=airRay(d);
  float mu=air.y;
  if(dome<.5 && eye<lowBase && mu < -sin(dip())-8.*pixel){
    frag=vec4(0.,0.,0.,1.);
    info=vec4(120.,0.,0.,1.);
    return;
  }
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  ign=separate>.5?mix(.5,ign,.52):fract(ign+jitter);
  float r=R0+max(eye,.0002);
  // From below the clouds these rays only serve the sky. The last ones, just under the horizon,
  // look at the horizon too: cut short by the sea they would leave a bright line along it.
  if(dome<.5&&separate<.5&&(lowCover<=0.||eye<lowBase)){
    mu=max(mu,-sin(dip())+1.e-5);
    air.xz*=sqrt((1.-mu*mu)/max(dot(air.xz,air.xz),1.e-12));
    air.y=mu;
    d=air;
  }
  float sea=toSea(r,mu),far=sea>=0.?sea:1e5;
  // Where the ray meets the sheet, and the share of light that comes through it.
  float sheetAt=1e6,through=1.;
  if(sheetDepth>0.&&eye<sheetHeight&&sea<0.){
    sheetAt=leave(r,mu,R0+sheetHeight);
    float up=max((r*mu+sheetAt)/(R0+sheetHeight),.03);
    through=exp(-sheetAmount(d.xz*sheetAt,sheetAt*pixel/max(up,.15))/up);
  }
  bool over=lowBase+.5*lowThick>sheetHeight; // low clouds raised above the sheet
  vec3 light=vec3(0.);float left=1.,where=0.,weight=0.;
  // The stretch of air that clouds may shade, in steps that widen with distance, and how much
  // the clouds in each step hide of what lies behind them.
  const int SHADED=18;
  float shadeEnd=0.,hides[SHADED+1];
  for(int i=0;i<=SHADED;i++)hides[i]=0.;
  if(shafts>0.&&(lowCover>0.||sheetDepth>0.)){
    float top=max(lowCover>0.?lowBase+.5*lowThick:0.,sheetDepth>0.?sheetHeight:0.);
    if(eye<top)shadeEnd=min(min(far,leave(r,mu,R0+top)),REACH);
  }
  bool some=lowCover>0.;
  // The part of the ray inside the shell that holds the clouds.
  float a=0.,b=0.;
  if(some){
    float lo=R0+lowBase,hi=R0+(lowBase+lowThick);
    if(r<lo){a=leave(r,mu,lo);b=leave(r,mu,hi);}
    else{
      // Factored like leave(): squared radii are too coarse for 32 bits.
      float m=r*mu,up=m*m+(hi-r)*(hi+r),down=m*m-(r-lo)*(r+lo);
      float base=mu<0.&&down>0.?(r-lo)*(r+lo)/(-m+sqrt(down)):-1.;
      if(r<hi){a=0.;b=base>=0.?base:leave(r,mu,hi);}
      else if(mu>=0.||up<=0.)some=false;
      else{a=(r-hi)*(r+hi)/(-m+sqrt(up));b=base>=0.?base:-m+sqrt(up);}
    }
    b=min(min(b,far),volumeEnd);
    if(a>=b)some=false;
  }
  if(some){
    float c=dot(d,sun),shade=sheetDirect(),glint=dropPhase(c);
    float sheet=smoothstep(0.,1.,sheetDepth);
    if(over&&sheetDepth>0.){shade=1.;sheet=0.;}
    vec3 above=mix(skyMean(),sheetGlow(),sheet*(1.-sat(sheetBreak*1.4)));
    vec3 below=seaMean()*mix(1.,.5,sat(lowCover))*mix(1.,1.3*diffused(sheetDepth),sheet*(1.-sat(sheetBreak*1.4)));
    // Anchor the grid to distance along the ray. Stretching it to fit the
    // path through the slab makes bands that crawl along silhouettes. Empty
    // space skips must not move any of the later sample positions either.
    float rate=108./float(steps);
    // Extra samples matter most near the camera. Keep the asymptotic
    // spacing in the distance where a pixel already covers a large area.
    falloffDistance=20.*min(1.,sqrt(rate));
    float first=max(.0105,.00285*a);
    // The final sample (j=432) must reach the chosen far limit even
    // when a ray starts inside the volume and grazes the whole layer.
    float stretch=max(5.8e-6,(volumeEnd-44.)/(182.*182.*182.));
    // Separate layers also need to work on a single frame. Anchor their
    // samples to the wind frame, so moving the eye along a ray leaves
    // the same billows under the same integration cells. Far outside the
    // local region, centre the fine part of the grid back on the eye.
    bool fine=separate>.5&&dome<.5;
    float pitch=rate*mix(.014,.018,smoothstep(.0009,.0018,pixel));
    float phase=0.,cell=0.;
    int count=steps*4;
    if(fine){
      vec3 origin=vec3(cloudFrame(vec2(0.)),eye-lowBase);
      phase=dot(d.xzy,origin)*(1.-smoothstep(6.,14.,length(origin)));
      cell=floor(gridAt(a+phase)/pitch);
      count=int(ceil(gridAt(b+phase)/pitch)-cell);
    }
    float nextCloud=a,t=a;
    for(int i=0;i<count;i++){
      if(t>=b)break;
      float end;
      if(fine){
        cell+=1.;
        end=min(b,distanceAt(cell*pitch)-phase);
      }else{
        float j=(float(i)+1.)*rate;
        float tail=max(0.,j-250.);
        end=min(b,a+j*first+4.9e-7*j*j*j+stretch*tail*tail*tail);
      }
      float dt=end-t;
      if(dt<=0.)continue;
      float s=t+dt*(fine?.5:ign);
      t=end;
      if(s<nextCloud)continue;
      vec2 here=d.xz*s;
      float h=(climb(eye,mu,s)-lowBase)/lowThick;
      // Prefilter the nearest few hundred metres. A single small wisp
      // touching the lens would otherwise cover the entire picture.
      float focus=smoothstep(.02,.54,s);
      float foot=max(max(s*pixel*1.45,dt*.38),.095*(1.-focus));
#ifdef CUSTOM_CUMULUS
      vec2 cloud=cumulusSample(here,h,foot);
      float clear=cloud.y;
#else
      Patches patches=patchesAt(here);
      float clear=clearAt(patches,clamp(h,0.,1.))*lowCell;
#endif
      if(clear>dt){
        float until=s+.85*clear;
        if(fine){
          // Skip whole cells only. Jumping to an arbitrary distance
          // would shift every subsequent sample as this bound changes.
          if(until>=b)break;
          cell=max(cell,floor(gridAt(until+phase)/pitch));
          t=distanceAt(cell*pitch)-phase;
        }else nextCloud=until;
        continue;
      }
#ifdef CUSTOM_CUMULUS
      float rho=cloud.x;
#else
      float dry=dryness(here);
      if(dry>=1.)continue;
      float rho=sampleDensity(patches,here,h,foot,dry);
#endif
      float effective=rho*mix(.12,1.,focus)*(1.-smoothstep(.65*volumeEnd,volumeEnd,s));
      if(effective>.002){
        float k=effective*lowDense;
        float hh=lowBase+h*lowThick,ms=(r*dot(zenith,sun)+s*c)/(R0+hh);
        vec3 E=sunlight(hh,ms)*shade;
#ifdef CUSTOM_CUMULUS
        vec3 src=cumulusLight(d,rho,E,above,below);
#else
        // Light that met one droplet, then all that met more: from the sun, and from the sky
        // above and the sea below, which between them light every path that finds a way out.
        Setting set=settingAt(patches,here,h,foot,dry,rho,left,c);
        vec2 more=scattered(set.a,set.b);
        vec3 src=E*(glint*exp(-set.front)+more.x)+mix(below,above,more.y);
#endif
        float keep=exp(-k*dt);
        vec3 add=src*(1.-keep);
        light+=left*(add*reach(air,s)+(1.-keep)*airlight(air,s));
        where+=left*(1.-keep)*s;weight+=left*(1.-keep);
        if(shadeEnd>0.)hides[min(SHADED,int(float(SHADED)*sqrt(s/shadeEnd)))]+=left*(1.-keep);
        left*=keep;
        if(left<.008){left=0.;break;}
      }
    }
  }
  float cloudAt=weight>1e-4?where/weight:min(a>0.?a:far,120.);
  // Clouds above the sheet show only where it lets light through.
  if(over){
    light*=through;left=1.-(1.-left)*through;
    for(int i=0;i<=SHADED;i++)hides[i]*=through;
  }
  // Air in shade scatters less. Walk the ray and take away what the clouds hold back.
  vec3 lost=vec3(0.);
  if(shadeEnd>0.){
    vec3 before=vec3(0.);
    float under=underSheet(),seen=1.,ends=float(SHADED);
    // A separate layer carries premultiplied radiance. Air in the
    // unobstructed background belongs to the host. Subtracting its
    // shadow here would darken even transparent cloud edges. The same
    // goes for the sea seen from among the clouds, which has its own air
    // and is drawn as a plane, up to the level of the eye.
    float host=dome<.5&&(separate>.5||(lowCover>0.&&eye>=lowBase&&d.y<0.))?left:0.;
    for(int i=0;i<SHADED;i++){
      float x1=(float(i)+1.)/ends,t1=shadeEnd*x1*x1,x=(float(i)+ign)/ends,t=shadeEnd*x*x;
      vec3 now=airlight(air,t1);
      vec3 p=vec3(0.,r,0.)+d*t;
      // Only the air in front of a cloud was added to the picture.
      float shown=max(seen-.5*hides[i]-host,0.)*(t>sheetAt?through:1.);
      seen-=hides[i];
      lost+=shown*max(now-before,0.)*(1.-lit(p,climb(eye,mu,t),max(.25+t*.01,.2*x*shadeEnd/ends),under));
      before=now;
    }
  }
  frag=vec4(light-lost*shafts,left);
  info=vec4(cloudAt,0.,0.,1.);
}
#endif
#ifdef RESOLVE
// Build a full-size picture from small ones. Each frame's rays pass through a
// different part of every small pixel, and older frames are carried along to
// where their clouds have moved.
uniform sampler2D fresh,freshInfo,past;
uniform float blend,lift,keepAll;
uniform vec4 pastView[2];
uniform vec2 frameSize,nudge,drift;
out vec4 frag;
void main(){
  vec2 f=uv*frameSize-nudge;
  ivec2 at=ivec2(floor(f)),top=ivec2(frameSize)-1;
  at=clamp(at,ivec2(0),top);
  vec4 mean=vec4(0.),sq2=mean,now=mean;float n=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    ivec2 q=clamp(at+ivec2(x,y),ivec2(0),top);
    vec4 c=texelFetch(fresh,q,0);
    vec2 o=vec2(at+ivec2(x,y))+.5-f;
    float w=exp(-2.6*dot(o,o));
    now+=w*c;n+=w;mean+=c/9.;sq2+=c*c/9.;
  }
  now/=n;
  // How close this frame's ray came to the middle of this pixel.
  vec2 o=vec2(at)+.5-f;
  float hit=exp(-5.*dot(o,o));
  vec4 dev=sqrt(max(sq2-mean*mean,0.));
  float t=texelFetch(freshInfo,at,0).r;
  vec3 p=viewRay(uv)*t;
  p.xz-=drift;
  p.y+=lift;
  vec2 q=pastUV(p,pastView);
  if(blend>=1.||min(q.x,q.y)<0.||max(q.x,q.y)>1.){frag=now;return;}
  vec4 old=textureLod(past,q,0.);
  if(keepAll<.5)old=clamp(old,mean-2.5*dev-1e-3*abs(mean),mean+2.5*dev+1e-3*abs(mean));
  frag=mix(old,now,min(1.,blend*(.25+1.5*hit)));
}
#endif
`,
'sky-noise': String.raw`// Tileable noise the clouds are built from, made once at start.
in vec2 uv;
out vec4 frag;
#ifdef VOLUME
uniform float slice;
// Alligator noise: the tallest of the bumps that overlap a point, less the second
// tallest. It is high in the middle of each bubble and zero along every crease.
float alligator(vec3 p,int wrap){
  ivec3 i=ivec3(floor(p));vec3 f=fract(p);
  float a=0.,b=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
    ivec3 c=ivec3(x,y,z);
    float d=length(vec3(c)+hash(i+c,wrap)-f);
    if(d>=1.)continue;
    float v=(.55+.45*hash(i+c+ivec3(0,0,wrap*3+1),wrap*7).x)*smoothstep(1.,0.,d);
    if(v>a){b=a;a=v;}else b=max(b,v);
  }
  return a-b;
}
float bubbles(vec3 p,int f){return .60*alligator(p*float(f),f)+.27*alligator(p*float(f*2)+.5,f*2)+.13*alligator(p*float(f*4)+.25,f*4);}
// Swirl the point along the curl of a smooth field, so nothing piles up.
vec3 f_shift(){return vec3(1.37,2.71,.53);}
vec3 swirl(vec3 p,int f,float size){
  const float e=.02;
  vec3 q=p*float(f);
  float a=gradientNoise(q,f),b=gradientNoise(q+f_shift(),f);
  vec3 da=vec3(gradientNoise(q+vec3(e,0,0),f),gradientNoise(q+vec3(0,e,0),f),gradientNoise(q+vec3(0,0,e),f))-a;
  vec3 db=vec3(gradientNoise(q+f_shift()+vec3(e,0,0),f),gradientNoise(q+f_shift()+vec3(0,e,0),f),gradientNoise(q+f_shift()+vec3(0,0,e),f))-b;
  return p+size/float(f)*cross(da,db)/(e*e);
}
// r, g: webs, coarse and fine. b, a: billows, coarse and fine.
void main(){
  vec3 p=vec3(uv,(slice+.5)/SIZE);
  float r=bubbles(swirl(p,3,.55),4),g=bubbles(swirl(p,6,.55),9);
  frag=vec4(r,g,bubbles(p,4),bubbles(p,9))*2.5-.13; // spread to fill 0 to 1
}
#endif
#ifdef DRY
uniform sampler2D weather;
void main(){frag=texelFetch(weather,ivec2(gl_FragCoord.xy),0).rbbb;}
#endif
#ifdef WEATHER
// r: broad patches, g: convection cells, b: independent patches, a: small lumps.
float fbm(vec2 p,int f,float seed,float fall){
  float s=0.,a=1.,n=0.;
  for(int i=0;i<7;i++){s+=a*gradientNoise(vec3(p*float(f),seed),f);n+=a*a;a*=fall;f*=2;}
  return s/sqrt(n);
}
// Spread a bell-shaped value evenly over 0 to 1, so a threshold is a cover fraction.
float even(float x){return .5+.5*tanh(x*4.6);}
void main(){
  float f1=-9.;
  vec2 bend=vec2(fbm(uv,6,.37,.5),fbm(uv,6,.71,.5))*.045;
  float cells=.75*cellNoise(vec3((uv+bend)*24.,.5),24)+.25*cellNoise(vec3((uv+bend)*48.,.5),48);
  frag=vec4(even(fbm(uv,4,.13,.62)),sat((cells-.18)*1.35),even(fbm(uv,5,.57,.6)),even(fbm(uv,22,.29,.62)));
}
#endif
`,
'sky-scatter': String.raw`// Light scattered more than once inside a low cloud, learned from paths traced through this
// very model. Written by offline/train.py. a, b: see settingAt. x: sunlight, for one unit
// of sun. y: how much of the light from outside comes from the sky, and not from the sea.
vec2 scattered(vec4 a,vec4 b){
  vec4 p=max(vec4(0.),vec4(0.87377,-0.045351,3.0597,0.74374)
    +mat4(-0.41822,-0.56481,0.80921,-0.23508,0.0051315,1.712,-0.80366,1.8526,0.1182,0.052484,-1.1478,0.28841,0.69062,-0.69204,0.35972,-0.19386)*a
    +mat4(-0.78383,-0.44304,-1.6017,-1.7099,0.07836,0.57971,-0.37585,-0.18977,-0.16977,-0.33812,0.4751,-1.2552,-0.25918,0.50255,-0.6737,0.38497)*b);
  vec4 q=max(vec4(0.),vec4(1.3528,-0.56286,-0.51006,0.07128)
    +mat4(0.074275,0.79593,-0.64972,-0.03714,-0.69855,-0.26048,1.793,0.68519,-0.55405,0.36752,-0.21383,-0.35004,0.016479,0.61511,-0.10834,-0.321)*a
    +mat4(0.013188,-0.21141,0.65141,0.31851,-0.22757,0.096562,0.034577,-0.044712,-0.0062501,0.059363,-1.4794,-0.082482,-1.7116,-0.16037,-0.16508,0.74993)*b);
  vec4 u=max(vec4(0.),vec4(0.61346,-0.12357,0.26776,0.18837)
    +mat4(-0.20779,0.34009,-0.37041,-0.083492,0.22567,-0.17988,-0.1949,-0.058625,-0.081273,-0.15495,-0.19038,0.046023,0.11148,0.13298,-0.41534,-0.2135)*p
    +mat4(-0.20918,0.056647,0.29529,0.015894,-0.35493,-0.22977,0.038472,0.049062,0.48254,0.46973,0.28593,-0.48624,-0.048261,0.27618,0.14371,0.23904)*q);
  vec4 v=max(vec4(0.),vec4(-0.16004,-0.087586,0.37162,0.10477)
    +mat4(0.037922,-0.26122,0.41162,-0.41997,0.17486,0.060999,0.23085,-0.22738,0.35709,-0.27406,0.018512,-0.30827,0.12628,0.24185,0.026026,-0.042287)*p
    +mat4(-0.8049,-0.089949,-0.20648,-0.21892,-0.024883,0.32374,-0.056235,-0.34657,0.17525,-0.10987,0.45019,0.12243,0.16358,0.17309,0.37782,0.14216)*q);
  vec2 s=max(vec2(0.),vec2(-0.14927,0.46372)+mat4x2(0.24392,-0.72076,0.22097,0.13812,-0.24948,-0.67863,0.36427,-0.083871)*u+mat4x2(0.19576,-0.020429,-0.2836,0.24447,0.14457,0.67257,-0.065065,-0.048939)*v);
  return vec2(s.x*s.x,min(1.,s.y*s.y));
}
`,
'sky-scene': String.raw`// Put the layers together along each ray, from space inward.
in vec2 uv;
layout(location=0) out vec4 frag;
uniform sampler2D lowMapped;
uniform float pixel,glare,glareWidth,disc;
uniform float separate;
uniform vec4 show; // 1 to include: clear sky and air, ice, sheet, low clouds
const float DISC=6.79e-5; // solid angle of the sun, sr
// How the beam from the sun fares on its way through the clouds to the eye.
float beam(float width){
  float mu=max(sun.y,.03),v=1.;
  if(show.y>0.&&eye<iceHeight){vec2 q=sun.xz/mu*(iceHeight-eye);v*=exp(-iceAmount(q,.15+width)/max(sun.y,.12));}
  if(show.z>0.&&sheetDepth>0.)v*=exp(-sheetAmount(sun.xz/mu*sheetHeight,.1+width)/mu);
  if(show.w>0.&&lowCover>0.)v*=shadowAt(sun.xz/mu*max(0.,lowBase-eye),.1+width).y;
  return v;
}
// The moonless sky: starlight too faint to part into stars, and the glow of the high air,
// which is brighter toward the horizon (van Rhijn), both seen through the air below.
uniform sampler2D milkyWay;
uniform mat3 toGalaxy;
uniform float milky,dark;
vec3 nightSky(vec3 d){
  vec3 air=sunlight(eye,max(d.y,.0))/max(sunlight(TOP-1.,1.),vec3(1e-9));
  vec3 g=toGalaxy*d;
  float grain=dome>.5?2.*PI/1024.:pixel,s=textureLod(milkyWay,vec2(.5-atan(g.y,g.x)/(2.*PI),.5-asin(clamp(g.z,-1.,1.))/PI),log2(max(1.,grain*4096./(2.*PI)))).r;
  float glow=1.3e-7/sqrt(1.-.972*(1.-d.y*d.y));
  // The air also scatters some of it back in, which keeps the horizon from going black.
  return vec3(.93,1.,1.1)*boost*(air*(milky*s*s*8e-7+glow)+(2.25e-7+.8e-7*milky)*(1.-air));
}
float raised=0.; // pixels
vec3 skyAt(vec3 d){
  float r=R0+max(eye,.0002),c=dot(d,sun);
  vec3 L=show.x>0.?clearSky(d):vec3(0.);
  if(dark>0.)L+=nightSky(d);
  if(eye<iceHeight&&show.y>0.&&(iceDepth>0.||iceVeil>0.||trailShape[0].y>0.)){
    float s=leave(r,d.y,R0+iceHeight);
    vec3 p=vec3(0.,r,0.)+d*s;
    float mu=max(dot(normalize(p),d),.02),ms=dot(normalize(p),sun);
    float tau=iceAmount(p.xz,s*pixel/sqrt(max(mu,.03)))/mu;
    vec3 E=sunlight(iceHeight,ms);
    float below=exp(-min(tau*mu/max(ms,.08),12.)*.5);
    // Thin ice adds its single scattering; thick ice turns white and even.
    vec3 src=E*(icePhase(c)*below+.10*diffused(tau)*(1.-exp(-tau*.4))*max(ms,.1)/.5)+(skyMean()*.75+seaMean()*.6)*.5;
    float keep=exp(-.58*tau),part=1.-exp(-tau);
    L=L*keep+src*part*reach(d,s)+(1.-keep)*airlight(d,s);
  }
  if(show.z>0.&&sheetDepth>0.){
    float s=leave(r,d.y,R0+sheetHeight);
    vec3 p=vec3(0.,r,0.)+d*s;
    float mu=max(dot(normalize(p),d),.03),lift=.12*sheetSize;
    float tau=sheetAmount(p.xz,s*pixel/max(mu,.15));
    float side=sheetAmount(p.xz+normalize(sun.xz+1e-5)*lift,s*pixel/max(mu,.15));
    float ms=dot(normalize(p),sun);
    vec3 E=sunlight(sheetHeight,ms); // none once the sun has set up there
    ms=max(ms,0.);
    // Light seeps through by diffusion, and leaves the lower side more steeply than along it.
    float seep=diffused(mix(tau,side,.35))*(1.+2.*mu)/3.*1.25;
    vec3 src=(E*ms/PI+skyMean())*seep+seaMean()*(1.-diffused(tau))*.7;
    float keep=exp(-tau/mu);
    src+=E*hg(.8,c)*.35*exp(-min(tau/max(ms,.05),20.));
    L=L*keep+(1.-keep)*(src*reach(d,s)+airlight(d,s));
  }
  if(show.w>0.||sheetDepth>0.){
    vec4 low=textureLod(lowMapped,uv+vec2(0.,raised*pixel/(2.*aspect.y)),0.);
    L=max(L*low.a+low.rgb,vec3(0.));
  }
  return L;
}
#ifdef LIGHT
uniform sampler2D domeMap;
// The dome averaged: as light falling on level water, or by its logarithm, as the eye
// would judge its brightness, so that the glare beside the sun counts for little. The
// second is of the low sky, which a camera sees: a cloudy sky is far brighter overhead.
vec3 overhead(bool level){
  vec3 total=vec3(0.);float all=0.;
  for(int i=0;i<64;i++){
    vec2 u=(vec2(i%16,i/16)+.5)/vec2(16.,4.);
    float e=u.y*u.y*.5*PI,w=u.y*cos(e)*(level?sin(e):exp(-4.*e));
    vec3 L=textureLod(domeMap,u,6.).rgb;
    total+=w*(level?L:log(max(L,1e-7)));all+=w;
  }
  total/=all;
  return level?PI*total:exp(total);
}
// With separate layers the water shader tests sun visibility at each
// wave. A shadow on the eye must never turn off the whole glitter path.
void main(){
  vec3 direct=sunlight(0.,sun.y);
  if(gl_FragCoord.x>3.){
    // The clear sky level with the eye, from the sun's bearing around to the far side.
    float a=PI*sq((gl_FragCoord.x-3.5)/8.)+atan(sun.x,sun.z);
    frag=vec4(clearSky(vec3(sin(a),.002,cos(a))),1.);
  }else if(gl_FragCoord.x<1.)frag=vec4(separate>.5?direct:sunlight(eye,sun.y)*beam(0.),1.);
  else if(gl_FragCoord.x>2.){
    frag=vec4(overhead(false),1.);
  }else frag=vec4(direct*max(sun.y,0.)*(separate>.5?1.:beam(8.))+overhead(true),1.);
}
#else
void main(){
  vec3 d=viewRay(uv);
  float away=length(d-sun);
  float open=beam(0.);
  vec3 E=sunlight(eye,sun.y);
  vec3 L=vec3(0.);
  float line=(asin(clamp(d.y,-1.,1.))+dip())/pixel; // pixels above the horizon
  if(separate>.5&&dome<.5){
    // The flight composites both cloud layers across the entire view once,
    // after drawing land. Return clear air even for pixels on the limb.
    L=clearSky(airRay(d));
    L+=disc*E/DISC*(1.-smoothstep(.00465-pixel,.00465+pixel,away));
    open=1.;
  }else if(dome>.5||line>-.5){
    vec3 up=d;up.y=max(d.y,-sin(dip())+1e-5);
    // From among the clouds the picture of them holds less shade over the sea than over the
    // sky. It is soft, so take the last few rows of the sky from just above them.
    if(dome<.5&&lowCover>0.&&eye>=lowBase){
      raised=max(0.,5.-max(0.,d.y)/pixel);
      up.y=max(up.y,5.*pixel);
    }
    L=skyAt(normalize(up));
    // The sun itself. The dome leaves it out: a mirror of the sky adds the sun on its own.
    if(dome<.5)L+=disc*E*open/DISC*smoothstep(.00465+pixel,.00465-pixel,away);
  }
  // Light the lens spreads from the sun over the whole picture.
  if(dome<.5&&disc>0.)L+=glare*E*open/pow(away*away+sq(glareWidth),1.25);
  frag=vec4(min(L,vec3(6e4)),1.);
}
#endif
`,
'sky-stars': String.raw`// Stars as points of light. Each has the illuminance its magnitude means, spread over the
// blur of an eye, dimmed by the air and by the clouds in front of it.
#ifdef STARS_VERTEX
layout(location=0) in vec3 at;    // equatorial direction
layout(location=1) in vec2 light; // magnitude, colour index
uniform mat3 fromEquator;
uniform sampler2D lowMapped;
uniform vec4 nowView[2];
uniform float pixel,lines,stars;
uniform bool clouded;
out vec3 shine;
flat out float core,wide;
void main(){
  gl_PointSize=1.;gl_Position=vec4(2.,2.,2.,1.);shine=vec3(0.);core=1.;wide=1.;
  vec3 d=normalize(fromEquator*at);
  if(d.y<=.002)return;
  vec2 q=pastUV(d,nowView);
  if(any(lessThan(q,vec2(-.01)))||any(greaterThan(q,vec2(1.01))))return;
  float mag=light.x*255./25.-2.,index=light.y*255./80.-.5;
  core=max(.72,.72*lines/1080.);
  float E=2.54e-9*pow(10.,-.4*mag)*stars*boost;
  float open=clouded?textureLod(lowMapped,clamp(q,0.,1.),0.).a:1.;
  if(iceDepth>0.||iceVeil>0.)open*=exp(-iceAmount(d.xz/max(d.y,.03)*iceHeight,.1)/max(d.y,.12));
  if(sheetDepth>0.)open*=exp(-sheetAmount(d.xz/max(d.y,.03)*sheetHeight,.1)/max(d.y,.03));
  vec3 air=sunlight(eye,d.y)/max(sunlight(TOP-1.,1.),vec3(1e-9));
  // Turbulent air makes low stars twinkle.
  float deep=min(12.,1./max(d.y,.08)),k=float(gl_VertexID)*1.618;
  float shimmer=sin(clock*31.+k*7.)*.5+sin(clock*19.3+k*13.)*.3+sin(clock*47.7+k*3.)*.2;
  E*=max(.2,1.+shimmer*min(.55,.055*pow(deep,1.25)));
  // Only bright stars excite the cones, and even those look pale.
  vec3 hue=mix(vec3(.80,.94,1.25),vec3(1.28,.93,.62),sat((index+.2)/1.8));
  hue=mix(vec3(.95,1.,1.07),hue,.55*sat((3.4-mag)/2.6));
  shine=E*open*air*hue/(pixel*pixel);
  gl_PointSize=wide=min(64.,core*(7.+4.5*max(0.,3.2-mag)));
  gl_Position=vec4(q*2.-1.,0.,1.);
}
#else
in vec3 shine;
flat in float core,wide;
out vec4 frag;
void main(){
  vec2 p=(gl_PointCoord-.5)*wide;
  float r2=dot(p,p),s2=core*core,c2=6.*s2;
  // A sharp middle, and the wide faint skirt that a bright star has in any eye.
  float light=.82*exp(-.5*r2/s2)/(2.*PI*s2)+.18*sqrt(c2)/(2.*PI*pow(r2+c2,1.5));
  frag=vec4(shine*light*smoothstep(.5*wide,.38*wide,sqrt(r2)),0.);
}
#endif
`,
'sky-view': String.raw`// The camera: film position to ray and back. In a dome view the frame is the
// whole upper hemisphere instead, compass across and elevation up.
uniform vec2 aspect;               // half the film's width and height, in focal lengths
uniform vec4 pose;                 // pitch, roll, heading, horizon offset in focal lengths
uniform float dome;
// Normal at the camera in the survey's east/up/north frame. Only the
// atmospheric tables want a zenith angle relative to this moving vertical.
uniform vec3 zenith;
vec3 airRay(vec3 d){
  float y=clamp(dot(d,zenith),-1.,1.);
  d.xz*=sqrt(max(0.,1.-y*y)/max(dot(d.xz,d.xz),1.e-12));
  d.y=y;
  return d;
}
vec3 domeRay(vec2 u){
  float a=(u.x-.5)*2.*PI,e=u.y*u.y*.5*PI;
  return vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));
}
vec2 domeUV(vec3 d){
  return vec2(.5+atan(d.x,d.z)/(2.*PI),sqrt(clamp(asin(clamp(d.y,-1.,1.))/(.5*PI),0.,1.)));
}
vec3 viewRay(vec2 u){
  if(dome>.5)return domeRay(u);
  vec2 p=(u*2.-1.)*aspect;
  vec2 yz=turn(pose.x)*vec2(p.y+pose.w+pose.y*p.x,1.);
  vec2 xz=turn(pose.z)*vec2(p.x,yz.y);
  return normalize(vec3(xz.x,yz.x,xz.y));
}
// v[0] is an earlier pose, v[1].xy its film size.
vec2 pastUV(vec3 d,vec4 v[2]){
  vec2 c=turn(-v[0].z)*d.xz;
  vec2 yz=turn(-v[0].x)*vec2(d.y,c.y);
  if(yz.y<=0.)return vec2(-1.);
  vec2 p=vec2(c.x,yz.x)/yz.y;
  p.y-=v[0].w+v[0].y*p.x;
  return .5+.5*p/v[1].xy;
}
`,
'soundings': String.raw`// Spread the 1536 components across groups of fragments. Summing all
// of them in each of just 8 rows leaves most of a wide GPU idle.
out vec4 frag;
#ifdef REDUCE
uniform sampler2D partial;
void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy);
  float total=0.;
  for(int y=cell.y;y<textureSize(partial,0).y;y+=8)
    total+=texelFetch(partial,ivec2(cell.x,y),0).r;
  frag=vec4(total,0.,0.,1.);
}
#else
uniform sampler2D voyage,frequencies;
uniform int groupSize,historyEpoch;
uniform float historyRate,historyTime; // of the newest sample, seconds into its epoch
void main(){
  int i=int(gl_FragCoord.x), row=int(gl_FragCoord.y);
  int first=(row/8)*groupSize;
  row%=8;
  vec4 hull=texelFetch(voyage,ivec2(i,0),0);
  // Stern, midships, forward and both faces of the stem.
  vec2 xz=hull.xy+turn(hull.z)*stationAt(row%2,row/2);
  vec2 wind=seaCoords(xz),swell=swellCoords(xz);
  float t=historyTime-float(i)/historyRate;
  float h=0.;
  for(int j=first;j<first+groupSize;j++){
    vec4 mode=texelFetch(frequencies,ivec2(j,0),0);
    vec3 info=texelFetch(frequencies,ivec2(j,1),0).xyz;
    float amp=info.x;
    vec2 p=mix(wind,swell,info.y);
    h+=amp*cos(dot(mode.xy,p)-mode.z*t-turnedBy(info.z,historyEpoch)+mode.w);
  }
  frag=vec4(h,0,0,1);
}
#endif
`,
'spray': String.raw`// Each short-lived plume leaves the chine at a past position of the hull.
// Its flight is ballistic, so a paused or rewound frame needs no stored particles.
out vec2 disc;
flat out vec4 mist;
float randomAt(int i){
  return texelFetch(noiseMap,ivec2(i&255,(i>>8)&255),0).r;
}
void main(){
  int id=gl_InstanceID;
  float side=(id&1)==0?-1.:1.;
  bool prop=waterline.w!=0.&&id%5==0;
  float seed=randomAt(id);
  float period=.54+.28*randomAt(id+4000);
  float t=clock/period+seed;
  float age=fract(t)*period;
  int k=id+int(mod(floor(t),256.))*193;
  float a=randomAt(k+8000),b=randomAt(k+12000),c=randomAt(k+16000);
  Emission e=emitted(age*historyRate+historyPhase,side);
  float drive=sq(e.speed)/(sq(e.speed)+26.);
  float impact=prop?.75:.24+.51*e.hit.x+.87*e.hit.y;
  float z=prop?waterline.w-.47*c:chineStart(e)+.48-1.86*c;
  float x=side*(prop?.23:waterline.x);
  float up=(.96+1.36*a)*(.62+.47*impact)*(.62+.38*drive);
  vec2 velocity=vec2(side*(1.26+1.58*b)*wakeWidth,prop?-2.7:1.74*b);
  vec2 world=e.pos+turn(e.angle)*(vec2(x,z)+age*velocity);
  float launch=e.motion.x+z*sin(e.motion.y)-x*sin(e.motion.z);
  float y=launch-.057+age*(up-4.905*age);
  vec3 center=vec3(world.x-boat.x,y-height,world.y-boat.y);
  float radius=.009+.037*sq(randomAt(k+20000))+.029*age;
  float opacity=drive*impact*foam*breaking*smoothstep(0.,.042,age)*(1.-smoothstep(.19,.52,age));
  // Sun and sky tint the drops just as they tint the bubbles below.
  vec3 light=skyIrradiance()+.77*directLight();
  mist=vec4(fromPaint((.78+.18*b)*sqrt(max(vec3(0.),light))),min(.78,.46*opacity));
  disc=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  gl_Position=projectView(center);
  // A short streak along the projected velocity, even from directly above.
  vec2 flow=turn(e.angle)*velocity;
  vec4 tip=projectView(center+.012*vec3(flow.x,up-9.81*age,flow.y));
  vec2 scale=focal/vec2(270.*size.x/size.y,270.);
  vec2 streak=(tip.xy-gl_Position.xy*(tip.w/max(.1,gl_Position.w)))/scale;
  vec2 axis=normalize(streak+vec2(.00001,0.));
  gl_Position.xy+=scale*(disc.x*(axis*radius+streak)+disc.y*radius*vec2(-axis.y,axis.x));
}
`,
'wake': String.raw`uniform vec4 yacht;
uniform vec4 waterline; // half beam, length, draft, propeller z (zero for none)
uniform vec4 pressure;  // bow and stern centres, then their half breadths
uniform sampler2D hullMirror,bowState,hullPose,yachtDepth;
uniform float foam,wakeWidth,wakeHeight,wakeTurbulence,heel,immersion,breaking;
// Four pressure stations on each side of the waterline.
vec2 stationAt(int side,int station){
  if(motorBoat)
    return vec2(vec4(.61,.69,.58,.46)[station]*(side==0?-1.:1.),vec4(-2.8,-.9,.85,1.75)[station]);
  float x=vec4(.61,.98,.49,.395)[station]*(side==0?-1.:1.);
  return vec2(x,vec4(-2.43,0.,2.32,3.02)[station]);
}
// The same sun projection and irradiance drive the hull and entrained air.
vec3 solarProject(vec3 pos){
  vec3 right=vec3(cos(sunX),0.,-sin(sunX));
  vec3 up=cross(sun(),right);
  vec3 p=pos-vec3(yacht.x,motorBoat?.35:4.1,yacht.y);
  if(motorBoat)return vec3(dot(p,right),dot(p,up),-dot(p,sun()))/4.9;
  return vec3(dot(p,right)/6.,dot(p,up)/8.8,-dot(p,sun())/11.);
}
float sailLight(vec3 pos,float incidence){
  vec3 s=.5+.5*solarProject(pos);
  if(!boatEnabled||any(greaterThan(abs(s-.5),vec3(.498))))return 1.;
  // The step between two texels of the map, along the slope of the surface.
  float lean=min(5.,sqrt(max(0.,1.-incidence*incidence))/max(.05,abs(incidence)));
  float z=s.z-(.00045+.0008*lean);
  // Weigh sixteen texels by how near they are, so an edge is a soft line and not a staircase.
  vec2 q=s.xy*vec2(textureSize(yachtDepth,0))-.5,f=fract(q);
  ivec2 at=ivec2(floor(q));
  float sum=0.;
  for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){
    vec2 w=1.-.5*abs(vec2(i,j)-f);
    sum+=w.x*w.y*smoothstep(-.0005,.0005,texelFetch(yachtDepth,at+ivec2(i,j),0).r-z);
  }
  // Woven sails transmit a little light.
  return mix(.07,1.,sum/4.);
}
vec3 skyIrradiance(){
  // The sky itself, averaged over wide parts of it.
  vec3 all=.4*skyLight(sunX+PI,.95,8.)+.3*skyLight(sunX+1.6,.5,8.)+.3*skyLight(sunX-1.6,.5,8.);
  return 1.25*pow(encode(all),vec3(2.2));
}
vec3 directLight(){
  return sunShown();
}
uniform sampler2DArray wakeMap;
uniform vec3 wakeGrid,fineGrid; // world centre and span in metres
vec2 wakeUV(vec2 pos){return (pos-wakeGrid.xy)/wakeGrid.z+.5;}
vec4 wakeSample(vec2 uv,float footprint,float layer,bool fine){
  vec2 atlas=vec2(textureSize(wakeMap,0).xy);
  float side=fine?atlas.x-atlas.y:atlas.y;
  // Keep the filter inside this square, including at coarse mip levels.
  float width=clamp(footprint*side,1.,atlas.x-atlas.y);
  vec2 p=clamp(uv*side,vec2(width),vec2(side-width));
  if(fine)p.x+=atlas.y;
  return textureLod(wakeMap,vec3(p/atlas,layer),log2(width));
}
vec4 wakeField(vec2 pos,float cell,float layer){
  vec2 local=(pos-fineGrid.xy)/fineGrid.z;
  float fine=(1.-smoothstep(.28,.45,length(local)))*(1.-smoothstep(.22,.5,cell));
  vec4 detail=vec4(0.);
  if(fine>0.){
    detail=wakeSample(local+.5,cell/fineGrid.z,layer,true);
    if(fine==1.)return detail;
  }
  vec2 uv=wakeUV(pos);
  float edge=max(abs(uv.x-.5),abs(uv.y-.5));
  if(edge>=.494)return vec4(0.);
  vec4 wide=(1.-smoothstep(.45,.494,edge))*wakeSample(uv,cell/wakeGrid.z,layer,false);
  return mix(wide,detail,fine);
}
// Analytic value-noise gradient. Each octave has a fixed size in metres,
// independent of camera distance, mesh density or orientation of the hull.
vec3 lumps(vec2 pos,float frequency,float angle,vec2 driftRate,float footprint){
  mat2 r=turn(angle);
  vec2 p=r*pos*frequency+driftRate*clock;
  ivec2 i=ivec2(floor(p));
  vec2 f=fract(p),s=f*f*(3.-2.*f);
  float a=texelFetch(noiseMap,i&255,0).x;
  float b=texelFetch(noiseMap,(i+ivec2(1,0))&255,0).x;
  float c=texelFetch(noiseMap,(i+ivec2(0,1))&255,0).x;
  float d=texelFetch(noiseMap,(i+ivec2(1,1))&255,0).x;
  vec2 gradient=6.*f*(1.-f)*vec2(mix(b-a,d-c,s.y),mix(c-a,d-b,s.x));
  float value=mix(mix(a,b,s.x),mix(c,d,s.x),s.y)-.5;
  return vec3(-transpose(r)*gradient,value)*(1.-smoothstep(.2,.72,footprint*frequency));
}

// The mesh, camera and normal read the same choppy water between the
// wake texels. Retain sub-cell slopes as the mesh recedes.
vec4 wakeSurface(vec2 pos,float cell){
  vec4 wave=wakeField(pos,cell,0.);
  if(wave.w>.001&&cell<.15&&wakeTurbulence>0.){
    float lift=wakeHeight*wakeTurbulence*(1.-exp(-wave.w));
    vec2 flow=.13*vec2(noise(1.25*pos+.36*clock),noise(turn(-.78)*pos*1.74-.51*clock));
    vec3 a=lumps(pos+flow,5.8,.4,vec2(.81,-.73),cell);
    vec3 b=lumps(pos+flow,11.5,-.61,vec2(-1.13,1.37),cell);
    wave.x+=lift*(.067*a.z+.029*b.z);
    wave.yz+=lift*(.067*5.8*a.xy+.029*11.5*b.xy);
  }
  return wave;
}
`,
'water': `const float SPOT=60.;
uniform float resolutionScale,grazingSlope,lensBlur;
// What a pixel shows of the sea's mesh, from the triangle that sea.glsl found there.
uniform highp usampler2D triangles;
uniform sampler2DArray corners; // the two outputs of mesh.glsl
uniform ivec2 grid;
vec3 view,facet;             // from the eye, and the normal of the triangle
vec2 world,swellPos;
float meshCell;
vec4 restX,restY;            // change of world and swellPos to the next pixel across and up
bool locate(){
  // A pixel beside the water continues its neighbour's triangle, so that derivatives in
  // the 2x2 block hold up to the edge. main() discards it at the end.
  ivec2 p=ivec2(gl_FragCoord.xy),mate=p^1;
  uint n=texelFetch(triangles,p,0).r;
  bool wet=n>0u;
  if(!wet){
    n=texelFetch(triangles,ivec2(mate.x,p.y),0).r;
    if(n==0u)n=texelFetch(triangles,ivec2(p.x,mate.y),0).r;
    if(n==0u)n=texelFetch(triangles,mate,0).r;
    if(n==0u)discard;
  }
  int k=int(n)-1,row=k/(2*grid.x);
  k-=row*2*grid.x;
  ivec2 a=ivec2(k>>1,row+(k&1)),b=ivec2((k+1)>>1,row+((k+1)&1)),c=ivec2((k>>1)+1,a.y);
  vec4 A=texelFetch(corners,ivec3(a,0),0),B=texelFetch(corners,ivec3(b,0),0),C=texelFetch(corners,ivec3(c,0),0);
  vec4 ra=texelFetch(corners,ivec3(a,1),0),rb=texelFetch(corners,ivec3(b,1),0)-ra,rc=texelFetch(corners,ivec3(c,1),0)-ra;
  // Homogeneous edge functions with the pixel at the origin, where they lose no digits.
  vec4 pa=projectView(A.xyz),pb=projectView(B.xyz),pc=projectView(C.xyz);
  vec2 at=2.*gl_FragCoord.xy/size-1.,step_=2./size;
  mat3x2 q=mat3x2(pa.xy-at*pa.w,pb.xy-at*pb.w,pc.xy-at*pc.w);
  mat3x2 qx=mat3x2(q[0]-vec2(step_.x*pa.w,0.),q[1]-vec2(step_.x*pb.w,0.),q[2]-vec2(step_.x*pc.w,0.));
  mat3x2 qy=mat3x2(q[0]-vec2(0.,step_.y*pa.w),q[1]-vec2(0.,step_.y*pb.w),q[2]-vec2(0.,step_.y*pc.w));
#define CROSS(u,v) ((u).x*(v).y-(u).y*(v).x)
#define SHARE(m) (vec2(CROSS(m[2],m[0]),CROSS(m[0],m[1]))/(CROSS(m[1],m[2])+CROSS(m[2],m[0])+CROSS(m[0],m[1])))
  vec2 s=SHARE(q),sx=SHARE(qx)-s,sy=SHARE(qy)-s;
  vec3 ab=B.xyz-A.xyz,ac=C.xyz-A.xyz;
  view=A.xyz+s.x*ab+s.y*ac;
  meshCell=A.w+s.x*(B.w-A.w)+s.y*(C.w-A.w);
  vec4 r=ra+s.x*rb+s.y*rc;
  world=r.xy;swellPos=r.zw;
  restX=sx.x*rb+sx.y*rc;
  restY=sy.x*rb+sy.y*rc;
  facet=cross(ab,ac);
  return wet;
}
uniform float peak,wavelength,skim,clearance;
uniform float glint, softness, baseRoughness2;
uniform float strainGain,waveStrain;
uniform float whitecaps,capSize; // how many crests break, and the usual height of a crest, metres
uniform vec2 capWay;             // how far a crest runs in one second
uniform float debugView,debugRange;
uniform vec3 bodyColor,midTint,zenithTint,sunLight;
uniform float fogReach,lowGain,midGain;
layout(location=0) out vec4 frag;
#ifdef GEOMETRY
// Height above the mean sea, slope in world axes, and how much of the pixel is water.
layout(location=1) out vec4 relief;
#endif
uniform vec3 simBody; // the water body was measured under this much light
uniform vec3 lowTint;
uniform sampler2D waterLayer;
uniform vec2 shadowOrigin;
uniform float surfaceSpan;
uniform bool aboveClouds;
// Aerial mode composites the visible clouds later. Here the layer is
// sunlight arriving at the sea, registered to the moving weather frame.
float waveSun(){
  if(surfaceSpan<=0.)return 1.;
  vec2 at=turn(simTurn)*(view.xz+boat)*.001;
  vec2 st=(at-shadowOrigin)/surfaceSpan+.5;
  float visible=texture(waterLayer,st).r;
  return mix(visible,1.,smoothstep(.25,.37,length(view.xz)*.001/surfaceSpan));
}
vec3 bodyLight(){return bodyColor*clamp(simCamera(seaLight())*simBody,0.,8.);}
float bodyShade=1.; // light that enters this face of a wave, against a level sea
vec3 optical(vec3 v,vec3 n,vec2 variance,vec3 body,out float mirrored){ // variance along the line of sight, and across
  // Radiance of a patch of waves smaller than the pixel. The patch has a
  // mean slope and a Gaussian spread of slopes. Integrate over the spread
  // along the line of sight, where the reflected elevation changes fastest,
  // by five-point Gauss-Hermite quadrature. Each facet counts by the area
  // it shows the eye, mirrors the sky with the Fresnel reflectance of its
  // own angle of incidence, and transmits the rest from the water body.
  // The spread across the line of sight moves the reflection sideways in
  // the sky. Near the horizon the sky lookup averages that; looking down,
  // where sideways is as wide as ahead, three points across cover it.
  vec2 spread=sqrt(max(variance,vec2(0.)));
  float sigma=spread.x;
  vec2 ahead=normalize(v.xz+vec2(0.,1.e-6));
  vec2 slope=-n.xz/max(n.y,1.e-3);
  float blur=log2(max(3.,spread.y*800.));
  // The dome packs more texels per degree around the horizon. Average
  // over that wider footprint when a whole field of facets fits a pixel.
  blur+=1.48*smoothstep(35.,105.,length(view));
  vec3 sum=vec3(0.),sky0=vec3(0.);
  float total=0.;
  mirrored=0.;
  float steep=smoothstep(.35,.6,-v.y);
  int across=steep>0.?3:1;
  for(int j=0;j<across;j++)for(int k=0;k<5;k++){
    float x=k==0?0.:(k<3?1.3556262:2.8569700)*(k%2==1?1.:-1.);
    float weight=k==0?.5333333:k<3?.2220759:.0112574;
    vec2 s=slope+ahead*x*sigma;
    if(j>0)s+=vec2(-ahead.y,ahead.x)*(j==1?1.7320508:-1.7320508)*spread.y;
    weight*=j==0?1.-steep/3.:steep/6.;
    vec3 m=normalize(vec3(-s.x,1.,-s.y));
    float facing=-dot(v,m);
    if(facing<=0.)continue;
    // projected area of a facet over a unit of level sea
    weight*=facing/m.y;
    float F=.02+.98*pow(1.-facing,5.);
    vec3 r=reflect(v,m);
    // A ray reflected downward meets another wave near grazing incidence
    // and continues to the sky just above the horizon.
    float e=asin(clamp(r.y,.002,1.));
    // The sky model is measured near the horizon and extended above the
    // frame: its brightness at 7 degrees and its brightness and colour at
    // 20 degrees and at 52 degrees and above are free.
    vec3 mid=midGain*midTint;
    vec3 tint=e<.12?vec3(mix(1.,lowGain,e/.12)):e<.35?mix(vec3(lowGain),mid,(e-.12)/.23):mix(mid,zenithTint,min(1.,(e-.35)/.55));
    // The long lens resolves a narrow golden strip at 3 degrees.
    if(e<.12)tint=e<.054?mix(vec3(1.),lowTint,e/.054):mix(lowTint,vec3(lowGain),(e-.054)/.066);
    vec3 incident=tint*skyLight(az(r),e,blur);
#ifdef WATER_ENVIRONMENT
    // Occlude only the part of the sky seen in this particular facet.
    // The same Fresnel weight and unresolved slope distribution apply.
    incident=environmentLight(view+vec3(boat.x,height,boat.y),r,spread,incident);
#endif
    sky0+=weight*F*incident;
    sum+=weight*(F*incident+(1.-F)*body);
    total+=weight;
  }
  // Where a crest has folded over, the eye meets the surface from behind:
  // shade it as a steep face, which shows the water body.
  if(total<=0.)return mix(body,skyLight(az(v),.3,blur),.02);
  mirrored=dot(sky0,LUMA)/max(1.e-9,dot(sum,LUMA));
  return sum/total;
}
// Seen at a low angle, facets tilted away hide behind those tilted towards
// the eye. The mesh does this for the waves it carries. The rest are only
// slopes of the shading normal, drawn as if every facet showed: move them by
// the difference between the mean slope of all facets and of the visible ones.
// \`missing\` is the variance of those slopes along the line of sight.
vec3 visibleFacet(vec3 v,vec3 n,float missing){
  float s=sqrt(max(missing,1.e-8));
  vec2 ahead=normalize(v.xz+vec2(0.,1.e-6));
  // cosine to the mean surface: the mesh's own normal at this pixel
  vec3 g=normalize(facet);
  if(g.y<0.)g=-g;
  // Far off, single triangles are smaller than a pixel: take the sea as level there.
  if(loosen>0.)g=normalize(mix(g,vec3(0.,1.,0.),smoothstep(40.,100.,length(view))));
  float open=clamp(-dot(v,g)/max(g.y,.2),.004,2.);
  float q=open/s;
  float density=.39894228*exp(-.5*q*q);
  float cdf=1./(1.+exp(-1.7*q));
  float shift=s*cdf/(q*cdf+density);
  vec2 slope=n.xz/max(n.y,1.e-3)-ahead*shift;
  return normalize(vec3(slope.x,1.,slope.y));
}
vec3 sunNow(){return simSun();}
// For Daily sail, while the sea turns: the blood that runs out from the hull, over the water as it was. The crests carry it
// ahead, and its edge glows. bled: how many metres it has come.
uniform vec3 hullAt;
vec3 spill(vec3 lit,vec2 p,float high){
  vec2 l=turn(-hullAt.z)*(p-hullAt.xy);
  float a=atan(l.x,l.y),rag=noise(p/(5.+bled*.18))+.5*noise(p.yx/(1.4+bled*.05))-.75;
  float d=length(max(abs(l)-vec2(.8,3.6),vec2(0.)))*(1.+.13*sin(3.*a+1.7)+.09*sin(5.*a-2.1)+.05*sin(11.*a+.6))+rag*min(bled,60.)*.2-high*1.6;
  float in_=(1.-smoothstep(bled*.9-.4,bled,d))*(1.-blood),rim=exp(-sq((d-bled*.97)/(.12+.035*bled)))*(1.-blood),light=dot(lit,LUMA);
  return mix(mix(lit,light*vec3(1.15,.022,.026)+light*light*vec3(.5,.1,.07),in_),vec3(.42,.018,.005)*(.3+.9*sat(.5+high)),.85*rim);
}
// Lamps near the water, mirrored by the same facets as the sun: long, broken paths toward the eye.
uniform int lampCount;
uniform vec4 lampAt[8];
uniform vec3 lampLight[8];
float masking(float cosine,float alpha2){
  return 2.*cosine/(cosine+sqrt(alpha2+(1.-alpha2)*cosine*cosine));
}
// Sunlight mirrored by the same facets: the sun's illuminance in the units
// of the sky map, spread over the slopes inside the pixel. Nothing here is
// fitted but the variance of waves too short for the transforms.
vec3 sunlit(vec3 v,vec3 n,vec2 variance){
  vec3 light=sun(),eye=-v;
  float nv=max(.02,dot(n,eye));
  if(sunH<=0.||dot(n,light)<=0.)return vec3(0.);
  vec3 h=normalize(light+eye);
  float c=dot(n,h);
  if(c<=0.)return vec3(0.);
  vec2 alpha=2.*max(variance,vec2(0.))+baseRoughness2+2.2e-5;
  vec2 delta=turn(-sunX)*(h.xz*n.y-n.xz*h.y);
  float tan2=max(0.,1.-c*c)/(c*c);
  vec2 axis2=delta*delta/max(dot(delta,delta),1.e-9);
  float D=exp(-tan2*dot(axis2,1./alpha))/(PI*sqrt(alpha.x*alpha.y)*c*c*c*c);
  float mean=.5*(alpha.x+alpha.y);
  float F=.02+.98*pow(1.-sat(dot(eye,h)),5.);
  return glint*sunNow()*D*F*masking(nv,mean)*masking(dot(n,light),mean)/(4.*nv);
}
vec3 lampsLit(vec3 at,vec3 v,vec3 n,vec2 variance){
  vec3 sum=vec3(0.),eye=-v;
  float nv=max(.02,dot(n,eye)),a=variance.x+variance.y+baseRoughness2+.0012;
  for(int i=0;i<8;i++){
    if(i>=lampCount)break;
    vec3 l=lampAt[i].xyz-at;
    float d2=dot(l,l);l/=sqrt(d2);
    float nl=dot(n,l);if(nl<=0.)continue;
    vec3 h=normalize(l+eye);
    float c=max(.05,dot(n,h)),tan2=max(0.,1.-c*c)/(c*c);
    float F=.02+.98*pow(1.-sat(dot(eye,h)),5.);
    sum+=lampLight[i]*exp(-tan2/a)/(PI*a*c*c*c*c)*F*masking(nv,a)*masking(nl,a)/(4.*nv*(d2+6.));
  }
  return sum;
}
// Slope means and second moments, integrated over a projected pixel.
// Each sample lies on the same world-space patch as the geometry.
vec4 filtered(sampler2D field,vec2 pos,vec2 span,float lod,float tile){
  float mip=lod-log2(tile);
  vec2 uv=pos/tile;
#ifdef WATER_GUIDE
  if(rawSlopes)return textureLod(field,uv,0.);
#endif
  vec4 center=textureLod(field,uv,mip);
  if(mip< -1.8)return center;
  vec2 d=.2*span/tile;
  vec4 inner=textureLod(field,uv-d,mip)+textureLod(field,uv+d,mip);
  vec4 outer=textureLod(field,uv-2.*d,mip)+textureLod(field,uv+2.*d,mip);
  vec4 mean=mix(center,.24*center+.22*inner+.16*outer,smoothstep(-1.8,-.1,mip));
  // At grazing angles the pixel covers a long, narrow strip of sea. Add
  // samples along that strip instead of blurring neighbouring crests across it.
  if(loosen>0. && mip>-.5){
    float aspect=length(span)*float(N)/exp2(lod);
    float narrow=smoothstep(3.6,6.,aspect)*smoothstep(-.5,.7,mip);
    if(narrow>0.){
      vec4 line=.19*center+.168*inner+.125*outer;
      line+=.078*(textureLod(field,uv-3.*d,mip)+textureLod(field,uv+3.*d,mip));
      line+=.034*(textureLod(field,uv-4.*d,mip)+textureLod(field,uv+4.*d,mip));
      mean=mix(mean,line,narrow);
    }
  }
  return mean;
}

// Second moments along two axes, after a turn, for waves with no preferred diagonal.
vec2 turnedMoment(vec2 m,mat2 r){
  float c2=2.*r[0][0]*r[0][0]-1.;
  return .5*(m.x+m.y)+.5*(m.x-m.y)*c2*vec2(1.,-1.);
}
// The same patch of sea from scattered copies: means add with their weights, variances
// with squared weights. \`basis\` leads to the axes that the second moments are kept in.
vec4 scattered(sampler2D field,vec4 own,Untiled u,vec2 at,vec2 span,float lod,float tile,mat2 basis){
  vec2 mean=u.near*own.xy,o=basis*own.xy;
  vec2 spread=u.near*u.near*(own.zw-o*o);
  for(int i=0;i<3;i++){
    vec4 part=filtered(field,copyAt(u,i,at,tile),u.turned[i]*span,lod,tile);
    vec2 p=basis*part.xy;
    mean+=u.weight[i]*(transpose(u.turned[i])*part.xy);
    spread+=u.weight[i]*u.weight[i]*turnedMoment(part.zw-p*p,u.turned[i]);
  }
  o=basis*mean;
  return vec4(mean,spread+o*o);
}

// The variance of slopes finer than \`mip\` around a point, from the same copies as the waves.
// Read from the plain tile it would draw the tile's repeats across the sea in rows.
vec2 unseen(sampler2D field,vec2 at,float tile,float mip,mat2 basis,Untiled u){
  vec4 own=u.near>0.?textureLod(field,at/tile,mip):vec4(0.);
  vec2 o=basis*own.xy,sum=u.near*u.near*max(own.zw-o*o,vec2(0.));
  if(u.near<1.)for(int i=0;i<3;i++){
    vec4 part=textureLod(field,copyAt(u,i,at,tile)/tile,mip);
    vec2 p=basis*part.xy;
    sum+=u.weight[i]*u.weight[i]*turnedMoment(max(part.zw-p*p,vec2(0.)),u.turned[i]);
  }
  return sum;
}
// In a trough the eye can be level with the mean sea or under it. What counts then is the water below it.
float eyeOver(){return max(height,min(clearance,1.));}
vec2 fronts(vec2 ahead,float depth,float integration,float distanceScale,float density){
  // Use inverse range at the horizon so the number of strips per
  // pixel stays bounded. A quadratic kernel prevents seams as a strip
  // enters or leaves the footprint, even with a rising camera.
  float row=log2(1.+distanceScale*depth/eyeOver())*density;
  float u=fract(row);
  vec3 weights=normalize(vec3(.5*sq(1.-u),.5+u-u*u,.5*u*u));
  vec2 face=vec2(0.);
  for(int j=0;j<3;j++){
    float reach=distanceScale/max(.01,exp2((floor(row)-.5+float(j))/density)-1.);
    float across=reach/focal*(540./size.y)*integration;
    vec2 at=seaCoords(boat+ahead*reach);
    vec2 axis=turn(.274)*ahead*min(.18*peak,reach*.006);
    float mip=log2(max(.029*peak,.78*across)*float(N)/tiles.x);
    vec2 value=textureLod(slopeMap0,at/tiles.x,mip).xy;
    value+=.5*(textureLod(slopeMap0,(at+axis)/tiles.x,mip).xy+textureLod(slopeMap0,(at-axis)/tiles.x,mip).xy);
    face+=.5*value*weights[j];
  }
  return face;
}
// Match the camera axes and scale of analysis/surface_export.py.
vec3 normalMap(vec2 slope){
  vec2 s=turn(-spin)*slope;
  vec3 m=normalize(vec3(s.x,1.,s.y));
  return vec3(.5+2.*m.x,.5+2.*m.z,m.y);
}
vec3 heightMap(float h,float span){
  float u=.5+.5*h/length(vec2(h,span));
  return mix(mix(vec3(.025,.103,.202),vec3(.081,.56,.6),sat(2.*u)),vec3(1.,.936,.68),sat(2.*u-1.));
}
uniform float highUp,seaOnly;
flat in vec3 frameLevel[LEVELS];
// The clear sky level with an eye high above the sea, by the angle from the sun.
vec3 levelLight(float turned){
  float x=clamp(sqrt(turned/PI)*float(LEVELS-1),0.,float(LEVELS-1));
  int i=int(x+.5);
  float f=x-float(i);
  vec3 b=frameLevel[i],a=i>0?frameLevel[i-1]:frameLevel[1],c=i<LEVELS-1?frameLevel[i+1]:frameLevel[LEVELS-2];
  return a*(.5*sq(.5-f))+b*(.75-f*f)+c*(.5*sq(.5+f));
}
// Light the air scatters in front of the sea. Toward the horizon it meets the sky there. Air
// over nearer water is lit from all around, so single clouds on the horizon leave no mark on it.
vec3 hazeLight(float a,float wide){
  vec3 light=skyLight(a,.012,4.);
  if(wide<=0.)return light;
  vec3 sum=vec3(0.);float all=0.;
  for(int i=-4;i<=4;i++){
    float x=.11*float(i),w=exp(-x*x/.08);
    sum+=w*skyLight(a+x,.012,5.8);all+=w;
  }
  return mix(light,sum/all,wide);
}
void shade(){
  vec3 v=normalize(view);
  float depth=max(-v.y,.00001);
  float range=length(view);
  float y=-above(film(gl_FragCoord.xy/size));
  vec2 gx=restX.xy,gy=restY.xy;
  vec2 major=dot(gx,gx)>dot(gy,gy)?gx:gy;
  // At silhouettes adjacent fragments can straddle a fold. Bound their
  // derivatives by the footprint of a flat sea along the same ray.
  float scale=range/focal*(540./size.y);
  float span=clamp(length(major),scale,2.*scale/depth);
  // Near the surface the eye sees the fronts of small waves rather than
  // the plane behind them. Their RMS slope limits the apparent stretch.
  float tilt=loosen>0. ? (1.-smoothstep(8.,25.,height))*min(.05,.25*sqrt(baseRoughness2)) : 0.;
  float aerial=smoothstep(8.,32.,height);
  if(loosen>0.)aerial=max(aerial,smoothstep(25.,90.,range)); // so is the far sea from any height
  if(aerial>0.){
    // Principal length of the pixel ellipse. Division by the pixel scale
    // keeps the eigenvalue calculation well conditioned at the horizon.
    vec2 u=gx/scale,w=gy/scale;
    float a=dot(u,u),b=dot(w,w);
    float stretch=sqrt(.5*(a+b+length(vec2(a-b,2.*dot(u,w)))));
    // Blend the geometric estimate toward the pinhole projection as
    // unresolved surfaces flatten. Suppress spikes at occluding contours.
    // At sea level, near-facing facets occlude the troughs. The
    // projected area of the visible water is larger than that of a flat
    // plane at grazing incidence, especially near the horizon.
    float faceTilt=max(grazingSlope/(1.+.085*height),tilt);
    float aspect=inversesqrt(depth*depth+faceTilt*faceTilt+1.e-7);
    float smoothSpan=scale*mix(clamp(stretch,1.,2.*aspect),aspect,smoothstep(.018,.19,scale));
    span=mix(span,smoothSpan,aerial);
  }
  // A soft lens spreads every point over the same angle at any output
  // resolution, half a 540-line film pixel. A sharp one resolves the pixel.
  float integration=mix(size.y/1080.,1.,dusk) * mix(1.,resolutionScale,smoothstep(840.,2060.,size.y));
  integration=mix(1.,integration,min(1.,lensBlur));
  span*=integration;
  scale*=integration;
  float footprint=max(scale*.75,span*.22);
  mat2 rot=turn(.49), longRot=turn(.274+swellAngle);
  vec2 stepUV=normalize(major+1.e-8)*span;
  vec2 sxz=restX.zw,syz=restY.zw;
  vec2 alongSwell=normalize((dot(sxz,sxz)>dot(syz,syz)?sxz:syz)+1.e-8)*span;
  if(aerial>0.){
    // Transport one continuous pixel footprint through all five bands.
    // The long axis of a foreshortened patch points away from the eye.
    // Blend towards a circular footprint at nadir, without switching
    // between screen derivatives as the camera pitches or rolls.
    float width=length(vec2(.69*scale,(loosen>0. ? .118 : .165)*span));
    vec2 radial=v.xz*(span/sqrt(.15+dot(v.xz,v.xz)));
    vec2 a=turn(.274)*radial,b=swellCoords(radial);
    // The integration taps are symmetric. Use the nearer sign to
    // interpolate the axes without the offsets cancelling each other.
    stepUV=mix(stepUV,dot(stepUV,a)<0.?-a:a,aerial);
    alongSwell=mix(alongSwell,dot(alongSwell,b)<0.?-b:b,aerial);
    footprint=mix(footprint,width,aerial);
  }
  // One row of pixels to the next is a long step over the far sea, often past several waves.
  // Average over all of that step, or every row shows a wave of its own and flickers as the
  // camera bobs. What is averaged away stays as the spread of slopes.
  float leap=0.;
  if(loosen>0.){
    float ratio=length(view.xz)/eyeOver();
    leap=scale*ratio*inversesqrt(1.+sq(ratio*tilt));
    footprint=max(footprint,.144*leap*smoothstep(.25,1.3,leap/max(peak,.5)));
  }
  float lod=log2(footprint*float(N))+softness;
  // Even the variance in a narrow strip can jump between successive
  // rows. Widen the average for each band as its waves become unresolved.
  // A pixel may already span several wind waves and only part of a swell.
  // From just above a crest the projection changes quickly over the
  // last few rows. Start integrating before a pixel spans a whole wave.
  float periods=leap/max(peak,.5);
  float grazing=(1.-smoothstep(.025,.046,depth*focal/540.))*(1.-smoothstep(720.,1650.,eyeOver()*focal));
  float windWidth=leap*mix(.98*smoothstep(.82,3.1,periods),1.24*smoothstep(.14,1.1,periods),grazing);
  float longWidth=.75*leap*smoothstep(.04,.44,leap/wavelength);
  float windLod=log2(max(footprint,windWidth)*float(N))+softness;
  float longLod=log2(max(footprint,longWidth)*float(N))+softness;
  Untiled cells=untile(world,length(view.xz));
  // Far off only the scattered copies count.
  vec4 A=cells.near>0.?filtered(slopeMap0,world,stepUV,windLod,tiles.x):vec4(0.);
  mat2 basis=turn(-sunX-.274);
  if(cells.near<1.)A=scattered(slopeMap0,A,cells,world,stepUV,windLod,tiles.x,basis);
  // Toward the horizon a pixel spans many waves. Their mean slope is nothing and their
  // spread is all that shows; a few samples of them would beat against the pixels.
  float drawn=loosen>0.?1.-aerial*smoothstep(.6,5.3,max(span,leap)/max(peak,.5)):1.;
  A.xy*=drawn;
  // Couple the shortest waves to local compression on the wind sea.
  // Carry the same phase offset and energy into the filtered moments.
  vec4 windSea=windField(dispMap0,world,lod-log2(tiles.x),cells)*drawn;
  vec2 capillary=world-advection*windSea.xz;
  float rippleLod=windLod;
  vec2 ripplePos=transpose(rot)*capillary;
  vec4 B=filtered(slopeMap1,ripplePos,transpose(rot)*stepUV,rippleLod,tiles.y);
  // From high up many tiles of ripples show at once. Once a pixel spans a tile it shows none.
  float seen=aloft(tiles.y,tiles.y)*(1.-smoothstep(-3.,-1.,rippleLod-log2(tiles.y)));
  if(seen>0.){
    Untiled loose=scatter(ripplePos,tiles.y,seen,loosen);
    B=scattered(slopeMap1,B,loose,ripplePos,transpose(rot)*stepUV,rippleLod,tiles.y,basis*rot);
  }
  // Unresolved wind waves still break up the long reflections across
  // the ray. Take samples at real ranges, spaced geometrically so each
  // covers a similar fraction of the apparent depth of the water.
  float skipped=leap*size.y/(1080.*integration*max(peak,.5));
  float faces=.57*smoothstep(.035,.56,skipped)*(1.-smoothstep(8.,25.,height));
  faces*=mix(.2,1.,smoothstep(.61,1.24,peak));
  if(faces>0.){
    vec2 ahead=normalize(v.xz);
    // At greater altitude or magnification a strip can project onto
    // many rows. Blend fixed range grids so lifting the camera never
    // drags a wave across the water.
    float finer=smoothstep(1270.,4150.,eyeOver()*focal);
    vec2 face=vec2(0.);
    if(finer<1.)face+=sqrt(1.-finer)*fronts(ahead,depth,integration,78.,29.);
    if(finer>0.)face+=sqrt(finer)*fronts(ahead,depth,integration,216.,46.);
    float projected=depth*focal/540.;
    face*=smoothstep(.0,.022,projected)*(1.-.68*smoothstep(.005,.019,B.z+B.w));
    vec2 old=basis*A.xy;
    A.xy=A.xy*sqrt(1.-faces*faces)+face*faces;
    vec2 updated=basis*A.xy;
    // Transfer the slope we can now see out of the unresolved spread.
    // Bound the transfer so a single steep facet cannot erase the
    // roughness of all the other waves inside the pixel.
    vec2 missing=max(A.zw-old*old,vec2(0.));
    vec2 seen=basis*face*faces;
    A.zw+=updated*updated-old*old-min(.61*missing,seen*seen);
  }
  Untiled apart=scatter(swellPos,tiles.z,aloft(length(view.xz),tiles.z),.22*loosen);
  vec4 C=apart.near>0.?filtered(slopeLong,swellPos,alongSwell,longLod,tiles.z):vec4(0.);
  if(apart.near<1.)C=scattered(slopeLong,C,apart,swellPos,alongSwell,longLod,tiles.z,basis*longRot);
  // Sample compression on the same moving surface. Scale both slope
  // and variance to keep reflection roughness consistent across mips.
  float drawnLong=loosen>0.?1.-aerial*smoothstep(.16,1.36,max(span,leap)/wavelength):1.;
  C.xy*=drawnLong;
  float compression=textureLod(dispLong,swellPos/tiles.z,lod-log2(tiles.z)).w;
  vec2 crossSlope=vec2(0.);
  if(hasTrain){
    vec2 q=trainCoords(turn(swellAngle)*swellPos);
    vec2 alongTrain=turn(swellAngle-trainAngle)*alongSwell;
    vec4 train=filtered(trainMap,q,alongTrain,lod,trainTile);
    Untiled other=scatter(q,trainTile,aloft(length(view.xz),trainTile),.3*loosen);
    if(other.near<1.){
      train*=other.near;
      for(int i=0;i<3;i++){
        vec4 part=filtered(trainMap,copyAt(other,i,q,trainTile),other.turned[i]*alongTrain,lod,trainTile);
        train+=other.weight[i]*vec4(part.xy,transpose(other.turned[i])*part.zw);
      }
    }
    crossSlope=turn(trainAngle)*train.zw*drawnLong;
    compression+=train.y;
  }
  compression*=drawnLong;
  float amp=clamp(1.+strainGain*compression,.5,1.6)*shortAmplitude(windSea.w);
  B*=vec4(vec2(amp),vec2(amp*amp));
  float wind=clamp(1.+waveStrain*compression,.58,1.48);
  A*=vec4(vec2(wind),vec2(wind*wind));
  vec4 fineBand=vec4(0.);
  if(capillaryStrength>0.){
    // Carry centimetre ripples with the larger orbital motion, sampling
    // both axes over the same footprint used for the other cascades.
    mat2 microRot=turn(-.92);
    vec3 rider=textureLod(dispMap1,transpose(rot)*capillary/tiles.y,lod-log2(tiles.y)).xyz;
    vec2 shortPos=transpose(microRot)*(capillary-fineDrift*rot*rider.xz*shortAmplitude(windSea.w));
    fineBand=filtered(slopeMicro,shortPos,transpose(microRot)*stepUV,lod,microTile);
    fineBand.xy=microRot*fineBand.xy;
    fineBand*=vec4(vec2(amp),vec2(amp*amp));
  }
  vec2 slope=turn(-.274)*(A.xy+rot*B.xy+longRot*C.xy+fineBand.xy)+crossSlope;
#ifndef WATER_ENVIRONMENT
  if(boatEnabled)slope+=wakeSurface(view.xz+boat,footprint).yz;
#endif
  vec3 n=normalize(vec3(slope.x,1,slope.y));
  float nv=max(0.,-dot(v,n));
  vec3 r=reflect(v,n);
  float fresnel=.02+.98*pow(1.-sat(nv),5.);
  float a=az(v);
  // The far sea ends softly at the horizon. A crest near the eye can stand above it.
  float edge=max(smoothstep(-.65,.65,y),1.-smoothstep(160.,600.,range));
#ifdef GEOMETRY
  relief=vec4(view.y+height,slope,edge);
#endif
#ifndef WATER_GUIDE
  // The two map comparisons only need the surface. Skip lighting the
  // water, tracing its reflection and shading the sun and the wake foam.
  if(debugView==1.||debugView==8.){
    vec3 shown=debugView==1.?normalMap(slope):heightMap(view.y+height,debugRange);
    if(edge<1.)shown=mix(sky(a,0.,0.),shown,edge);
    frag=vec4(shown,0.);
    return;
  }
#endif
  // Sub-grid bubbles belong to the material. Keep them out of the
  // geometric slope readback and light the wake with their own normal.
  Froth froth=clearWater;
#ifndef WATER_ENVIRONMENT
  if(boatEnabled&&whitecaps>0.&&drawn>.02){
    // Only the highest part of a crest breaks, in patches that belong to the water.
    float limit=mix(3.05,1.15,sqrt(whitecaps)),capLod=lod-log2(tiles.x);
    vec2 way=turn(.274)*capWay,place=view.xz+boat;
    float patches=.55*noise(place*.21+.05*clock)+.45*noise(turn(1.1)*place*.57-.09*clock);
    float at=windSea.y/capSize+1.5*(patches-.5);
    windLip=.95*drawn*smoothstep(limit,limit+.55,at);
    for(int i=1;i<4;i++){
      float ago=.42*float(i);
      float was=windField(dispMap0,world+way*ago,capLod,cells).y/capSize+1.5*(patches-.5);
      windFilm=max(windFilm,.8*drawn*exp(-.75*ago)*smoothstep(limit,limit+.7,was));
    }
  }
  if(boatEnabled){
    froth=aeration(view.xz+boat,turn(swellAngle)*swellPos,footprint);
    slope+=froth.slope;
    n=normalize(vec3(slope.x,1.,slope.y));
    r=reflect(v,n);
  }
#endif
  float roughAir=wakeTurbulence*(.65*froth.air+.35*froth.cover);
  // For resolved waves, integrate the local linearized normal over
  // the footprint. For smaller waves the filtered second moments retain
  // the slope variance that would disappear from the averaged normal.
  vec3 mips=vec3(windLod,rippleLod,longLod)-log2(tiles);
  vec3 coverage=smoothstep(vec3(-.7),vec3(.8),mips);
  vec2 u=basis*A.xy, w=basis*(rot*B.xy), z=basis*(longRot*C.xy);
  vec2 moment=coverage.x*(A.zw-u*u)+coverage.y*(B.zw-w*w)+coverage.z*(C.zw-z*z);
  vec2 fineAxes=basis*fineBand.xy;
  moment+=smoothstep(-.7,.8,lod-log2(microTile))*(fineBand.zw-fineAxes*fineAxes);
  vec2 sx=turn(-sunX)*dFdx(slope),sy=turn(-sunX)*dFdy(slope);
  vec2 resolved=(sx*sx+sy*sy)*sq(integration)/12.;
  // Blend the two overlapping estimates of the same roughness with
  // continuous derivatives as the projected waves shrink below a pixel.
  vec2 local=resolved/(sqrt(sqrt(1.+pow(resolved/.003,vec2(4.)))));
  vec2 distant=max(moment,vec2(0.));
  vec2 blended=.5*(local+distant+sqrt((local-distant)*(local-distant)+.10*local*distant));
  vec2 variance=mix(max(min(resolved,vec2(.003)),distant),blended,aerial);
  // Air between the eye and distant water scatters in the light of the
  // horizon sky and hides the water, both in linear light.
  // baseRoughness2 is the slope variance of waves below the FFT cutoff,
  // the same that widens the sun's glint.
  // Slope variance between the scale of the mesh and that of the pixel,
  // along the line of sight.
  // Averaged over the pixel's whole length: from high up it covers more than a tile, and one
  // sample in it would draw the tile's repeats against the rows of pixels.
  float cellLod=loosen>0.?mix(meshCell,max(meshCell,log2(max(span,1e-4)*float(N))),aerial):meshCell;
  vec4 coarseB=textureLod(slopeMap1,transpose(rot)*capillary/tiles.y,cellLod-log2(tiles.y));
  vec2 ub=basis*(rot*coarseB.xy);
  vec2 between=unseen(slopeMap0,world,tiles.x,cellLod-log2(tiles.x),basis,cells)*wind*wind+max(coarseB.zw-ub*ub,vec2(0.))*amp*amp-max(moment,vec2(0.));
  // Once a pixel averages whole waves this is the small difference of two samples, which is
  // noise. Take the same share of the smooth total instead.
  // Steep small waves spread too wide for one tilted normal: it would draw the far sea as a
  // band of its own. Leave more of them to the spread, as nearer by, and all of them for the sun.
  float steepness=smoothstep(.015,.05,moment.x+moment.y);
  float hidden=mix(.75,.3,steepness);
  between=mix(max(between,vec2(0.)),hidden*moment,1.-drawn);
  moment*=mix(1.,1.-hidden,1.-drawn);
  vec3 level=n;
  vec2 sight=turn(-sunX)*normalize(v.xz+vec2(0.,1.e-6));
  n=visibleFacet(v,n,dot(max(between,vec2(0.)),sight*sight));
  vec2 spread=vec2(dot(moment,sight*sight),dot(moment,sight.yx*sight.yx))+.5*baseRoughness2;
  // Unresolved bubbles broaden the sky reflection and extinguish the
  // narrow water glint under a whitecap before the lens spreads it.
  spread+=.011*roughAir;
  variance+=.011*roughAir;
  if(skim>0.&&sunH>0.){
    // A face turned to the sun takes in more light than one turned away. Where the eye looks
    // toward the sun through a crest, light comes out of it that went in behind.
    vec3 s=sun();
    float up=max(.12,s.y),direct=.55*smoothstep(.02,.3,s.y);
    float lean=clamp(dot(n,s)/(n.y*up),0.,2.5);
    float crest=smoothstep(-.05,.45,(view.y+height)/max(.25,peak*.25));
    float through=crest*sq(sat(dot(normalize(vec3(v.x,-.15,v.z)),normalize(vec3(s.x,.15,s.z)))))*sat(length(slope)*2.5);
    bodyShade=mix(1.,1.-direct+direct*lean+1.6*direct*through,skim*exp(-range/40.));
  }
  // Backscatter from entrained air passes through the same refracting
  // interface as the body of the sea, under the reflected sky.
  vec3 body=bodyLight()*bodyShade;
  float visible=waveSun();
#ifdef WATER_ENVIRONMENT
  // Apply the scene shadow before the lens spreads bright sun glints.
  float sunAccess=environmentSun(view+vec3(boat.x,height,boat.y));
  visible*=sunAccess;
  body*=mix(.38,1.,sunAccess);
#endif
  if(froth.air>0.)body=mix(body,bubbleLight()*vec3(.063,.183,.176),froth.air);
  float mirrored;
  vec3 lit=optical(v,n,spread,body,mirrored);
  float sunSpot=0.;
  if(sunNow().g>0.){
    // Occlusion narrows the distribution of facets that can reflect
    // the sun once the wind sea is smaller than a pixel.
    float apart=steepness*(1.-drawn);
    lit+=visible*sunlit(v,apart>0.?normalize(mix(n,level,apart)):n,variance*(1.-.53*(1.-steepness)*(1.-drawn)));
  }
  if(lampCount>0)lit+=min(vec3(1.6),lampsLit(view+vec3(boat.x,height,boat.y),v,n,variance));
#ifndef WATER_ENVIRONMENT
  if(boatEnabled)lit=churn(lit,view+vec3(boat.x,height,boat.y),froth,n,r);
#endif
  if(sunNow().g>0.)sunSpot=max(0.,dot(lit,LUMA)-1.);
  float thick=1.-exp(-range*.0016*fogReach);
  // The horizon shows what air scatters for each angle from the sun. A ray
  // that looks down takes the light of the bearing with its own angle.
  // A sun below the horizon counts as on it. Bearings alone would meet in a point straight down.
  float up=max(sunH,0.);
  float turned=acos(clamp((dot(v.xz,vec2(sin(sunX),cos(sunX)))*cos(up)+v.y*sin(up))/max(.05,cos(up)),-1.,1.));
  float wide=smoothstep(.002,.035,depth)*smoothstep(.002,.01,thick);
  float right=smoothstep(-.12,.12,v.x*cos(sunX)-v.z*sin(sunX));
  vec3 air=vec3(0.);
  if(right>0.)air+=right*hazeLight(sunX+turned,wide);
  if(right<1.)air+=(1.-right)*hazeLight(sunX-turned,wide);
  // Far above the sea the sky at eye level is not the one the water mirrors.
  if(highUp>0.)air=mix(air,levelLight(turned),highUp);
  lit=mix(lit,air,thick);
  if(aboveClouds){vec4 low=textureLod(waterLayer,gl_FragCoord.xy/size,0.);lit=lit*low.a+simCamera(low.rgb);}
  if(bled>0.)lit=spill(lit,view.xz+boat,view.y+height);
  vec3 col=255.*encode(lit);
  // Among or over clouds the sky at the horizon is not the one seen from the water, and mixing
  // that in would draw a line. The air has already brought the two colours together there.
  float blend=max(edge,seaOnly);
  if(blend<1.)col=mix(255.*sky(a,0.,0.),col,blend);
  frag=vec4(max(col/255.,vec3(0)),min(SPOT,sunSpot));
  if(debugView>0.){
    // Debug pane: show one intermediate quantity of the surface model.
    float u=.5+.5*(view.y+height)/debugRange;
    if(debugView==3.)u=degrees(atan(length(slope)))/20.;
    if(debugView==4.)u=.5+windSea.w;
    if(debugView==5.)u=fresnel;
    if(debugView==6.)u=mirrored;
    if(debugView==7.)u=log2(max(1.e-6,footprint)*1000.)/log2(1000.);
    vec3 shown=mix(mix(vec3(.025,.103,.202),vec3(.081,.56,.6),sat(2.*u)),vec3(1.,.936,.68),sat(2.*u-1.));
    frag=vec4(mix(sky(a,0.,0.),shown,edge),0.);
  }
#ifdef WATER_GUIDE
  inspectWater(frag,view.y+height,length(slope),nv,windSea.w,footprint,mirrored);
#endif
}
void main(){
  bool wet=locate();
  shade();
  if(!wet)discard;
}
`,
}
