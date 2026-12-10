import { facilityData } from '../data/loader.js?v=20261210v';
// Barcelona landscape section: distribution tanks by position (distance from the sea) and height (cota, m above sea level).
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tanks=facilityData.filter(f=>f.kind==='Distribution reservoir'&&f.coordinates).map(f=>{const m=/cota\s*(\d+)/i.exec(f.name);return{f,name:f.name,h:m?+m[1]:null,cap:f.storage_capacity_m3||null,alta:/ATL/.test(f.network||'')||/Xarxa en Alta|ATL/.test(f.location_source_note||'')||false}});
// the CSV network column is not in the facility JSON: use the known high-network (ATL) complexes
const ATL=new Set(['Fontsanta Cota 55','Trinitat Cota 70','Trinitat Cota 100','Trinitat Cota 200','Masquefa reservoir','Cota 250 reservoirs']);
tanks.forEach(t=>t.alta=ATL.has(t.name));
// section axis: sea (SE) → Collserola (NW), bearing 320°, origin on the Barcelona waterfront
const O=[2.19,41.375],ux=-0.643,uy=0.766;
tanks.forEach(t=>{const dx=(t.f.coordinates[0]-O[0])*83.5,dy=(t.f.coordinates[1]-O[1])*111.2;t.d=Math.max(0,dx*ux+dy*uy)});
const placed=tanks.filter(t=>t.h!=null).sort((a,b)=>a.d-b.d),unknown=tanks.filter(t=>t.h==null).sort((a,b)=>a.name.localeCompare(b.name));
const W=900,H=330,L=54,R=24,T=26,B=58,HMAX=320,BREAK=8.5,FAR=Math.max(...placed.map(t=>t.d));
const xs=d=>d<=BREAK?L+(d/BREAK)*(W-L-R)*.8:L+(W-L-R)*.8+(W-L-R)*.2*Math.min(1,(d-BREAK)/(FAR-BREAK||1))*.9+10;
const ys=h=>H-B-(h/HMAX)*(H-B-T);
const tw=c=>c?Math.round(14+16*Math.sqrt(c/116000)):14;
const lay=placed.map(t=>({t,tx:xs(t.d),x:xs(t.d)}));
for(let i=1;i<lay.length;i++)lay[i].x=Math.max(lay[i].x,lay[i-1].x+50);
lay[lay.length-1].x=Math.min(lay[lay.length-1].x,W-R-34);
for(let i=lay.length-2;i>=0;i--)lay[i].x=Math.min(lay[i].x,lay[i+1].x-50);
const grid=[0,50,100,150,200,250,300].map(h=>`<line x1="${L}" x2="${W-R}" y1="${ys(h)}" y2="${ys(h)}" class="ls-g"/><text x="${L-8}" y="${ys(h)+3.5}" text-anchor="end" class="ls-a">${h}</text>`).join('');
const kmT=[0,2,4,6,8].map(k=>`<line x1="${xs(k)}" x2="${xs(k)}" y1="${H-B}" y2="${H-B+5}" class="ls-t"/><text x="${xs(k)}" y="${H-B+18}" text-anchor="middle" class="ls-a">${k}</text>`).join('')+`<text x="${xs(FAR)}" y="${H-B+18}" text-anchor="middle" class="ls-a">${Math.round(FAR)}</text><line x1="${xs(FAR)}" x2="${xs(FAR)}" y1="${H-B}" y2="${H-B+5}" class="ls-t"/>`;
const sea=`<path class="ls-sea" d="M${L-34} ${H-B+1} q6 -5 12 0 t12 0 t12 0 t12 0"/>`;
const stems=lay.map(({t,x,tx})=>`<line class="ls-stem" x1="${tx}" x2="${x}" y1="${H-B}" y2="${ys(t.h)}"/><circle cx="${tx}" cy="${H-B}" r="2.4" class="ls-dot ${t.alta?'alta':''}"/>`).join('');
const glyph=lay.map(({t,x})=>{const w=tw(t.cap),y=ys(t.h);return`<g class="ls-tank ${t.alta?'alta':''}" tabindex="0" role="button" data-n="${esc(t.name)}" aria-label="${esc(t.name)}, ${t.h} m"><rect x="${x-w/2}" y="${y-10}" width="${w}" height="10" rx="2"/><path d="M${x-w/2+2} ${y-5.5} q${w/8} -2.4 ${w/4} 0 t${w/4} 0 t${w/4} 0" class="ls-w"/><text x="${x}" y="${y-15}" text-anchor="middle" class="ls-n">${esc(t.name.replace(/ Cota.*/,'').replace(' reservoirs','').replace(' reservoir',''))}</text><text x="${x}" y="${y-26}" text-anchor="middle" class="ls-h">${t.h} m</text></g>`}).join('');
const unk=unknown.map((t,i)=>{const x=L+14+(i%2)*104,y=T+14+Math.floor(i/2)*20;return`<g class="ls-tank unk" tabindex="0" role="button" data-n="${esc(t.name)}"><rect x="${x}" y="${y}" width="14" height="10" rx="2"/><text x="${x+20}" y="${y+9}" class="ls-n" text-anchor="start">${esc(t.name.replace(' reservoir','').replace('Santa Maria de ','S. M. '))}</text></g>`}).join('');
const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Section from the sea to Collserola with distribution tank heights">${grid}${sea}<line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" class="ls-base"/>${kmT}<text x="${W/2}" y="${H-12}" text-anchor="middle" class="ls-a">distance from the sea along the section (km, bearing 320°)</text><text transform="translate(14 ${(H-B+T)/2}) rotate(-90)" text-anchor="middle" class="ls-a">tank height · m above sea level</text><text x="${xs(BREAK)+6}" y="${H-B-5}" class="ls-a">//</text>${stems}${glyph}<text x="${L+14}" y="${T+4}" class="ls-a" text-anchor="start">height not recorded (not placed)</text>${unk}</svg>`;
const el=document.createElement('section');el.id='landscape';el.hidden=true;
el.innerHTML=`<header><b>Barcelona landscape section</b><span>Distribution tanks · position and height</span><button type="button" class="ls-x" aria-label="Close">×</button></header><div class="ls-body">${svg}</div><div class="ls-leg"><i class="alta"></i>High network (ATL)<i></i>Local network (Aigües de Barcelona)<em>Tank width ∝ storage capacity · hover or click a tank</em></div><p class="ls-note">Height is the pressure level (cota) in each tank’s name, in metres above sea level. Position is each tank’s recorded map coordinate projected onto a sea → Collserola line; the axis is compressed beyond 8.5 km. Terrain is not drawn: no elevation model is attached. Tanks without a cota in their name are listed, not placed.</p><div class="ls-tip" hidden></div>`;
document.body.append(el);
const btn=document.createElement('button');btn.type='button';btn.id='landscape-toggle';btn.textContent='Tank elevations';btn.setAttribute('aria-expanded','false');document.body.append(btn);
const tip=el.querySelector('.ls-tip'),byName=new Map(tanks.map(t=>[t.name,t]));
const show=(g,fly)=>{const t=byName.get(g.dataset.n);if(!t)return;const f=t.f;
 tip.innerHTML='<b>'+esc(t.name)+'</b><br>'+(t.h!=null?t.h+' m cota':'height not recorded')+(t.cap?' · '+t.cap.toLocaleString('en')+' m³':' · capacity not recorded')+'<br><small>'+esc(f.role||'')+'</small>';
 const r=g.getBoundingClientRect(),p=el.getBoundingClientRect();tip.hidden=false;tip.style.left=Math.min(Math.max(8,r.left-p.left-60),p.width-230)+'px';tip.style.top=(r.top-p.top-tip.offsetHeight-8)+'px';
 if(fly&&window.__flyToCoord)window.__flyToCoord(f.coordinates)};
el.addEventListener('mouseover',e=>{const g=e.target.closest('.ls-tank');if(g)show(g,false)});
el.addEventListener('mouseleave',()=>{tip.hidden=true});
el.addEventListener('click',e=>{const g=e.target.closest('.ls-tank');if(g)show(g,true);else if(e.target.closest('.ls-x'))toggle(false)});
el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.ls-tank')){e.preventDefault();show(e.target.closest('.ls-tank'),true)}});
function toggle(v){const on=v==null?el.hidden:v;el.hidden=!on;btn.setAttribute('aria-expanded',on?'true':'false');btn.classList.toggle('on',on);if(!on)tip.hidden=true}
btn.onclick=()=>toggle();
