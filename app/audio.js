// La préécoute est locale à l’onglet. Les affectations HDMI sont virtuelles.
let ctx,master,inputs=[],enabled=false
// Pour les clips courts, un tampon par fichier évite de relancer un élément
// HTML audio à chaque boucle. Le flux reste disponible pour les longs films.
let short=null
function release(ch){
 if(ch.node){ch.node.stop();ch.node.disconnect();ch.node=null}
}
function cached(ch,m,now,t){
 if(ch.sample!==m.id){
  release(ch);ch.sample=m.id
  if(short?.id!==m.id){
   const entry={id:m.id}
   short=entry
   fetch('son/'+m.id).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
    .then(b=>ctx.decodeAudioData(b)).then(b=>entry.buffer=b).catch(()=>entry.failed=true)
  }
  ch.entry=short
 }
 const {buffer,failed}=ch.entry
 if(failed)return false
 if(!buffer||t<0||t>=buffer.duration){release(ch);return true}
 const duration=Math.min(m.d,buffer.duration)
 let drift=ch.node?Math.abs((now-ch.origin)%duration-t):Infinity
 if(drift>duration/2)drift=Math.abs(duration-drift)
 if(!ch.node||drift>.115){
  release(ch)
  const node=ctx.createBufferSource()
  node.buffer=buffer;node.loop=Math.abs(m.d-buffer.duration)<.075;node.loopEnd=duration
  node.connect(ch.gain);node.start(0,t);ch.origin=now-t;ch.node=node
  node.onended=()=>{if(ch.node===node)ch.node=null}
 }
 return true
}
export function unlock(){
 if(!ctx){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  for(let i=0;i<30;i++){
   const el=new Audio(),gain=ctx.createGain()
   el.preload='auto';el.loop=true
   ctx.createMediaElementSource(el).connect(gain).connect(master)
   inputs.push({el,gain})
  }
 }
 enabled=true
 return ctx.resume()
}
export function stop(){
 enabled=false
 if(master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0}
 for(const ch of inputs){release(ch);ch.el.pause();ch.blocked=false}
}
export function follow(data,listen,warn){
 if(!ctx||!enabled)return
 const now=ctx.currentTime
 master.gain.setTargetAtTime(data.mix.master/100,now,.012)
 inputs.forEach((ch,i)=>{
  if(!data.out[i]){release(ch);ch.el.pause();return}
  const {el,gain}=ch,x=data.out[i],cfg=x.cfg,m=data.media.find(y=>y.id===x.id)
  const channel=Math.floor(i/2)*2+cfg.route-1
  const on=!cfg.mute&&m?.audio==='ready'&&(listen===-1||listen===channel)
  const canvas=document.querySelectorAll('article .picture')[i]?.querySelector('canvas')
  if(!on||!x.start||canvas?.dataset.status!=='ready'){
   if(!el.paused)el.pause()
   release(ch);gain.gain.cancelScheduledValues(now);gain.gain.value=0
   ch.blocked=false
   return
  }
  const t=Number(canvas.dataset.frame)/24-(m.audioOffset||0)
  gain.gain.setTargetAtTime(cfg.gain/100,now,.012)
  if(m.d<=150&&cached(ch,m,now,t)){if(!el.paused)el.pause();return}
  release(ch)
  if(ch.id!==m.id){
   el.pause();el.src='son/'+m.id;ch.id=m.id;ch.blocked=false
   el.onerror=()=>warn('Piste audio indisponible sur cet appareil.')
  }
  if(!Number.isFinite(el.duration))return
  if(t<0||t>=el.duration){el.pause();return}
  const err=t-el.currentTime
  if(!el.seeking&&(Math.abs(err)>.16||el.paused))el.currentTime=t
  const rate=Math.abs(err)<.055||Math.abs(err)>.16?1:err>0?1.02:.98
  if(el.playbackRate!==rate)el.playbackRate=rate
  gain.gain.setTargetAtTime(cfg.gain/100,now,.012)
  if(el.paused&&!ch.blocked&&!ch.starting){
   ch.starting=true
   el.play().catch(e=>{if(e.name!=='AbortError'){ch.blocked=true;warn('Lecture audio bloquée. Réactive l’écoute ici.')}}).finally(()=>{ch.starting=false})
  }
 })
}
