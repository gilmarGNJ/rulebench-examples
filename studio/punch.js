// The page chooses between two short, pre-rendered studies.
(()=>{
'use strict'
const get=id=>document.getElementById(id)
const lang=new URLSearchParams(location.search).get('lang')
const k=['pt','fr'].includes(lang)?lang:'en'
const strings={
 pt:['Toque quando o marcador branco passar pela faixa dourada.','Golpear','Acertou! O sino tocou.','Quase! O golpe ficou curto.','Tentar de novo','Som ligado','Sem som','Projeto autoral · Prévia de uma jogada','Ver sequência completa ↗','O vídeo não carregou. Tente de novo.','Força ajustada. Veja o golpe…','./pt/','animacao'],
 fr:['Touchez l’écran quand le curseur blanc passe dans la zone dorée.','Frapper','Bravo, la cloche a sonné !','Presque ! Le coup était trop court.','Rejouer','Avec son','Sans son','Création originale · Aperçu en un coup','Voir la séquence ↗','Vidéo indisponible. Réessayez.','Regardez le coup…','./','animation'],
 en:['Tap when the white marker reaches the gold zone.','Punch','A clean hit! You rang the bell.','Just short of the bell. Try the gold zone.','Try again','Sound on','Sound off','Independent study · One-tap preview','Full sequence ↗','Video unavailable. Please try again.','Watch the punch…','./en/','motion']
}
const words=strings[k],btn=get('action'),msg=get('message'),pin=get('pin'),stage=get('stage'),sound=get('sound')
document.documentElement.lang=k==='pt'?'pt-BR':k
document.querySelector('nav [lang^="'+k+'"]').setAttribute('aria-current','page')
get('home').href=words[11]+'index.html'
get('back').href=words[11]+'index.html#'+words[12]
get('back').textContent=words[8];get('limit').textContent=words[7]
const slow=matchMedia('(prefers-reduced-motion: reduce)').matches
let status,marker,audio=false,film,raf,t0,timeout
function frame(t){
 if(status!=='ready')return
 let x=Math.max(0,t-t0)/(slow?3100:1360)
 marker=1-Math.abs(1-x%2)
 pin.style.left=(100*marker)+'%'
 raf=requestAnimationFrame(frame)
}
function reset(){
 if(film){film.pause();film.className='';film.currentTime=0}
 stage.dataset.ready=''
 btn.textContent=words[1];msg.textContent=words[0]
 btn.setAttribute('aria-disabled','false')
 status='ready';t0=performance.now();frame(t0)
}
sound.textContent=words[6]
sound.onclick=()=>{
 audio=!audio;sound.setAttribute('aria-pressed',String(audio))
 sound.textContent=words[audio?5:6]
 if(film)film.muted=!audio
}
function play(){
 if(status==='watch')return
 if(status==='done')return reset()
 status='watch';cancelAnimationFrame(raf)
 const hit=marker>=.58 && marker<=.79
 film=get(hit?'ring':'short')
 delete stage.dataset.ready
 btn.setAttribute('aria-disabled','true');msg.textContent=words[10]
 function finish(failed){
  if(status!=='watch')return
  clearTimeout(timeout);film.onended=film.onerror=null
  status='done';btn.setAttribute('aria-disabled','false')
  btn.textContent=words[4];msg.textContent=words[failed?9:hit?2:3]
  if(failed){film.pause();film.className=''}
 }
 film.muted=!audio;film.onended=()=>finish(false);film.onerror=()=>finish(true)
 timeout=setTimeout(()=>finish(true),8000)
 film.play().then(()=>{if(status==='watch')film.className='playing'}).catch(()=>finish(true))
}
btn.onclick=play
stage.addEventListener('click',()=>{if(status==='ready')play()})
addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.target===sound||e.target.tagName==='A')return
 e.preventDefault();if(!e.repeat)play()
})
reset()
})()
