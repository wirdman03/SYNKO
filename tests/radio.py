"""Test hors ligne du générateur de profils, sans opération radio."""
import runpy, subprocess
module=runpy.run_path('pi/radio.py')
base=dict(ssid='SYNKO-test',key='synthetic1234',epoch='test')
assert module['choose'](base,{})[1] is None
assert not module['valid'](dict(ssid='a\nmode=ap',key=base['key']))
for slot in [0,1,6,9]:
    config=module['profile'](base,slot)
    assert ('address1=10.42.0.'+str(200+slot if slot else 1)+'/24') in config
    result=subprocess.run(['nmcli','--offline','connection','modify','connection.id','SYNKO'],input=config,text=True,capture_output=True)
    assert not result.returncode,result.stderr
    assert base['ssid'] in result.stdout and base['key'] in result.stdout
    print('OK',slot)
