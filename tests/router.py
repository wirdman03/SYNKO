import runpy,subprocess,shutil,ipaddress
radio=runpy.run_path('pi/radio.py')
base={'ssid':'SYNKO-TEST','key':'test-only-123','epoch':'local'}
net={'ssid':'Routeur test','key':'test only-456','main':'192.168.71.20'}
for slot in range(6):
    cfg={'epoch':'local'}
    if slot:cfg['target']=dict(net,slot=slot)
    else:cfg['router']=net
    ap,target=radio['choose'](base,cfg)
    assert target['slot']==slot and radio['router'](target)
    body=radio['profile'](target,slot)
    ip=str(ipaddress.ip_address(net['main'])+slot)
    assert 'address1='+ip+'/24' in body and 'mode=infrastructure' in body
    assert 'never-default=true' in body and 'gateway' not in body
    if shutil.which('nmcli'):
        out=subprocess.run(['nmcli','--offline','connection','modify','connection.id','SYNKO'],input=body,text=True,capture_output=True,check=True).stdout
        assert ip in out and net['ssid'] in out and net['key'] in out
    print('Profil',slot+1,ip,'nmcli' if shutil.which('nmcli') else 'texte')
for invalid in ['10.42.0.20','172.32.1.12','192.168.1.250','192.168.1.0','127.0.0.5']:
    assert not radio['router'](dict(net,main=invalid))
assert 'mode=ap' in radio['profile'](ap)
