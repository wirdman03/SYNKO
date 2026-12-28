// Réseau dédié hors ligne. Un /24 privé, six adresses hors DHCP.
const {isIPv4}=require('node:net')
function host(ip){
 if(typeof ip!=='string'||!isIPv4(ip))return false
 const [a,b,c,d]=ip.split('.').map(Number)
 return d>0&&d<255&&(a===10||a===172&&b>=16&&b<=31||a===192&&b===168)&&!(a===10&&b===42&&c===0)
}
function validate(r){
 if(!r||!host(r.main)||+r.main.split('.')[3]>249||
   typeof r.ssid!=='string'||Buffer.byteLength(r.ssid)>32||!r.ssid.trim()||
   typeof r.key!=='string'||!/^[ -~]{8,63}$/.test(r.key)||
   [r.key,r.ssid].some(s=>s!==s.trim()||/[\\;\u0000-\u001f\u007f]/.test(s)))
   throw Error('Vérifie le SSID, la clé WPA2 et la première adresse privée du /24 (1 à 249, hors 10.42.0.x).')
 return {ssid:r.ssid,key:r.key,main:r.main}
}
function address(main,slot){
 if(!host(main)||!Number.isInteger(slot)||slot<0||slot>5)throw Error('Place invalide')
 const ip=main.replace(/\d+$/,n=>String(+n+slot))
 if(!host(ip))throw Error('Plage incomplète')
 return ip
}
function allowed(local,remote,expected){
 return local===expected&&isIPv4(remote)&&remote.slice(0,remote.lastIndexOf('.'))===expected.slice(0,expected.lastIndexOf('.'))&&![0,255].includes(+remote.split('.')[3])
}
function paired(local,remote,host,main){
 if(local!==host)return false
 return main?remote===main:host.startsWith('10.42.0.')?remote==='10.42.0.1':remote.startsWith('169.254.')
}
module.exports={validate,address,allowed,paired}
