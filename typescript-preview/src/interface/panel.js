// @ts-nocheck
// Compatibility migration: original renderer logic retained. Gradual strict typing is a follow-up.
import { facilityData, waterConnectionData, connectionRoutes, city, districts } from '../data/loader.js?v=20261209';
import { cameraState, fitCurrentView, baseFitCurrentView, CITY_BOUNDS, TERRITORY_BOUNDS, FIT_PAD, TERRITORY_PAD } from '../map/camera.js?v=20261209';
import { facilityIcon, facilityContent, connectionInfo } from '../facilities/markers.js?v=20261209';
export function installScalePanel(){

(()=>{

// ---- scale -> camera: each stage frames the area its facilities occupy, reached by an animated zoom ----
let lastMap=null,animNext=false,animTok=0;
const STAGE_KINDS={2:['Drinking water production','Desalination','Distribution'],4:['Wastewater treatment','Water regeneration'],5:['Water regeneration','Registered discharge']};
const _fit=baseFitCurrentView;
function stageBounds(n){
  const pts=[...CITY_BOUNDS];
  for(const f of facilityData)if(STAGE_KINDS[n].includes(f.kind)&&f.coordinates)pts.push(f.coordinates);
  return [[Math.min(...pts.map(q=>q[0])),Math.min(...pts.map(q=>q[1]))],[Math.max(...pts.map(q=>q[0])),Math.max(...pts.map(q=>q[1]))]];
}
const Z0={left:0,right:0,top:0,bottom:0};
function viewTarget(map,view){
  let b,pad,cap=Infinity;
  if(view==='city'){b=CITY_BOUNDS;pad=FIT_PAD()}
  else if(view==='territory'){b=TERRITORY_BOUNDS;pad=TERRITORY_PAD();cap=8.5}
  else{b=stageBounds(+view.slice(6));pad=TERRITORY_PAD();cap=11}
  map.jumpTo({padding:Z0});
  const cam=map.cameraForBounds(b,{padding:pad,bearing:0});
  return cam&&Number.isFinite(cam.zoom)?{center:cam.center,zoom:Math.min(cam.zoom,cap)}:null;
}
// the street/pipe overlay canvases are drawn for one fixed frame, so they fade out while the camera moves
function overlays(on){for(const id of ['flowlayer','flowfx']){const e=document.getElementById(id);if(e){e.style.transition='opacity .35s';e.style.opacity=on?'1':'0'}}}
function flyTo(map,t){
  const c=map.getCenter(),dz=Math.abs(map.getZoom()-t.zoom),dd=Math.hypot(c.lng-t.center.lng,c.lat-t.center.lat);
  const release=()=>Promise.resolve(window.__flowRefit&&window.__flowRefit()).then(()=>{if(window.__pipeHold)window.__pipeHold(false)});
  const finish=()=>release().then(()=>{if(t.cb)t.cb()});
  if(dz<.02&&dd<1e-4){finish();return}
  const my=++animTok;overlays(false);
  const done=()=>{if(my!==animTok)return;overlays(true);finish()};
  setTimeout(()=>{if(my===animTok)done()},5200);
  map.once('moveend',done);
  map.flyTo({center:t.center,zoom:t.zoom,bearing:0,pitch:0,duration:2200,curve:1.6,essential:true});
}
window.__cityZoom=()=>{if(!lastMap)return null;const t=viewTarget(lastMap,'city');return t?t.zoom:null};
window.__goCity=()=>{if(!lastMap)return false;cameraState.view='city';animNext=true;fitCurrentView(lastMap);return true};
window.__zoomTo=(c,z,cb)=>{if(lastMap){chipView=null;syncChips();flyTo(lastMap,{center:{lng:c[0],lat:c[1]},zoom:z,cb})}};
let chipView=null;window.__isCityView=()=>chipView==='city';
// scales 2, 3 and 4 (production/desalination, city, wastewater): every facility in view is shown as a small icon, never as a cluster counter
window.__isSpreadView=()=>{const v=cameraState.view;return v==='stage:2'||v==='city'||v==='stage:4'};
const CHIPS=[['basin','Basin','Basin scale · reservoirs and the river basins','territory'],['regional','Regional','Regional scale · production and desalination plants','stage:2'],['coast','Coast','Coast scale · wastewater treatment, regeneration and discharge','stage:5'],['city','City','City scale · Barcelona and its districts','city']];
const chipBox=document.createElement('div');chipBox.id='scale-chips';chipBox.setAttribute('role','group');chipBox.setAttribute('aria-label','Map scale');
chipBox.innerHTML='<span class="sc-lbl">Scale</span>'+CHIPS.map(c=>'<button type="button" data-chip="'+c[0]+'" title="'+c[2]+'" aria-pressed="false">'+c[1]+'</button>').join('');
document.body.append(chipBox);
function syncChips(){chipBox.querySelectorAll('button').forEach(b=>{const on=b.dataset.chip===chipView;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')})}
chipBox.addEventListener('click',e=>{const b=e.target.closest('button[data-chip]');if(!b||!lastMap)return;const c=CHIPS.find(x=>x[0]===b.dataset.chip);cameraState.view=c[3];animNext=true;fitCurrentView(lastMap)});
function viewToChip(v){return v==='territory'?'basin':v==='stage:2'?'regional':(v==='stage:4'||v==='stage:5')?'coast':v==='city'?'city':null}
cameraState.override=function(map){
  lastMap=map;
  const v=typeof cameraState.view==='string'?cameraState.view:'territory';
  chipView=viewToChip(v);syncChips();
  window.__waterView=v==='territory'?1:v==='city'?3:v.startsWith('stage:')?+v.slice(6):1;if(window.__waterViewChanged)window.__waterViewChanged();
  if(animNext){animNext=false;const t=viewTarget(map,v);if(t){flyTo(map,t);return}}
  if(v.startsWith('stage:')){const t=viewTarget(map,v);if(t)map.jumpTo({center:t.center,zoom:t.zoom,bearing:0,pitch:0,padding:Z0});return}
  return _fit.apply(this,arguments);
};
function setScale(n){
  cameraState.view=n===3?'city':(n===0||n===1)?'territory':'stage:'+n;
  if(lastMap){animNext=true;fitCurrentView(lastMap)}else if(window.__pipeHold)window.__pipeHold(false)
}
// the three view buttons also zoom smoothly instead of jumping
['territory-home','facility-overview','facility-city'].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>{animNext=true},true)});
const STAGE_LAYERS={1:['surface'],2:['surface','wellSupply','desal','supply'],3:['supply','loss','domestic'],4:['waste'],5:['reuse','discharge']};
function build(){
const board=document.getElementById('waterboard');
const $=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const labelOf=k=>{const i=board.querySelector('input[data-key="'+k+'"]');return i?i.closest('label'):null};
// layer label + its item definition (if any), moved as a unit
function layerNodes(k){const l=labelOf(k);if(!l)return[];const out=[l];const n=l.nextElementSibling;if(n&&n.classList.contains('item-definition'))out.push(n);return out}
const FD=(typeof facilityData!=='undefined')?facilityData:[];
const byKind=k=>FD.filter(f=>f.kind===k);
const fmt=v=>(+v).toLocaleString('en',{minimumFractionDigits:1,maximumFractionDigits:1});
const KCOL={'Drinking water production':'#6ea8f9','Desalination':'#0429c0','Wastewater treatment':'#010b9a','Water regeneration':'#3e84f0'};
function facList(kind,opt={}){
  const items=byKind(kind),wrap=document.createElement('div');
  const key=opt.value||(f=>f.volume_hm3);
  const mx=Math.max(...items.map(f=>+key(f)||0),0)||1;
  for(const f of items){
    const b=document.createElement('button');b.type='button';b.className='fac';
    const v=key(f);
    const val=v!=null?(opt.fmt?opt.fmt(v):fmt(v)):'';
    let icon='';try{icon=facilityIcon({kind:f.kind})}catch(e){}
    b.innerHTML='<div class="fr"><span class="fi">'+icon+'</span><span class="fn"></span>'+(val?'<span class="fv">'+val+'</span>':'')+'</div>'+((opt.bars&&v!=null)?'<div class="fb"><i style="width:'+Math.max(2,100*(+v)/mx).toFixed(1)+'%;background:'+(opt.color||KCOL[kind]||'#6ea8f9')+'"></i></div>':'');
    b.querySelector('.fn').textContent=f.name+(f.coordinates?'':' · location pending');
    const svg=b.querySelector('.fi svg');if(svg){svg.setAttribute('width','18');svg.setAttribute('height','18')}
    b.onclick=()=>{const d=b.closest('.sinner').querySelector('.sdet');d.hidden=false;d.innerHTML=facilityContent(f)+connectionInfo(f)};
    wrap.append(b);
  }
  return wrap;
}
const head=t=>$('<div class="shd">'+t+'</div>');
const mini=(t,sub)=>$('<details class="mini"><summary>'+t+(sub?'<em>'+sub+'</em>':'')+'</summary></details>');
function addNodes(parent,nodes){for(const n of nodes)if(n)parent.append(n)}
const capFmt=v=>fmt(v)+' <small>hm³ cap.</small>';

// ---- collect pieces that already exist in the page ----
const district=document.getElementById('district-section');
const cityCons=board.querySelector('.city-consumption');
const scopeNotes=[...board.querySelectorAll('#watergroups .scope-note')];
const supplyNote=scopeNotes.find(p=>/Surface supply, desalination/.test(p.textContent));
const gwNote=scopeNotes.find(p=>/Groundwater supply refers/.test(p.textContent));

// ---- stage bodies ----
const S={};
// 1
S[1]=document.createElement('div');
S[1].append(head('Reservoirs <em>storage capacity, not annual flow</em>'),facFrag(facList('Reservoir',{value:f=>f.reservoir_capacity_hm3,fmt:capFmt,bars:true,color:'#6ea8f9'})));
function facFrag(x){return x}
S[1].append(head('Water taken from the basins'));
addNodes(S[1],layerNodes('surface'));
if(supplyNote)S[1].append(supplyNote);
// 2
S[2]=document.createElement('div');
S[2].append(head('Drinking water production <em>hm³/yr</em>'),facList('Drinking water production',{bars:true}));
const same=head('Desalination <em>same scale as production</em>');same.classList.add('same');
S[2].append(same,facList('Desalination',{bars:true}));
addNodes(S[2],[...layerNodes('wellSupply'),...layerNodes('desal')]);
// 3
S[3]=document.createElement('div');
S[3].append(head('Distribution hubs'),facList('Distribution',{value:()=>null}));
const tanks=mini('Distribution tanks','7 named');tanks.append(facList('Distribution reservoir',{value:f=>f.storage_capacity_m3?f.storage_capacity_m3/1e6:null,fmt:v=>(+v*1000).toLocaleString('en',{maximumFractionDigits:0})+' <small>10³ m³</small>'}));
S[3].append(tanks);
// one headline, one tick: every category below travels through the same pipes, so it is drawn once
const NET=['supply','loss','domestic'];
const lblText=k=>{const l=labelOf(k);if(!l)return['',''];const sp=l.querySelector('span');return[l.textContent.replace(sp?sp.textContent:'','').trim(),sp?sp.textContent.replace(' hm³/yr','').trim():'']};
const defOf=k=>{const l=labelOf(k),n=l&&l.nextElementSibling;return n&&n.classList.contains('item-definition')?n.textContent:''};
const rows=[];
for(const k of NET){const [n,v]=lblText(k);rows.push([n,v,defOf(k)||(k==='domestic'?'Drinking water used to sustain domestic human activities within the city.':'')])}
let srcNote='';
if(cityCons){[...cityCons.querySelectorAll('.city-stat')].forEach(st=>{const nm=st.querySelector('span').textContent,v=st.querySelector('b').textContent.replace(' hm³/yr','');const p=st.nextElementSibling;rows.push([nm,v,p&&p.classList.contains('scope-note')?p.textContent:''])});const ps=[...cityCons.querySelectorAll('.scope-note')];srcNote=ps.length?ps[ps.length-1].textContent:''}
const order=['Drinking water supply','Non-billed water','Domestic use','Commercial and industrial','Municipal drinking water'];
rows.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
const net=$('<div class="netbox"><label class="nethead"><input type="checkbox" id="net-toggle"><b>Water in the network</b><span>hm³/yr</span></label><div class="netlist">'+rows.map(r=>'<div class="nrow"><div class="nr1"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>'+(r[2]?'<div class="nr2">'+r[2]+'</div>':'')+'</div>').join('')+'</div>'+(srcNote?'<p class="nsrc">'+srcNote+'</p>':'')+'</div>');
S[3].append(head('Water in the network'),net);
// the original layer ticks stay in the page (hidden) so the map logic is unchanged; the headline drives them
const hold=document.createElement('div');hold.id='hidden-layers';hold.hidden=true;hold.style.display='none';
hold.append(...NET.flatMap(layerNodes));
if(cityCons)hold.append(cityCons);
if(district)hold.append(district);
const nat=mini('Natural water in the city','5 layers');
nat.append(...['rain','mist','runoff','subrun','infiltration'].flatMap(layerNodes));
const gw=mini('Groundwater circulation','5 layers');
gw.append(...['leak','wells','munwell','metro','temporary'].flatMap(layerNodes));
if(gwNote)gw.append(gwNote);
S[3].append(gw);
// 4
S[4]=document.createElement('div');
addNodes(S[4],layerNodes('waste'));
S[4].append(head('Wastewater treatment plants <em>hm³/yr</em>'),facList('Wastewater treatment',{bars:true}));
// 5
S[5]=document.createElement('div');
const br=document.createElement('div');br.className='branch';
const rv=document.createElement('div');rv.append(head('To the rivers'));addNodes(rv,layerNodes('reuse'));rv.append(facList('Water regeneration',{bars:true}));
const sea=document.createElement('div');sea.className='sea';sea.append(head('To the sea'));addNodes(sea,layerNodes('discharge'));
const dis=mini('Registered discharge points',byKind('Registered discharge').length+'');dis.append(facList('Registered discharge',{value:()=>null}));sea.append(dis);
br.append(rv,sea);S[5].append(br);S[5].append(nat);

const STAGES=[
 [1,'Reservoirs & rivers','Basin scale','Where water is stored and diverted',byKind('Reservoir').length+' reservoirs · Ter and Llobregat basins'],
 [2,'Production & desalination plants','Regional scale','Where water becomes drinking water',byKind('Drinking water production').length+' treatment plants · '+byKind('Desalination').length+' desalination plants'],
 [3,'Into the city','City scale','Distribution, use and the city’s own water',byKind('Distribution').length+' distribution hubs · network and groundwater'],
 [4,'Wastewater treatment','Regional scale','Where used water is collected and cleaned',byKind('Wastewater treatment').length+' treatment plants · 108.8 hm³'],
 [5,'Back to nature','Basin & coast scale','Where treated water leaves the system','To rivers 26.9 · To the sea 174.0 hm³ · natural water'],
];
const host=document.getElementById('watergroups');
const wrap=document.createElement('div');wrap.id='scale-stages';
wrap.append($('<div class="sc-intro">Following the water, scale by scale</div>'));
const stEls=[];
function applyLayers(n){
  window.__waterView=n||1;
  const clr=document.getElementById('nowater');if(clr)clr.click();
  for(const k of (STAGE_LAYERS[n]||[])){const i=board.querySelector('input[data-key="'+k+'"]');if(i&&!i.checked){i.checked=true;i.dispatchEvent(new Event('change',{bubbles:true}))}}
}
for(const [n,t,sc,desc,sum] of STAGES){
  const st=$('<section class="stage" data-stage="'+n+'"><div class="rail"><div class="num">'+n+'</div>'+(n<5?'<div class="rline"></div>':'')+'</div><div class="sbody"><div class="shead" role="button" tabindex="0" aria-expanded="false"><div class="stitle">'+t+'</div><span class="stag">'+sc+'</span><span class="schev">⌄</span></div><div class="sdesc">'+desc+'</div><div class="ssum">'+sum+'</div><div class="sinner"><div class="sdet" hidden></div></div></div></section>');
  st.querySelector('.sinner').append(S[n]);
  const h=st.querySelector('.shead');
  const toggle=()=>{const open=!st.classList.contains('open');stEls.forEach(e=>{e.classList.remove('open');e.querySelector('.shead').setAttribute('aria-expanded','false');e.querySelector('.schev').textContent='⌄'});if(open){st.classList.add('open');h.setAttribute('aria-expanded','true');st.querySelector('.schev').textContent='⌃'}if(window.__pipeHold)window.__pipeHold(true);applyLayers(open?n:0);setScale(open?n:0)};
  h.onclick=toggle;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}};
  st._open=toggle;stEls.push(st);wrap.append(st);
}
host.textContent='';host.append(wrap);wrap.append(hold);
const netEl=document.getElementById('net-toggle'),inp=k=>board.querySelector('input[data-key="'+k+'"]');
let netBusy=false;function syncNet(){if(netBusy)return;const on=NET.filter(k=>inp(k)&&inp(k).checked).length;netEl.checked=on===NET.length;netEl.indeterminate=on>0&&on<NET.length}
netEl.addEventListener('change',()=>{const want=netEl.checked;netBusy=true;try{for(const k of NET){const i=inp(k);if(i&&i.checked!==want){i.checked=want;i.dispatchEvent(new Event('change',{bubbles:true}))}}}finally{netBusy=false}syncNet()});
board.addEventListener('change',syncNet);['allwater','nowater'].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>setTimeout(syncNet,0))});
// nothing selected at start: clear every layer, keep every stage closed
const clr=document.getElementById('nowater');if(clr)clr.click();
// leaving the stage view from the other view buttons closes the open stage
['territory-home','facility-overview','facility-city'].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>{stEls.forEach(e=>{e.classList.remove('open');e.querySelector('.shead').setAttribute('aria-expanded','false');e.querySelector('.schev').textContent='⌄'})})});

// ---- facility section → reference notes only (lists now live in the stages) ----
const fs=document.getElementById('facility-section');
if(fs){
  const fl=document.getElementById('facility-list');if(fl)fl.remove();
  const fd=document.getElementById('facility-detail');if(fd)fd.remove();
  fs.querySelector('summary').textContent='Map icons & facility sources';
  fs.id='about-section';
  // keep the visibility toggle reachable at top of the panel
  const vis=fs.querySelector('label');
  if(vis){const row=document.createElement('div');row.style.margin='8px 0 0';row.append(vis);host.before(row)}
  const p=fs.querySelector('p');if(p&&/Explore facility production/.test(p.textContent))p.textContent='Click a facility in any stage to see its source, volume and connections. Facility totals cover their full service areas; Barcelona-only allocations are not known unless shown separately.';
}
// move the sources section directly after the stages
if(fs)host.after(fs);

// ---- circular scale menu (top left) and information window (bottom left): both live in the left column, apart from the map ----
{
  const C=150,CY=124,R=62,pt=(i,k=0)=>{const a=(-90+72*i+k)*Math.PI/180;return[C+R*Math.cos(a),CY+R*Math.sin(a)]};
  const ring=document.createElement('div');ring.id='scale-ring';ring.setAttribute('role','group');ring.setAttribute('aria-label','Following the water, step by step');
  const arrows=[0,1,2,3,4].map(i=>{const[x,y]=pt(i,36),a=-90+72*i+36+90;return '<path class="rarr" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+a+')" d="M-4.5 -3.5L3.5 0L-4.5 3.5"/>'}).join('');
  const circ='M'+C+' '+(CY-R)+' A'+R+' '+R+' 0 0 1 '+C+' '+(CY+R)+' A'+R+' '+R+' 0 0 1 '+C+' '+(CY-R);
  const dots=[0,3,6].map(b=>'<circle class="rdot" r="2.8"><animateMotion dur="10s" begin="-'+b+'s" repeatCount="indefinite" path="'+circ+'"/></circle>').join('');
  const btns=STAGES.map((st,i)=>{const[x,y]=pt(i);return '<button type="button" class="rn rn'+i+'" data-i="'+i+'" style="left:'+(x/3).toFixed(2)+'%;top:'+(y/2.62).toFixed(2)+'%" aria-pressed="false"><i></i><span>'+st[1]+'</span></button>'}).join('');
  ring.innerHTML='<svg viewBox="0 0 300 262" aria-hidden="true"><circle class="rc" cx="'+C+'" cy="'+CY+'" r="'+R+'"/>'+arrows+dots+'</svg><div class="rmid"><b>Following the water</b><small id="rmid-sc">Choose a step</small></div>'+btns;
  board.prepend(ring);
  const info=document.createElement('div');info.id='scale-info';
  const detail=document.createElement('div');detail.id='scale-detail';detail.hidden=true;
  const intro=document.createElement('div');intro.id='scale-intro';
  const kids=[...board.children].filter(k=>k!==ring&&k!==info);
  const cut=kids.findIndex(k=>k.classList&&k.classList.contains('actions'));
  intro.append(...kids.slice(0,cut>0?cut:0));
  info.append(detail,intro,...kids.slice(cut>0?cut:0));
  board.append(info);
  const inners=stEls.map(e=>e.querySelector('.sinner'));
  let cur=0,curInner=null;
  const mid=ring.querySelector('#rmid-sc');
  function sync(){
    const n=stEls.findIndex(e=>e.classList.contains('open'))+1;if(n===cur)return;
    if(curInner&&cur)stEls[cur-1].querySelector('.sbody').append(curInner);
    cur=n;curInner=null;detail.textContent='';
    ring.querySelectorAll('.rn').forEach((b,i)=>{b.classList.toggle('on',i+1===n);b.setAttribute('aria-pressed',i+1===n?'true':'false')});
    board.classList.toggle('has-stage',!!n);
    if(n){const[,t,sc,desc]=STAGES[n-1];mid.textContent=sc;
      const hd=$('<div class="dh"><h3>'+t+'</h3><span class="stag">'+sc+'</span></div>');const ds=$('<p class="ddesc">'+desc+'</p>');
      curInner=inners[n-1];detail.append(hd,ds,curInner);detail.hidden=false}
    else{mid.textContent='Choose a step';detail.hidden=true}
    info.scrollTop=0;
    if(window.__layerFocus)window.__layerFocus(n);
  }
  const mo2=new MutationObserver(sync);stEls.forEach(e=>mo2.observe(e,{attributes:true,attributeFilter:['class']}));
  ring.addEventListener('click',e=>{const b=e.target.closest('.rn');if(!b)return;stEls[+b.dataset.i]._open()});
  sync();
}
}
// the layer list is created when the map finishes loading, so wait for it
const h0=document.getElementById('watergroups');let done=false;
const go=()=>{if(done||h0.querySelectorAll('input[data-key]').length<15)return;done=true;mo.disconnect();try{build()}catch(e){console.error('scale panel',e)}};
const mo=new MutationObserver(go);mo.observe(h0,{childList:true,subtree:true});go();
})();

}
