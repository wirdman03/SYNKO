const fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process')
fs.mkdirSync('trames',{recursive:true})
let pending=Promise.resolve()
function prepare(m,notify){
 const base='trames/'+(m.hash||'mire'+m.id)
 function ready(){
 const {frames}=JSON.parse(fs.readFileSync(base+'/index.json'))
 m.frames=frames;m.d=frames/24;m.preview='ready'
 }
 if(fs.existsSync(base+'/index.json')){ready();return}
 m.preview='pending'
 pending=pending.then(async()=>{
  if(!fs.existsSync(base+'/index.json')){
   const tmp=base+'.'+crypto.randomUUID()
   fs.mkdirSync(tmp)
   await new Promise((ok,no)=>cp.execFile('ffmpeg',[
    '-nostdin','-loglevel','error','-n','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,avi,mpeg,mpegts,flv,asf,h264,hevc,ogg','-threads','3','-i',m.hash?'medias/'+m.id:'public/'+m.id+'.mp4',
    '-map','0:v:0','-an','-sn','-dn','-map_metadata','-1','-vf','fps=24,scale=512:288:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=512:288:(ow-iw)/2:(oh-ih)/2,setsar=1',
    '-c:v','libx264','-profile:v','baseline','-threads','3','-preset','veryfast','-crf','22','-maxrate','1100k','-bufsize','1250k','-pix_fmt','yuv420p','-g','24','-sc_threshold','0','-x264-params','aud=1:repeat-headers=1',
    '-f','segment','-segment_time','1','-segment_format','h264',tmp+'/%d.h264'
   ],{timeout:1800000},e=>e?no(e):ok()))
   const chunks=fs.readdirSync(tmp).filter(f=>!f.startsWith('.')&&f.endsWith('.h264')).length
   const end=fs.readFileSync(tmp+'/'+(chunks-1)+'.h264')
   let n=0
   for(let i=0;(i=end.indexOf(Buffer.from([0,0,1,9]),i))>=0;i+=4)n++
   if(!n||n>24)throw Error('Segment invalide')
   fs.writeFileSync(tmp+'/index.json',JSON.stringify({frames:(chunks-1)*24+n}))
   fs.renameSync(tmp,base)
  }
  ready()
 }).catch(e=>{m.preview='failed';console.error(e.message)}).finally(notify)
 return pending
}
module.exports={prepare}
