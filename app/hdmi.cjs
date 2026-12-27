// Banc local, volontairement désarmé au démarrage.
const fs=require('node:fs'), cp=require('node:child_process'), readline=require('node:readline')
const flag='/run/synko/hdmi'
let armed=false, state='désarmé', screens=[], players=[], attempts=0
function arm(value){
 if(process.env.SYNKO_PI!=='1')return
 for(const p of players)p.child.kill()
 players=[]; screens=[]; attempts=0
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
 return names.map(n=>rows.find(r=>r.startsWith(n+' connected ')).match(/\d+x\d+\+\d+\+\d+/)[0])
}
function launch(m,geometry){
 const file=m.photo?'photos/'+m.id:m.hash?'medias/'+m.id:'public/'+m.id+'.mp4'
 const child=cp.spawn('mpv',['--no-config','--no-terminal','--no-border','--no-osc','--no-audio',
 '--no-input-default-bindings','--no-ytdl','--no-autoload-files','--no-access-references',
 '--demuxer-lavf-o=protocol_whitelist=file','--pause=yes','--loop-file=inf','--image-display-duration=inf',
 '--input-ipc-client=fd://3','--geometry='+geometry,'--',file],{stdio:['ignore','ignore','ignore','pipe']})
 const p={child,id:m.id,ready:false,failed:false}
 const fail=()=>{p.failed=true}
 child.on('error',fail);child.on('exit',fail)
 const socket=child.stdio[3]
 socket.on('error',fail)
 readline.createInterface({input:socket}).on('line',line=>{
  try{if(JSON.parse(line).event==='file-loaded')p.ready=true}catch{}
 }).on('error',fail)
 p.send=(...command)=>socket.write(JSON.stringify({command})+'\n')
 return p
}
function refresh(out,media){
 if(!armed)return
 if(!screens.length){
  if(attempts++>=40){state='Écran indisponible · arrête le test et vérifie le câblage';return}
  try{screens=layout()}catch{return}
 }
 screens.forEach((geometry,i)=>{
  const x=out[i], t=x.t+(x.start?(Date.now()-x.start)/1000:0)
  const id=x.slides?x.slides[Math.floor(t/x.seconds)%x.slides.length]:x.id
  const m=media.find(a=>a.id===id)
  let p=players[i]
  if(!p||p.id!==id){
   if(p)p.child.kill()
   p=players[i]=launch(m,geometry)
  }
  const key=[x.t,x.start,x.g].join('/')
  if(!p.failed&&p.ready&&key!==p.key){
   if(!m.photo)p.send('seek',t%m.d,'absolute+exact')
   p.send('set_property','pause',!x.start)
   p.key=key
  }
 })
 state=players.map((p,i)=>'HDMI '+(i+1)+' · '+(p.failed?'échec du lecteur':p.ready?'lecteur chargé':'chargement')).join(' / ')
}
module.exports={arm,refresh,status:()=>state}
