const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os')
const {radio,access,validAP,endpoint}=require('../app/access.cjs')
const {token,receiver,client}=require('../app/fleet.cjs')
const dir=fs.mkdtempSync(os.tmpdir()+'/synko-access-')
const factory=()=>({admin:token(),key:token(),epoch:token(),ssid:'SYNKO-'+token().slice(0,5)})
test('invitation, reprise, rotation et plafond Wi-Fi',()=>{
 const a=factory(),b=factory()
 const host=radio(a,dir+'/one'),guest=radio(b,dir+'/two')
 const first=host.invite()
 guest.join(host.invitation(first))
 assert.equal(radio(b,dir+'/two').cfg.target.secret,first.secret)
 assert.equal(radio(a,dir+'/one').cfg.peers[0].secret,first.secret)
 assert.equal(endpoint(first.slot),'10.42.0.201')
 const ap={ssid:'SALLE',key:token()}
 host.change(ap);guest.rotate(ap)
 assert.equal(radio(b,dir+'/two').cfg.target.key,ap.key)
 assert.throws(()=>guest.join('SYNKO23-invalide'))
 for(let i=1;i<6;i++)host.invite()
 assert.throws(()=>host.invite())
 host.cfg.limit=9
 for(let i=6;i<9;i++)host.invite()
 assert.throws(()=>host.invite())
 assert.equal(new Set(host.cfg.peers.map(p=>p.host)).size,9)
 assert.ok(!validAP({ssid:'a\n[ipv4]',key:token()}))
 assert.equal(radio(factory(),dir+'/one').cfg.peers.length,0)
 assert.ok(!JSON.stringify(host.info()).includes(ap.key))
})
test('authentification, cookie, révocation et limitation des tentatives',async()=>{
 const base=factory(),file=dir+'/admin',auth=access(base,file)
 const ip='127.0.0.1',origin='https://localhost'
 async function request(url,password,cookie){
  const req={url,method:password?'POST':'GET',headers:{origin,cookie},socket:{remoteAddress:ip},
    async *[Symbol.asyncIterator](){yield new URLSearchParams({password}).toString()}}
  const res={setHeader(k,v){this[k]=v},writeHead(n){this.code=n},end(){}}
  await auth.gate(req,res,'/app/',origin)
  return res
 }
 assert.equal((await request('/app/state')).code,401)
 const r=await request('/login',base.admin)
 assert.equal(r.code,303);assert.match(r['Set-Cookie'],/Secure; HttpOnly; SameSite=Strict/)
 const cookie=r['Set-Cookie'].split(';')[0]
 assert.equal((await request('/app/state',null,cookie)).code,undefined)
 const next=token()
 assert.ok(await auth.change(ip,base.admin,next))
 assert.equal((await request('/app/state',null,cookie)).code,401)
 assert.ok(!fs.readFileSync(file,'utf8').includes(next))
 const fresh=access(base,file)
 assert.equal(await fresh.check(ip,base.admin),false)
 assert.ok(await fresh.check(ip,next))
 for(let n=0;n<5;n++)assert.equal(await fresh.check(ip,'bad'),false)
 assert.equal(await fresh.check(ip,next),false)
})
test('nouvelle clé transmise dans une session TLS désarmée',async t=>{
 const secret=token(),session=token()
 let value
 const conf={host:'127.0.0.1',secret,port:24316,screen:{status:()=>''},ports:2,dir,local:true,blocked:()=>false,rotate:v=>{value=v}}
 const r=receiver(conf),c=client(conf)
 t.after(()=>{c.close();r.server.close()})
 const ap={ssid:'TEST',key:token()}
 await assert.rejects(c.send({session,radio:ap}))
 await c.send({session,media:[]})
 await c.send({session,radio:ap})
 assert.deepEqual(value,ap)
})
