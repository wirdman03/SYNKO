const test=require('node:test'),assert=require('node:assert/strict')
const cp=require('node:child_process'),fs=require('node:fs'),net=require('node:net'),os=require('node:os')
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
test('régie HTTP locale, origine, entrée UNIX et double appui',async t=>{
 const dir=fs.mkdtempSync('/tmp/bm27-go-')
 const child=cp.spawn(process.execPath,['app/serveur.cjs'],{env:{...process.env,SYNKO_HOME:dir,SYNKO_PI:'0',SYNKO_ORANGERIE:'1',SYNKO_INPUT:'local',SYNKO_PORT:String(31000+process.pid%5000)}})
 t.after(()=>child.kill())
 const url=await new Promise((ok,no)=>{child.stdout.once('data',b=>ok(b.toString().trim()));child.once('exit',()=>no(Error('Serveur arrêté')))})
 const origin=new URL(url).origin
 const send=(v,site=origin)=>fetch(url+'action',{method:'POST',headers:{Origin:site,'X-Synko':'1'},body:JSON.stringify({op:'orangerie',v,rows:Array.from({length:11},()=>({idle:'0',clip:'1'}))})})
 const go=()=>new Promise((ok,no)=>{
  const s=net.connect(dir+'/go.sock',()=>s.write('GO\n'))
  s.once('error',no);s.once('data',b=>ok(b.toString()))
 })
 async function until(test){
  for(let n=0;n<150;n++){
   const data=await(await fetch(url+'state')).json()
   if(test(data))return data
   await wait(100)
  }
  throw Error('État attendu absent')
 }
 assert.equal((await send('arm','http://localhost')).status,403)
 assert.equal(await go(),'BLOQUÉ')
 await until(d=>d.media.every(m=>m.preview==='ready'))
 assert.equal((await send('prepare')).status,200)
 await until(d=>d.show.ready)
 assert.equal((await send('arm')).status,200)
 await until(d=>d.show.can)
 assert.equal(await go(),'OK')
 assert.equal(await go(),'IGNORÉ')
 assert.equal((await send('stop')).status,200)
 await until(d=>!d.show.armed)
})
