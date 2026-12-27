import React,{useState as state,useEffect as effect,useRef as ref} from 'react'
import {Wifi,Radio,Monitor,Link2,Check,ArrowDown,Volume2,VolumeX,SlidersHorizontal,RotateCcw,FlipHorizontal,FlipVertical,ChevronRight} from 'lucide-react'
export const pi=i=>'Raspberry '+String(i+1).padStart(2,'0')
export function Frame({m,c,children,ratio}){
 const R=16/9,source=ratio||m.ratio||R,side=c.rotate%180!==0,r=side?1/source:source
 const wide=c.mode==='fit'?r>R:r<R
 const w=c.mode==='stretch'?1:wide?1:r/R,h=c.mode==='stretch'?1:wide?R/r:1
 const sx=c.flipX?-1:1,sy=c.flipY?-1:1
 const scale=c.zoom/100
 const box={width:(side?h/R:w)*100+'%',height:(side?w*R:h)*100+'%',left:50+c.x/2+'%',top:50+c.y/2+'%',transform:'translate(-50%,-50%) scale('+sx*scale+','+sy*scale+') rotate('+c.rotate+'deg)'}
 const inner=m.photo?{}:{width:100*Math.max(1,R/source)+'%',height:100*Math.max(1,source/R)+'%'}
 return <span className="port"><span className="box" style={box}><span className="pixels" style={inner}>{children}</span></span></span>
}
function Range({label,value,min=0,max=100,set,suffix='%'}){
 return <label className="rangeLine"><span>{label}</span><input aria-label={label} type="range" min={min} max={max} value={value} onChange={e=>set(+e.target.value)}/><output>{value}{suffix}</output></label>
}
function Mini({i,m,c}){
 const v=ref(),[ratio,size]=state(0)
 effect(()=>{
  const el=v.current,ctx=el.getContext('2d')
  function draw(){
   const original=document.querySelectorAll('article .picture')[i]?.querySelector('canvas,img')
   if(!original||!original.width||original.tagName==='IMG'&&!original.naturalWidth)return
   if(original.tagName==='IMG')size(original.naturalWidth/original.naturalHeight)
   ctx.drawImage(original,0,0,512,288)
  }
  draw();const id=setInterval(draw,100);return()=>clearInterval(id)
 },[i,m.id])
 return <div className="mini"><Frame m={m} c={c} ratio={ratio}><canvas ref={v} width="512" height="288"/></Frame></div>
}
export function Tune({physical,ports,i,m,x,act,done,enable}){
 const [c,change]=state(x.cfg),[audio,tab]=state(false)
 const set=(k,v)=>change(o=>({...o,[k]:v}))
 const save=async()=>{
 if(!physical&&!c.mute&&m.audio==='ready')enable()
 if(await act('tune',[i],c))done()
 }
 return <>
 <div className="switcher"><button className={!audio?'chosen':''} onClick={()=>tab(false)}><Monitor/>Image</button><button className={audio?'chosen':''} onClick={()=>tab(true)}><Volume2/>Son</button></div>
 {audio?<><p>{m.audioCodec?m.audioCodec.toUpperCase()+' · '+m.channels+' canaux · '+m.name:'Ce média ne contient pas de piste audio.'}</p>
 {m.audio==='pending'&&<p>Préparation de la piste…</p>}{m.audio==='failed'&&<p role="alert">La conversion audio a échoué.</p>}
 <button disabled={m.audio!=='ready'} aria-pressed={!c.mute} className={c.mute?'':'chosen'} onClick={()=>set('mute',!c.mute)}>{c.mute?<><VolumeX/>Activer le son</>:<><Volume2/>Couper le son</>}</button>
 <Range label="Volume" value={c.gain} set={v=>set('gain',v)}/>
 <h3>Sortie audio · {pi(Math.floor(i/2))}</h3>
 <div className="switcher">{(ports===1?[1]:[1,2]).map(n=><button key={n} className={c.route===n?'chosen':''} onClick={()=>set('route',n)}>HDMI {n}</button>)}</div>
 <p>La préécoute passe par les haut-parleurs ou le casque de cet appareil. {physical?'Le dernier réglage non muet prend la sortie HDMI choisie.':'Le choix HDMI est virtuel.'}</p></>:<>
 <Mini i={i} m={m} c={c}/>
 <small>{m.resolution||m.name} {m.codec?.toUpperCase()}</small>
 <div className="switcher">{[0,90,180,270].map(n=><button key={n} className={c.rotate===n?'chosen':''} onClick={()=>set('rotate',n)}>{n}°</button>)}</div>
 <div className="switcher">{['fit','fill','stretch'].map((k,j)=><button key={k} className={c.mode===k?'chosen':''} onClick={()=>set('mode',k)}>{['Ajuster','Remplir','Étirer'][j]}</button>)}</div>
 <Range label="Zoom" min={25} max={300} value={c.zoom} set={v=>set('zoom',v)}/>
 <Range label="Position X" min={-100} value={c.x} set={v=>set('x',v)}/>
 <Range label="Position Y" min={-100} value={c.y} set={v=>set('y',v)}/>
 <div className="switcher"><button className={c.flipX?'chosen':''} onClick={()=>set('flipX',!c.flipX)}><FlipHorizontal/>Miroir H</button><button className={c.flipY?'chosen':''} onClick={()=>set('flipY',!c.flipY)}><FlipVertical/>Miroir V</button><button aria-label="Réinitialiser l’image" onClick={()=>change({...c,rotate:0,zoom:100,x:0,y:0,flipX:false,flipY:false,mode:'fit'})}><RotateCcw/></button></div></>}
 <button className="primary confirm" onClick={save}>Appliquer</button>
 </>
}
export function Mix({data,act,listen,filter,enabled,enable,disable}){
 const present=i=>!data.pi||i%2===0||(i===1?data.fleet.ports:data.fleet.peers[Math.floor(i/2)-1]?.ports)===2
 const [level,set]=state(data.mix.master)
 effect(()=>set(data.mix.master),[data.mix.master])
 return <>
 <button className={enabled?'chosen':''} onClick={enabled?disable:enable}>{enabled?<><Volume2/>Arrêter l’écoute ici</>:<><VolumeX/>Écouter ici</>}</button>
 <p>L’écoute est propre à cet appareil. Les niveaux et le choix des pistes sont partagés.</p>
 <Range label="Général" value={level} set={v=>{set(v);act('mix',[],{...data.mix,master:v})}}/>
 <label className="sync"><input type="checkbox" checked={data.mix.solo} onChange={e=>act('mix',[],{...data.mix,solo:e.target.checked})}/>Une seule piste par groupe</label>
 <label className="monitor">Préécoute locale<select value={listen} onChange={e=>filter(+e.target.value)}><option value="-1">Toutes les sorties</option>{data.out.map((x,i)=>present(i)&&<option key={i} value={i}>{pi(Math.floor(i/2))} · HDMI {i%2+1}</option>)}</select></label>
 {data.out.map((x,i)=>{
 if(!present(i))return null
 const m=data.media.find(y=>y.id===x.id)
 return <div className="strip" key={i}><div><b>Pi {Math.floor(i/2)+1} · HDMI {i%2+1}</b><small>{m.audio==='ready'?'Vers HDMI '+x.cfg.route+' · '+x.cfg.gain+' %':'Sans piste disponible'}</small></div>
 <button disabled={m.audio!=='ready'} aria-label={(x.cfg.mute?'Activer ':'Couper ')+'piste '+(i+1)} className={x.cfg.mute?'':'chosen'} onClick={()=>{if(!data.pi&&x.cfg.mute)enable();act('tune',[i],{...x.cfg,mute:!x.cfg.mute})}}>{x.cfg.mute?<VolumeX/>:<Volume2/>}{x.cfg.mute?'Coupé':'Actif'}</button></div>})}
 </>
}
export function Network({net,act}){
 const [d,choose]=state(null),host=net.host
 const run=async mode=>{if(await act('network',[],{device:d,mode}))choose(null)}
 return <>
 <p className="simulation">Simulation · aucun changement du réseau réel</p>
 {d===null?<><div className="network">
 <button className="host" onClick={()=>choose(host)}><Radio/><b>{net.name}</b><small>{pi(host)} crée le Wi-Fi</small></button>
 <div className="branches"><ArrowDown/><ArrowDown/></div>
 <div className="clients">{[0,1,2].filter(n=>n!==host).map(n=><button key={n} onClick={()=>choose(n)} className={net.paired.includes(n)?'paired':''}><Monitor/><b>{pi(n)}</b><small>{net.paired.includes(n)?'Connecté':'À connecter'}</small></button>)}</div>
 </div>
 <p>Choisis un Raspberry pour changer son rôle. Le choix est mémorisé au redémarrage.</p>
 <button className="primary confirm" onClick={()=>choose([0,1,2].find(n=>!net.paired.includes(n))??[0,1,2].find(n=>n!==host))}>Configurer un Raspberry<ChevronRight/></button>
 </>:<>
 <h3>Quel appareil veux-tu configurer ?</h3>
 <div className="switcher">{[0,1,2].map(n=><button key={n} className={n===d?'chosen':''} onClick={()=>choose(n)}>Pi 0{n+1}</button>)}</div>
 <button className="role" disabled={host===d} onClick={()=>run('host')}><Radio/><span><b>Créer le réseau</b><small>{host===d?'Cet appareil émet déjà le Wi-Fi.':'Ce Pi devient l’émetteur. Les deux autres le rejoignent automatiquement.'}</small></span><ChevronRight/></button>
 <button className="role" disabled={host===d||net.paired.includes(d)} onClick={()=>run('join')}><Wifi/><span><b>Rejoindre le réseau</b><small>{host===d?'Choisis un autre émetteur pour libérer ce Pi.':net.paired.includes(d)?'Déjà connecté à '+net.name:net.name+' · réseau détecté'}</small></span><ChevronRight/></button>
 {d!==host&&net.paired.includes(d)&&<button className="text" onClick={()=>run('leave')}>Déconnecter ce lecteur</button>}
 <button className="confirm" onClick={()=>choose(null)}>Voir le réseau</button>
 </>}
 </>
}
