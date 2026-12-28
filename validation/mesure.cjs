// Lancer depuis Orangerie-2027 avec Playwright, Chrome et FFmpeg.
const fs=require('node:fs'),cp=require('node:child_process'),{chromium}=require('playwright')
async function bench(){
 const dir=fs.mkdtempSync(require('node:os').tmpdir()+'/synko-11-')
 fs.mkdirSync(dir+'/medias')
 const rows=[]
 for(let i=0;i<22;i++){
  const id=String(100+i),file=dir+'/medias/'+id
  const color=i%2?'00eb':'eb00'
  cp.execFileSync('ffmpeg',['-nostdin','-v','error','-n','-f','lavfi','-i','testsrc2=s=320x180:r=24:d=1.5','-vf','drawbox=x=0:y=0:w=240:h=180:color=0x'+color+(32+i*7).toString(16)+':t=fill','-c:v','libx264','-threads','1','-f','mp4',file])
  fs.writeFileSync(file+'.json',JSON.stringify({id,size:fs.statSync(file).size,name:id+'.mp4'}))
  if(i%2)rows.push({idle:String(99+i),clip:id})
 }
 fs.writeFileSync(dir+'/orangerie.json',JSON.stringify({rows}))
 const server=cp.spawn(process.execPath,['app/serveur.cjs'],{env:{...process.env,SYNKO_HOME:dir,SYNKO_ORANGERIE:'1',SYNKO_PI:'0',SYNKO_PORT:String(24000+Math.floor(Math.random()*15000)),SYNKO_INPUT:''},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const url=await new Promise((ok,no)=>{server.stdout.once('data',b=>ok(String(b).trim()));server.once('exit',()=>no(Error('serveur')))})
 for(let i=0;i<200;i++){
  const state=await (await fetch(url+'state')).json()
  if(state.media.length===28&&state.media.every(m=>m.preview==='ready'))break
  if(i===199)throw Error('Médias incomplets')
  await new Promise(ok=>setTimeout(ok,300))
 }
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage({viewport:{width:1900,height:2400}})
 page.on('pageerror',e=>console.error(e))
 await page.goto(url)
 const click=name=>page.getByRole('button',{name,exact:true}).click({timeout:15000})
 await click('Préparer les 11 sorties')
 await click('Lancer l’attente')
 await page.evaluate(()=>{
  const scratch=document.createElement('canvas')
  scratch.width=16;scratch.height=9
  const ctx=scratch.getContext('2d',{willReadFrequently:true})
  window.cycles=[]
  document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('.ora-actions button.primary'))return
   const start=performance.now(),a=Array(11).fill(null),b=a.slice(),c={a,b,black:0,missing:0,samples:0,mixed:0,maxGap:0,wrong:0}
   cycles.push(c)
   let prev=start
   function read(){
    const now=performance.now(),ms=now-start
    c.maxGap=Math.max(c.maxGap,now-prev);prev=now
    const list=[...document.querySelectorAll('article canvas')]
    if(list.length!==11)c.missing++
    let green=0
    list.forEach((v,i)=>{
     c.samples++
     if(!v.checkVisibility({opacityProperty:true,visibilityProperty:true})||!v.clientWidth||!v.clientHeight)c.missing++
     ctx.clearRect(0,0,16,9);ctx.drawImage(v,0,0,16,9)
     const d=ctx.getImageData(0,0,16,9).data
     let r=0,g=0,blue=0
     for(let j=0;j<d.length;j+=4){r+=d[j];g+=d[j+1];blue+=d[j+2]}
     if(Math.max(r,g,blue)<144*20)c.black++
     const on=g>r
     if(on){green++;if(b[i]!=null)c.wrong++;a[i]??=ms}
     else if(a[i]!=null)b[i]??=ms
    })
    if(green&&green!==11)c.mixed++
    if(ms<1900)requestAnimationFrame(read)
    else c.done=true
   }
   read()
  },true)
 })
 for(let i=0;i<10;i++){
  await click('Déclencher la séquence')
  await page.waitForFunction(i=>window.cycles[i]?.done,i)
  console.error(i+1,await page.evaluate(i=>cycles[i].a[0],i))
 }
 const cycles=await page.evaluate(()=>cycles)
 console.log(JSON.stringify({chrome:browser.version(),cycles},(k,v)=>typeof v==='number'?+v.toFixed(2):v,2))
 if(cycles.some(c=>c.black||c.mixed||c.missing||c.wrong||c.a.includes(null)||c.b.includes(null)))process.exitCode=1
 }finally{await browser?.close();server.kill()}
}
bench().catch(e=>{console.error(e);process.exitCode=1})
