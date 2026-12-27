import {SynkoLogo} from './brand.jsx'
import {Frame,Tune,Mix,Network} from './outils.jsx'
import {follow,stop,unlock} from './audio.js'
import {Volume2,VolumeX,Radio,SlidersHorizontal} from 'lucide-react'
import {register,update} from '../moteur.js'
import {sha256} from '@noble/hashes/sha256'
import {bytesToHex} from '@noble/hashes/utils'
async function fingerprint(file){
 const hash=sha256.create()
 for(let i=0;i<file.size;i+=2097152)hash.update(new Uint8Array(await file.slice(i,i+2097152).arrayBuffer()))
 return bytesToHex(hash.digest())
}
import React,{useState as state,useEffect as effect,useRef as ref} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,Pause,RotateCcw,Monitor,Upload,Link2,Layers,Film,Smartphone,X,Maximize,ChevronDown,Wifi,Repeat2,Clapperboard,LayoutGrid,Cpu,Check,Settings,Image as Photo,Plus,CheckSquare,Square,Images,Activity,RefreshCw,ChevronRight,ArrowLeft,AlertCircle,Search,MoreHorizontal,Calendar,Camera,Projector,Unlink,ArrowRight} from 'lucide-react'
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const groups=['',...Array.from('ABCDEFGHIJKLMNO')],colors=['#b1bac6','#64e7bc','#af9aff','#ffad6f','#7bd6ff','#ff93be','#f5dd73']
const groupName=g=>g?'Groupe '+g:'Indépendant'
const num=i=>String(Math.floor(i/2)+1).padStart(2,'0'), label=i=>'Pi '+num(i)+' · HDMI '+(i%2+1)
let offset=0,latest=0
const position=(x,time)=>x.t+(x.start?Math.max(0,(time+offset-x.start)/1000):0)
function Fleet({f,act}){
 const [code,setCode]=state(''),[waiting,wait]=state(false),[error,say]=state('')
 async function add(){
  wait(true);say('')
  const result=await act('pair',[],code.trim())
  if(result)setCode('')
  else say('Ajout refusé. Vérifie le code, le câble Ethernet et que le Pi est libre.')
  wait(false)
 }
 return <div className="fleet"><b>Raspberry connectés · {1+f.peers.filter(p=>p.ready).length}/15</b>
 <p>Relie les Pi au même switch Ethernet isolé. Saisis le code de liaison affiché sur le moniteur du Pi à ajouter.</p>
 {f.peers.map((p,i)=><p key={i}>Pi {num(2*i+2)} · {p.state} {p.rtt!=null?' · réseau '+p.rtt+' ms':''}</p>)}
 {f.armed?<p>Arrête les sorties avant de modifier le réseau.</p>:!f.following&&<>
 {f.peers.length<14&&<><input type="text" placeholder="Code de liaison" aria-label="Code de liaison" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)}/>
 <button disabled={waiting||!code.trim()} onClick={add}>Ajouter un Raspberry</button></>}
 {error&&<p role="alert">{error}</p>}
 {!!f.peers.length&&<button disabled={waiting} onClick={()=>act('unpair',[])}>Retirer le dernier Pi</button>}</>}
 </div>
}
const title=i=>'Raspberry '+num(i)+' · HDMI '+(i%2+1)
const toggle=(list,i)=>list.includes(i)?list.filter(j=>j!==i):[...list,i]
const name=m=>m.name
function Thumb({m}){
 return m.thumb?<img alt="" src={'thumb/'+m.id}/>:m.photo?<Photo/>:<Film/>
}
function Modal({heading,close,children}){
 const dlg=ref()
 effect(()=>{const el=dlg.current;el.showModal();document.body.style.overflow='hidden';return()=>{document.body.style.overflow='';el.close()}},[])
 return <dialog ref={dlg} aria-label={heading} onCancel={close} onClick={e=>{if(e.target===dlg.current)close()}}>
 <div className="sheet"><div className="heading"><h2>{heading}</h2><button aria-label="Fermer" onClick={close}><X/></button></div>{children}</div></dialog>
}
function Card({tune,i,x,m,media,act,selected,pick,change,importFile,diagnostic,upload,busy}){
 const v=ref(),bar=ref(),clock=ref(),diag=ref(),photo=ref(),[drag,setDrag]=state(false),[broken,fail]=state(false)
 const [ratio,measure]=state(0)
 const photoMode=m.photo,slides=x.slides, duration=slides?slides.length*x.seconds:m.d,fixed=photoMode&&!slides
 React.useLayoutEffect(()=>{
  fail(false)
  if(!photoMode)return register(i,m,v.current,diag.current,bar.current,clock.current,position,fmt)
 },[i,m.id,m.preview])
 React.useLayoutEffect(()=>{
  if(!photoMode){update(i,x);return}
  const img=photo.current
  function render(){
   const t=position(x,Date.now())%duration,k=slides?Math.floor(t/x.seconds):0
   const url='photo/'+(slides?slides[k]:m.id)
   if(img.getAttribute('src')!==url){fail(false);img.src=url}
   if(slides){
    bar.current.value=t;bar.current.style.setProperty('--fill',100*t/duration+'%');clock.current.textContent=fmt(t)
    const next=(k+1)%slides.length
    if(img.dataset.next!==String(next)){img.dataset.next=next;const preload=new Image();preload.src='photo/'+slides[next]}
   }
   diag.current.textContent=slides?'Photo '+(k+1)+' / '+slides.length+' · '+x.seconds+' s par photo':'Photo fixe'
  }
  render()
  if(slides){const timer=setInterval(render,100);return()=>clearInterval(timer)}
 },[i,x,m.preview])
 const g=x.g,desc=slides?'Diaporama · '+slides.length+' photos':name(m)
 return <article style={{'--group':g?colors[(groups.indexOf(g)-1)%6+1]:'var(--edge)'}} className={(selected?'selected ':'')+(drag?'drag ':'')+(g?'linked':'')}
 onDragOver={e=>{e.preventDefault();e.stopPropagation();setDrag(true)}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))setDrag(false)}}
 onDrop={e=>{e.preventDefault();e.stopPropagation();setDrag(false);upload(e.dataTransfer.files,i)}}>
 <div className="top"><button className="check" aria-pressed={selected} aria-label={'Sélectionner '+title(i)} onClick={pick}>{selected?<CheckSquare/>:<Square/>} HDMI {i%2+1}</button>
 <div className="cardTools">{g?<button className="badge" aria-label={'Dissocier '+title(i)} title="Dissocier cet écran" onClick={()=>act('split',[i])}><Link2/>Groupe {g}<X size={13}/></button>:<span className="sub">Indépendant</span>}
 <button className="gear" aria-label={'Régler '+title(i)} title="Image et son" onClick={tune}>{!x.cfg.mute&&m.audio==='ready'?<Volume2/>:<Settings/>}</button></div></div>
 <div className="preview">
 <button className="picture" onClick={change} aria-label={'Choisir un média pour '+title(i)}>
 <Frame c={x.cfg} m={m} ratio={photoMode?ratio:0}>{photoMode?<img onLoad={e=>measure(e.target.naturalWidth/e.target.naturalHeight)} ref={photo} alt="" onError={()=>fail(true)}/>:<canvas ref={v} width="512" height="288"/>}</Frame>
 <span className="edit"><Images/>Changer</span>
 </button>
 <button className="expand" aria-label={'Plein écran '+title(i)} onClick={e=>{const el=e.currentTarget.parentElement;if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>el.classList.toggle('grand'));else el.classList.toggle('grand')}}><Maximize/></button>
 </div>
 <div className="cardBody">
 <div className="row"><button className="source" onClick={change}>{photoMode?<Photo/>:<Film/>}<b>{desc}</b><ChevronDown/></button>
 <button className="import" disabled={!!busy} onClick={importFile} aria-label={'Importer sur '+title(i)}><Upload/>Importer</button></div>
 {!fixed?<div className="transport">
 <button className="play" aria-label={(x.start?'Pause ':'Lire ')+title(i)} onClick={()=>act(x.start?'pause':'play',[i])}>{x.start?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
 <span ref={clock}/><input ref={bar} aria-label={'Position '+title(i)} type="range" min="0" max={duration} step="0.01" onInput={e=>act('seek',[i],Number(e.target.value))}/><span>{fmt(duration)}</span>
 <button className="rewind" aria-label={'Relancer '+title(i)} onClick={()=>act('restart',[i])}><RotateCcw/></button></div>:<div className="fixed"><Photo/>Photo fixe</div>}
 <div className={'diag '+(diagnostic?'show':'')} ref={diag}/>
 {broken&&<div role="alert">Photo illisible</div>}
 </div>
 {drag&&<div className="drop">Déposer sur {title(i)}</div>}
 </article>
}
function Gallery({media,choose,importFile,busy,picking}){
 const [filter,by]=state('Tout'),[search,find]=state('')
 const kind=m=>m.photo?'Photos':m.hash?'Vidéos':'Mires'
 const shown=[...media].sort((a,b)=>Number(!!b.hash)-Number(!!a.hash)).filter(m=>(filter==='Tout'||filter===kind(m))&&m.name.toLowerCase().includes(search.toLowerCase()))
 return <>
 <div className="filters">{['Tout','Vidéos','Photos','Mires'].map(t=><button key={t} className={t===filter?'active':''} onClick={()=>by(t)}>{t}</button>)}</div>
 {media.length>10&&<label className="search"><Search/><input type="search" placeholder="Rechercher un média" value={search} onChange={e=>find(e.target.value)}/></label>}
 <div className="gallery">
 <button className="add" disabled={!!busy} onClick={importFile}><Plus/>Importer<span>Vidéo ou photo</span></button>
 {shown.map(m=><button className="tile" key={m.id} disabled={m.preview==='failed'} onClick={()=>choose(m)}>
 <div><Thumb m={m}/><span>{m.photo?'Photo':fmt(m.d)}</span></div>
 <b>{name(m)}</b><small>{m.preview==='pending'?'Préparation…':m.preview==='failed'?'Format illisible':picking?'Choisir':'Diffuser'} <ChevronRight/></small></button>)}
 </div></>
}
function App(){
 const [listen,filter]=state(-1),[enabled,arm]=state(false),[device,tune]=state(0)
 const [data,set]=state(),[online,live]=state(false),[msg,tell]=state(''),[busy,loading]=state('')
 const [compact,grid]=state(false),[page,tab]=state(0),[panel,show]=state(''),[sel,select]=state([]),[target,aim]=state(null),[choice,choose]=state([]),[dest,to]=state([]),[link,tie]=state(true),[seconds,delay]=state(5),[diagnostic,details]=state(false)
 const file=ref(),where=ref(null),timer=ref()
 effect(()=>{if(panel||sel.length)tell('')},[panel,sel.length])
 function notify(t){tell(t);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),4200)}
 function disable(){stop();arm(false)}
 function enable(){
  if(!online)return
  try{unlock().catch(()=>{disable();notify('Écoute bloquée sur cet appareil.')});arm(true)}catch{notify('Audio indisponible dans ce navigateur.')}
 }
 effect(()=>{
  if(!online||!enabled||!data){stop();if(!online)arm(false);return}
  const sync=()=>follow(data,listen,notify)
  sync();const t=setInterval(sync,80)
  const hide=()=>{if(document.hidden)disable()}
  document.addEventListener('visibilitychange',hide)
  return()=>{clearInterval(t);document.removeEventListener('visibilitychange',hide)}
 },[enabled,online,data,listen])
 function accept(s,time){
 if(s.now<latest)return
 const rtt=Date.now()-time,delta=s.now-time-rtt/2
 if(!latest||rtt<300)offset=!latest||Math.abs(delta-offset)>400?delta:offset*.85+delta*.15
 if(data&&data.out.length>s.out.length){select([]);show('');to([])}
 latest=s.now;live(true);s.network.name='SYNKO-0'+(s.network.host+1)
 set(old=>old?.rev===s.rev&&old.display===s.display&&JSON.stringify(old.fleet)===JSON.stringify(s.fleet)?old:s)
 }
 async function request(path,arg){
 const time=Date.now()
 try{
 const res=await fetch(path,{...arg,signal:AbortSignal.timeout(4500)})
 if(res.status===409){notify(await res.text());return false}
 if(!res.ok)throw Error()
 accept(await res.json(),time);return true
 }catch{live(false);if(arg)notify('Commande non confirmée. Vérifie la connexion.')}
 }
 effect(()=>{request('state');const t=setInterval(()=>request('state'),850);return()=>clearInterval(t)},[])
 function act(op,ids,v,extra={}){return request('action',{method:'POST',headers:{'X-Synko':'1'},body:JSON.stringify({op,ids,v,...extra})})}
 function browse(i=null){aim(i);show('library')}
 function openFile(index=null){
  where.current=index
  file.current.multiple=index===null
  file.current.click()
 }
 async function source(i,id){
  if(await act('source',[i],id)){show('');notify('Média affecté à '+title(i))}
 }
 function sendDialog(files,ids=[]){choose(files);to(ids);tie(true);show('send')}
 async function send(){
  if(await act('send',dest,choice,{link,seconds:choice.length>1?Number(seconds):5})){show('');select([]);tab(0);window.scrollTo(0,0);notify('Diffusion sur '+dest.length+' écran'+(dest.length>1?'s':''))}
 }
 async function upload(files,index=null){
 if(busy||!files.length)return
 if(index!==null&&files.length!==1){notify('Dépose un seul fichier sur un écran.');return}
 const results=[]
 try{
 for(const f of Array.from(files)){
 loading(f.name)
 if(f.size>2e9)throw Error('Limite de 2 Go par vidéo.')
 loading('Vérification · '+f.name)
 const hash=await fingerprint(f)
 const current=await (await fetch('state')).json()
 const same=current.media.find(m=>m.hash===hash)
 if(same){
 accept(current,Date.now())
 results.push(same.id)
 continue
 }
 const photo=['image/jpeg','image/png','image/webp'].includes(f.type)
 if(photo){
 if(f.size>50000000)throw Error('Limite de 50 Mo par photo.')
 const el=new Image(),url=URL.createObjectURL(f)
 try{el.src=url;await el.decode()}catch{throw Error('Photo illisible.')}finally{URL.revokeObjectURL(url)}
 }
 const d=1
 const id=await new Promise((ok,no)=>{
 const r=new XMLHttpRequest()
 r.open('POST','upload');r.setRequestHeader('X-Hash',hash)
 r.setRequestHeader('X-Synko','1');r.setRequestHeader('X-Name',encodeURIComponent(f.name));r.setRequestHeader('X-Duration',d)
 r.upload.onprogress=e=>loading(Math.round(100*e.loaded/f.size)+' % · '+f.name)
 r.onload=()=>{if(r.status===200){const s=JSON.parse(r.responseText);accept(s,Date.now());ok(s.uploaded)}else no(Error(r.status===422?'Fichier vidéo illisible ou non pris en charge.':r.status===409?'Un autre transfert est en cours.':r.status===413?'Limite de stockage atteinte.':'Import impossible.'))}
 r.onerror=()=>no(Error('Transfert interrompu.'));r.send(f)
 })
 results.push(id)
 }
 if(index!==null)await source(index,results[0])
 else if(results.length===1)sendDialog(results,sel)
 else{show('');tab(1);notify('Médias disponibles dans la médiathèque')}
 }catch(e){notify(e.message)}finally{loading('')}
 }
 if(!data)return <main>{online?'Connexion…':'Connexion à la régie…'}</main>
 const {out,media}=data,get=id=>media.find(m=>m.id===id)
 const pages=['Écrans','Médiathèque','Réglages'],icons=[Monitor,Images,Settings]
 const devices=data.pi?[{ports:data.fleet.ports,state:data.display},...data.fleet.peers]:Array(3).fill({ports:2})
 const slots=i=>devices[i/2].ports===1?[i]:[i,i+1]
 const starts=devices.map((_,k)=>k*2),all=starts.flatMap(slots)
 const selected=sel.length>0,ids=selected?sel:all
 function navigate(i){tell('');tab(i);select([]);window.scrollTo(0,0)}
 const notice=(busy||msg)?<div className="notice" role="status">{busy||msg}</div>:null
 const gallery=(i=null)=><Gallery media={media} busy={busy} picking={i!==null} importFile={()=>openFile(i)} choose={m=>i!==null?source(i,m.id):sendDialog([m.id],sel)}/>
 const photos=media.filter(m=>m.photo)
 const linkedOthers=all.filter(i=>!sel.includes(i)&&out[i].g&&sel.some(j=>out[j].g===out[i].g))
 return <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files,panel==='library'?target:null)}}>
 <input type="file" hidden ref={file} accept="video/*,.mp4,.mov,.avi,.mkv,.webm,.m4v,.ts,.mts,.m2ts,.mpg,.mpeg,.h264,.hevc,.wmv,.flv,image/jpeg,image/png,image/webp" onChange={e=>{upload(e.target.files,where.current);e.target.value=''}}/>
 <header><div className="wrap">
 <strong><SynkoLogo/> <small>V2.2</small></strong>
 <nav>{pages.map((p,i)=>{const Icon=icons[i];return <button className={page===i?'active':''} aria-current={page===i?'page':undefined} key={p} onClick={()=>navigate(i)}><Icon/>{p}</button>})}</nav>
 <button className="phone" onClick={()=>show('qr')}><Smartphone/>Téléphone</button>
 </div></header>
 <main className="wrap">
 {!online&&<div role="alert">Connexion perdue · tentative de reconnexion…</div>}
 <div className="heading"><h1>{pages[page]}</h1>{page!==2&&<button className="primary" disabled={!!busy} onClick={()=>openFile()}><Plus/>Importer</button>}</div>
 <div hidden={page!==0}>
 <div className="statusLine"><div className="sub"><i className={online?'dot':'off'}/> {data.pi?devices.length+' Raspberry · '+all.length+' sorties':'Simulation · 3 Raspberry virtuels · 6 sorties'}</div>
 <button className="compactSwitch" aria-pressed={compact} onClick={()=>grid(!compact)}><LayoutGrid/>{compact?'Détails':'Grille'}</button></div>
 {data.pi&&<div className="bench"><b>{data.fleet.following?'Piloté par une autre régie':'Sorties physiques'}</b>
 <p>{data.fleet.warning||'Note les codes avant activation. Le son est coupé par défaut.'}</p>
 {data.fleet.following?<button onClick={()=>act('screen',[],false)}>Arrêt local HDMI</button>:<><button disabled={!data.fleet.armed&&data.fleet.peers.some(p=>!p.ready)} onClick={()=>act('screen',[],!data.fleet.armed)}>{data.fleet.armed?'Arrêter toutes les sorties HDMI':'Activer les sorties HDMI'}</button>
 <button onClick={()=>show('wifi')}>Gérer les Raspberry · {devices.length}/15</button></>}</div>}
 <div className="quick">
 <button onClick={()=>show('wifi')}><Wifi/>{data.pi?'Réseau Ethernet':data.network.name}<span>{data.pi?devices.length+'/15':data.network.paired.length+'/3'}</span></button>
 <button className={enabled?'chosen':''} onClick={()=>show('mix')}>{enabled?<Volume2/>:<VolumeX/>}Son</button>
 </div>
 <div className="toolbar">
 <button onClick={()=>act('play',all)}><Play/>Tout lire</button><button onClick={()=>act('pause',all)}><Pause/>Tout suspendre</button>
 <button className="right" onClick={()=>select(sel.length===all.length?[]:all)}><CheckSquare/>{sel.length===all.length?'Désélectionner':'Tout sélectionner'}</button>
 </div>
 <p className="help">Touche un aperçu pour changer de média, ou la roue dentée pour régler l’image et le son.</p>
 <div className={compact?"screens compact":"screens"}>{starts.map(i=><div className="device" key={i}><h2><Cpu/>Raspberry {num(i)}</h2>{data.pi&&<small>{devices[i/2].state}</small>}
 {slots(i).map(j=><Card tune={()=>{tune(j);show('tune')}} key={j} i={j} x={out[j]} m={get(out[j].id)} media={media} act={act} selected={sel.includes(j)} pick={()=>select(toggle(sel,j))} change={()=>browse(j)} importFile={()=>openFile(j)} diagnostic={diagnostic} upload={upload} busy={busy}/>)}</div>)}</div>
 <button onClick={()=>{grid(false);details(!diagnostic)}}><Activity/>{diagnostic?'Masquer le diagnostic':'Diagnostic'}</button>
 </div>
 {page===1&&<>
 <p>Choisis un média, puis les écrans sur lesquels le diffuser.</p>
 {photos.length>=2&&<button onClick={()=>{choose([]);show('slides')}}><Images/>Créer un diaporama</button>}
 {gallery()}</>}
 {page===2&&<div className="settings">
 <section><h2>Réseau</h2>{(data.pi?<Fleet f={data.fleet} act={act}/>:<Network net={data.network} act={act}/>)}</section>
 <section><h2>Régie</h2>
 <button onClick={()=>show('mix')}><Volume2/>Son et préécoute<ChevronRight/></button>
 <button onClick={()=>show('qr')}><Smartphone/>Connecter un téléphone<ChevronRight/></button>
 <button onClick={()=>{details(!diagnostic);grid(false);navigate(0)}}><Activity/>{diagnostic?'Masquer':'Afficher'} le diagnostic<ChevronRight/></button>
 <button onClick={()=>show('reset')}><RotateCcw/>Réinitialiser les écrans<ChevronRight/></button>
 <details><summary>Informations techniques</summary><p>Aperçus à 24 images/s. Sur Pi, la régie envoie les fichiers puis les commandes par Ethernet. Le calage logiciel ne garantit pas une synchronisation à l’image près. Le cadrage concerne les aperçus.</p></details></section>
 </div>}
 </main>
 {selected&&page===0&&<aside>
 <div className="row"><b>{sel.length} écran{sel.length>1?'s':''} sélectionné{sel.length>1?'s':''}</b><button aria-label="Annuler la sélection" onClick={()=>select([])}><X/></button></div>
 <div className="actions">
 <button onClick={()=>browse()}><Images/>Média</button>
 {sel.length>1&&<button className="primary" onClick={async()=>{if(await act('join',sel)){select([]);notify('Écrans synchronisés')}}}><Link2/>Synchroniser</button>}
 {sel.some(i=>out[i]?.g)&&<button onClick={async()=>{if(await act('split',sel))select([])}}><Unlink/>Dissocier</button>}
 {['play','pause','restart'].map((op,i)=>{const Icon=[Play,Pause,RotateCcw][i];return <button key={op} aria-label={['Lire la sélection','Pause sélection','Relancer la sélection'][i]} onClick={()=>act(op,ids)}><Icon/></button>})}
 </div>
 {linkedOthers.length>0&&<small>Lecture et pause pilotent aussi les écrans liés.</small>}
 </aside>}
 {!panel&&notice}
 {panel&&<Modal heading={{tune:title(device),mix:'Son et préécoute',wifi:'Réseau',library:target===null?'Choisir un média':title(target),send:'Où diffuser ce média ?',qr:'Accès téléphone',slides:'Créer un diaporama',reset:'Réinitialiser les écrans ?'}[panel]} close={()=>show('')}>
 {panel==='wifi'&&(data.pi?<Fleet f={data.fleet} act={act}/>:<Network net={data.network} act={act}/>)}
 {panel==='tune'&&<Tune physical={data.pi} ports={devices[Math.floor(device/2)]?.ports} i={device} m={get(out[device].id)} x={out[device]} act={act} enable={enable} done={()=>show('')}/>}
 {panel==='mix'&&<Mix data={data} act={act} listen={listen} filter={filter} enabled={enabled} enable={enable} disable={disable}/>}
 {panel==='library'&&gallery(target)}
 {panel==='send'&&<>
 <div className="summary"><Thumb m={get(choice[0])}/><b>{choice.length>1?'Diaporama · '+choice.length+' photos':get(choice[0]).name}</b></div>
 <div className="dest">{starts.map(i=><div key={i}><h3>Raspberry {num(i)}</h3>
 {slots(i).map(j=><button key={j} aria-label={title(j)} aria-pressed={dest.includes(j)} className={dest.includes(j)?'chosen':''} onClick={()=>to(toggle(dest,j))}>{dest.includes(j)?<CheckSquare/>:<Square/>}HDMI {j%2+1}</button>)}</div>)}</div>
 <button className="text" onClick={()=>to(dest.length===all.length?[]:all)}>{dest.length===all.length?'Tout désélectionner':'Tout sélectionner'}</button>
 {dest.length>1&&<label className="sync"><input type="checkbox" checked={link} onChange={e=>tie(e.target.checked)}/>Synchroniser ces écrans</label>}
 {dest.some(i=>out[i].g&&(!link||dest.length===1||out.some((x,j)=>x.g===out[i].g&&!dest.includes(j))))&&<p>Les écrans choisis quitteront leur groupe actuel.</p>}
 <button className="primary confirm" disabled={!dest.length} onClick={send}><Play/>Diffuser{dest.length?' sur '+dest.length+' écran'+(dest.length>1?'s':''):''}</button>
 </>}
 {panel==='slides'&&<>
 <p>Sélectionne les photos dans l’ordre de passage.</p>
 <div className="gallery">{photos.map(m=><button key={m.id} className={'tile '+(choice.includes(m.id)?'chosen':'')} onClick={()=>choose(toggle(choice,m.id))}><div><Thumb m={m}/></div><b>{choice.includes(m.id)?(choice.indexOf(m.id)+1)+' · ':''}{name(m)}</b></button>)}</div>
 <label className="sync">Secondes par photo<input type="number" min="1" max="3600" value={seconds} onChange={e=>delay(e.target.value)}/></label>
 <button className="primary confirm" disabled={choice.length<2||!(Number.isInteger(+seconds)&&+seconds>=1&&+seconds<=3600)} onClick={()=>sendDialog(choice,sel)}>Choisir les écrans<ArrowRight/></button></>}
 {panel==='qr'&&<><p>Connecte ton téléphone au même réseau que la régie puis scanne ce code.</p><img className="qr" src="qr" alt="QR code de la régie V2.2"/><p>Ce lien privé permet de voir les médias et de piloter la session.</p></>}
 {panel==='reset'&&<><p>Les mires seront remises en pause et les groupes dissociés. La médiathèque sera conservée.</p><button onClick={async()=>{if(await act('reset',[])){show('');navigate(0)}}}>Réinitialiser</button></>}
 {notice}
 </Modal>}
 </div>
}
createRoot(document.querySelector('#root')).render(<App/>)
