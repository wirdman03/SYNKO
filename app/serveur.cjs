const http=require('node:http'), fs=require('node:fs'), crypto=require('node:crypto'), cp=require('node:child_process'), qr=require('../qr.cjs')
const path=require('node:path'),home=process.env.SYNKO_HOME||path.resolve(__dirname,'../data')
fs.mkdirSync(home,{recursive:true})
process.chdir(home)
for(const d of ['medias','photos','miniatures','imports','audio','trames'])fs.mkdirSync(d,{recursive:true})
if(!fs.existsSync('public'))fs.symlinkSync(path.resolve(__dirname,'../public'),'public','dir')
const pi=process.env.SYNKO_PI==='1'
const hdmi=require('./hdmi.cjs')
const thumbs=require('./vignettes.cjs'),assign=require('./affectation.cjs')
const {inspect,sound}=require('./inspection.cjs'),regie=require('./regie.cjs')
function prepare(m,changed){
 sound(m,changed)
 thumbs(m,changed)
 if(m.photo)m.preview='ready'
 else encode(m,changed)
}
const ip=process.env.SYNKO_IP||(process.platform==='darwin'?cp.execFileSync('/usr/sbin/ipconfig',['getifaddr','en0']).toString().trim():'127.0.0.1')
const port=Number(process.env.SYNKO_PORT||8765), prefix='/'+crypto.randomBytes(16).toString('hex')+'/', url=(pi?'https://':'http://')+ip+':'+port+(pi?'/':prefix)
const key=crypto.randomBytes(24).toString('hex')
const media=['Azur','Corail','Iris','Jade','Ambre','Opale'].map((n,i)=>({id:String(i),name:'Mire '+n,d:10}))
async function digest(id){
 const h=crypto.createHash('sha256')
 for await(const bytes of fs.createReadStream('medias/'+id))h.update(bytes)
 return h.digest('hex')
}
const {prepare:encode}=require('./trames.cjs')
let occupied=0
const changed=()=>rev++
async function init(){
for(const m of media)prepare(m,changed)
for(const folder of ['medias/','photos/'])for(let f of fs.readdirSync(folder))if(/^[a-f0-9-]+\.json$/.test(f)){
 const m=JSON.parse(fs.readFileSync(folder+f))
 if(!fs.existsSync(folder+m.id))continue
 occupied+=m.size
 if(!m.photo)m.hash=await digest(m.id)
 if(media.some(a=>a.hash===m.hash))continue
 if(!m.photo)try{await inspect(folder+m.id,m)}catch{m.preview="failed";media.push(m);continue}
 media.push(m);prepare(m,changed)
}

}
const {fleet,now,parse}=require('./fleet.cjs')
const item=i=>({id:String(i%6),g:'',t:0,start:0,cfg:regie.preset(i)})
const initial=()=>Array.from({length:pi?2:6},(_,i)=>item(i))
let out=initial(),busy=false, rev=0
const {read,access,radio,validAP,endpoint}=require('./access.cjs')
const base=pi?JSON.parse(fs.readFileSync('/etc/synko-factory.json','utf8')):null
const auth=pi?access(base):null,wifi=pi?radio(base):null
const target=wifi?.cfg.target
const box=pi?fleet({
 rotate:ap=>wifi.rotate(ap),
 self:target?{host:endpoint(target.slot),secret:target.secret}:parse(fs.readFileSync('/etc/synko-code','utf8')),dir:'cache-pi',screen:hdmi,
 ports:/Raspberry Pi 3/.test(fs.readFileSync('/proc/device-tree/model','utf8'))?1:2,
 read:()=>({out,media,mix:regie.mix})
}):null
function appendPeer(peer){
 box.attach(peer);out.push(item(out.length),item(out.length+1))
}
if(pi)wifi.cfg.peers.forEach(appendPeer)
let changing=false
const secure=pi?require('node:https').createServer({key:fs.readFileSync('/etc/synko.key'),cert:fs.readFileSync('/etc/synko.crt')}):http.createServer()
const server=secure.on('request',async(req,res)=>{
 const send=(s,b='')=>{res.writeHead(s);res.end(b)}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; img-src 'self' blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 try{
 if(req.headers.host!==ip+':'+port)return send(404)
 if(pi){
  if(req.socket.localAddress!==ip||!req.socket.remoteAddress.startsWith('10.42.0.'))return send(403)
  if(await auth.gate(req,res,prefix,'https://'+req.headers.host))return
 }
 if(!req.url.startsWith(prefix))return send(404)
 const p=req.url.slice(prefix.length)
 let uploaded
 if(p==='stop'&&req.method==='POST'&&req.headers['x-stop']===key&&req.socket.remoteAddress===ip){
   send(200);server.close();setTimeout(()=>process.exit(),400);return
 }
 if(req.method==='POST'){
 if(req.headers.origin!==(pi?'https://':'http://')+req.headers.host||req.headers['x-synko']!=='1')return send(403)
 const size=Number(req.headers['content-length'])
 if(!size)return send(400)
 if(pi&&p==='settings'&&size<=4096){
  if(changing||box.info().armed||box.follower.connected())return send(409,'Arrête les sorties et attends la fin de la configuration.')
  changing=true
  try{
   let raw='';req.setEncoding('utf8');for await(const chunk of req)raw+=chunk
   const {op,v,password}=JSON.parse(raw),addr=req.socket.remoteAddress
   const done=(message,invite)=>{rev++;res.setHeader('Content-Type','application/json');send(200,JSON.stringify({message,invite}))}
   if(op==='admin'){
    if(!await auth.change(addr,password,v))return send(409,'Mot de passe actuel incorrect ou nouveau mot de passe invalide.')
    return done('Mot de passe modifié. Reconnecte-toi.')
   }
   if(op==='credentials'){
    if(!validAP(v)||!await auth.check(addr,password))return send(409,'Vérifie le nom, la clé Wi-Fi et le mot de passe administrateur.')
    const errors=await box.propagate(v)
    wifi.change(v);auth.clear()
    return done('Rejoins '+v.ssid+' avec la nouvelle clé.'+(errors?' '+errors+' lecteur(s) à reconfigurer avec leur invitation.':''))
   }
   if(op==='join'||op==='home'){
    if(op==='join')wifi.join(v)
    else{wifi.cfg.target=null;wifi.persist()}
    auth.clear()
    done(op==='join'?'Connexion en cours. Reviens sur le Wi-Fi principal.':'Retour au Wi-Fi de ce Pi.')
    setTimeout(()=>process.exit(23),1000)
    return
   }
   if(op==='limit'&&[6,7,8,9].includes(v)&&!wifi.cfg.peers.some(p=>p.slot>v)){
    wifi.cfg.limit=v;wifi.persist();return done('Plafond Wi-Fi mis à jour.')
   }
   if(op==='code')return done('Code Ethernet privé · '+fs.readFileSync('/etc/synko-code','utf8').trim())
   if(op==='invite'){
    const peer=wifi.invite();appendPeer(peer)
    return done('Invitation privée à copier sur le lecteur',wifi.invitation(peer))
   }
   if(op==='copy')return done('Invitation privée',wifi.invitation(wifi.cfg.peers[v]))
   if(op==='remove'&&Number.isInteger(v)&&await box.remove(v)){
    wifi.cfg.peers.splice(v,1);wifi.persist()
    assign(out,media,{op:'split',ids:[2*v+2,2*v+3]});out.splice(2*v+2,2)
    return done('Lecteur retiré. Change la clé Wi-Fi pour lui retirer aussi l’accès au réseau.')
   }
   return send(409,'Réglage impossible. Vérifie les places déjà attribuées.')
  }catch(e){return send(409,e.code?'Enregistrement impossible.':e.message)}
  finally{changing=false}
 }
 if(p==='upload'){
 if(busy)return send(409)
 const hash=req.headers['x-hash']
 if(!/^[0-9a-f]{64}$/.test(hash||''))return send(400)
 if(media.some(a=>a.hash===hash))return send(409)
 if(size>2e9||occupied+size>10e9)return send(413)
 const id=crypto.randomUUID(),name=decodeURIComponent(req.headers['x-name']).slice(0,180),d=Number(req.headers['x-duration'])
 if(!Number.isFinite(d)||d<=0||d>86400||!name)return send(400)
 const type=req.headers['content-type']
 const photo=['image/jpeg','image/png','image/webp'].includes(type)
 if(photo&&size>50000000)return send(413)
 const dir=photo?'photos/':'medias/'
 const m={id,name,d,size,photo,type:photo?type:['video/mp4','video/webm','video/quicktime'].includes(req.headers['content-type'])?req.headers['content-type']:'video/mp4'}
 busy=true
 try{
 const staging='imports/'+id
 await require('node:stream/promises').pipeline(req,fs.createWriteStream(staging,{flags:'wx'}))
 if(fs.statSync(staging).size!==size||await digest('../'+staging)!==hash)throw Error()
 if(!photo)try{await inspect(staging,m)}catch{return send(422)}
 fs.renameSync(staging,dir+id)
 m.hash=hash;uploaded=id;occupied+=size
 fs.writeFileSync(dir+id+'.json',JSON.stringify(m),{flag:'wx'})
 media.push(m);prepare(m,changed)
 }finally{busy=false}
 }else if(p==='action'&&size<4096){
 let b='';for await(const chunk of req)b+=chunk
 const cmd=JSON.parse(b)
 if(pi&&changing)return send(409,'Configuration en cours.')
 if(pi&&target&&!(cmd.op==='screen'&&cmd.v===false))return send(409,'Ce Pi est un lecteur. Reviens au mode principal pour le piloter.')
 if(cmd.op==='screen'&&pi&&typeof cmd.v==='boolean'){
  if(!box.arm(cmd.v))return send(409,'Attends que chaque Raspberry soit prêt.')
 }else if(pi&&box.follower.connected())return send(409,'Piloté par une autre régie')
 else if(pi&&cmd.op==='pair'){
  try{const peer=await box.add(cmd.v);wifi.cfg.peers.push(peer);wifi.persist()}catch(e){return send(409,e.message)}
  out.push(item(out.length),item(out.length+1))
 }else if(pi&&cmd.op==='unpair'){
  if(!await box.remove())return send(409,'Désactive les sorties avant le retrait.')
  assign(out,media,{op:'split',ids:[out.length-2,out.length-1]})
  out.splice(-2);wifi.cfg.peers.pop();wifi.persist()
 }else if(cmd.op==='reset'){box?.arm(false);out=out.map((_,i)=>item(i))}
 else if(pi&&box.info().armed&&['send','source'].includes(cmd.op))return send(409,'Arrête les sorties HDMI avant de changer de fichier.')
 else if(!regie.handle(out,media,cmd,assign))return send(400)
 if(pi&&['send','source','reset'].includes(cmd.op))for(const p of box.peers){p.ready=false;p.version=(p.version||0)+1}
 }else return send(400)
 rev++
 }else if(!['GET','HEAD'].includes(req.method))return send(405)
 if(['state','action','upload'].includes(p)){
 res.setHeader('Content-Type','application/json');return send(200,JSON.stringify({out,media,pi,fleet:pi?{...box.info(),wifi:wifi.info()}:undefined,display:hdmi.status(),mix:regie.mix,network:regie.network(),now:now(),rev,uploaded}))
 }
 if(pi&&p==='wifi-qr'){
  const {ssid,key}=wifi.cfg.ap
  res.setHeader('Content-Type','image/png')
  return send(200,await qr.toBuffer('WIFI:T:WPA;S:'+ssid+';P:'+key+';;',{width:360}))
 }
 if(p==='qr'){res.setHeader('Content-Type','image/png');return send(200,await qr.toBuffer(url,{width:300}))}
 const pic=/^(photo|thumb)\/([a-f0-9-]+)$/.exec(p)
 if(pic){
  const m=media.find(a=>a.id===pic[2])
  const tiny=pic[1]==='thumb'
  if(!m||!(tiny?m.thumb:m.photo))return send(404)
  const path=tiny?'miniatures/'+m.id+'.jpg':'photos/'+m.id
  res.setHeader('Content-Type',tiny?'image/jpeg':m.type)
  res.setHeader('Content-Length',fs.statSync(path).size)
  const stream=fs.createReadStream(path);res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);return
 }
 const song=/^son\/([a-f0-9-]+)$/.exec(p)
 const music=song&&media.find(m=>m.id===song[1]&&m.audio==='ready')
 const block=/^bloc\/([a-f0-9-]+)\/(\d{1,7})$/.exec(p)
 const m=block&&media.find(m=>m.id===block[1]&&m.preview==='ready'&&Number(block[2])<Math.ceil(m.frames/24))
 const mime=new Map([['','text/html; charset=utf-8'],['app.js','text/javascript'],['decode.js','text/javascript'],['style.css','text/css'],['synko-icon.svg','image/svg+xml'],['synko.svg','image/svg+xml']])
 if(!m&&!music&&!mime.has(p))return send(404)
 const file=music?'audio/'+music.hash+'.m4a':m?'trames/'+(m.hash||'mire'+m.id)+'/'+Number(block[2])+'.h264':path.join(__dirname,'web',p||'index.html')
 const n=fs.statSync(file).size,r=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||''),start=r?+r[1]:0,end=r&&r[2]?Math.min(n-1,+r[2]):n-1
 if(start>end)return send(416)
 res.setHeader('Content-Type',music?'audio/mp4':m?'application/octet-stream':mime.get(p))
 res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1)
 if(r)res.setHeader('Content-Range',`bytes ${start}-${end}/${n}`)
 res.writeHead(r?206:200)
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start,end});res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res)
 }catch(e){if(!res.headersSent)send(400);else res.destroy()}
})
if(pi)setInterval(()=>box.render(),12)
if(pi)http.createServer((req,res)=>{
 res.writeHead(302,{Location:url,'Cache-Control':'no-store'});res.end()
}).listen(8760,'0.0.0.0')
init().then(()=>server.listen(port,pi?'0.0.0.0':ip,()=>{if(process.platform==='darwin'&&port===8765)fs.writeFileSync(require('./session.cjs'),JSON.stringify({url,key}),{mode:0o600})
 if(!pi)console.log(url);if(process.argv.includes('--ouvrir'))cp.spawn('open',[url])})).catch(e=>{console.error(e);process.exit(1)})
