const cp=require('node:child_process'),readline=require('node:readline')
function planes(layout,fail){
 const rects=layout.map(s=>s.geometry.match(/\d+/g).map(Number))
 const child=cp.spawn('python3',['-u',__dirname+'/plans.py',JSON.stringify(rects)],{stdio:['pipe','pipe','ignore']})
 const bus={close:()=>child.kill(),raise:n=>child.stdin.write(n+'\n')}
 child.on('error',fail);child.on('exit',fail);child.stdin.on('error',fail)
 readline.createInterface({input:child.stdout}).on('line',line=>{
  try{
   const value=JSON.parse(line)
   if(Array.isArray(value))bus.windows=value
   else bus.visible=value
  }catch{fail()}
 }).on('error',fail)
 return bus
}
function stage({layout,launch,route,correction,open=planes}){
 let failed=false,side=0,pending=false,deadline,started=false
 const bus=open(layout,()=>{failed=true}),pairs=[]
 const healthy=()=>!failed&&!pairs.some(pair=>pair.some(p=>p.failed))
 const ready=()=>pairs.length===layout.length&&pairs.every(pair=>pair.every(p=>p.primed))
 function refresh(out,media,mix,time){
  deadline??=time+15000
  if(!healthy()||time>deadline&&(!ready()||pending)){failed=true;return}
  if(!bus.windows)return
  if(!pairs.length){
   layout.forEach(({i,geometry},n)=>{
    const x=out[i]
    pairs.push([x.show.idle,x.show.clip].map((id,k)=>{
     const m=media.find(m=>m.id===id)
     const p=launch(m,geometry,!x.cfg.mute&&m.audioCodec?route(x.cfg.route):null,bus.windows[n][k],k===1)
     p.duration=m.d
     return p
    }))
   })
  }
  if(pending&&bus.visible===side){
   pending=false
   // Rembobiner uniquement derrière le plan déjà monté.
   for(const pair of pairs){
    const p=pair[1-side]
    p.primed=false;p.position=null
    p.send('set_property','pause',true)
    p.send('set_property','speed',1)
    p.send('seek',0,'absolute+exact')
   }
  }
  const x=out[layout[0].i],s=x.show
  const next=Number(!!s.at&&!s.pending&&time>=s.at&&time<s.end)
  if(!x.start||time<x.start)return
  if(!started||side!==next){
   if(pending||!ready()){
    if(started||next)failed=true
    return
   }
   if(side!==next){
    for(const pair of pairs)pair[side].send('set_property','mute',true)
    side=next;pending=true;deadline=time+3000
    bus.raise(side)
   }
   started=true
   for(const [n,pair] of pairs.entries()){
    const p=pair[side],cfg=out[layout[n].i].cfg
    const gain=Math.round(cfg.gain*mix.master/100)
    p.send('set_property','volume',gain)
    p.send('set_property','mute',!p.device||!gain)
    p.send('set_property','pause',false)
    p.hold=time+(pending?400:0);p.position=null
   }
  }
  for(const pair of pairs){
   const p=pair[side]
   if(time<p.hold)continue
   if(Number.isFinite(p.position)){
    const target=((time-x.start)/1000)%p.duration
    const c=correction(p.position,target,p.duration)
    if(c.seek)p.send('seek',target,'absolute+exact')
    p.send('set_property','speed',c.seek?1:c.rate)
    p.position=null;p.hold=time+350
   }else if(!p.checked||time-p.checked>120){p.query('time-pos',10);p.checked=time}
  }
 }
 return {refresh,failed:()=>!healthy(),loaded:()=>healthy()&&started&&ready()&&!pending,
 close(){bus.close();for(const pair of pairs)for(const p of pair)p.child.kill()}}
}
module.exports={stage}
