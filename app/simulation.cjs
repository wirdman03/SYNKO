// Six instances, liaisons TLS exclusivement sur la boucle locale.
const {fleet,receiver,client,token,now}=require('./fleet.cjs')
function mockScreen(){
 return {arm(on){this.on=on;this.frames=[]},status(){return this.on?'Lecture simulée':'Arrêt'},
  loaded(out){return this.on&&out.every((x,i)=>x.disabled||this.frames[i]?.id===x.id)},
  refresh(out,media,mix,time){
   this.frames=out.map(x=>x.disabled?null:{id:x.id,start:x.start,t:time-x.start})
  }}
}
function simulate({read,source='.',dir='cache-simulation',clock=now}){
 const host='127.0.0.1',links=[],screens=[mockScreen()]
 const box=fleet({self:{host,secret:token()},port:0,local:true,dir:dir+'/0',source,screen:screens[0],ports:2,read,clock})
 const offline=new Set()
 for(let i=1;i<=5;i++){
  const screen=mockScreen(),secret=token(),ports=i===5?1:2
  screens.push(screen)
  const link=receiver({host,secret,ports,port:0,dir:dir+'/'+i,local:true,screen,blocked:()=>offline.has(i),clock:()=>clock()+i*317000})
  links.push(link)
  let api
  box.attach({host,ports},{send(...args){
   api??=client({host,secret,port:link.server.address().port})
   return api.send(...args)
  },close(){api?.close()}})
 }
 const render=box.render,close=box.close
 box.render=()=>{render();links.forEach(x=>x.render())}
 box.close=()=>{close();links.forEach(x=>{x.server.closeAllConnections();x.server.close()})}
 return {box,screens,offline}
}
module.exports={simulate}
