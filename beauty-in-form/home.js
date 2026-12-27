(()=>{
'use strict'
const $=s=>document.querySelector(s),buttons=[...document.querySelectorAll('.item')],dialog=$('#screen'),movie=$('#feature'),clip=$('#inline')
const art=$('#campaign'),film=$('#film'),hand=matchMedia('(max-aspect-ratio:1/1), (max-width:660px) and (min-height:540px)')
const catalog=[
 ['sal','SAL RÊVE','盐之夜   /   香氛沐浴系列',15],
 ['mora','MORA','绯樱   /   缎光唇膏',3],
 ['nami','NAMI','晨光   /   水感精华',9],
 ['petal','PETAL','珊瑚   /   柔雾腮红',21],
 ['orvel','ORVEL','日暮   /   面霜',27]
]
let pos=0
const idFor=i=>catalog[i][0]+(hand.matches?'-m':'')
function select(which,write=true){
 pos=(which+catalog.length)%catalog.length
 const [id,name,sub,page]=catalog[pos]
 Beauty.display(art,idFor(pos),write);art.setAttribute('aria-label',name+' '+sub)
 document.body.dataset.key=id
 $('h1').textContent=name;$('.copy p').textContent=sub;$('.explore').href='collection/index.html?page='+page
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===pos?'true':'false'))
 if(write&&Beauty.allowMotion)$('.copy').animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:420})
 if(write)history.replaceState(null,'','#'+id)
 if(hand.matches&&write)document.querySelector('.shell').scrollIntoView({block:'nearest'})
}
buttons.forEach((b,i)=>{
 b.onclick=()=>select(i)
 b.onpointerenter=()=>Beauty.load(idFor(i)).catch(()=>{})
 b.setAttribute('aria-label','查看 '+catalog[i][1])
})
$('.forward button').onclick=()=>select(pos-1);$('.forward button+button').onclick=()=>select(pos+1)
function playFilm(){
 clip.parentElement.scrollIntoView({block:'center',behavior:Beauty.allowMotion?'smooth':'instant'})
 if(!clip.closest('.viewing'))Beauty.start(clip,'sal')
 else{if(clip.ended)clip.currentTime=0;clip.play().catch(()=>{})}
 clip.focus({preventScroll:true})
}
function play(key){
 if(key==='sal')return playFilm()
 clip.pause()
 dialog.showModal()
 Beauty.start(movie,key)
}
$('.mix').onclick=()=>play('show');$('.spot').onclick=()=>play(catalog[pos][0])
$('.coverFilm').onclick=playFilm
$('.exit').onclick=()=>dialog.close();dialog.onclose=()=>Beauty.stop(movie)
document.addEventListener('keydown',e=>{
 if(dialog.open||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('video,.cinema')||scrollY>innerHeight*.62)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();select(pos+(e.key==='ArrowRight'?1:-1));if(e.target.closest('.strip'))buttons[pos].focus()
 }
})
let start=null
$('.shell').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
$('.shell').addEventListener('touchend',e=>{if(!start)return;const end=e.changedTouches[0],dx=end.clientX-start.clientX;if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.7)select(pos+(dx>0?-1:1));start=null},{passive:true})
function fromHash(){
 const at=catalog.findIndex(c=>c[0]===location.hash.slice(1))
 if(at>=0)select(at,false)
 else if(!art.token)select(0,false)
 if(location.hash==='#more'||location.hash==='#home'||/^#(product|boutique|line|packaging|book|catalog|selection|films|ritual|campaign|saved)/.test(location.hash))history.replaceState(null,'',location.pathname)
}
hand.addEventListener('change',()=>select(pos,false));window.addEventListener('hashchange',fromHash)
fromHash()
Beauty.lazy($('#poster'),'poster')
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!document.fullscreenElement)clip.pause()},{threshold:0}).observe(clip)
document.addEventListener('visibilitychange',()=>{if(document.hidden){clip.pause();movie.pause()}})
})()
