import React,{useState} from 'react'
import {Wifi,Link2,LockKeyhole,Copy} from 'lucide-react'

export default function Fleet({f,act}){
 const w=f.wifi||{ssid:'SYNKO',limit:6}
 const [wait,pending]=useState(false),[note,say]=useState(''),[ticket,give]=useState('')
 const [view,show]=useState(w.target?'join':''),[qr,reveal]=useState(false)
 const [closing,stop]=useState(false)
 const count=f.peers.filter(p=>p.slot).length
 function choose(next){show(view===next?'':next);give('');say('');reveal(false)}
 async function apply(op,v,password){
  pending(true);say('');give('')
  try{
   const res=await fetch('settings',{method:'POST',headers:{'X-Synko':'1','Content-Type':'application/json'},body:JSON.stringify({op,v,password}),signal:AbortSignal.timeout(12000)})
   if(res.status===401){location.assign('/');return}
   if(!res.ok){say(await res.text());return}
   const data=await res.json()
   say(data.message);give(data.invite||'')
   if(['join','credentials','home','admin','router'].includes(op)){stop(true);show('')}
  }catch{say('Réponse interrompue. Vérifie le Wi-Fi indiqué sur le moniteur.')}
  finally{pending(false)}
 }
 function submit(e){
  e.preventDefault()
  const form=e.currentTarget,{ssid,key,pass,again,admin,code}=Object.fromEntries(new FormData(form))
  if(view==='admin'&&again!==pass)return say('Les deux mots de passe diffèrent.')
  if(view==='router')return apply('router',{ssid,key,main:form.elements.main.value},admin)
  if(view==='ethernet'){
   pending(true);act('pair',[],code.trim()).then(ok=>say(ok?'Pi ajouté.':'Vérifie le code et le câble Ethernet.')).finally(()=>pending(false))
  }else apply(view,view==='credentials'?{ssid,key}:view==='admin'?pass:code,admin)
 }
 const line=(label,name,type='text',props={})=><label>{label}<input name={name} type={type} required autoComplete="off" autoCapitalize="none" spellCheck="false" {...props}/></label>
 const pick=(label,id,icon)=><button className={view===id?'chosen':''} onClick={()=>choose(id)}>{icon}{label}</button>
 const notice=note&&<p className="radio-note" role="status">{note}</p>
 if(closing)return <div className="fleet">{notice}<a href="/">Retour à la connexion</a></div>
 return <div className="fleet">
 <b>{w.router?'Routeur · '+w.router.ssid+' · '+w.router.main:w.target?'Lecteur · '+w.target:'Wi-Fi · '+w.ssid}</b>
 {w.role==='fallback'&&<p>Wi-Fi de secours. Nouvelle tentative dans trois minutes.</p>}
 {f.armed||f.following?<p>Arrête les sorties avant de modifier les accès.</p>:<>
 <fieldset disabled={wait}>
 {!w.target&&<><p>{count} / {w.limit} lecteurs Wi-Fi · {f.peers.length+1} / 15 Pi au total</p>
 {!f.peers.length&&pick('Routeur Wi-Fi dédié','router',<Wifi/>)}
 {!f.peers.length&&!w.router&&pick('Créer mon réseau','credentials',<Wifi/>)}
 {f.peers.length<14&&count<w.limit&&<button className="chosen" onClick={()=>{show('');apply('invite')}}><Link2/>Inviter un Pi en Wi-Fi</button>}
 </>}
 {!f.peers.length&&pick('Rejoindre un réseau','join',<Wifi/>)}
 {w.target&&<button onClick={()=>confirm('Revenir au réseau indépendant de ce Pi ?')&&apply('home')}>Quitter le réseau principal</button>}
 {notice}
 {ticket&&<div className="invite"><p>Cette invitation contient la clé Wi-Fi. Garde-la privée. Connecte-toi ensuite au Wi-Fi du nouveau Pi, ouvre la régie et choisis « Rejoindre un réseau ».</p>
 <textarea aria-label="Invitation" readOnly onFocus={e=>e.target.select()} value={ticket}/>
 <button onClick={async()=>{try{await navigator.clipboard.writeText(ticket);say('Invitation copiée.')}catch{say('Sélectionne et copie le texte ci-dessous.')}}}><Copy/>Copier l’invitation</button></div>}
 {view&&view!=='limit'&&<form key={view} onSubmit={submit}>
 {view==='router'&&<><p>Réseau WPA2 privé en /24. Réserve six adresses consécutives hors DHCP. Le principal utilise la première, les cinq lecteurs les suivantes. Cette opération change le Wi-Fi du Pi.</p>
 {line('Nom du routeur','ssid','text',{defaultValue:w.router?.ssid||''})}
 {line('Clé du routeur','key','password',{minLength:8,maxLength:63})}
 {line('Adresse IPv4 du principal','main','text',{placeholder:'192.168.50.20',defaultValue:w.router?.main||''})}
 {line('Admin SYNKO','admin','password')}
 {w.router&&<button type="button" onClick={e=>apply('router',null,e.target.form.elements.admin.value)}>Revenir à la borne SYNKO</button>}</>}
 {view==='join'&&<><p>Colle l’invitation créée sur le principal. Ce Pi va quitter son Wi-Fi de configuration.</p>{line('Invitation SYNKO','code','text',{placeholder:'SYNKO23-…'})}</>}
 {view==='ethernet'&&line('Code Ethernet du moniteur','code')}
 {view==='credentials'&&<><p>Le Wi-Fi sera coupé. Les lecteurs joignables recevront la nouvelle clé. Garde une copie de la clé avant de valider.</p>
 {line('Nom du réseau','ssid','text',{defaultValue:w.ssid,maxLength:32})}
 {line('Nouvelle clé Wi-Fi','key','password',{minLength:12,maxLength:63})}
 <small>Nom sans espace. Clé de 12 à 63 caractères parmi les lettres non accentuées, chiffres et ! @ % + . _ = -</small></>}
 {['credentials','admin'].includes(view)&&line('Mot de passe administrateur actuel','admin','password')}
 {view==='admin'&&<>{line('Nouveau mot de passe · 12 caractères minimum','pass','password',{minLength:12,maxLength:128})}{line('Confirmer le mot de passe','again','password')}</>}
 <button type="submit" className="chosen">{{router:'Rejoindre le routeur',credentials:'Appliquer et reconnecter',join:'Rejoindre ce Wi-Fi',admin:'Modifier et déconnecter',ethernet:'Ajouter par câble'}[view]}</button>
 </form>}
 {!w.target&&<><h3>Lecteurs autorisés</h3>
 {f.peers.map((p,i)=><div className="peer" key={i}><b>Pi {String(i+2).padStart(2,'0')} · {p.slot?'Wi-Fi':'Ethernet'}</b>
 <p>{p.state}{p.rtt!=null?' · '+p.rtt+' ms':''}</p>
 {p.slot&&<button onClick={()=>apply('copy',i)}>Invitation</button>}
 <button onClick={()=>confirm('Retirer ce lecteur et renuméroter les suivants ? Change ensuite la clé pour retirer son accès Wi-Fi.')&&apply('remove',i)}>Retirer</button></div>)}
 {!w.router&&f.peers.length<14&&pick('Ajouter par Ethernet','ethernet')}
 {!w.router&&<details><summary>Capacité du Wi-Fi</summary><p>6 lecteurs conseillés avec un téléphone. Les places 7 à 9 sont expérimentales et dépendent du matériel.</p>
 {[6,7,8,9].map(n=><button key={n} className={n===w.limit?'chosen':''} onClick={()=>apply('limit',n)}>{n}</button>)}</details>}</>}
 <h3>Accès privés</h3>
 <button onClick={()=>apply('code')}>Mon code Ethernet</button>
 {!w.router&&(!w.target&&f.peers.length>0||w.target)&&pick('Nom et clé du Wi-Fi local','credentials',<Wifi/>)}
 {pick('Mot de passe administrateur','admin',<LockKeyhole/>)}
 {!w.router&&<button onClick={()=>reveal(!qr)}>{qr?'Masquer':'Afficher'} le QR Wi-Fi</button>}
 {qr&&<><img className="qr" src="wifi-qr" alt="Accès privé au Wi-Fi"/><p>Ce code contient la clé du réseau local.</p></>}
 </fieldset></>}
 <button onClick={async()=>{await fetch('/logout',{method:'POST'});location.assign('/')}}>Déconnexion</button>
 </div>
}
