#!/usr/bin/env python3
"""Derives the organism's time-varying inputs from the repository's authoritative data.
Run from anywhere:  python3 typescript-preview/organism/derive.py
Reads  ../data/drought-master-timeline.json, drought-history.json, golden-threads-monthly.json,
       era5-processed/river_monthly_sonification.json, historical-hydrology.json
Writes data/hist_compact.json, data/golden-threads-monthly.compact.json, data/id-match-report.json
The 252 months stay index-aligned with the master timeline (index 0 = 2005-01, 251 = 2025-12).
Nothing is interpolated: a missing observation is null, never zero. No 2025 flow is copied into history."""
import json,os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'..','data');O=os.path.join(D,'data')
J=lambda p:json.load(open(p))
M=J(os.path.join(R,'drought-master-timeline.json'));H=J(os.path.join(R,'drought-history.json'))
G=J(os.path.join(R,'golden-threads-monthly.json'));RV=J(os.path.join(R,'era5-processed','river_monthly_sonification.json'))
HYD=J(os.path.join(R,'historical-hydrology.json'))['records']
vis=[t['id'] for t in J(os.path.join(O,'connections_visible_128.json'))]
ST=['operational_documented','operational_documented_by_period','documented_by_or_inferred','operational_provisional','documentation_window','activation_window','provisional_service_year_window','possible_not_confirmed','continuous_activation_not_yet_documented','before_earliest_possible','not_yet_operational','not_operational_in_2007','unknown']
code={s:i for i,s in enumerate(ST)}
assert set(x for m in M['months'] for x in m['connection_states']+m['facility_states'])<=set(ST)
assert [m['month'] for m in M['months']]==[f"{2005+i//12}-{i%12+1:02d}" for i in range(252)]
ci={i:k for k,i in enumerate(M['connection_order'])}
unmatched_organism=[i for i in vis if i not in ci];unmatched_master=[i for i in M['connection_order'] if i not in set(vis)]
CS=[''.join(chr(97+code[m['connection_states'][ci[i]]]) for i in vis) for m in M['months']]
FS=[''.join(chr(97+code[s]) for s in m['facility_states']) for m in M['months']]
LON0,LAT1=1.0,42.17;SX=742.0*0.747;SY=742.0
pr=lambda lon,lat:[round((lon-LON0)*SX,1),round((LAT1-lat)*SY,1)]
FAC={f['name']:f for f in H['facilities']};C={c['id']:c for c in H['connections']}
fac=[dict(n=n,k=FAC[n]['kind'],xy=pr(*FAC[n]['coordinates']) if FAC[n].get('coordinates') and all(FAC[n]['coordinates']) else None) for n in M['facility_order']]
geo={}
for i in vis:
    c=C.get(i)
    if not c:continue
    pts=[pr(*q) for q in (c.get('coordinates') or []) if q and q[0] and q[1]]
    if len(pts)>=2:geo[i]=dict(p=pts,k=c.get('layer') or '',o=c['origin'],d=c['destination'])
# river gauges: match calendar month keys rather than fixed observation slots
slot={i:RV['months'].index(m['month']) for i,m in enumerate(M['months']) if m['month'] in RV['months']}
assert len(slot)==len(RV['months'])==len(M['months'])==252
groups={"Ter":[4277310,4277308,4265225,4184098,4167473],"Riera Major":[4262185],"Llobregat":[4168261,4261134,4261138,4369154,4369424,4290751],"Cardener":[4261135,4369406],"Besòs":[4358587]}
ser={s['variable_id']:s for s in RV['series']};cal=RV['calendar_days'];rv=[]
for g,ids in groups.items():
    gs=[]
    for vid in ids:
        s=ser[vid];vals=[x for x in s['mean_m3_s'] if x is not None];mx=max([x for k,x in enumerate(s['mean_m3_s']) if x is not None and not '2010-01'<=RV['months'][k]<='2019-12']) or 1;v=[]
        for i in range(252):
            if i in slot:
                q=slot[i];v.append(s['mean_m3_s'][q] if s['mean_m3_s'][q] is not None and s['observed_days'][q]==cal[q] else None)
            else:v.append(None)
        gs.append(dict(n=s['station'],mx=mx,v=v))
    rv.append(dict(g=g,s=gs))
months=[dict(m=m['month'],d=m['days'],rain=[m['rain_station_mean_mm'][k] for k in('Barcelona','Llobregat','Ter')],mod=m['modelled_precipitation_mm'],res=m['reservoir_mean_hm3'],rd=m['reservoir_observed_days'],ev=m['event_ids']) for m in M['months']]
ao={}
for r in HYD:
    if r['metric']=='desalinated_output':ao.setdefault(r['site'],{})[r['period']]=round(r['value_hm3'],2)
cap={}
for a in M['annual_context']:
    for c in a['capacity_context']:cap[c['facility']]=c['records']
HD=dict(st=ST,cs=CS,fs=FS,fo=M['facility_order'],fac=fac,geo=geo,rv=rv,months=months,ev=M['events'],sc=[dict(id=s['id'],p=s['period'],c=s['caption'],m=s.get('metric'),v=s.get('values'),u=s.get('unit'),sp=s.get('scope'),note=s.get('note') or s.get('additional')) for s in M['scenes']],ao=ao,cap=cap,vis=vis,evgeo={'C054':[[979.2,372.1],[755.7,406.8]]},resCap=594.15)
json.dump(HD,open(os.path.join(O,'hist_compact.json'),'w'),separators=(',',':'),ensure_ascii=False)
# golden threads: the whole 252-month series on its fixed common scale; the 2025 annual mean is the contemporary baseline
mon=[dict(m=x['month'],d=x['days'],mm=x['depth_mm'],mr=x['mean_rate_mm_day'],rc=x['relative_common'],rw=x['relative_within_process'],lh=x['leaf_area_high'],ll=x['leaf_area_low']) for x in G['months']]
a25=[a for a in G['annual'] if a['year']==2025][0]
ann=dict(m=2025,d=a25['days'],mm=a25['depth_mm'],mr=a25['mean_rate_mm_day'],rc=a25['relative_common'],rw=a25['relative_within_process'])
lh=[x['lh'] for x in mon];ll=[x['ll'] for x in mon]
json.dump(dict(norm=G['normalization']['common_max_mm_day'],annual=ann,months=mon,lai=dict(hMin=min(lh),hMax=max(lh),lMin=min(ll),lMax=max(ll))),open(os.path.join(O,'golden-threads-monthly.compact.json'),'w'),separators=(',',':'))
json.dump(dict(organism_threads=len(vis),master_connections=len(M['connection_order']),matched=len(vis)-len(unmatched_organism),
    organism_ids_missing_from_master=unmatched_organism,master_ids_without_a_thread=unmatched_master,
    facilities_in_master=len(M['facility_order']),facilities_without_coordinates=[f['n'] for f in fac if f['xy'] is None],months=len(months)),open(os.path.join(O,'id-match-report.json'),'w'),indent=1,ensure_ascii=False)
print('threads',len(vis),'unmatched in organism',unmatched_organism,'master ids without a thread',len(unmatched_master))
