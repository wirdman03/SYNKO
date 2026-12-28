// La mémoire partagée ne contient que les octets compressés.
const cache=new Map(), outputs=new Map(), fps=24, width=512, height=288
function segment(id,k){
 const path='bloc/'+id+'/'+k
 if(!cache.has(path)){
  cache.set(path,fetch(path,{signal:AbortSignal.timeout(10000)}).then(r=>{
   if(!r.ok)throw Error('Transfert impossible')
   return r.arrayBuffer()
  }).catch(e=>{cache.delete(path);throw e}))
  if(cache.size>48)cache.delete(cache.keys().next().value)
 }
 return cache.get(path)
}
function load(o,key){
 if(o.blocks.has(key)||o.failed)return
 o.blocks.set(key,null)
 segment(o.m.id,key).then(bytes=>{
  if(!o.closed&&o.blocks.has(key))o.worker.postMessage({key,bytes,count:Math.min(fps,o.m.frames-key*fps)})
 }).catch(()=>{o.failed=true})
}
function paint(o,buf){
 const yuv=new Uint8Array(buf),rgba=o.img.data,n=width*height
 for(let y=0,p=0;y<height;y++){
  for(let x=0;x<width;x++,p++){
   const q=(y>>1)*(width>>1)+(x>>1)
   const Y=298*(yuv[p]-16)+128,U=yuv[n+q]-128,V=yuv[n+n/4+q]-128
   rgba[4*p]=(Y+409*V)>>8
   rgba[4*p+1]=(Y-100*U-208*V)>>8
   rgba[4*p+2]=(Y+516*U)>>8
   rgba[4*p+3]=255
  }
 }
 o.ctx.putImageData(o.img,0,0)
}
function decoder(m,canvas,diag,bar,clock,now,fmt){
 const ctx=canvas.getContext('2d',{alpha:false})
 const o={m,canvas,diag,bar,clock,now,fmt,ctx,img:ctx.createImageData(width,height),blocks:new Map(),lost:0}
 if(m.frames){
  o.worker=new Worker('decode.js')
  o.worker.onmessage=({data:{key,frames}})=>{if(o.blocks.has(key))o.blocks.set(key,frames)}
  o.worker.onerror=()=>{o.failed=true}
 }
 return o
}
export function register(i,m,canvas,diag,bar,clock,now,fmt,clip,offset){
 const create=v=>decoder(v,canvas,diag,bar,clock,now,fmt)
 const pair={a:create(m),b:clip&&create(clip),offset}
 outputs.set(i,pair)
 return ()=>{
  for(const o of [pair.a,pair.b])if(o){o.closed=true;o.worker?.terminate()}
  delete canvas.dataset.primed
  outputs.delete(i)
 }
}
export function update(i,x){
 const pair=outputs.get(i)
 if(pair)pair.x=x
}
function select(pair,time){
 const {a,b,x,offset}=pair,s=x.show,t=time+offset()
 const active=b&&s.at&&!s.pending&&t>=s.at&&t<s.end
 const o=active?b:a
 if(b){
  const standby=active?a:b
  load(standby,0)
  if(standby.m.frames>fps)load(standby,1)
  a.canvas.dataset.primed=a.blocks.get(0)?.[0]&&b.blocks.get(0)?.[0]&&!a.failed&&!b.failed?'yes':'no'
 }
 const start=active?s.at:b&&s.end&&!s.pending&&t>=s.end?s.end:x.start
 if(pair.last!==o||o.x?.g!==x.g||o.x.start!==start||o.x.t!==x.t){
  o.prev=null;o.lost=0;o.buffer=true
  o.canvas.dataset.status='pending'
 }
 pair.last=o
 o.x={...x,start}
 return o
}
function message(o,s,status){
 if(o.diag.textContent!==s)o.diag.textContent=s
 o.diag.dataset.status=status
}
function tick(){
 requestAnimationFrame(tick)
 const sets=new Map(),time=Date.now()
 for(const [i,pair] of outputs){
  if(!pair.x)continue
  const o=select(pair,time)
  const id=o.x.g||i
  if(!sets.has(id))sets.set(id,[])
  sets.get(id).push(o)
 }
 for(const list of sets.values()){
  const a=list[0],abs=Math.floor(a.now(a.x,time)*fps+1e-6)
  let ready=true,bad=false
  for(const o of list){
   const n=o.m.frames
   o.canvas.dataset.requestedGroup=o.x.g
   if(o.failed||o.m.preview==='failed'){ready=false;bad=true;continue}
   if(!n){ready=false;continue}
   const frame=abs%n,key=Math.floor(frame/fps),next=(key+1)%Math.ceil(n/fps)
   o.frame=frame
   for(const k of o.blocks.keys())if(k!==key&&k!==next&&(!o.x.show||k>1))o.blocks.delete(k)
   load(o,key)
   if(o.x.start||frame%fps>=18)load(o,next)
   o.buf=o.blocks.get(key)?.[frame%fps]
   if(!o.buf||(o.buffer&&o.x.start&&frame%fps>=18&&!o.blocks.get(next)))ready=false
  }
  if(!ready){
   for(const o of list){
    o.canvas.dataset.status=bad?'error':'pending'
    message(o,bad?'Décodage impossible · recharge la page':o.m.frames?'Préchargement · en attente':'Préparation de l’aperçu…',bad?'error':'pending')
   }
   continue
  }
  // Une seule tâche de rendu. Aucune sortie n'avance seule.
  for(const o of list){
   if(o.prev!==abs){
    if(o.prev!=null&&abs>o.prev+1)o.lost+=abs-o.prev-1
    paint(o,o.buf)
    o.prev=abs
    o.canvas.dataset.frame=o.frame
    o.canvas.dataset.tick=abs
    o.clock.textContent=o.fmt(o.frame/fps)
    o.bar.value=o.frame/fps
    o.bar.style.setProperty('--fill',100*o.frame/o.m.frames+'%')
   }
   o.buffer=false
   o.canvas.style.visibility='visible'
   o.canvas.dataset.group=o.x.g
   o.canvas.dataset.status='ready'
  }
  const equal=list.every(o=>o.m.frames===a.m.frames)
  for(const o of list){
   const info=list.length<2?'':equal?' · Δ '+(o.frame-a.frame)+' im.':' · durées différentes'
   message(o,'Image '+(o.frame+1)+' / '+o.m.frames+info+' · sauts '+o.lost,(!equal||o.lost)?'pending':'ready')
  }
 }
}
requestAnimationFrame(tick)
