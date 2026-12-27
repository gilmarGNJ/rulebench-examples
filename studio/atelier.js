(() => {
 'use strict'
 const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s))
 const panel=$('#viewer'), cases=$$('.case'), burger=$('#burger'), nav=$('#links')
 const stage=$('.shell'), filters=$$('.filters button'), tiles=$$('.tile')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let active=null, origin=null, backHash='', copyTimer
 function menu(open) {
   burger.setAttribute('aria-expanded',String(open))
   nav.classList.toggle('open',open)
 }
 burger.onclick=()=>menu(!nav.classList.contains('open'))
 document.addEventListener('click',ev=>{
   if (!burger.contains(ev.target)) menu(false)
 })
 document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape' && nav.classList.contains('open')) {menu(false);burger.focus()}
 })
 matchMedia('(min-width:741px)').addEventListener('change',()=>menu(false))
 function select(filter){
   filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===filter)))
   const which=filter.dataset.filter
   tiles.forEach(tile=>{
     const shown=which==='0'||tile.dataset.group.split(' ').includes(which)
     tile.hidden=!shown
     if(shown&&!quiet.matches) tile.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
   })
   $('.section-head sup').textContent=String(tiles.filter(t=>!t.hidden).length).padStart(2,'0')
 }
 filters.forEach(btn=>btn.onclick=()=>select(btn))
 const find=hash=>cases.find(x=>'#'+x.dataset.hash===hash)
 function state(hash,replace=false,from=''){
   history[replace?'replaceState':'pushState']({portfolio:!!find(hash),from},'',location.pathname+location.search+hash)
 }
 function updateLang(){
   const i=active?.dataset.index
   $$('.langs a').forEach(a=>{
     const target=i!=null?a.dataset.ids.split(' ')[i]:location.hash.slice(1)
     a.href=a.getAttribute('href').split('#')[0]+(target?'#'+target:'')
   })
 }
 function reset() {
   if(!active)return
   const vid=$('video',active)
   if(vid){vid.pause();vid.removeAttribute('src');vid.load()}
   active.hidden=true
   active.classList.remove('full')
   active=null
 }
 function show(el,gesture=false){
   if(active===el)return
   reset()
   active=el
   active.hidden=false
   active.querySelectorAll('img[data-src]').forEach(i=>i.src=i.dataset.src)
   const vid=$('video',active)
   if(vid)vid.src=vid.dataset.src
   panel.setAttribute('aria-label',$('h2',active).textContent.trim())
   if(!panel.open)panel.showModal()
   panel.scrollTop=0
   $('.close',panel).focus({preventScroll:true})
   if(!quiet.matches) active.animate([{opacity:.55},{opacity:1}],{duration:190})
   if(vid&&gesture) vid.play().catch(()=>{})
   updateLang()
 }
 function dismiss(){
   reset()
   if(panel.open)panel.close()
   const node=origin
   origin=null
   if(node?.isConnected && !node.closest('[hidden]')) node.focus({preventScroll:true})
   updateLang()
 }
 function leave(){
   if(active?.classList.contains('full')) {active.classList.remove('full');return}
   if(history.state?.portfolio&&history.state.from!=='direct')history.back()
   else {state('',true);dismiss()}
 }
 function route(){
   const el=find(location.hash)
   if(el)show(el)
   else {if(panel.open)dismiss();updateLang()}
 }
 document.addEventListener('click',ev=>{
   if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.altKey||ev.shiftKey||ev.ctrlKey)return
   const a=ev.target.closest('a[href^="#"]')
   if(!a)return
   const el=find(a.hash)
   if(el){
     ev.preventDefault()
     if(!panel.open){
       origin=a;backHash=location.hash
       state(a.hash,false,backHash)
     } else state(a.hash,true,history.state?.from|| (origin?backHash:'direct'))
     show(el,true)
   } else if(panel.open) {
     ev.preventDefault();state(a.hash,true);dismiss();document.getElementById(a.hash.slice(1))?.scrollIntoView()
   }
 })
 panel.addEventListener('cancel',e=>{e.preventDefault();leave()})
 panel.addEventListener('click',e=>{if(e.target===panel)leave()})
 $('.close',panel).onclick=leave
 window.addEventListener('hashchange',route)
 window.addEventListener('popstate',route)
 if(find(location.hash))state(location.hash,true,'direct')
 route()
 const slides=$('.swipe')
 let finger=null,lastSwipe=-1000
 function advance(step=1){
   const page=(Number(slides.dataset.page||1)-1+step+3)%3+1
   slides.dataset.page=page
   $('.step b',slides).textContent='0'+page+' / 03'
 }
 if(slides) {
   slides.addEventListener('touchstart',ev=>{finger=ev.touches.length===1?ev.touches[0]:null},{passive:true})
   slides.addEventListener('touchend',ev=>{
     if(!finger)return
     const x=ev.changedTouches[0].clientX-finger.clientX,y=ev.changedTouches[0].clientY-finger.clientY
     if(Math.abs(x)>35&&Math.abs(x)>1.3*Math.abs(y)){advance(x<0?1:-1);lastSwipe=performance.now()}
     finger=null
   },{passive:true})
   slides.onkeydown=ev=>{if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();advance(ev.key==='ArrowRight'?1:-1)}}
   slides.onclick=()=>{if(performance.now()-lastSwipe>400)advance()}
 }
 const flip=$('.switch')
 flip.onclick=()=>{
   const [plate,assembly]=$$('.wheel .zoom img')
   plate.hidden=!plate.hidden;assembly.hidden=!plate.hidden
   flip.textContent=plate.hidden?flip.dataset.exploded:flip.dataset.assembled
 }
 $$('.zoom').forEach(btn=>btn.onclick=()=>{
   active.classList.toggle('full')
   const holder=btn.closest('.screen')
   holder.scrollLeft=Math.max(0,(holder.scrollWidth-holder.clientWidth)/2)
   panel.scrollTop=0
 })
 const copy=$('#copy'),out=$('#result'),email=$('.contact a')
 $$('.copy-mail').forEach(btn=>{
   const note=btn.querySelector('span')
   let reset
   btn.onclick=async()=>{
     clearTimeout(reset)
     try {
       await navigator.clipboard.writeText(email.textContent.trim())
       note.textContent=btn.dataset.done
       reset=setTimeout(()=>note.textContent=btn.dataset.ready,2800)
     } catch {
       note.textContent=email.textContent.trim()
       const range=document.createRange(),selection=window.getSelection()
       range.selectNodeContents(note);selection.removeAllRanges();selection.addRange(range)
     }
   }
 })
 copy.onclick=async()=>{
   try{
     if(!navigator.clipboard)throw Error('clipboard')
     await navigator.clipboard.writeText(email.textContent.trim())
     out.textContent=copy.dataset.done
     clearTimeout(copyTimer);copyTimer=setTimeout(()=>out.textContent='',2600)
   }catch{
     const r=document.createRange(),s=window.getSelection()
     r.selectNodeContents(email.firstChild);s.removeAllRanges();s.addRange(r)
     out.textContent='Ctrl / ⌘ + C'
   }
 }
})()
