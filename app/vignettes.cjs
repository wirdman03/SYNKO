const fs=require('node:fs'),cp=require('node:child_process')
let chain=Promise.resolve()
module.exports=function thumbs(m,changed){
 const dst='miniatures/'+m.id+'.jpg'
 if(fs.existsSync(dst)){m.thumb=true;return}
 chain=chain.then(()=>new Promise(done=>{
 const args=['-nostdin','-loglevel','error','-n','-protocol_whitelist','file','-threads','2']
 if(!m.photo)args.push('-ss',String(Math.min(3,m.d*.2)),'-format_whitelist','mov,matroska,webm,avi,mpeg,mpegts,flv,asf,h264,hevc,ogg')
 args.push('-i',m.photo?'photos/'+m.id:m.hash?'medias/'+m.id:'public/'+m.id+'.mp4','-frames:v','1','-vf','scale=384:216:force_original_aspect_ratio=decrease','-q:v','4',dst)
 cp.execFile('ffmpeg',args,{timeout:30000},e=>{if(!e){m.thumb=true;changed()}done()})
 }))
}
