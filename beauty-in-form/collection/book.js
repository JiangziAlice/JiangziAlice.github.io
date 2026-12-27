'use strict'
const $=id=>document.getElementById(id),brands=['目录','MORA','NAMI','SAL RÊVE','PETAL','ORVEL'],titles=['主视觉','产品与建模','质地与色彩','包装设计','平面延展','动态广告'],salt=['盐之夜','瓶器与纸标','海盐与水光','从纸面到礼盒','系列广告','品牌短片']
const movies=['show','mora','nami','sal','petal','orvel']
const portrait=matchMedia('(orientation:portrait)')
const id=i=>String(i).padStart(2,'0')
const nav=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
const current=()=>Math.max(1,Math.min(33,parseInt(new URLSearchParams(location.search).get('page'))||1))
let n=current(),active=0,lock=0,start=null
function title(i){if(i===1)return '美妆产品视觉作品集';if(i===2)return '五个案例';if(i===33)return '制作手记'
 const a=Math.floor((i-3)/6)+1;return brands[a]+'　/　'+(a===3?salt:titles)[(i-3)%6]}
function focusIndex(i){return (i>=3&&i<33)?Math.floor((i-3)/6)+1:0}
brands.forEach((v,i)=>$('toc').append(nav(v,()=>show(i?6*i-3:2))))
function show(i,scroll=true,write=true){
 n=Math.min(33,Math.max(i,1));active=focusIndex(n)
 if(!portrait.matches){
  Beauty.display($('plate'),id(n));$('plate').setAttribute('aria-label',title(n))
  $('links').replaceChildren()
  const area=(label,fn)=>{let b=nav('',fn);b.ariaLabel=label;b.title=label;$('links').append(b)}
  if(n===2){$('links').style.padding='17% 3.5% 6%';brands.slice(1).forEach((v,j)=>area(v,()=>show(3+6*j)))}
  else{$('links').style.padding=0;if(n>2&&n<33&&(n-2)%6===0)area('播放本章短片',()=>play(active));else area('下一页',()=>show(n===33?2:n+1))}
 }
 $('prev').disabled=n===1;$('next').disabled=n===33
 $('counter').value=id(n)+' / 33';$('progress').style.width=n*100/33+'%'
 $('title').textContent=title(n)
 $('watch').textContent=active?'播放 '+brands[active]+' · '+(active===3?30:10)+' 秒':'全部项目'
 $('watch').onclick=()=>active?play(active):show(2)
 Array.from($('toc').children).forEach((b,j)=>b.classList.toggle('active',j===active+1))
 if(portrait.matches&&scroll&&$('stack').children.length){
  lock=performance.now()+220;window.scrollTo({top:$('stack').children[n-1].offsetTop-63,behavior:'instant'})
 }
 if(write)history.replaceState(null,'','?page='+n)
}
function play(i){$('screen').showModal();Beauty.start($('feature'),movies[i])}
$('mobile').addEventListener('click',()=>show(2))
$('reel').addEventListener('click',()=>play(0))
$('screen').onclose=()=>Beauty.stop($('feature'));$('close').onclick=()=>$('screen').close()
$('zoom').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
if(!document.fullscreenEnabled)$('zoom').hidden=true
document.onfullscreenchange=()=>$('zoom').textContent=document.fullscreenElement?'退出全屏':'全屏'
$('prev').onclick=()=>show(n-1);$('next').onclick=()=>show(n+1)
document.onkeydown=e=>{if($('screen').open||e.metaKey||e.ctrlKey||e.altKey)return;let m={ArrowLeft:n-1,ArrowRight:n+1,Home:1,End:33};if(e.key in m){e.preventDefault();show(m[e.key])}}
$('stage').ontouchstart=e=>{start=e.touches[0]}
$('stage').ontouchend=e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>55){e.preventDefault();show(n+(dx>0?-1:1))}start=null}
function init(){
 if(portrait.matches&&!$('stack').childElementCount){
  for(let j=1;j<=33;j++){
   const fig=document.createElement('figure'),im=document.createElement('canvas')
   im.setAttribute('role','img');im.setAttribute('aria-label',title(j))
   im.style.aspectRatio='16/9';fig.append(im);$('stack').append(fig)
   Beauty.lazy(im,id(j))
   if(j===2)im.onclick=e=>show(3+6*Math.min(4,Math.max(0,Math.floor(5*(e.offsetX/im.clientWidth-.035)/.93))))
   if(j>2&&j<33&&(j-2)%6===0){let c=focusIndex(j);fig.append(nav('▶　观看 '+brands[c]+' 短片',()=>play(c)))}
  }
 }
 show(n,true,false)
}
window.addEventListener('scroll',()=>{
 if(!portrait.matches||$('screen').open||performance.now()<lock)return
 let y=scrollY+Math.min(innerHeight*.19,innerWidth*.34),i=1
 for(let fi of $('stack').children){if(y<fi.offsetTop+fi.offsetHeight)break;i++}
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=33
 if(i!==n&&i<=33)show(i,false)
},{passive:true})
portrait.addEventListener('change',init)
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('feature').pause()})
init()
