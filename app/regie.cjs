const fs=require('fs')
const file='reseau-simule.json'
const defaults=()=>({host:0,name:'SYNKO-01',paired:[0,1,2]})
let network=defaults()
try{network=JSON.parse(fs.readFileSync(file))}catch{}
network.name='SYNKO-0'+(network.host+1)
const preset=i=>({rotate:0,mode:'fit',zoom:100,x:0,y:0,flipX:false,flipY:false,gain:65,mute:true,route:i%2+1})
const mix={master:55,solo:true}
function silence(out,i){
 const a=out[i]
 if(a.cfg.mute||!a.g||!mix.solo)return
 for(const b of out)if(b!==a&&b.g===a.g)b.cfg.mute=true
}
function handle(out,media,cmd,assign){
 const {op,ids,v}=cmd
 if(op==='network'){
  if(!Number.isInteger(v?.device)||v.device<0||v.device>2)return false
  const d=v.device
  if(v.mode==='host')network={host:d,name:'SYNKO-0'+(d+1),paired:[0,1,2]}
  else if(v.mode==='join'&&d!==network.host)network.paired=[...new Set([...network.paired,d])]
  else if(v.mode==='leave'&&d!==network.host)network.paired=network.paired.filter(k=>k!==d)
  else return false
  fs.writeFileSync(file,JSON.stringify(network))
  return true
 }
 if(op==='mix'){
  if(!Number.isInteger(v.master)||v.master<0||v.master>100||typeof v.solo!=='boolean')return false
  mix.master=v.master;mix.solo=v.solo;out.forEach((_,i)=>silence(out,i));return true
 }
 if(op==='tune'){
  const i=ids[0]
  if(!Number.isInteger(i)||!out[i]||!v||![0,90,180,270].includes(v.rotate)||!['fit','fill','stretch'].includes(v.mode)||![1,2].includes(v.route))return false
  if(![v.flipX,v.flipY,v.mute].every(x=>typeof x==='boolean'))return false
  if(![v.gain,v.zoom,v.x,v.y].every(Number.isInteger)||v.gain<0||v.gain>100||v.zoom<25||v.zoom>300||Math.abs(v.x)>100||Math.abs(v.y)>100)return false
  const cfg=preset(i);for(const k of Object.keys(cfg))cfg[k]=v[k]
  out[i].cfg=cfg;silence(out,i)
  if(!cfg.mute&&out[i^1].cfg.route===cfg.route)out[i^1].cfg.mute=true
  return true
 }
 const prev=out.map(x=>x.id)
 if(!assign(out,media,cmd))return false
 out.forEach((x,i)=>{if(x.id!==prev[i])x.cfg.mute=true;silence(out,i)})
 return true
}
module.exports={handle,preset,mix,network:()=>network}
