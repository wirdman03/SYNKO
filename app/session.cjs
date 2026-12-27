const fs=require('node:fs'),cp=require('node:child_process')
const path=require('node:os').homedir()+'/Library/Caches/synko-public.json'
module.exports=path
if(require.main===module) (async()=>{
 let s
 try{
 s=JSON.parse(fs.readFileSync(path))
 if(!/^http:\/\/\d+\.\d+\.\d+\.\d+:8765\/[a-f0-9]{32}\/$/.test(s.url))throw Error()
 const r=await fetch(s.url+'state',{signal:AbortSignal.timeout(1700),redirect:'error'})
 if(!r.ok||!(await r.json()).out)throw Error()
 }catch{
 if(process.argv.includes('--stop')){console.log('Session locale introuvable.');return}
 require('./serveur.cjs');return
 }
 if(process.argv.includes('--stop')){
 const r=await fetch(s.url+'stop',{method:'POST',headers:{'X-Stop':s.key}})
 console.log(r.ok?'Régie arrêtée.':'Impossible de fermer cette session.')
 }else cp.spawn('open',[s.url])
})()
