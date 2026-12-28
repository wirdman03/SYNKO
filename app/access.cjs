const fs=require('node:fs'),crypto=require('node:crypto')
const derive=require('node:util').promisify(crypto.scrypt)
const token=()=>crypto.randomBytes(24).toString('base64url')
function read(file){try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return {}}}
function save(file,data){
 const tmp=file+'.'+token()
 fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600,flag:'wx'})
 fs.renameSync(tmp,file)
}
const form=message=>`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SYNKO · Connexion</title><style>body{background:#101a20;color:#ecf7f4;font:17px system-ui;margin:0}main{max-width:370px;margin:12vh auto;padding:24px}b{color:#65e5bc;letter-spacing:4px}input,button{display:block;box-sizing:border-box;width:100%;border-radius:10px;padding:15px;margin:14px 0;font:inherit}button{background:#65e5bc;color:#101a20;font-weight:bold;border:0}p{color:#c6d4d3;line-height:1.5}</style><main><b>SYNKO / 2.3</b><h1>Accès à la régie</h1><p>${message}</p><form action="/login" method="post"><label>Mot de passe administrateur<input type="password" name="password" autocomplete="current-password" required maxlength="128"></label><button>Ouvrir SYNKO</button></form></main></html>`
function access(base,file='admin.json'){
 const sessions=new Map(),attempts=new Map()
 let pending=0
 const saved=read(file)
 let current=saved.epoch===base.epoch?saved:null
 async function verify(value){
  if(typeof value!=='string'||!value.length||value.length>128)return false
  const snapshot=current
  const a=snapshot?await derive(value,snapshot.salt,32,{N:32768,maxmem:48*1024*1024}):Buffer.from(value)
  const b=snapshot?Buffer.from(snapshot.hash,'hex'):Buffer.from(base.admin)
  return current===snapshot&&a.length===b.length&&crypto.timingSafeEqual(a,b)
 }
 async function check(ip,value){
  const t=Date.now(),past=(attempts.get(ip)||[]).filter(n=>n>t-60000)
  if(past.length>=5||pending>=2)return false
  past.push(t);attempts.set(ip,past);pending++
  try{
   const ok=await verify(value)
   if(ok)attempts.delete(ip)
   return ok
  }finally{pending--}
 }
 async function change(ip,old,password){
  if(!(await check(ip,old))||typeof password!=='string'||password.length<12||password.length>128||password===old)return false
  const salt=token(),hash=(await derive(password,salt,32,{N:32768,maxmem:48*1024*1024})).toString('hex')
  current={epoch:base.epoch,salt,hash}
  save(file,current);sessions.clear()
  return true
 }
 async function gate(req,res,prefix,origin){
  const id=/(?:^|; *)__Host-synko=([\w-]+)/.exec(req.headers.cookie||'')?.[1]
  const valid=sessions.get(id)>Date.now()
  const end=(status,body='')=>{res.writeHead(status,{'Content-Type':'text/html; charset=utf-8'});res.end(body);return true}
  const go=()=>{res.setHeader('Location',prefix);return end(303)}
  if(req.method==='POST'&&req.headers.origin!==origin)return end(403)
  if(req.url==='/logout'&&req.method==='POST'){
   sessions.delete(id);res.setHeader('Set-Cookie','__Host-synko=; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
   return end(200)
  }
  if(req.url==='/login'&&req.method==='POST'){
   let raw=''
   for await(const part of req){raw+=part;if(raw.length>2048)return end(413)}
   if(!await check(req.socket.remoteAddress,new URLSearchParams(raw).get('password')))return end(401,form('Accès refusé. Après cinq échecs, attends une minute.'))
   const key=token()
   if(sessions.size>=24)sessions.delete(sessions.keys().next().value)
   sessions.set(key,Date.now()+12*3600000)
   res.setHeader('Set-Cookie','__Host-synko='+key+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200')
   return go()
  }
  if(req.url==='/'&&req.method==='GET')return valid?go():end(200,form('Au premier accès, saisis le code Admin du moniteur privé.'))
  if(!valid)return end(401)
  return false
 }
 return {gate,check,change,clear:()=>sessions.clear()}
}
const validAP=a=>a&&typeof a.ssid==='string'&&/^[A-Za-z0-9_.-]{1,32}$/.test(a.ssid)&&typeof a.key==='string'&&/^[A-Za-z0-9!@%+._=-]{12,63}$/.test(a.key)
const endpoint=slot=>'10.42.0.'+(200+slot)
const router=require('./router.cjs')
function radio(base,file='radio.json'){
 const saved=read(file)
 const cfg=saved.epoch===base.epoch?saved:{epoch:base.epoch,ap:{ssid:base.ssid,key:base.key},target:null,limit:6,peers:[]}
 const persist=()=>save(file,cfg)
 function change(ap){
  if(!validAP(ap))throw Error('Nom ou clé invalide')
  cfg.ap={ssid:ap.ssid,key:ap.key};persist()
 }
 function configure(value){
  if(cfg.target||cfg.peers.length)throw Error('Retire les lecteurs avant de changer de mode.')
  const next=value?router.validate(value):null
  if(next?.ssid===cfg.ap.ssid)throw Error('Choisis un réseau distinct de la borne de secours.')
  cfg.router=next;persist()
 }
 function invite(){
  if(cfg.target||cfg.peers.length>=14)throw Error('Limite de la régie atteinte')
  let slot=1
  while(cfg.peers.some(p=>p.slot===slot))slot++
  if(slot>(cfg.router?5:cfg.limit))throw Error('Limite Wi-Fi atteinte. Utilise Ethernet ou ajuste le plafond après essai.')
  const peer={host:cfg.router?router.address(cfg.router.main,slot):endpoint(slot),secret:crypto.randomBytes(16).toString('base64url'),slot,ports:2}
  cfg.peers.push(peer);persist()
  return peer
 }
 function invitation(peer){
  if(!peer?.slot)throw Error('Lecteur Wi-Fi introuvable')
  return 'SYNKO23-'+Buffer.from(JSON.stringify({...(cfg.router||cfg.ap),slot:peer.slot,secret:peer.secret})).toString('base64url')
 }
 function join(text){
  if(cfg.peers.length)throw Error('Retire les lecteurs avant de rejoindre une autre régie.')
  let t
  try{t=JSON.parse(Buffer.from(String(text).trim().split('SYNKO23-')[1],'base64url'))}catch{}
  if(t?.main){
   const r=router.validate(t)
   if(!Number.isInteger(t.slot)||t.slot<1||t.slot>5||typeof t.secret!=='string'||!/^[-\w]{22}$/.test(t.secret)||r.ssid===cfg.ap.ssid)throw Error('Invitation routeur invalide.')
   cfg.router=null;cfg.target={...r,slot:t.slot,secret:t.secret};persist();return
  }
  if(!validAP(t)||!Number.isInteger(t.slot)||t.slot<1||t.slot>9||!/^[-\w]{22}$/.test(t.secret)||t.ssid===cfg.ap.ssid)throw Error('Invitation invalide ou réseau identique au tien.')
  cfg.router=null;cfg.target={ssid:t.ssid,key:t.key,slot:t.slot,secret:t.secret};persist()
 }
 function rotate(ap){
  if(!cfg.target||cfg.target.main||!validAP(ap))throw Error('Changement refusé')
  Object.assign(cfg.target,{ssid:ap.ssid,key:ap.key});persist()
 }
 function info(){
  const state=read('/run/synko-radio.json')
  return {ssid:cfg.ap.ssid,role:state.role||'setup',target:cfg.target?.ssid,limit:cfg.router?5:cfg.limit,
    router:cfg.router?{ssid:cfg.router.ssid,main:cfg.router.main}:null}
 }
 return {cfg,configure,change,invite,invitation,join,rotate,persist,info}
}
module.exports={read,save,access,radio,validAP,endpoint}
