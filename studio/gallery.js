'use strict'
const all=(s,p=document)=>[...p.querySelectorAll(s)]
const pick=(s,p=document)=>p.querySelector(s)
const studies=all('.study'), tiles=all('.tile'), langLinks=all('.langs a')
const reader=pick('dialog')
let current=-1
function openStudy(index,updateURL){
  if(reader.open) reader.close()
  const n=(index+studies.length)%studies.length
  studies.forEach((s,i)=>{
    const video=pick('video',s)
    if(i!==n&&video) video.pause()
    s.hidden=i!==n
    if(i===n) tiles[i].setAttribute('aria-current','page')
    else tiles[i].removeAttribute('aria-current')
  })
  current=n
  if(updateURL) history.pushState(null,'','#'+studies[n].id)
  for(const a of langLinks)a.hash=a.dataset.keys.split(' ')[n]
  document.title=pick('h1',studies[n]).textContent+' — RuleBench Studio'
  const rail=pick('.tiles'),tile=tiles[n]
  if(rail.scrollWidth>rail.clientWidth)
    rail.scrollLeft=tile.offsetLeft-(rail.clientWidth-tile.clientWidth)/2
  if(updateURL)window.scrollTo(0,0)
}
function initial(){
  openStudy(Math.max(0,studies.findIndex(s=>s.id===location.hash.slice(1))),false)
}
for(const [i,tile] of tiles.entries()){
  tile.addEventListener('click',e=>{
    if(e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.button!==0)return
    e.preventDefault()
    if(i!==current) openStudy(i,true)
    else window.scrollTo(0,0)
  })
}
for(const s of studies){
  const film=pick('video',s), toggle=pick('.flip',s)
  if(film){
    const button=pick('.run',s), label=pick('span',button)
    button.onclick=()=>film.paused?film.play().catch(()=>film.focus()):film.pause()
    film.onplay=()=>{label.textContent=button.dataset.pause;button.classList.add('playing')}
    film.onpause=()=>{label.textContent=button.dataset.play;button.classList.remove('playing')}
  }
  if(toggle)toggle.onclick=()=>{
    const [main,detail]=all('.art',s)
    main.hidden=!main.hidden
    detail.hidden=!main.hidden
    pick('span',toggle).textContent=main.hidden?toggle.dataset.back:toggle.dataset.front
  }
  for(const el of all('.large,.art',s)){
    el.onclick=()=>{
      const img=pick('.art:not([hidden])',s),full=pick('img',reader)
      full.src=img.src
      full.alt=img.alt
      reader.showModal()
    }
  }
}
reader.onclick=e=>{if(e.target===reader||e.target.closest('button'))reader.close()}
pick('.previous').onclick=()=>openStudy(current-1,true)
pick('.next').onclick=()=>openStudy(current+1,true)
window.addEventListener('hashchange',initial)
window.addEventListener('keydown',e=>{
  if(reader.open||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest('video'))return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    openStudy(current+(e.key==='ArrowRight'?1:-1),true)
  }
})
initial()
document.documentElement.classList.add('ready')
