// Une action appliquée à l’ensemble des sorties avant d’envoyer le nouvel état.
module.exports=function assign(out,media,{op,ids,v,link,seconds}){
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(i=>Number.isInteger(i)&&out[i]))return false
 const targets=ids.map(i=>out[i]), now=performance.timeOrigin+performance.now(), cue=now+(process.env.SYNKO_PI==="1"?500:0)
 const free=()=>Array.from('ABCDEFGHIJKLMNO').find(g=>out.every(y=>y.g!==g||targets.includes(y)))
 const first=targets.find(y=>y.start)||targets[0]
 if(op==='send'){
  if(!Array.isArray(v)||!v.length||v.length>500)return false
  const files=v.map(id=>media.find(m=>m.id===id))
  if(!files.every(m=>m&&(v.length===1||m.photo)))return false
  if(!Number.isInteger(seconds)||seconds<1||seconds>3600)return false
  const g=link&&ids.length>1?free():''
  for(const x of targets)Object.assign(x,{id:v[0],slides:v.length>1?v:null,seconds,g,t:0,start:files[0].photo&&v.length===1?0:cue})
 }else if(op==='source'){
  if(!media.some(m=>m.id===v))return false
  for(const x of targets){
    x.id=v;x.slides=null
    if(!x.g){x.t=0;x.start=0}
  }
 }else if(op==='join'&&ids.length>1){
  const g=free(),t=first.t,start=first.start
  for(const x of targets)Object.assign(x,{g,t,start})
 }else if(op==='split'){
  for(const x of targets)x.g=''
 }else if(['play','pause','restart','seek'].includes(op)){
  const groups=targets.map(x=>x.g).filter(Boolean)
  for(const x of out.filter(x=>targets.includes(x)||groups.includes(x.g))){
   if(op==='play'&&!x.start)x.start=cue
   if(op==='pause'&&x.start){x.t+=Math.max(0,now-x.start)/1000;x.start=0}
   if(op==='restart'){x.t=0;x.start=cue}
   if(op==='seek'&&Number.isFinite(v)&&v>=0&&v<=8640000){x.t=v;x.start=x.start?cue:0}
  }
 }else return false
 for(const x of out)if(x.g&&out.filter(y=>y.g===x.g).length===1)x.g=''
 return true
}
