const fs=require('node:fs'),crypto=require('node:crypto'),exec=require('node:util').promisify(require('node:child_process').execFile)
const inputs=['-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,avi,mpeg,mpegts,flv,asf,h264,hevc,ogg']
async function inspect(file,m){
 const {stdout}=await exec('ffprobe',['-v','error',...inputs,'-show_entries','format=duration:stream=codec_type,codec_name,width,height,duration,display_aspect_ratio,channels,start_time:stream_side_data=rotation:stream_disposition=attached_pic','-of','json',file],{timeout:20000})
 const s=JSON.parse(stdout),v=s.streams.find(x=>x.codec_type==='video'&&!x.disposition?.attached_pic),a=s.streams.find(x=>x.codec_type==='audio')
 if(!v?.width||!v.height)throw Error('Pas de vidéo')
 const rot=v.side_data_list?.find(x=>x.rotation)?.rotation||0
 const [w,h]=(v.display_aspect_ratio||'').split(':').map(Number)
 const ratio=w&&h?w/h:v.width/v.height
 m.ratio=rot%180===0?ratio:1/ratio
 m.codec=v.codec_name;m.resolution=v.width+' × '+v.height
 m.d=Number(v.duration)||Number(s.format.duration)||m.d||1
 if(m.d>86400)throw Error('Durée trop longue')
 m.audioCodec=a?.codec_name;m.channels=a?.channels;m.audio=a?'pending':'none'
 m.audioOffset=(Number(a?.start_time)||0)-(Number(v.start_time)||0)
}
let queue=Promise.resolve()
function sound(m,changed){
 if(!m.audioCodec)return
 const dst='audio/'+m.hash+'.m4a'
 if(fs.existsSync(dst)){m.audio='ready';return}
 queue=queue.then(async()=>{
  const tmp=dst+'.'+crypto.randomUUID()+'.m4a'
  await exec('ffmpeg',['-nostdin','-loglevel','error','-n',...inputs,'-i','medias/'+m.id,'-map','0:a:0','-vn','-sn','-dn','-map_metadata','-1','-ac','2','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart',tmp],{timeout:1800000})
  fs.renameSync(tmp,dst);m.audio='ready'
 }).catch(()=>{m.audio='failed'}).finally(changed)
}
module.exports={inspect,sound}
