// Banc local, volontairement désarmé au démarrage.
const fs=require('node:fs'), cp=require('node:child_process'), readline=require('node:readline')
const flag='/run/synko/hdmi'
let dual=null
let nextTry=0,listing='',armed=false, state='désarmé', screens=[], players=[], attempts=0
function arm(value){
 if(process.env.SYNKO_PI!=='1')return
 dual?.close();dual=null
 for(const p of players)if(p)p.child.kill()
 players=[]; screens=[]; attempts=0;nextTry=0;listing=''
 if(value)fs.writeFileSync(flag,'1')
 else if(fs.existsSync(flag))fs.unlinkSync(flag)
 armed=value
 state=value?'démarrage':'désarmé'
}
function layout(){
 const randr=(...args)=>cp.execFileSync('xrandr',args,{encoding:'utf8',timeout:2500,stdio:['ignore','pipe','ignore']})
 const names=[...randr('--query').matchAll(/^(HDMI[\w-]+) connected /gm)].map(m=>m[1]).sort().slice(0,2)
 if(!names.length)throw Error()
 const args=['--output',names[0],'--auto','--primary']
 if(names[1])args.push('--output',names[1],'--auto','--right-of',names[0])
 randr(...args)
 const rows=randr('--query').split('\n')
 return names.map(n=>({i:Number(n.match(/\d+$/)[0])-1,geometry:rows.find(r=>r.startsWith(n+' connected ')).match(/\d+x\d+\+\d+\+\d+/)[0]}))
}
function card(route,listing){
 const ids=Array.from(listing.matchAll(/^\s*\d+\s+\[\s*([\w-]+)\s*\]/gm),m=>m[1])
 return ids.find(id=>id==='vc4hdmi'+(route-1))||ids.find(id=>route===1&&id==='vc4hdmi')
}
function correction(pos,target,d){
 const drift=((target-pos+d*1.5)%d+d)%d-d/2
 return {drift,seek:Math.abs(drift)>.15,rate:Math.abs(drift)<.018?1:1+Math.max(-.025,Math.min(.025,drift*.4))}
}
function launch(m,geometry,device,wid,once=false){
 const file=m.file||(m.photo?'photos/'+m.id:m.hash?'medias/'+m.id:'public/'+m.id+'.mp4')
 const child=cp.spawn('mpv',['--no-config','--no-terminal','--no-border','--no-osc','--mute=yes','--volume=0',
 ...(device?['--audio-device=alsa/hdmi:CARD='+device+',DEV=0','--audio-channels=stereo']:['--no-audio']),
 '--no-input-default-bindings','--no-ytdl','--no-autoload-files','--no-access-references',
 '--demuxer-lavf-o=protocol_whitelist=file','--pause=yes',once?'--loop-file=no':'--loop-file=inf','--image-display-duration=inf',
 '--input-ipc-client=fd://3',...(wid?['--wid='+wid,'--vo=gpu','--gpu-context=x11egl','--keep-open=yes']:['--geometry='+geometry]),'--',file],{stdio:['ignore','ignore','ignore','pipe']})
 const p={child,id:m.id,device,ready:false,failed:false,checked:0,hold:0}
 const fail=()=>{p.failed=true}
 child.on('error',fail);child.on('exit',fail)
 const socket=child.stdio[3]
 socket.on('error',fail)
 readline.createInterface({input:socket}).on('line',line=>{
  try{
   const event=JSON.parse(line)
   if(event.event==='playback-restart')p.primed=true
   if(event.event==='file-loaded')p.ready=true
   if(event.request_id===10&&Number.isFinite(event.data))p.position=event.data
   if(event.request_id===11)p.audio=event.data==='alsa'
  }catch{}
 }).on('error',fail)
 p.send=(...command)=>socket.write(JSON.stringify({command})+'\n')
 p.query=(name,request_id)=>socket.write(JSON.stringify({command:['get_property',name],request_id})+'\n')
 return p
}
function refresh(out,media,mix,time){
 if(!armed)return
 if(!screens.length){
  if(time<nextTry)return
  nextTry=time+300
  if(attempts++>=40){state='Écran indisponible · arrête le test et vérifie le câblage';return}
  try{screens=layout()}catch{return}
 }
 if(!listing)try{listing=fs.readFileSync('/proc/asound/cards','utf8')||'absent'}catch{listing='absent'}
 if(out[0]?.show){
  const layout=screens.filter(({i})=>out[i]?.show)
  if(layout.length!==out.filter(x=>x.show).length){state='HDMI absent';attempts=41;return}
  dual??=require('./bascule.cjs').stage({layout,launch,route:n=>card(n,listing),correction})
  dual.refresh(out,media,mix,time)
  state=dual.failed()?'Échec du double lecteur':dual.loaded()?'Plans chargés':'Préparation des plans'
  return
 }
 screens.forEach(({geometry,i})=>{
  if(!out[i]||out[i].disabled)return
  const x=out[i], t=x.t+(x.start?Math.max(0,time-x.start)/1000:0)
  const id=x.slides?x.slides[Math.floor(t/x.seconds)%x.slides.length]:x.id
  const m=media.find(a=>a.id===id)
  const audible=!x.cfg.mute&&m.audioCodec
  const device=audible?card(x.cfg.route,listing):null
  let p=players[i]
  if(!p||p.id!==id||p.device!==device){
   if(p)p.child.kill()
   p=players[i]=launch(m,geometry,device)
  }
  p.sound=audible?(device?(p.audio?'son HDMI '+x.cfg.route:'audio en attente ou indisponible'):'sortie audio absente'):'muet'
  if(p.failed||!p.ready)return
  const gain=Math.round(x.cfg.gain*mix.master/100)
  if(gain!==p.gain){
   p.send('set_property','volume',gain)
   p.send('set_property','mute',!device||gain===0)
   p.gain=gain
  }
  const key=[x.t,x.start,x.g].join('/'),playing=!!x.start&&time>=x.start
  const seek=()=>{
   p.send('seek',t%m.d,'absolute+exact')
   p.send('set_property','speed',1)
   p.position=null;p.hold=time+900
  }
  if(key!==p.key){
   if(!m.photo)seek()
   p.key=key
  }
  if(playing!==p.playing){
   p.send('set_property','pause',!playing)
   p.playing=playing
  }
  if(time>p.checked+350){
   if(device)p.query('current-ao',11)
   p.checked=time
  }
  if(playing&&!m.photo&&time>p.hold){
   if(Number.isFinite(p.position)){
    const c=correction(p.position,t%m.d,m.d)
    p.drift=Math.round(c.drift*1000)
    if(c.seek)seek()
    else p.send('set_property','speed',c.rate)
    p.position=null;p.hold=time+300
   }else if(!p.queryTime||time-p.queryTime>120){
    p.query('time-pos',10);p.queryTime=time
   }
  }
 })
 state=players.map((p,i)=>'HDMI '+(i+1)+' · '+(p.failed?'échec du lecteur':p.ready?p.sound+(p.playing&&p.drift!=null?' · écart estimé '+p.drift+' ms':''):'chargement')).filter(Boolean).join(' / ')
}
function loaded(out){if(dual)return dual.loaded();return armed&&out.slice(0,2).every((x,i)=>x.disabled||players[i]?.ready&&!players[i].failed&&players[i].id===x.id)}
function failed(){return dual?.failed()||attempts>40||players.some(p=>p?.failed)}
module.exports={loaded,failed,arm,refresh,card,correction,status:()=>state}
