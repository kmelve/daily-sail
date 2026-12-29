// Pictures of the three real harbors in test/harbors, sailed into by the same robot as the walk. Look at them before a change to
// the 3D view is merged: chase and cockpit, on the way in and tied up. See "3D in harbors" in DESIGN.md.
// Needs node 22, a display (xvfb-run -a), and gl and @napi-rs/canvas installed next to it.
// node harbors.mjs OUTDIR marina,ryc,getxo  env: W H SHOTS (out,wall,in,near,lines,docked) VIEWS (chase,helm,shore, and chase@90 to look
// 90 degrees to starboard) KN FROM UTC (hour) SITE (another copy's game folder) DATA (its harbors) HAUL=1 (the sheet pulled in at the berth)
import createGL from 'gl';import fs from 'fs';import {fileURLToPath} from 'url';import {createCanvas,loadImage} from '@napi-rs/canvas'
globalThis.WebGLTexture=(await import(import.meta.resolve('gl').replace(/[^/]*$/, '') + 'src/javascript/webgl-texture.js')).WebGLTexture
const E=process.env,SITE=E.SITE||new URL('../game/', import.meta.url).pathname,DATA=E.DATA||new URL('../test/harbors/', import.meta.url).pathname,W=+(E.W||960),H=+(E.H||600);globalThis.devicePixelRatio=1
const gl=createGL(W,H,{preserveDrawingBuffer:true,antialias:false,alpha:false},{contextType:'webgl2'})
globalThis.fetch=async u=>{const b=fs.readFileSync(fileURLToPath(u));return{ok:true,text:async()=>b.toString(),blob:async()=>b,arrayBuffer:async()=>b.buffer}}
globalThis.createImageBitmap=async b=>{const i=await loadImage(Buffer.from(b)),c=createCanvas(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height);return{width:i.width,height:i.height,data:new Uint8Array(d.data),close(){}}}
globalThis.OffscreenCanvas??=class{constructor(w,h){return createCanvas(w,h)}}
import {wrap} from './dbg.mjs'
globalThis.LOOK=null;const wg=wrap(gl),canvas={getContext:()=>wg,width:W,height:H,clientWidth:W,clientHeight:H}
const S=await import(SITE+'sim.js'),D=await import(SITE+'deck.js'),HB=await import(SITE+'harbor.js'),G=await import(SITE+'geo.js'),K=await import(SITE+'world.js'),{robot}=await import(SITE+'../bench/'+'harbor-robot.js')
const d=await D.createDeck(canvas,{small:false}),[out,which]=process.argv.slice(2),kn=+(E.KN||11);let clock=100
const save=(name)=>{const px=new Uint8Array(W*H*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);const o=createCanvas(W,H),g=o.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);fs.writeFileSync(`${out}/${name}.png`,o.toBuffer('image/png'))}
for(const key of which.split(',')){
  const h=JSON.parse(fs.readFileSync(`${DATA}${key}.json`)),f=`${SITE}../shore/${K.pieceOf(h.lat,h.lon)}.bin`,port=HB.openHarbor(h,fs.existsSync(f)?new Uint8Array(fs.readFileSync(f)):null,HB.cleanHarbor(h.data)),from=+(E.FROM||(key==='getxo'?300:247))
  const c=HB.makeHarbor({t:Date.UTC(2026,11,29,+(E.UTC||(key==='getxo'?11:19))),kn,gust:kn,from},'2026-12-29',{name:h.name,f:null,world:port},port);if(!c){console.log(key,'no way in');continue}
  c.blocked=(x,z)=>G.blocked(c.spot,x,z);const b=S.newBoat(c),r0=robot(c,S),a=(b,dt)=>{const i=r0(b,dt);if(E.HAUL&&b.next===c.marks.length-1&&Math.hypot(b.x-c.berth.x,b.z-c.berth.z)<14)i.sheet=.05;return i};d.restart()
  const run=(until)=>{for(let i=0;i<30*900&&!until();i++){S.step(b,c,a(b,1/30),1/30);b.events.length=0;clock+=1/30}},dist=()=>Math.hypot(b.x-c.berth.x,b.z-c.berth.z)
  for(const s of (E.SHOTS||'out,in,near,lines,docked').split(',')){
    if(s==='wall'){const w=c.spot.walls.filter(w=>w.kind==='rock').flatMap(w=>w.line).sort((p,q)=>Math.hypot(...p)-Math.hypot(...q))[0];if(!w)continue;const l=Math.hypot(...w)||1;Object.assign(b,{x:w[0]*(1-28/l),z:w[1]*(1-28/l),h:Math.atan2(w[0],-w[1])*180/Math.PI+35})}
    if(s==='in')run(()=>b.done||b.next>=Math.max(1,c.marks.length-2));if(s==='near')run(()=>b.done||b.next===c.marks.length-1&&dist()<40);if(s==='lines')run(()=>b.done||b.lines);if(s==='docked'){run(()=>b.done);for(let i=0;i<240;i++){(S.settle??(()=>{}))(b,1/30);clock+=1/30}}
    if(E.HAUL&&s==='lines'){for(let i=0;i<30;i++){S.step(b,c,{tiller:0,sheet:.05},1/30);clock+=1/30}}
    for(const v of (E.VIEWS||'chase,helm').split(',')){const[view,look]=v.split('@');d.helm=view==='helm';d.whole=view==='shore';if(d.look)Object.assign(d.look,{yaw:+(look||0),pitch:0});d.restart();const t=Date.now()
      for(let q=0;q<5;q++){clock+=.03;d.lines=q>2?+(E.LINES||H):120;d.draw({boat:b,course:c,clock,dt:q>2?1/30:3,insetTop:60,insetBottom:60,insetLeft:view==='shore'?W*.3:0})}
      save(`${key}-${s}-${v}`);console.log(key,s,v,'dist',dist().toFixed(0),'heel',b.heel?.toFixed(1),'t',b.t.toFixed(0),Date.now()-t,'ms')}
  }
}
process.exit()
