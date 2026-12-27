"""Gestion limitée à wlan0 sur une carte SYNKO dédiée."""
import grp, hashlib, json, os, re, secrets, stat, subprocess, sys, time, uuid
from pathlib import Path

FACTORY=Path('/etc/synko-factory.json')
HOME=Path('/var/lib/synko')
PROFILE=Path('/etc/NetworkManager/system-connections/synko.nmconnection')
STATE=Path('/run/synko-radio.json')

def write(path,text,public=False):
    tmp=path.with_suffix('.synko-tmp')
    tmp.write_text(text)
    if public:
        os.chown(tmp,0,grp.getgrnam('synko').gr_gid)
        os.chmod(tmp,0o640)
    tmp.replace(path)

def initialize():
    marker=Path('/boot/firmware/SYNKO-RESET.txt')
    if not FACTORY.exists() or marker.is_file():
        config=dict(epoch=secrets.token_hex(16),ssid='SYNKO-'+secrets.token_hex(3),
                    key=secrets.token_hex(8),admin=secrets.token_hex(8))
        write(FACTORY,json.dumps(config),True)
        if marker.is_file():
            marker.rename(marker.with_name('SYNKO-RESET-'+config['epoch']+'.used'))

def load_user(name):
    try:
        fd=os.open(HOME/name,os.O_NOFOLLOW|os.O_NONBLOCK|os.O_RDONLY)
        with os.fdopen(fd,'rb') as f:
            if not stat.S_ISREG(os.fstat(fd).st_mode):return {}
            data=json.loads(f.read(8192))
            return data if isinstance(data,dict) else {}
    except (OSError,ValueError,RecursionError):return {}

def valid(net):
    return (isinstance(net,dict) and isinstance(net.get('ssid'),str)
            and re.fullmatch(r'[A-Za-z0-9_.-]{1,32}',net['ssid'])
            and isinstance(net.get('key'),str)
            and re.fullmatch(r'[A-Za-z0-9!@%+._=-]{12,63}',net['key']))

def choose(base,config):
    if config.get('epoch')!=base['epoch']:config={}
    ap=config.get('ap')
    if not valid(ap):ap=dict(ssid=base['ssid'],key=base['key'])
    target=config.get('target')
    if not valid(target) or type(target.get('slot'))!=int or not 1<=target['slot']<=9:target=None
    return ap,target

def profile(net,slot=0):
    return f"""[connection]
id=SYNKO
uuid=af100ebb-a956-4b71-80d6-91c86a9a59a0
type=wifi
interface-name=wlan0
autoconnect=false
[wifi]
mode={'infrastructure' if slot else 'ap'}
{'band=bg'+chr(10)+'channel=6' if not slot else 'powersave=2'}
ssid={net['ssid']}
[wifi-security]
key-mgmt=wpa-psk
proto=rsn;
psk={net['key']}
[ipv4]
address1=10.42.0.{200+slot if slot else 1}/24
method=manual
never-default=true
[ipv6]
method=disabled
"""

def run(*cmd):
    try:
        return subprocess.run(cmd,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=42).returncode==0
    except subprocess.TimeoutExpired:return False

def apply(net,slot=0):
    run('systemctl','stop','synko-dhcp.service')
    run('nmcli','--wait','5','device','disconnect','wlan0')
    write(PROFILE,profile(net,slot))
    if not run('nmcli','connection','load',str(PROFILE)):return False
    if not run('nmcli','--wait','30','connection','up','SYNKO','ifname','wlan0'):return False
    return bool(slot) or run('systemctl','start','synko-dhcp.service')

def console(text):
    with open('/dev/tty1','w') as tty:tty.write('\033[3J\033[2J\033[H\n   SYNKO 2.3\n\n'+text+'\n')

def main():
    base=json.loads(FACTORY.read_text())
    previous=None
    retry=0
    failures=0
    while True:
        ap,target=choose(base,load_user('radio.json'))
        if previous!=(ap,target) or (retry and time.monotonic()>retry):
            if previous is not None:time.sleep(3)
            previous=(ap,target)
            retry=0
            if target and apply(target,target['slot']):
                role='reader'
                console('   Lecteur relie au Wi-Fi '+target['ssid']+'  /  en attente de la regie')
            else:
                role='fallback' if target else 'host'
                if not apply(ap):
                    console('   Wi-Fi indisponible. Nouvelle tentative dans 15 secondes.')
                    previous=None
                    time.sleep(15)
                    continue
                if target:retry=time.monotonic()+180
                secured=load_user('admin.json').get('epoch')==base['epoch']
                admin='personnalise' if secured else base['admin']
                displayed='masquee' if secured else ap['key']
                cable='masque' if secured else Path('/etc/synko-code').read_text().strip()
                cert=subprocess.check_output(['openssl','x509','-in','/etc/synko.crt','-outform','DER'])
                fp=hashlib.sha256(cert).hexdigest().upper()
                console(('   Secours Wi-Fi  /  nouvel essai dans 3 minutes\n' if target else '')+
                        '   Wi-Fi     '+ap['ssid']+'\n   Cle       '+displayed+'\n   Admin     '+admin+
                        '\n\n   https://10.42.0.1:8762/\n   SHA-256  '+fp[:32]+'\n            '+fp[32:]+
                        '\n\n   Ethernet  '+cable)
            write(STATE,json.dumps(dict(role=role,ssid=(target if role=='reader' else ap)['ssid'])),True)
            failures=0
        time.sleep(3)
        if role!='reader' and not secured and load_user('admin.json').get('epoch')==base['epoch']:
            secured=True
            console('   Wi-Fi     '+ap['ssid']+'\n   https://10.42.0.1:8762/\n   SHA-256  '+fp[:32]+'\n            '+fp[32:])
        # Le pilote peut avoir perdu son association sans que le profil ait changé.
        ok=run('nmcli','--wait','4','-g','GENERAL.STATE','device','show','wlan0')
        if ok:
            result=subprocess.run(['nmcli','-g','GENERAL.STATE','device','show','wlan0'],capture_output=True,timeout=8)
            ok=result.stdout.startswith(b'100')
        failures=0 if ok else failures+1
        if failures>=3:previous=None

if __name__=='__main__':
    os.umask(0o077)
    if '--init' in sys.argv:initialize()
    else:main()
