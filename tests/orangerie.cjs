const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os')
const {radio}=require('../app/access.cjs')
const {validate,address,paired,allowed}=require('../app/router.cjs')
const {program,resolve,digest,mapping}=require('../app/orangerie.cjs')
const {simulate}=require('../app/simulation.cjs')
const {preset}=require('../app/regie.cjs')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
const tmp=()=>fs.mkdtempSync(os.tmpdir()+'/orangerie-')
test('routeur privé, adresses réservées, invitations, retour à la borne',()=>{
 const dir=tmp(),a={ssid:'SYNKO-A',epoch:'a',key:'factice-123456'}
 const h=radio(a,dir+'/a')
 const net={ssid:'Test hors ligne',key:'test-123456',main:'192.168.71.20'}
 h.configure(net)
 for(let i=1;i<=5;i++){
  const p=h.invite(),f=radio({...a,epoch:String(i)},dir+'/'+i)
  f.join(h.invitation(p))
  assert.equal(address(f.cfg.target.main,i),p.host)
  assert.deepEqual(f.cfg.target.secret,p.secret)
  assert.ok(paired(p.host,net.main,p.host,net.main))
  assert.ok(!paired(p.host,'192.168.71.19',p.host,net.main))
  assert.ok(!paired('10.42.0.1',net.main,p.host,net.main))
 }
 assert.throws(()=>h.invite());assert.throws(()=>h.configure(null))
 assert.equal(radio(a,dir+'/a').cfg.peers.length,5)
 assert.ok(!JSON.stringify(h.info()).includes(net.key))
 assert.ok(allowed(net.main,'192.168.71.57',net.main))
 assert.ok(!allowed(net.main,'192.168.70.57',net.main))
 for(const main of ['192.168.0.250','10.42.0.5','8.8.8.8','172.32.1.10','a.fr'])assert.throws(()=>validate({...net,main}))
 h.cfg.peers=[];h.configure(null);assert.equal(h.invite().host,'10.42.0.201')
})
test('6 instances TLS · 22 fichiers · 11 sorties · appui, retour et rupture',async t=>{
 const dir=tmp();fs.mkdirSync(dir+'/medias')
 const media=[],rows=[]
 for(let n=0;n<22;n++){
  const id='clip'+n,file=dir+'/medias/'+id
  // 22 mires animées, teintes distinctes, durées identiques.
  require('node:child_process').execFileSync('ffmpeg',['-v','error','-nostdin','-n','-f','lavfi',
   '-i','testsrc2=size=160x90:rate=24:duration=2','-vf','hue=h='+n*16,
   '-c:v','libx264','-threads','1','-pix_fmt','yuv420p','-f','mp4',file])
  media.push({id,d:2,preview:'ready',hash:await digest(file)})
  if(n%2)rows.push({idle:'clip'+(n-1),clip:id})
 }
 assert.equal(new Set(media.map(m=>m.hash)).size,22)
 assert.throws(()=>mapping(rows.slice(0,10),media))
 let out=Array.from({length:12},(_,i)=>({id:'0',cfg:preset(i)})),offset=0
 const clock=()=>performance.timeOrigin+performance.now()+offset
 const sim=simulate({source:dir,dir:dir+'/cache',clock,read:()=>({out,media,mix:{}})})
 const {box,screens}=sim
 const show=program({source:dir,box,clock,screen:screens[0],media,get:()=>out,set:x=>{out=x},revision:()=>{},config:dir+'/config'})
 let press
 const changes=Array.from({length:11},()=>[])
 for(const [i,screen] of screens.entries()){
  const refresh=screen.refresh
  screen.refresh=function(...args){
   const before=this.frames
   refresh.apply(this,args)
   if(press)this.frames.forEach((f,k)=>{
    if(f&&before[k]?.id!==f.id)changes[2*i+k].push(+(performance.now()-press).toFixed(2))
   })
  }
 }
 const tick=()=>{show.tick();box.render()}
 const timer=setInterval(tick,4)
 t.after(()=>{clearInterval(timer);box.close()})
 async function until(fn){
  for(let n=0;n<300;n++){if(fn())return;await wait(50)}
  assert.fail(JSON.stringify([show.info().state,box.info()]))
 }
 await show.prepare(rows)
 assert.throws(show.fire)
 await until(()=>show.info().ready)
 for(let i=2;i<11;i++)for(const id of [rows[i].idle,rows[i].clip]){
  const hash=media.find(m=>m.id===id).hash
  assert.equal(await digest(dir+'/cache/'+Math.floor(i/2)+'/'+hash),hash)
 }
 show.arm();await until(()=>show.info().can)
 const ids=()=>screens.flatMap(s=>s.frames.filter(Boolean).map(f=>f.id))
 assert.deepEqual(ids(),rows.map(r=>r.idle))
 press=performance.now()
 assert.ok(show.fire());assert.equal(show.fire(),false)
 await until(()=>box.peers.every(p=>p.ack))
 await until(()=>ids()[0]===rows[0].clip)
 await wait(40)
 assert.deepEqual(ids(),rows.map(r=>r.clip))
 assert.equal(new Set(screens.flatMap(s=>s.frames.filter(Boolean).map(f=>f.start))).size,1)
 assert.equal(show.fire(),false)
 const end=show.info().end
 assert.deepEqual(resolve(out,end).slice(0,11).map(x=>x.id),rows.map(r=>r.idle))
 await until(()=>show.info().can)
 assert.deepEqual(ids(),rows.map(r=>r.idle))
 press=null
 assert.ok(changes.every(a=>a.length===2))
 console.log('11 sorties logiques, ms depuis GO [aller, retour]',JSON.stringify(changes))
 assert.equal(show.info().starts,1)
 assert.ok(show.fire())
 sim.offline.add(5)
 await until(()=>!box.info().armed)
 assert.throws(show.fire)
 sim.offline.clear();await until(()=>show.info().ready)
 assert.ok(!box.info().armed)
 const file=dir+'/cache/5/'+media[21].hash
 fs.appendFileSync(file,'corrompu')
 await until(()=>box.peers[4].state==='Copie altérée')
 assert.throws(show.arm)
})
test('armement refusé si un double manque, et arrêt si un accusé de réception manque',async()=>{
 const dir=tmp()
 let now=1000,armed=false,out=Array.from({length:12},(_,i)=>({cfg:preset(i)}))
 const peers=Array.from({length:5},()=>({ports:2}))
 const box={peers,info:()=>({ports:2,armed}),arm:on=>{armed=on;return true},follower:{connected:()=>false}}
 const media=[{id:'0',d:10,preview:'ready'},{id:'1',d:10,preview:'ready'}]
 const show=program({box,clock:()=>now,screen:{loaded:()=>true},media,get:()=>out,set:n=>{out=n},revision:()=>{},config:dir+'/map.json'})
 await show.prepare(Array.from({length:11},()=>({idle:'0',clip:'1'})))
 for(const p of peers)Object.assign(p,{ready:true,last:now,loaded:true})
 peers[1].ports=1;assert.throws(show.arm)
 peers[1].ports=2;show.arm();now+=1900
 for(const p of peers)p.last=now
 assert.ok(show.fire());now+=1300
 for(const p of peers)Object.assign(p,{ack:out[0].show.run,last:now})
 peers[2].ack=null
 show.tick()
 assert.ok(!armed)
 assert.match(show.info().notice,/annulé/)
 assert.ok(out.every(x=>!x.start))
})
