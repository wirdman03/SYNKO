// Liaison TLS par lecteur, sur le Wi-Fi SYNKO ou le réseau Ethernet isolé.
const https=require('node:https'),fs=require('node:fs'),crypto=require('node:crypto')
const {pipeline}=require('node:stream/promises')
const {Transform}=require('node:stream')
const now=()=>performance.timeOrigin+performance.now()
const token=()=>crypto.randomBytes(16).toString('base64url')
const tls={minVersion:'TLSv1.2',maxVersion:'TLSv1.2',ciphers:'PSK-AES128-GCM-SHA256'}
function parse(code){
 const match=/^(\d{1,3})\.(\d{1,3})[ /]+([\w-]{22})$/.exec(String(code).trim())
 if(!match||+match[1]<1||+match[1]>254||+match[2]>255)throw Error('Code incorrect')
 return {host:'169.254.'+(+match[1])+'.'+(+match[2]),secret:match[3]}
}
function client({host,secret,localAddress,port=8761}){
 const agent=new https.Agent({...tls,keepAlive:true,maxSockets:2,maxCachedSessions:0,
  // PSK authentifie les deux pairs, aucun certificat X.509.
  rejectUnauthorized:false,pskCallback:()=>({identity:'synko2',psk:Buffer.from(secret)})})
 function send(body,file,hash){
  return new Promise((ok,no)=>{
   const data=file?null:JSON.stringify(body)
   const req=https.request({host,localAddress,port,agent,path:file?'/file/'+hash:'/sync',method:'POST',
    headers:{'Content-Length':file?fs.statSync(file).size:Buffer.byteLength(data)}},res=>{
     let s=''
     res.on('error',no).on('data',b=>{s+=b;if(s.length>8192)res.destroy(Error())})
     res.on('end',()=>{try{if(res.statusCode!==200)throw Error(s);ok(JSON.parse(s))}catch(e){no(e)}})
    })
   // Le délai socket ne démarre pas toujours pendant la résolution du voisin.
   const deadline=setTimeout(()=>req.destroy(Error('Connexion indisponible')),file?8000:1600)
   const clear=()=>clearTimeout(deadline)
   req.once('close',clear)
   if(file)req.once('socket',s=>{if(s.connecting)s.once('secureConnect',clear);else clear()})
   req.on('error',no).setTimeout(file?20000:1000,()=>req.destroy(Error('Délai dépassé')))
   if(file)pipeline(fs.createReadStream(file),req).catch(no)
   else req.end(data)
  })
 }
 return {send,close:()=>agent.destroy()}
}
const {paired}=require('./router.cjs')
const {resolve,verifier}=require('./orangerie.cjs')
const validHash=h=>/^[0-9a-f]{64}$/.test(h)
function receiver({main,rotate,host,port=8761,secret,dir,screen,ports,blocked,local=false,clock=now}){
 fs.mkdirSync(dir,{recursive:true})
 const verify=verifier()
 let session='',last=0,challenge=token(),active=false,writing=false,job=null,wanted=new Set()
 function stop(){
  if(active)screen.arm(false)
  active=false;challenge=token();job=null
 }
 function expire(){
  if(session&&clock()-last>(job?.out[0]?.show?650:1800)){stop();session=''}
 }
 const timer=setInterval(expire,150)
 const server=https.createServer({...tls,pskCallback:(_,id)=>id==='synko2'?Buffer.from(secret):null},async(req,res)=>{
  const reply=(status,b)=>{res.writeHead(status);res.end(status===200?JSON.stringify(b):b)}
  try{
   const size=Number(req.headers['content-length'])
   if(!local&&!paired(req.socket.localAddress,req.socket.remoteAddress,host,main))return reply(403,'Interface incorrecte')
   if(!Number.isSafeInteger(size)||size<=0||req.method!=='POST')return reply(403,'Refus')
   if(blocked())return reply(409,'Pi déjà principal')
   if(req.url.startsWith('/file/')){
    const hash=req.url.slice(6)
    if(!session||writing||!validHash(hash)||!wanted.has(hash)||size>2e9)return reply(409,'Copie refusée')
    const space=fs.statfsSync(dir)
    if(space.bavail*space.bsize<size+512e6)return reply(507,'Carte pleine')
    writing=true
    try{
     const tmp=dir+'/'+hash+'.part',h=crypto.createHash('sha256')
     await pipeline(req,new Transform({transform(b,_,cb){h.update(b);cb(null,b)}}),fs.createWriteStream(tmp))
     if(h.digest('hex')!==hash)throw Error()
     fs.renameSync(tmp,dir+'/'+hash)
     return reply(200,{ok:true})
    }finally{writing=false}
   }
   if(req.url!=='/sync'||size>400000)return reply(400,'Requête incorrecte')
   let raw='';req.setEncoding('utf8');for await(const chunk of req)raw+=chunk
   const b=JSON.parse(raw)
   expire()
   if(!b.session||session&&session!==b.session)return reply(409,'Autre régie connectée')
   if(b.radio){
    if(active||!rotate||!session)return reply(409,'Régie indisponible')
    rotate(b.radio);return reply(200,{ok:true})
   }
   if(b.probe)return reply(200,{ports})
   if(b.release){stop();session='';return reply(200,{ok:true})}
   session=b.session;last=clock()
   wanted=new Set()
   let checking=false,damaged=false,unreadable=false
   const files=b.media.map(m=>{
    if(m.showHash){
     if(!validHash(m.showHash)||(!m.hash&&!/^[0-5]$/.test(m.id))||(m.hash&&m.hash!==m.showHash))throw Error()
     const path=m.hash?dir+'/'+m.hash:'public/'+m.id+'.mp4'
     const proof=verify(path,m.showHash)
     if(proof==='decode'){damaged=true;unreadable=true}
     if(proof==='checking')checking=true
     if(proof==='missing'&&m.hash)wanted.add(m.hash)
     else if(proof==='missing'||proof==='bad')damaged=true
     return {...m,file:path}
    }
    if(!m.hash){if(!/^[0-5]$/.test(m.id))throw Error();return {id:m.id,d:10}}
    if(!validHash(m.hash))throw Error()
    const file=dir+'/'+m.hash
    if(!fs.existsSync(file))wanted.add(m.hash)
    return {...m,file}
   })
   if(!b.arm||wanted.size||checking||damaged){if(active)stop()}
   else if(b.arm===challenge&&Number.isFinite(b.delta)){
    if(!active){screen.arm(true);active=true}
    job={out:b.out,files,mix:b.mix,delta:b.delta}
   }
   reply(200,{orangerie:2,time:clock(),challenge,checking,damaged,unreadable,loaded:active&&!!screen.loaded?.(resolve(b.out,clock()+b.delta)),failed:active&&!!screen.failed?.(),ack:active?job?.out[0]?.show?.run:null,active,missing:[...wanted][0],state:screen.status(),ports})
  }catch{if(!res.headersSent)reply(400,'Contrôle du fichier ou de la commande échoué')}
 })
 server.on('close',()=>{clearInterval(timer);stop()})
 server.on('tlsClientError',()=>{})
 server.listen(port,local?host:'0.0.0.0')
 return {server,stop,connected:()=>!!session,render(){
  expire()
  if(job){const at=clock()+job.delta;screen.refresh(resolve(job.out,at),job.files,job.mix,at)}
 }}
}
function fleet({rotate,source='.',self,screen,ports,read,dir,port=8761,local=false,clock=now}){
 const session=token(),peers=[]
 let armed=false,warning='',adding=false
 const follower=receiver({...self,rotate,port,dir,screen,ports,local,clock,blocked:()=>armed||peers.length>0||adding})
 function disarm(reason=''){
  if(armed)screen.arm(false)
  armed=false;warning=reason
  for(const p of peers)p.arm=null
 }
 function arm(on){
  if(!on){disarm();if(follower.connected())follower.stop();return true}
  if(armed||follower.connected()||adding||peers.some(p=>!p.ready||clock()-p.last>650))return false
  for(const p of peers)p.arm=p.challenge
  screen.arm(true);armed=true;warning='';return true
 }
 function attach(peer,api=client(peer)){
  peers.push({...api,host:peer.host,slot:peer.slot,ports:peer.ports,state:'Connexion',samples:[],last:0})
 }
 async function propagate(ap){
  const results=await Promise.allSettled(peers.filter(p=>p.slot).map(p=>p.last&&clock()-p.last<1500?p.send({session,radio:ap}):Promise.reject(Error('Hors ligne'))))
  return results.filter(r=>r.status==='rejected').length
 }
 async function add(code){
  if(armed||adding||follower.connected()||peers.length>=14)throw Error('Ajout impossible')
  const peer=parse(code)
  if(peer.host===self.host||peers.some(p=>p.host===peer.host))throw Error('Pi déjà présent')
  adding=true
  const api=client(local?{...peer,host:'127.0.0.1',port:port+Number(peer.host.split('.').pop())}:peer)
  try{
   const info=await api.send({session,probe:true})
   peer.ports=info.ports;attach(peer,api);return peer
  }catch(e){api.close();throw Error('Vérifie le code et le câble Ethernet')}
  finally{adding=false}
 }
 async function remove(index=peers.length-1){
  if(armed||adding||!peers.length)return false
  if(!Number.isInteger(index)||!peers[index])return false
  const p=peers[index]
  p.closed=true
  try{if(p.last&&clock()-p.last<1500)await p.send({session,release:true})}catch{}
  p.close()
  peers.splice(index,1)
  return true
 }
 async function poll(p,index){
  if(p.busy||p.closed)return
  p.busy=true
  try{
   const version=p.version,data=read(),out=data.out.slice(index*2,index*2+2)
   const ids=new Set(out.flatMap(x=>x.disabled?[]:x.show?[x.id,x.show.clip]:x.slides||[x.id]))
   const media=data.media.filter(m=>ids.has(m.id)).map(({id,hash,d,photo,audioCodec,showHash})=>({id,hash,d,photo,audioCodec,showHash:out[0]?.show?showHash:undefined}))
   const start=clock()
   const r=await p.send({session,out,media,mix:data.mix,delta:p.delta,arm:p.arm})
   const end=clock(),rtt=end-start
   if(p.closed||version!==p.version)return
   p.samples.push({rtt,offset:(start+end)/2-r.time})
   if(p.samples.length>25)p.samples.shift()
   const best=p.samples.reduce((a,b)=>a.rtt<b.rtt?a:b)
   p.delta=best.offset;p.rtt=Math.round(best.rtt);p.last=end
   p.challenge=r.challenge;p.ports=r.ports
   p.loaded=r.loaded;p.failed=r.failed;p.ack=r.ack
   const obsolete=out[0]?.show&&r.orangerie!==2
   p.ready=!obsolete&&!r.damaged&&!r.checking&&!r.missing&&p.samples.length>=3&&best.rtt<100
   p.state=obsolete?'Version incompatible':r.unreadable?'Vidéo illisible':r.damaged?'Copie altérée':r.checking?'Vérification SHA-256':r.missing?p.error||'Copie en cours':!p.ready?'Mesure réseau':r.active?r.state:'Prêt'
   if(armed&&p.arm&&(!p.ready||p.arm!==r.challenge))disarm('Pi indisponible · réactive les sorties après vérification')
   if(r.missing&&!p.copy&&end>(p.retry||0)){
    const m=media.find(m=>m.hash===r.missing)
    if(!m)throw Error()
    p.copy=true;p.error=''
    p.send(null,source+'/'+(m.photo?'photos/':'medias/')+m.id,m.hash)
     .catch(e=>{p.error=e.message==='Carte pleine'?e.message:'Copie interrompue';p.retry=clock()+5000})
     .finally(()=>{p.copy=false})
   }
  }catch{
   p.state='Hors ligne';p.ready=false;p.samples=[]
   if(armed&&!p.closed)disarm('Liaison perdue · sorties arrêtées')
  }finally{
   p.busy=false
   if(p.urgent){p.urgent=false;const i=peers.indexOf(p);if(i>=0)poll(p,i+1)}
  }
 }
 const timer=setInterval(()=>{
  peers.forEach((p,i)=>{
   if(armed&&clock()-p.last>1200)disarm('Délai réseau · sorties arrêtées')
   poll(p,i+1)
  })
 },120)
 function dispatch(){
  peers.forEach((p,i)=>{if(p.busy)p.urgent=true;else poll(p,i+1)})
 }
 return {dispatch,add,attach,propagate,remove,arm,peers,follower,render(){
  if(follower.connected())follower.render()
  else if(armed){const d=read();const at=clock();screen.refresh(resolve(d.out.slice(0,2),at),d.media,d.mix,at)}
 },info:()=>({armed,warning,following:follower.connected(),ports,peers:peers.map(({ports,state,rtt,ready,slot})=>({ports,state,rtt,ready,slot}))}),
 close(){clearInterval(timer);disarm();peers.forEach(p=>p.close());follower.server.close()}}
}
module.exports={fleet,receiver,parse,client,now,token}
