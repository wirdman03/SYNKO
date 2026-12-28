const fs=require('node:fs'),crypto=require('node:crypto')
const {save,read}=require('./access.cjs')
const {preset}=require('./regie.cjs')
const {performance}=require('node:perf_hooks')
const time=()=>performance.timeOrigin+performance.now()
const LEAD=55
function resolve(out,at){
 return out.map(x=>{
  const s=x?.show
  if(!s?.at||s.pending||at<s.at)return x
  return at<s.end?{...x,id:s.clip,start:s.at}:{...x,start:s.end}
 })
}
function mapping(rows,media){
 if(!Array.isArray(rows)||rows.length!==11)throw Error('Il faut onze paires de vidéos.')
 const clips=rows.map(r=>[r.idle,r.clip].map(id=>{
  const m=media.find(y=>y.id===id)
  if(!m||m.photo||m.preview!=='ready'||!(m.d>0))throw Error('Attends la préparation de toutes les vidéos.')
  return m
 }))
 const durations=clips.map(r=>r[1].d)
 if(Math.max(...durations)-Math.min(...durations)>1/24+1e-6)throw Error('Les onze séquences doivent avoir la même durée à une image près.')
 return Math.min(...durations)*1000
}
const exec=require('node:util').promisify(require('node:child_process').execFile)
async function decode(file){
 const {stdout}=await exec('ffmpeg',['-v','error','-nostdin','-xerror','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,avi,mpeg,mpegts,flv,asf,h264,hevc,ogg','-threads','2','-i',file,'-map','0:v:0','-frames:v','1','-vf','scale=2:2','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{timeout:30000,encoding:'buffer'})
 if(stdout.length!==12)throw Error('Première image indisponible')
}
async function digest(file){
 const h=crypto.createHash('sha256')
 for await(const bytes of fs.createReadStream(file))h.update(bytes)
 return h.digest('hex')
}
// Validation asynchrone. Toute modification du fichier invalide son contrôle.
function verifier(){
 const states=new Map()
 let pending=Promise.resolve()
 return (file,hash)=>{
  let stat
  try{stat=fs.statSync(file)}catch{return 'missing'}
  const stamp=[stat.ino,stat.ctimeMs,stat.size,hash].join('/')
  if(states.get(file)?.stamp===stamp)return states.get(file).result
  const entry={stamp,result:'checking'}
  states.set(file,entry)
  pending=pending.then(async()=>{
   if(await digest(file)!==hash){entry.result='bad';return}
   try{await decode(file);entry.result='ready'}catch{entry.result='decode'}
  }).catch(()=>{entry.result='bad'})
  return entry.result
 }
}
function program({source='.',box,media,screen,get,set,revision,clock=time,config='orangerie.json'}){
 let prepared=false,preparing=false,run=null,notice='',lock=0,starts=0
 const saved=read(config)
 let rows=saved.rows||null
 function ensure(){
  if(box.follower.connected()||box.peers.length!==5||box.info().ports<2)throw Error('Prévois un principal double et cinq lecteurs.')
 }
 function invalidate(){
  box.peers.forEach(p=>{p.ready=false;p.loaded=false;p.version=(p.version||0)+1})
 }
 function ready(){
  return prepared&&box.peers.length===5&&box.peers.every((p,i)=>p.ready&&clock()-p.last<600&&p.ports>=(i===4?1:2))
 }
 function loaded(){return ready()&&box.info().armed&&screen.loaded(get().slice(0,2))&&clock()>=get()[0].start&&box.peers.every(p=>p.loaded)}
 function stop(message){
  box.arm(false);run=null;lock=0;notice=message
  for(const x of get())if(x.show){delete x.show.at;delete x.show.end;delete x.show.run;delete x.show.pending;x.start=0}
  revision()
 }
 async function prepare(values){
  if(box.info().armed||prepared||preparing)throw Error('Arrête les sorties avant de préparer.')
  ensure();mapping(values,media)
  preparing=true
  try{
   const list=values.map(({idle,clip})=>({idle,clip}))
   const ids=new Set(list.flatMap(x=>[x.idle,x.clip]))
   for(const id of ids){
    const m=media.find(y=>y.id===id)
    const file=m.hash?source+'/medias/'+id:'public/'+id+'.mp4'
    const hash=await digest(file)
    try{await decode(file)}catch{throw Error('Première image illisible · '+m.name)}
    if(m.hash&&hash!==m.hash)throw Error('Original altéré. Vérifie '+m.name)
    m.showHash=hash
   }
   ensure()
   const next=list.map((x,i)=>({id:x.idle,t:0,start:0,cfg:{...get()[i].cfg},g:'A',show:{idle:x.idle,clip:x.clip}}))
   next.push({id:'0',disabled:true,t:0,start:0,g:'',cfg:preset(11)})
   save(config,{rows:list})
   rows=list;set(next);prepared=true;invalidate();notice='SHA-256 et première image vérifiés au passage au vert.';revision()
  }finally{preparing=false}
 }
 function arm(){
  ensure()
  if(preparing||!ready()||!box.arm(true))throw Error('Départ bloqué. Vérifie les lecteurs et les copies.')
  const start=clock()+1800
  for(const x of get())if(x.show)x.start=start
  notice='Appui autorisé après chargement.';revision()
 }
 function fire(){
  const now=clock()
  if(run||now<lock)return false
  if(!loaded())throw Error('Déclenchement refusé. Onze sorties prêtes et armées sont nécessaires.')
  const at=now+LEAD,end=at+mapping(rows,media)
  run={run:crypto.randomUUID(),at,end,pending:true}
  for(const x of get())if(x.show)Object.assign(x.show,run)
  lock=end+600;starts++;revision();box.dispatch?.()
  return true
 }
 function tick(){
  if(!prepared)return
  const now=clock()
  if(!box.info().armed){
   if(run||get()[0].start)stop(box.info().warning||'Sorties arrêtées')
   return
  }
  if(screen.failed?.()||box.peers.some(p=>p.failed))return stop('Échec vidéo. Vérifie les lecteurs puis réarme.')
  if(run){
   if(run.pending){
    if(now>=run.at-15)return stop('Départ annulé · accord manquant')
    if(box.peers.some(p=>p.ack!==run.run||!p.loaded))return
    run.pending=false
    for(const x of get())if(x.show)x.show.pending=false
    box.dispatch?.();revision()
   }
   if(now>=run.end){
    for(const x of get())if(x.show){x.start=run.end;x.show={idle:x.id,clip:x.show.clip}}
    run=null;revision()
   }
  }
 }
 function info(){
  const armed=box.info().armed,can=loaded()
  const state=preparing?'Vérification locale':!prepared?'À préparer':!armed?(box.info().warning||(!ready()?'Copies ou lecteurs en attente':'Prêt à armer')):run?(clock()<run.at?'Départ programmé':'Séquence en cours'):can?'Boucle d’attente':'Chargement HDMI'
  return {rows,prepared,preparing,state,notice,starts,armed,ready:ready(),can:can&&!run&&clock()>=lock,at:run?.at,end:run?.end}
 }
 return {prepare,arm,fire,tick,info,stop,release(){
  if(preparing)throw Error('Préparation en cours')
  stop('');prepared=false;invalidate()
  set(get().map((x,i)=>({id:x.id,g:'',cfg:x.cfg||preset(i),t:0,start:0})))
 }}
}
module.exports={digest,program,mapping,resolve,verifier,LEAD}
