// @ts-nocheck
// Compatibility migration: original renderer logic retained. Gradual strict typing is a follow-up.
const maplibregl = window.maplibregl;
import { facilityData, waterConnectionData, connectionRoutes, city, districts } from '../data/loader.js?v=20261209-study2025';
import { cameraState, fitCurrentView, baseFitCurrentView, CITY_BOUNDS, TERRITORY_BOUNDS, FIT_PAD, TERRITORY_PAD } from '../map/camera.js?v=20261209';

export function studyClass(f){if(f.name==='Besòs pumping station')return 'Historical installation — excluded';if(f.year===2025)return f.kind==='Water regeneration'&&f.volume_hm3==null?'2025 facility — annual volume unknown':'2025 reference';if(f.year===2023)return '2023 reference — 2025 continuity unverified';if(f.year>2025)return 'Post-2025 register — 2025 status unverified';return 'Undated reference — 2025 status unverified'}
export function studyIncluded(f){return f.year===2025&&f.name!=='Besòs pumping station'}
function connectionClass(r){if(r.id==='C061')return '2023 contingency — 2025 status unverified';if(String(r.quantityYear)==='2025'||String(r.referenceYear)==='2025')return '2025 evidence';if(String(r.referenceYear)==='2023')return '2023 topology — 2025 continuity unverified';if(Number(r.referenceYear)>2025)return 'Post-2025 register — 2025 status unverified';return 'Undated relationship — 2025 status unverified'}
export function connectionInfo(f){const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');const valid=r=>r.origin&&r.destination&&r.amount!==0;const rs=waterConnectionData.filter(valid);const side=(incoming)=>rs.filter(r=>incoming?(r.destination===f.name||r.direction==='reversible'&&r.origin===f.name):(r.origin===f.name||r.direction==='reversible'&&r.destination===f.name));const render=r=>{const other=r.origin===f.name?r.destination:r.origin;return '<p style="margin:5px 0">'+(r.direction==='reversible'?'↔ ':'')+esc(other)+' · '+esc(connectionClass(r))+(r.amount==null?' · Annual quantity unknown':' · '+esc(r.amount)+' hm³/year')+(r.notes?'<br><small>'+esc(r.notes)+'</small>':'')+'</p>'};const section=(incoming)=>{const a=side(incoming),yes=a.filter(r=>connectionClass(r)==='2025 evidence'),other=a.filter(r=>connectionClass(r)!=='2025 evidence');return '<b>'+(incoming?'Incoming':'Outgoing')+' · 2025 evidence</b>'+(yes.map(render).join('')||'<p>None established for 2025</p>')+(other.length?'<details class="study-context"><summary>Other reference relationships ('+other.length+')</summary>'+other.map(render).join('')+'</details>':'')};return '<div style="border-top:1px solid #dce5eb;margin-top:8px;padding-top:6px">'+section(true)+section(false)+'</div>'};export function facilityContent(f){if(f.kind==='Distribution reservoir'||f.kind==='Registered discharge')return `<div class="facility-popup"><strong>${f.name}</strong><p>${f.kind} · ${studyClass(f)}</p><p>${f.role}</p>${f.storage_capacity_m3!=null?'<p><b>'+f.storage_capacity_m3.toLocaleString('en-US')+' m³ storage capacity</b> (not annual flow)</p>':''}<p>${f.location_status}</p><p>${f.location_source_note||f.technical_note||''}</p><p>${f.source}</p></div>`;if(f.kind==='Reservoir')return `<div class="facility-popup"><strong>${f.name}</strong><p>Reservoir · ${studyClass(f)} · ${f.municipality}</p><p>${f.role}</p><p><b>${f.name.includes('Pasteral')?'≈ ':''}${f.reservoir_capacity_hm3.toFixed(2)} hm³ storage capacity</b><br>${f.capacity_note}</p><p><b>Downstream connection</b><br>${f.downstream_connection}</p><p>Annual release and Barcelona-specific allocation: not established.</p><p>${f.location_status}<br>${f.location_source_note}</p><a href="${f.source}" target="_blank" rel="noopener">Referenced organisation</a></div>`;const rows=[['Distribution flow',f.distribution_flow_m3_s,'m³/s'],['Maximum distribution capacity',f.max_distribution_capacity_m3_s,'m³/s'],['Pumping towards Abrera',f.pumping_to_abrera_m3_s,'m³/s'],['Pumping towards Trinitat',f.pumping_to_trinitat_m3_s,'m³/s'],['Storage capacity',f.storage_capacity_m3,'m³'],['Interconnection tunnel length',f.interconnection_tunnel_km,'km']].filter(r=>r[1]!=null);return `<div class="facility-popup"><strong>${f.name}</strong><p>${f.kind} · ${studyClass(f)}</p><p>${f.role}</p><p><b>${f.volume_hm3===null?'Annual throughput unavailable':f.volume_hm3.toFixed(3)+' hm³/year'}</b><br>${f.scope}</p><p>${f.barcelona_only_hm3===null?'Barcelona-specific allocation: not established':'Wastewater from Barcelona: '+f.barcelona_only_hm3+' hm³/year (BCASA pp. 78–79)'}</p>${rows.length?`<div class="technical-specs"><b>Technical specifications</b>${rows.map(r=>`<div>${r[0]}: <b>${r[1].toLocaleString('en-US')} ${r[2]}</b></div>`).join('')}<p>Technical reference: ${f.technical_reference_date||'undated separately'}. These are not measured annual volumes.</p><a href="${f.technical_source_url}" target="_blank" rel="noopener">ATL technical source</a></div>`:''}<p>${f.location_status}<br>${f.location_source_note||''}</p>${f.source&&f.source.startsWith('https://')?`<a href="${f.source}" target="_blank" rel="noopener">Original volume / facility source</a>`:`<span>${f.source||'Volume source unavailable'}</span>`}${f.location_source?` · <a href="${f.location_source}" target="_blank" rel="noopener">Location source</a>`:''}${f.barcelona_only_source_url?` · <a href="${f.barcelona_only_source_url}" target="_blank" rel="noopener">Barcelona volume source</a>`:''}${f.wastewater_scope_source_url?` · <a href="${f.wastewater_scope_source_url}" target="_blank" rel="noopener">Urban wastewater scope (AMB)</a>`:''}</div>`}
export function facilityIcon(f){let color='#1056dd',shape='<path d="M31 7 C25 18 13 30 14 41 C13 52 22 58 32 57 C43 57 51 49 50 39 C49 29 38 17 31 7Z"/><path d="M20 39 Q18 48 27 51"/>';if(f.kind==='Registered discharge'){color='#010b9a';shape='<circle cx="32" cy="32" r="11"/><path d="M16 48Q24 42 32 48T48 48 M32 12V21 M27 17L32 22L37 17"/>'}else if(f.kind==='Reservoir'||f.kind==='Distribution reservoir'){color='#1056dd';shape='<path d="M15 12V28 M49 12V28 M15 33V43Q15 51 23 51H41Q49 51 49 43V33 M15 19Q18 19 20 21T27 21T34 21T41 21T49 21 M11 28H20Q27 28 27 38H23Q23 33 18 32H11 M53 28H44Q37 28 37 38H41Q41 33 46 32H53"/>'}else if(f.kind==='Water regeneration'){color='#168578';shape='<path d="M13 30 A19 19 0 0 1 46 17 L51 24 M51 13 L51 24 L40 24 M51 34 A19 19 0 0 1 18 47 L13 40 M13 51 L13 40 L24 40"/>'}else if(f.kind==='Desalination'){color='#3e84f0';shape='<path d="M5 46 Q16 44 24 26 C36 4 59 20 52 33 C49 23 37 25 36 34 Q37 44 59 46"/><path d="M6 53 Q14 48 23 53 T42 53 T59 53"/><path d="M12 35 Q18 31 20 23 M45 13 L47 8"/>'}else if(f.kind==='Distribution'){color='#0429c0';shape='<path d="M8 24 L28 24 L28 16 L38 16 L38 24 Q55 22 55 38 L55 40 L44 40 L44 35 Q43 33 37 34 L8 34Z"/><path d="M33 16 L33 8 M23 8 Q33 10 43 8 M8 21 L8 37"/><path d="M49 44 Q41 54 46 58 Q52 62 54 55 Q55 51 49 44Z"/>'}else if(f.kind==='Wastewater treatment'){color='#010b9a';shape='<ellipse cx="22" cy="24" rx="12" ry="17"/><path d="M22 7H32C40 7 45 14 45 24S40 41 32 41H22 M43 11H54C60 11 63 18 63 24S60 37 54 37H43 M29 12C20 17 20 24 24 30 M11 31H29 M12 35H25 M15 39H21 M12 35V51 M16 39V53 M21 41V54 M3 51Q7 51 10 54T18 54T26 54T34 54 M3 58Q7 58 10 61T18 61T26 61T34 61"/>'}return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="'+color+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+shape+'</g></svg>'}
export function installFacilities(map){
const toggle=document.getElementById('facility-visible'),entries=[];
const overlay=document.createElement('div');overlay.id='facility-edge-overlay';document.body.append(overlay);
const popup=document.createElement('div');popup.id='facility-priority-popup';popup.hidden=true;popup.setAttribute('role','region');popup.setAttribute('aria-label','Facility information');document.body.append(popup);
let timer=0,pinned=false,selected=null,focusN=0;
// a scale selected in the circle keeps its own facilities in full colour and fades the rest (they stay visible and clickable)
const seaOrigins=new Set(waterConnectionData.filter(r=>/sea/i.test(r.destination||'')).map(r=>r.origin));
const FOCUS_KINDS={1:['Reservoir'],2:['Drinking water production','Desalination'],5:[],6:['Wastewater treatment'],7:['Water regeneration','Registered discharge']};
function recMatch(r){if(!focusN||focusN===5)return true;if(focusN===3)return r.name==='Fontsanta'||r.name==='Trinitat'||(r.network||'').startsWith('ATL');if(focusN===4)return (r.network||'').startsWith('Aigües de Barcelona');if((FOCUS_KINDS[focusN]||[]).includes(r.kind))return true;return focusN===7&&r.kind==='Wastewater treatment'&&seaOrigins.has(r.name)}
window.__layerFocus=n=>{focusN=n||0;applyFocus()};
function close(){clearTimeout(timer);popup.hidden=true;pinned=false;selected=null}
function hideLater(){clearTimeout(timer);if(!pinned)timer=setTimeout(close,300)}
function show(f,anchor,pin=false){clearTimeout(timer);if(pinned&&!pin&&selected!==f)return;if(pin&&pinned&&selected===f){close();return}pinned=pin||pinned;selected=f;popup.innerHTML='<button class="facility-close" type="button" aria-label="Close facility information">×</button>'+ (siteGroups.get(f.coordinates.join(','))||[f]).map(r=>facilityContent(r)+connectionInfo(r)).join('<hr>');popup.querySelector('button').onclick=close;popup.hidden=false;const r=anchor.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;let x=r.right+12;if(x+w>innerWidth-12)x=r.left-w-12;popup.style.left=Math.max(12,Math.min(innerWidth-w-12,x))+'px';popup.style.top=Math.max(12,Math.min(innerHeight-h-12,r.top+r.height/2-h/2))+'px'}
popup.addEventListener('mouseenter',()=>clearTimeout(timer));popup.addEventListener('mouseleave',hideLater);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const siteGroups=new Map();for(const f of facilityData){if(!f.coordinates||!studyIncluded(f))continue;const k=f.coordinates.join(',');if(!siteGroups.has(k))siteGroups.set(k,[]);siteGroups.get(k).push(f)}
function facilityZoom(f){
  const c=f.coordinates;let best=1e9;
  for(const k of siteGroups.keys()){const [x,y]=k.split(',').map(Number);if(x===c[0]&&y===c[1])continue;const d=Math.hypot((x-c[0])*83500,(y-c[1])*111200);if(d<best)best=d}
  const z=Math.log2(156543.03*Math.cos(c[1]*Math.PI/180)*62/Math.max(best,30));
  const cz=window.__cityZoom&&window.__cityZoom();return Math.max(10.5,Math.min(cz?cz+1:12.5,z));
}
function flyToFacility(f){
  close();const z=facilityZoom(f);
  const after=()=>{const en=entries.find(x=>x.f===f);if(en&&en.e.style.display!=='none')show(f,en.e,true)};
  if(window.__zoomTo)window.__zoomTo(f.coordinates,z,after);else map.flyTo({center:f.coordinates,zoom:z,duration:1800,essential:true});
}
function bind(el,f,fly){el.addEventListener('click',e=>{e.stopPropagation();fly?flyToFacility(f):show(f,el,true)})}
document.getElementById('facility-overview').onclick=()=>{close();cameraState.view='territory';fitCurrentView(map);if(window.__flowRefit)window.__flowRefit()};
document.getElementById('facility-city').onclick=()=>{close();cameraState.view='city';fitCurrentView(map);if(window.__flowRefit)window.__flowRefit()};document.getElementById('territory-home').onclick=document.getElementById('facility-overview').onclick;
for(const records of siteGroups.values()){const f=records[0];const e=document.createElement('button');e.type='button';e.className='facility-doodle-marker';e.setAttribute('aria-label',records.map(r=>r.name+' — '+r.kind).join(' / '));e.style.cssText='width:44px;height:44px;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;cursor:pointer;line-height:0;z-index:3;';const img=document.createElement('img');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(facilityIcon(f));img.alt='';img.draggable=false;img.style.cssText='display:block;width:44px;height:44px;pointer-events:none;filter:drop-shadow(0 0 1px white);';e.appendChild(img);if(f.kind==='Reservoir'){e.classList.add('reservoir-marker');const label=document.createElement('span');label.className='reservoir-label';label.textContent=f.name.replace(/^Pantà (de la |del |de )/,'');e.appendChild(label)}new maplibregl.Marker({element:e,anchor:'center',pitchAlignment:'viewport',rotationAlignment:'viewport'}).setLngLat(f.coordinates).addTo(map);
const arrow=document.createElement('button');arrow.type='button';arrow.className='facility-edge-arrow';arrow.hidden=true;arrow.setAttribute('aria-label',records.map(r=>r.name).join(' / ')+' — off-screen facility');arrow.innerHTML='<img alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(facilityIcon(f))+'"><span class="dir"><i></i></span>';overlay.append(arrow);bind(e,f);bind(arrow,f,true);entries.push({f,e,arrow})}
function applyFocus(){for(const {f,e,arrow} of entries){const recs=siteGroups.get(f.coordinates.join(','))||[f],on=recs.some(recMatch);e.classList.toggle('fac-faded',!on);if(arrow)arrow.classList.toggle('fac-faded',!on)}}
function refreshBase(){const rect=map.getContainer().getBoundingClientRect(),board=document.getElementById('waterboard'),br=board.getBoundingClientRect(),cb=(document.getElementById('scale-chips')||board).getBoundingClientRect();const L=rect.left+22,R=rect.right-22,T=rect.top+22,B=rect.bottom-22,cx=(L+R)/2,cy=(T+B)/2,used=[];
for(const {f,e,arrow} of entries){const p=map.project(f.coordinates),x=p.x+rect.left,y=p.y+rect.top;const off=x<L||x>R||y<T||y>B;e.style.display=toggle.checked&&!off?'':'none';arrow.hidden=!toggle.checked||!off;if(arrow.hidden)continue;const dx=x-cx,dy=y-cy,t=Math.min(dx>0?(R-cx)/dx:dx<0?(L-cx)/dx:Infinity,dy>0?(B-cy)/dy:dy<0?(T-cy)/dy:Infinity);let ax=cx+dx*t,ay=cy+dy*t;const vertical=Math.abs(ax-L)<1||Math.abs(ax-R)<1;const blocked=(xx,yy)=>(!board.hidden&&xx>br.left-20&&xx<br.right+20&&yy>br.top-20&&yy<br.bottom+20)||(xx>cb.left-24&&xx<cb.right+24&&yy>cb.top-24&&yy<cb.bottom+24);const free=(xx,yy)=>!blocked(xx,yy)&&used.every(q=>Math.hypot(xx-q[0],yy-q[1])>=36);
let best=null;for(let i=0;i<80;i++){const delta=(i===0?0:Math.ceil(i/2)*38*(i%2?1:-1));let xx=vertical?ax:Math.max(L,Math.min(R,ax+delta)),yy=vertical?Math.max(T,Math.min(B,ay+delta)):ay;if(free(xx,yy)){best=[xx,yy];break}}if(!best){for(let i=0;i<80;i++){let xx=R,yy=T+i*38;if(yy>B)break;if(free(xx,yy)){best=[xx,yy];break}}}if(best){[ax,ay]=best}used.push([ax,ay]);arrow.style.left=ax+'px';arrow.style.top=ay+'px';arrow.querySelector('.dir').style.transform='rotate('+Math.atan2(y-ay,x-ax)*180/Math.PI+'deg)';}}

/* ===== clusters: facilities too close to show separately merge into a counter that opens as you zoom in ===== */
let CL_THR=46,CL_LO=26,curSize=44;
const clusterLayer=document.createElement('div');clusterLayer.id='facility-cluster-layer';map.getContainer().appendChild(clusterLayer);
const kindCol={};const colorOf=k=>kindCol[k]||(kindCol[k]=((/stroke="(#[0-9a-fA-F]{3,8})"/.exec(facilityIcon({kind:k}))||[])[1]||'#1056dd'));
const badgePool=[];
function getBadge(i){
  if(badgePool[i])return badgePool[i];
  const b=document.createElement('button');b.type='button';b.className='fc-badge';b.innerHTML='<span class="fc-halo"></span><span class="fc-n"></span><span class="fc-pips"></span>';
  b.addEventListener('click',e=>{e.stopPropagation();zoomCluster(b)});
  clusterLayer.append(b);badgePool[i]=b;return b;
}
function zoomCluster(b){
  const i=b._z;if(!i)return;close();const cz=window.__cityZoom&&window.__cityZoom();
  if((b._items||[]).length>=8&&window.__goCity&&window.__goCity())return;
  const dz=Math.max(.8,Math.min(6,Math.log2(62/Math.max(i.md,.5)))),target=Math.min(cz||14.7,i.z+dz);
  if(window.__zoomTo)window.__zoomTo(i.c,target);else map.flyTo({center:i.c,zoom:target,duration:1800,essential:true});
}
function showCluster(b){
  const items=b._items||[];clearTimeout(timer);
  if(pinned&&selected===b){close();return}
  pinned=true;selected=b;
  popup.innerHTML='<button class="facility-close" type="button" aria-label="Close">×</button><strong>'+items.length+' facilities close together</strong><p style="margin:4px 0 6px;color:#526574">Zoom in to see them separately.</p><ul style="margin:0;padding-left:16px">'+items.map(r=>'<li>'+r.name+' <span style="color:#647583">· '+r.kind+'</span></li>').join('')+'</ul>';
  popup.querySelector('button').onclick=close;popup.hidden=false;
  const r=b.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;let x=r.right+12;if(x+w>innerWidth-12)x=r.left-w-12;
  popup.style.left=Math.max(12,Math.min(innerWidth-w-12,x))+'px';popup.style.top=Math.max(12,Math.min(innerHeight-h-12,r.top+r.height/2-h/2))+'px';
}
const leadSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');leadSvg.setAttribute('style','position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none');clusterLayer.prepend(leadSvg);
function applySize(sz){if(sz===curSize)return;curSize=sz;for(const x of entries){x.e.style.width=x.e.style.height=sz+'px';const im=x.e.querySelector('img');if(im)im.style.width=im.style.height=sz+'px'}}
function relax(P,s){const Q=P.map(p=>[p[0],p[1]]),m=s+4;for(let it=0;it<80;it++){for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){let dx=Q[j][0]-Q[i][0],dy=Q[j][1]-Q[i][1],dd=Math.hypot(dx,dy);if(dd<1e-6){dx=Math.cos(i*2.4+j);dy=Math.sin(i*2.4+j);dd=1}if(dd<m){const k=(m-dd)/2/dd;Q[i][0]-=dx*k;Q[i][1]-=dy*k;Q[j][0]+=dx*k;Q[j][1]+=dy*k}}for(let i=0;i<Q.length;i++){Q[i][0]+=(P[i][0]-Q[i][0])*.03;Q[i][1]+=(P[i][1]-Q[i][1])*.03}}return Q}
const SPREAD_Z=11;
function clusterPass(){
  const shifts=[],zoomNow=map.getZoom(),sv=!!window.__isSpreadView&&window.__isSpreadView(),sz=sv?26:Math.round(Math.max(26,Math.min(44,44-18*(zoomNow-9.5)/1.5))),spreadMode=sv||zoomNow>=SPREAD_Z;
  CL_THR=sz+2;CL_LO=Math.round(sz*.6);applySize(sz);
  const vis=entries.filter(x=>x.e.style.display!=='none'),n=vis.length;
  const P=vis.map(x=>{const p=map.project(x.f.coordinates);return[p.x,p.y]});
  const thr=(map.getZoom()>=14.5||spreadMode)?0:CL_THR,par=vis.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i])),nn=new Array(n).fill(1e9);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const d=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(d<nn[i])nn[i]=d;if(d<nn[j])nn[j]=d;if(d<thr)par[find(i)]=find(j)}
  const groups=new Map();for(let i=0;i<n;i++){const r=find(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i)}
  let bi=0;
  for(const idx of groups.values()){
    if(idx.length===1){const x=vis[idx[0]],img=x.e.querySelector('img');img.style.transform='';img.style.opacity='';x.e.style.pointerEvents='';const lb=x.e.querySelector('.reservoir-label');if(lb)lb.style.opacity='';continue}
    const cx=idx.reduce((a,i)=>a+P[i][0],0)/idx.length,cy=idx.reduce((a,i)=>a+P[i][1],0)/idx.length;
    let msum=0;const items=[],kinds=new Set();
    for(const i of idx){
      const x=vis[i],m=Math.max(0,Math.min(1,(nn[i]-CL_LO)/(CL_THR-CL_LO))),e=m*m*(3-2*m);msum+=e;
      const img=x.e.querySelector('img'),dx=(cx-P[i][0])*(1-e),dy=(cy-P[i][1])*(1-e);
      if(Math.hypot(dx,dy)>.3){const q=map.unproject([P[i][0]+dx,P[i][1]+dy]);shifts.push({k:x.f.coordinates.join(','),d:[q.lng,q.lat]})}
      img.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) scale('+(.4+.6*e).toFixed(3)+')';img.style.opacity=Math.max(0,Math.min(1,(e-.05)/.85)).toFixed(2);
      x.e.style.pointerEvents=e<.55?'none':'';const lb=x.e.querySelector('.reservoir-label');if(lb)lb.style.opacity=Math.max(0,(e-.6)/.4).toFixed(2);
      for(const r of (siteGroups.get(x.f.coordinates.join(','))||[x.f])){items.push(r);kinds.add(r.kind)}
    }
    let md=1e9;for(let a=0;a<idx.length;a++)for(let c=a+1;c<idx.length;c++)md=Math.min(md,Math.hypot(P[idx[a]][0]-P[idx[c]][0],P[idx[a]][1]-P[idx[c]][1]));
    const lc=idx.reduce((a,i)=>[a[0]+vis[i].f.coordinates[0]/idx.length,a[1]+vis[i].f.coordinates[1]/idx.length],[0,0]);
    const ea=msum/idx.length,op=1-ea;
    if(op<.02)continue;
    const b=getBadge(bi++),size=36;b.classList.toggle('fac-faded',!!focusN&&!items.some(recMatch));b._items=items;b._z={md,z:map.getZoom(),c:lc};b.style.display='';
    b.style.transform='translate('+(cx-size/2).toFixed(1)+'px,'+(cy-size/2).toFixed(1)+'px) scale('+(.72+.28*op).toFixed(3)+')';b.style.opacity=op.toFixed(2);b.style.pointerEvents=op<.4?'none':'auto';
    b.querySelector('.fc-n').textContent=items.length;
    const sig=[...kinds].sort().join('|');if(b._sig!==sig){b._sig=sig;const ks=[...kinds].sort(),pips=b.querySelector('.fc-pips');pips.innerHTML=ks.map((k,i)=>{const a=2*Math.PI*i/ks.length-Math.PI/2;return '<i style="left:'+(18+22*Math.cos(a)-3.5).toFixed(1)+'px;top:'+(18+22*Math.sin(a)-3.5).toFixed(1)+'px;background:'+colorOf(k)+'"></i>'}).join('')}
    b.setAttribute('aria-label',items.length+' facilities close together: '+items.map(r=>r.name).join(', '));
  }
  for(let k=bi;k<badgePool.length;k++){badgePool[k].style.display='none'}
  let lead='';
  if(spreadMode&&n){
    const Q=relax(P,sz);
    for(let i=0;i<n;i++){
      const dx=Q[i][0]-P[i][0],dy=Q[i][1]-P[i][1],dist=Math.hypot(dx,dy),img=vis[i].e.querySelector('img');
      if(dist>.5){img.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';const q=map.unproject([Q[i][0],Q[i][1]]);shifts.push({k:vis[i].f.coordinates.join(','),d:[q.lng,q.lat]})}else img.style.transform='';
      if(dist>4){const ux=dx/dist,uy=dy/dist,ex=Q[i][0]-ux*sz*.5,ey=Q[i][1]-uy*sz*.5;lead+='<line x1="'+P[i][0].toFixed(1)+'" y1="'+P[i][1].toFixed(1)+'" x2="'+ex.toFixed(1)+'" y2="'+ey.toFixed(1)+'" stroke="#6ea8f9" stroke-width="1.2"/><circle cx="'+P[i][0].toFixed(1)+'" cy="'+P[i][1].toFixed(1)+'" r="2.4" fill="#1056dd" stroke="#fff" stroke-width="1"/>'}
    }
  }
  leadSvg.innerHTML=lead;
  if(window.__setSiteShifts)window.__setSiteShifts(shifts);
}
function refresh(){refreshBase();clusterPass()}
toggle.onchange=()=>{close();refresh()};map.on('move',refresh);map.on('resize',refresh);document.getElementById('hidewater').addEventListener('click',refresh);document.getElementById('wateropen').addEventListener('click',refresh);refresh();
}

export function installFacilityList(){(()=>{const list=document.getElementById('facility-list'),detail=document.getElementById('facility-detail');document.querySelectorAll('[data-icon-kind]').forEach(el=>{const span=document.createElement('span');span.style.cssText='display:inline-block;width:20px;height:20px;flex:none';span.innerHTML=facilityIcon({kind:el.dataset.iconKind});span.firstElementChild.setAttribute('width','20');span.firstElementChild.setAttribute('height','20');el.prepend(span)});for(const f of facilityData){const b=document.createElement('button');b.type='button';b.textContent=f.name+' · '+studyClass(f)+(f.coordinates?'':' · location pending');b.onclick=()=>{detail.hidden=false;detail.innerHTML=facilityContent(f)+connectionInfo(f)};list.append(b)}})();}
