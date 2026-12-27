import {H264Decoder} from 'h264decoder'
const decoder=new H264Decoder()
self.onmessage=({data:{key,bytes,count}})=>{
 const b=new Uint8Array(bytes), offsets=[]
 for(let i=0;i<b.length-4;i++){
  if(!b[i]&&!b[i+1]&&!b[i+2]&&b[i+3]===1&&b[i+4]===9){offsets.push(i);i+=4}
 }
 if(offsets.length!==count)throw Error('Segment incomplet')
 const frames=[]
 for(let i=0;i<count;i++){
  const unit=b.subarray(offsets[i],offsets[i+1])
  if(unit.length>1048576||decoder.decode(unit)!==H264Decoder.PIC_RDY||decoder.width!==512||decoder.height!==288)throw Error('Image illisible')
  frames.push(decoder.pic.slice().buffer)
 }
 self.postMessage({key,frames},frames)
}
