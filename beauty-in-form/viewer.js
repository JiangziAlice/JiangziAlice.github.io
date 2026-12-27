/* Beauty in Form • viewing edition. All display panels and audiovisual fragments carry a permanent credit. */
(()=>{
'use strict'
const base=new URL('.',document.currentScript.src)
const url=f=>new URL(f,base).href
const all=new Map()
let value=0
const allowMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches
function load(raw){
 if(all.has(raw))return all.get(raw)
 const op=Promise.all([0,1,2].map(i=>new Promise((yes,no)=>{
  const img=new Image();img.decoding='async'
  img.onload=()=>yes(img);img.onerror=()=>no(new Error('画面载入中断'))
  img.src=url('folio/'+raw+'-'+i+'.webp')
 }))).catch(e=>{all.delete(raw);throw e})
 all.set(raw,op)
 if(all.size>7)all.delete(all.keys().next().value)
 return op
}
async function display(canvas,raw,fx=false){
 const serial=++value;canvas.token=serial
 canvas.again?.remove()
 if(canvas.dataset.scene===raw){canvas.removeAttribute('aria-busy');return}
 canvas.setAttribute('aria-busy','true')
 let set
 for(let i=0;i<3;i++){
  try{set=await load(raw);break}
  catch{if(i<2)await new Promise(r=>setTimeout(r,520*(i+1)))}
 }
 if(!canvas.isConnected||canvas.token!==serial)return
 if(!set){
  canvas.removeAttribute('aria-busy')
  let btn=document.createElement('button')
  btn.className='mediaAgain';btn.textContent='重新加载图片'
  btn.onclick=()=>{btn.remove();display(canvas,raw,fx)}
  canvas.again=btn;canvas.after(btn);return
 }
 const w=set[0].naturalWidth,h=set[0].naturalHeight
 canvas.width=w*3;canvas.height=h
 const p=canvas.getContext('2d',{alpha:false})
 set.forEach((im,i)=>p.drawImage(im,i*w,0))
 canvas.dataset.scene=raw;canvas.removeAttribute('aria-busy')
 if(fx&&allowMotion)canvas.animate([{opacity:.42},{opacity:1}],{duration:380,easing:'ease-out'})
}
const later=new IntersectionObserver(events=>events.forEach(row=>{
 const c=row.target
 if(!c.closest('#stack')){
  if(row.isIntersecting){later.unobserve(c);display(c,c.dataset.load)}
  return
 }
 if(row.isIntersecting){display(c,c.dataset.load);return}
 // Keep the 16:9 box but release its backing store once it scrolls far off screen.
 c.token=++value
 c.again?.remove()
 c.removeAttribute('aria-busy')
 if(c.dataset.scene){delete c.dataset.scene;c.width=16;c.height=9}
}),{rootMargin:'640px'})
function lazy(c,id){c.dataset.load=id;later.observe(c)}
let hlsSource
function moduleHls(){
 if(!hlsSource)hlsSource=new Promise((done,fail)=>{
  const tag=document.createElement('script')
  tag.src=url('watch.js')
  tag.onload=()=>done(window.Hls)
  tag.onerror=()=>{hlsSource=null;fail(Error('播放组件加载失败'))}
  document.head.append(tag)
 })
 return hlsSource
}
const states=new WeakMap()
function stop(player){
 const s=states.get(player)
 states.delete(player)
 if(!s)return
 player.oncanplay=player.onplaying=player.onerror=null
 s.hls?.destroy();s.retry?.remove()
 if(s.blob)URL.revokeObjectURL(s.blob)
 player.pause();player.removeAttribute('src');player.load();player.parentElement.classList.remove('loading','viewing')
}
async function start(player,id){
 stop(player)
 const s={id,recovered:0}
 states.set(player,s)
 const frame=player.parentElement
 frame.classList.add('loading','viewing')
 const valid=()=>states.get(player)===s
 const failed=()=>{
  if(!valid()||s.retry)return
  frame.classList.remove('loading')
  const b=document.createElement('button');s.retry=b;b.textContent='重新载入影片';b.className='mediaAgain'
  b.onclick=()=>start(player,id);frame.appendChild(b)
 }
 const src=url('v/'+id+'/watch.m3u8')
 const show=()=>{if(valid())frame.classList.remove('loading')}
 player.oncanplay=show;player.onplaying=show
 const begin=()=>{if(!valid())return;player.play().catch(err=>{
  if(err.name==='NotAllowedError')show()
  else if(err.name!=='AbortError')failed()
 })}
 try{
  if(player.canPlayType('application/vnd.apple.mpegurl')&&!window.MediaSource){
   player.onerror=failed;player.src=src;begin();return
  }
  if(player.canPlayType('application/vnd.apple.mpegurl')&&/Safari/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)){
   player.onerror=failed;player.src=src;begin();return
  }
  const Hls=await moduleHls()
  if(!valid())return
  if(!Hls?.isSupported()){
   if(player.canPlayType('application/vnd.apple.mpegurl')){player.onerror=failed;player.src=src;begin();return}
   const parts=(await (await fetch(src)).text()).match(/(?:init|\d+)\.m4s/g)
   if(!parts||parts.length>20)return failed()
   const data=await Promise.all(parts.map(async f=>{let r=await fetch(new URL(f,src));if(!r.ok)throw Error();return r.arrayBuffer()}))
   if(!valid())return
   s.blob=URL.createObjectURL(new Blob(data,{type:'video/mp4'}))
   player.onerror=failed;player.src=s.blob;begin();return
  }
  const h=new Hls({maxBufferLength:10,maxMaxBufferLength:24,backBufferLength:14,enableWorker:true});s.hls=h
  h.on(Hls.Events.ERROR,(_,info)=>{
   if(!valid()||!info.fatal)return
   if(s.recovered++<1&&info.type===Hls.ErrorTypes.MEDIA_ERROR)h.recoverMediaError()
   else if(s.recovered===1&&info.type===Hls.ErrorTypes.NETWORK_ERROR)h.startLoad()
   else failed()
  })
  h.on(Hls.Events.MANIFEST_PARSED,begin)
  h.loadSource(src);h.attachMedia(player)
 }catch{failed()}
}
for(let name of ['dragstart','contextmenu','selectstart'])document.addEventListener(name,e=>{
 if(e.target.closest('img,video,canvas,.back,.strip,#stage,#stack,.cinema,.copy,.folio'))e.preventDefault()
},{capture:true})
window.Beauty={display,load,lazy,start,stop,allowMotion}
})()
