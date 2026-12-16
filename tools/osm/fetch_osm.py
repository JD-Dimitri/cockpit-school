import json,urllib.request,urllib.parse,time,sys,os
EP=__import__('os').environ.get('OVERPASS','https://overpass.kumi.systems/api/interpreter')
UA="CockpitSchool/1.0 (https://github.com/JD-Dimitri/cockpit-school; educational)"
APT={'LFPG':(49.0097,2.5479,4200),'KJFK':(40.6413,-73.7781,3500),'FMEE':(-20.8871,55.5103,2200),'LFPO':(48.7262,2.3652,3000),'LFPN':(48.7519,2.1062,1500),'LFRJ':(48.5303,-4.1515,2200),'KJRB':(40.7012,-74.0090,1000)}
def q(lat,lon,r):
    a=f"(around:{r},{lat},{lon})"
    return f'[out:json][timeout:180];(way["building"]{a};relation["building"]{a};way["building:part"]{a};way["aeroway"~"terminal|hangar|control_tower|jet_bridge|tower|gate"]{a};node["aeroway"~"parking_position|gate"]{a};way["man_made"~"tower|mast"]{a};);out geom tags;'
for k,(la,lo,r) in APT.items():
    fn=f'/tmp/osm/{k}.json'
    if os.path.exists(fn) and os.path.getsize(fn)>1000: print('déjà',k,flush=True); continue
    wait=60
    for att in range(10):
        try:
            data=urllib.parse.urlencode({'data':q(la,lo,r)}).encode()
            raw=urllib.request.urlopen(urllib.request.Request(''+EP+'',data=data,headers={'User-Agent':UA}),timeout=240).read()
            j=json.loads(raw); open(fn,'wb').write(raw); print('ok',k,len(j.get('elements',[])),'éléments',len(raw)//1024,'Ko',flush=True); break
        except Exception as e:
            print('err',k,att,str(e)[:80],flush=True); time.sleep(wait); wait=min(300,wait*2)
    time.sleep(15)
print('fin',flush=True)
