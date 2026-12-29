// Sails every lesson with a simple robot, and checks each one can be finished.
import * as S from '../game/sim.js';import * as G from '../game/geo.js';import * as L from '../game/lessons.js'
const {norm,clamp}=S
const steer=(b,rel)=>{const here=norm(b.h-b.wind.from);let t=norm(rel-here);return clamp(-t/16,-1,1)*(b.v<0?-1:1)}
export const wantFor={
 points:[[90],[66],[48],[135],[171]],tack:[[49],[49,,'call'],[-49],'mark'],
 irons:[[0,1],['port'],[70],['other']],groove:[[47],[-47],[-47],'mark'],run:[[140],[168],[140]],
 jibe:[[140],[140,.3],[-150,.3],[-140],[150,.3]],
 both:[[86],[86],[86],[86],[48]],
 stop:[[66],[66,1],[66],'stop'],rules:['behind','hold','behind','over'],
 lights:['over','behind','hold2','slow'],mob:[[90],[90],[-60],'below','stopP'],hove:[[49],[49,,'jib'],[-49],[-55,1],['hove',1]],
 gusts:[[49],[49]],reef:[[60],[60,1,'reef'],[60],'mark'],current:['point','crab','crab'],channel:['ship'],check:['mark','mark','mark','stop'],
 moor:['slow3','luff',[0,1],['port',1],['away']],dock:['slow3','luff',[0,1]],leave:[['port',1],['port',1],['away']],harbor:['aside','slow3','berth']}
export function robot(course){
 const auto=S.autopilot();let sheet=.5,jib=.5,wait=0
 return (b,dt)=>{
  const plan=(wantFor[course.key]??[])[b.stage]??'mark',mark=course.marks[b.next],out={tiller:0,press:null};let goal=S.sheetFor(S.idealBoom(b.a)),rel=null
  if(course.strong)goal=clamp(S.sheetFor(S.idealBoom(b.a)+Math.max(0,Math.abs(b.heel??0)-15)*4),0,1)
  const to=p=>norm(S.bearingTo(b,p)-b.wind.from)
  if(Array.isArray(plan)){let[a,sh,press]=plan
   if(a==='port'){out.tiller=1}else if(a==='other'){const s=-b.memo.side;if(b.a<52&&b.v<1.2){out.tiller=b.v<.3?s:-s;goal=1}else rel=s*70}
   else if(a==='hove'){out.tiller=b.side}else if(a==='away'){if(b.a<60&&b.v<1){out.tiller=1;goal=1}else rel=100*Math.sign(norm(b.h-b.wind.from)||1)}else rel=a
   if(sh!==undefined)goal=sh;if(press)out.press=press
   if(course.key==='irons'&&b.stage===1)goal=1
  }else if(plan==='mark'||plan==='crab'){const n=auto(b,course,dt);if(plan==='crab'){const g=S.overGround(b);rel=norm(norm(b.h-b.wind.from)+norm(S.bearingTo(b,mark)-g.h))}else{out.tiller=n.tiller;goal=n.sheet;rel=null}}
  else if(plan==='point')rel=to(mark)
  else if(plan==='stop'||plan==='stopP'){const p=plan==='stop'?mark:b.others[0],d=Math.hypot(p.x-b.x,p.z-b.z);rel=to(p)
   if(course.key==='check'&&Math.abs(rel)<50){const n=auto(b,course,dt);out.tiller=n.tiller;goal=n.sheet;rel=null}
   if(course.key==='check'&&rel!==null&&Math.abs(rel)>85&&d>40)rel=rel; if(d<b.v*4.6)goal=1;else if(b.v<1.3)goal=S.sheetFor(S.idealBoom(b.a))}
  else if(plan==='slow3'||plan==='berth'){const p=mark,d=Math.hypot(p.x-b.x,p.z-b.z);rel=to(plan==='berth'&&d>19?{x:p.x-3,z:p.z-17}:p);if(b.v>(d<45?3:4.4))goal=1;if(plan==='berth'&&(d<19||b.memo.up)){b.memo.up=1;rel=b.beside?0:clamp(to(mark),-25,25);goal=1}}
  else if(plan==='luff'){goal=1;rel=course.key==='moor'?clamp(to(mark),-20,20):b.beside?0:14}
  else if(plan==='aside'){rel=b.z>-30?115:80;goal=b.x>50?1:b.v>3.4?1:goal}
  else if(plan==='below'){rel=b.memo.keepRel??=(b.side>0?-1:1)*140}
  else if(plan==='behind'){const high=course.key==='rules'&&b.stage;rel=b.memo.t<13?(high?64:112):(high?100:78);if(high)goal=b.memo.t<12?1:goal}
  else if(plan==='hold')rel=-78
  else if(plan==='hold2')rel=78
  else if(plan==='slow'){rel=-52;goal=1}
  else if(plan==='over'){const o=b.others[0];const d=o.x-b.x;rel=d>24?62:d>-15&&b.z-o.z<28?66:88}
  else if(plan==='ship'){const o=b.others[0],a=o.h*Math.PI/180,s=(b.x-o.x)*Math.sin(a)+(b.z-o.z)*Math.cos(a);rel=to(mark);if(s>-110)goal=1}
  sheet+=clamp(goal-sheet,-.55*dt,.55*dt);if(rel!==null)out.tiller=steer(b,rel);out.sheet=sheet;if(course.shows?.includes('both')){const j=[goal,1,0,goal,goal][b.stage];jib+=clamp(j-jib,-.55*dt,.55*dt);out.jib=jib}return out}
}
export function play(course,limit=400,hook){
 const b=S.newBoat(course),r=robot(course),dt=1/30,log=[]
 while(!b.done&&b.t<limit){const n=r(b,dt)
  if(n.press==='call')b.calledUntil=b.t+9;if(n.press==='jib'&&b.jib!=='held')S.holdJib(b);if(n.press==='reef'&&b.drive<.45)b.reef=true
  S.step(b,course,n,dt);hook?.(b);for(const e of b.events.splice(0)){if(e==='again')log.push(`s${b.stage}: ${b.note}`);if(e==='aground')log.push('AGROUND')}
  if(log.length>6)break}
 return[b,log]}
if(process.argv[1].endsWith('lessons.mjs')){
for(const l of L.LESSONS){const c=L.makeLesson(l.key,G.spotFor);c.blocked=(x,z)=>G.blocked(c.spot,x,z);let low=1e9,hh=0;const[b,log]=play(c,400,b=>{low=Math.min(low,G.clearance(c.spot,b.x,b.z));hh=Math.max(hh,Math.abs(b.heel))})
 console.log(b.done?'ok ':'NO ',l.key.padEnd(8),'t',b.t.toFixed().padStart(4),'stage',b.stage,'/',c.steps.length,'clear',low.toFixed(),'heel',hh.toFixed(),log.join(' | ').slice(0,260),b.done?'':JSON.stringify([b.x,b.z,b.h,b.v,b.a].map(v=>+v.toFixed(1))))}}
