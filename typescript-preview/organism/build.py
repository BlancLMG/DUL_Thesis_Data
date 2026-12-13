"""Assembles threads-that-sing.html from template.html and data/. Run: python3 typescript-preview/organism/build.py
Placeholders: __DATA__ connections, __ROUTING__ routing layer, __FLOW__ 2025 flow estimates,
__GOLD__ climate (252 months), __LIVING__ living particles, __HIST__ master-timeline states and observations, __BASE25__ 2025 reference."""
import os
D=os.path.dirname(os.path.abspath(__file__));r=lambda p:open(os.path.join(D,p),encoding='utf-8').read()
t=r('template.html')
for k,f in [("__DATA__","data/connections_visible_128.json"),("__ROUTING__","data/routing_compact.json"),("__FLOW__","data/flow_compact.json"),("__GOLD__","data/golden-threads-monthly.compact.json"),("__LIVING__","data/living_compact.json"),("__HIST__","data/hist_compact.json"),("__BASE25__","data/organism-2025-baseline.json")]:
    assert k in t,k;t=t.replace(k,r(f))
open(os.path.join(D,'threads-that-sing.html'),'w',encoding='utf-8').write(t);print('written threads-that-sing.html',len(t))
