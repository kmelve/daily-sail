// Needs node 22, a display (xvfb-run -a), and gl and @napi-rs/canvas installed next to it.
// node 3d-picture.mjs out.png  env: W H (size of the picture) CW CH (css size) KN FROM SECS HELM HOUR (after noon in the Bay) SITE LESSON WHOLE LEFT REEF (0 to 1) JIB (its own sheet, 0 in to 1 out) BOATS and BLOOD (as in blood-picture.mjs)
import createGL from 'gl';import fs from 'fs';import {fileURLToPath} from 'url';import {createCanvas,loadImage} from '@napi-rs/canvas'
globalThis.WebGLTexture=(await import(import.meta.resolve('gl').replace(/[^/]*$/, '') + 'src/javascript/webgl-texture.js')).WebGLTexture
const E=process.env,SITE=E.SITE||new URL('../game/', import.meta.url).pathname
const W=+(E.W||603),H=+(E.H||1311),CW=+(E.CW||402),CH=+(E.CH||874);globalThis.devicePixelRatio=H/CH   // so nothing is scaled up past the picture
const gl=createGL(W,H,{preserveDrawingBuffer:true,antialias:false,alpha:false},{contextType:'webgl2'})
globalThis.fetch=async u=>{const b=fs.readFileSync(fileURLToPath(u));return{ok:true,text:async()=>b.toString(),blob:async()=>b,arrayBuffer:async()=>b.buffer}}
globalThis.createImageBitmap=async b=>{const i=await loadImage(Buffer.from(b)),c=createCanvas(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,i.width,i.height);return{width:i.width,height:i.height,data:new Uint8Array(d.data),close(){}}}
globalThis.OffscreenCanvas??=class{constructor(w,h){return createCanvas(w,h)}}
import {wrap} from './dbg.mjs'
globalThis.LOOK=JSON.parse(E.LOOK||'null');const wg=wrap(gl);const canvas={getContext:()=>wg,width:W,height:H,clientWidth:CW,clientHeight:CH}
const S=await import(SITE+'sim.js'),D=await import(SITE+'deck.js'),C=await import(SITE+'conditions.js'),L=await import(SITE+'lessons.js'),G=await import(SITE+'geo.js')
const t0=Date.now(),d=await D.createDeck(canvas,{small:true});d.helm=!!E.HELM;d.whole=!!E.WHOLE;d.turn=+(E.BLOOD||0);const t1=Date.now()
const kn=+(E.KN||11),from=+(E.FROM||247),secs=+(E.SECS||8)
const c=E.LESSON?L.makeLesson(E.LESSON,G.spotFor):C.makeReal({t:Date.UTC(2026,11,28,20)+(+(E.HOUR||0))*36e5,kn,gust:kn,from},'2026-12-28')
if(E.HOUR)c.sky=(await import(SITE+'sky.js')).skyFor(Date.UTC(2026,11,28,20)+ +E.HOUR*36e5,{lat:37.9,lon:-122.36},from)
const b=S.newBoat(c),a=S.autopilot();b.reef=E.REEF?E.REEF!=='0':c.reefed;b.reefing=E.REEF?+E.REEF:+!!b.reef;let clock=100
const fleet=()=>(E.BOATS??'').split(';').filter(Boolean).map(s=>{const[kind,...v]=s.split(','),[f,r,way=0]=v.map(Number),q=b.h*Math.PI/180;return{kind,x:b.x+Math.sin(q)*f+Math.cos(q)*r,z:b.z+Math.cos(q)*f-Math.sin(q)*r,h:S.norm(b.h+way),v:0}})
const view={insetTop:+(E.TOP||160),insetBottom:+(E.BOT||210),insetLeft:+(E.LEFT||0)}
const n=Math.round(secs*30);for(let i=0;i<n;i++){S.step(b,c,{...a(b,c,1/30),...(E.JIB?{jib:+E.JIB}:{})},1/30);clock+=1/30;if(E.BOATS)b.others=fleet();if(E.REEF)b.reefing=+E.REEF;const lastOnes=i>=n-2;if(lastOnes||i%24==0){d.lines=lastOnes?+(E.LINES||H):120;d.draw({boat:b,course:c,clock,dt:lastOnes?1/30:.8,...view})}}
const px=new Uint8Array(W*H*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);const o=createCanvas(W,H),g=o.getContext('2d'),im=g.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);fs.writeFileSync(process.argv[2],o.toBuffer('image/png'));console.log(process.argv[2],'load',t1-t0,'draw',Date.now()-t1)
process.exit()
