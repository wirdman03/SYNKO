import React,{useState} from 'react'
import {Play,Square,CheckCircle,Settings} from 'lucide-react'
export function Orangerie({data,act}){
 const s=data.show
 const [rows,set]=useState(()=>s.rows||Array.from({length:11},(_,i)=>({idle:String(i%6),clip:String((i+3)%6)})))
 const [primed,count]=useState(0)
 React.useEffect(()=>{
  if(!data.demo||!s.prepared){count(0);return}
  const t=setInterval(()=>count(document.querySelectorAll('article canvas[data-primed="yes"]').length),100)
  return ()=>clearInterval(t)
 },[data.demo,s.prepared])
 const [wait,busy]=useState(false)
 const send=async(v)=>{
  if(wait)return
  busy(true)
  try{await act('orangerie',[],v,{rows:v==='prepare'?rows:undefined})}finally{busy(false)}
 }
 const videos=data.media.filter(x=>!x.photo)
 const label=i=>i===10?'06 · Central':'0'+(1+Math.floor(i/2))+' · HDMI '+(1+i%2)
 const menu=(i,k)=><select value={rows[i][k]} aria-label={label(i)+(k==='clip'?' Séquence':' Attente')} disabled={wait||s.prepared} onChange={e=>set(rows.map((r,n)=>n===i?{...r,[k]:e.target.value}:r))}>
 {!videos.some(m=>m.id===rows[i][k])&&<option value={rows[i][k]}>Média absent</option>}
 {videos.map(m=><option key={m.id} value={m.id}>{m.name}{m.preview!=='ready'?' · en préparation':''}</option>)}</select>
 return <section className="ora">
 <div className="ora-head"><div><small>SYNKO · {data.demo?'SIMULATION LOCALE':'RÉGIE SUR PI'}</small><h2>Orangerie</h2></div>
 <b role="status">{s.state}</b></div>
 <div className="ora-pis">{[0,1,2,3,4,5].map(i=>{
  const p=data.fleet.peers[i-1],ok=i===0?!s.preparing:p?.ready&&p.ports>=(i===5?1:2)
  return <div key={i} className={ok?'up':''}><strong>0{i+1} {i===5?'· Central':''}</strong>
  <small>{i===0?(s.prepared?'Principal · vérifié':'Principal'):p?.ports===1&&i<5?'2 HDMI requis':p?.state||'À associer'}</small></div>
 })}</div>
 <details><summary>Choisir les vidéos des 11 sorties</summary>
 <p>Importe les médias avant de préparer. Les séquences doivent avoir la même durée. La dernière ligne pilote le grand écran du Pi 06.</p>
 <div className="ora-row"><b>Pi · Sortie</b><b>Attente</b><b>Séquence</b></div>
 {rows.map((_,i)=><div key={i} className="ora-row"><span>{label(i)}</span>{menu(i,'idle')}{menu(i,'clip')}</div>)}</details>
 <div className="ora-actions">
 {!s.prepared?<button className="primary" disabled={wait||s.preparing||data.fleet.peers.length!==5} onClick={()=>send('prepare')}><Settings/>Préparer les 11 sorties</button>:<>
 {!s.armed&&<button className="primary" disabled={wait||!s.ready} onClick={()=>send('arm')}><CheckCircle/>{data.demo?'Lancer l’attente':'Activer les HDMI et lancer l’attente'}</button>}
 {s.armed&&<><button className="primary" disabled={!s.can||wait||(data.demo&&primed!==11)} onClick={()=>send('fire')}><Play/>Déclencher la séquence</button><button onClick={()=>send('stop')}><Square/>Arrêter</button></>}
 {!s.armed&&<button disabled={wait} onClick={()=>send('release')}>Modifier les affectations</button>}</>}
 {data.demo&&<button onClick={()=>send('fault')}>{data.fault?'Reconnecter le Pi 06':'Simuler la perte du Pi 06'}</button>}
 </div><small>{s.at?'Retour automatique à l’attente. Nouvel appui bloqué.':s.armed?(data.demo?'Aperçus prêts · '+primed+'/11':'Lecteurs en attente'):s.prepared?s.notice:'5 Pi doubles et 1 Pi central. Le son est coupé par défaut.'}</small>
 </section>
}
