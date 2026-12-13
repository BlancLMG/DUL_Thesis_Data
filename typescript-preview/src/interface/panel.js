// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { facilityData, waterConnectionData, connectionRoutes, city, districts } from '../data/loader.js?v=7e5eb33ef0';
import { byId, maybeId, qs } from '../dom.js?v=7e5eb33ef0';
import { cameraState, fitCurrentView, baseFitCurrentView, CITY_BOUNDS, CITY_FIT_BOUNDS, TERRITORY_BOUNDS, FIT_PAD, TERRITORY_PAD } from '../map/camera.js?v=7e5eb33ef0';
import { facilityIcon, facilityPopup, studyClass, studyIncluded } from '../facilities/markers.js?v=7e5eb33ef0';
import { flowColor, annualThroughput, facilityDisplayColor } from '../water/flow-color.js?v=7e5eb33ef0';
export function installScalePanel() {
    (() => {
        // ---- scale -> camera: each stage frames the area its facilities occupy, reached by an animated zoom ----
        let lastMap = null, animNext = false, animTok = 0;
        const isBulk = (f) => f.name === 'Fontsanta' || f.name === 'Trinitat' || (f.network || '').startsWith('ATL');
        const isLocal = (f) => (f.network || '').startsWith('Aigües de Barcelona');
        const stageMatch = (n, f) => n === 2 ? ['Drinking water production', 'Desalination'].includes(f.kind) : n === 3 ? isBulk(f) || isLocal(f) : n === 4 ? f.kind === 'Wastewater treatment' : n === 5 ? ['Water regeneration', 'Registered discharge', 'Wastewater treatment'].includes(f.kind) : false;
        const ENGINE_STAGE = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
        const _fit = baseFitCurrentView;
        function stageBounds(n) {
            const pts = [...CITY_BOUNDS];
            for (const f of facilityData)
                if (stageMatch(n, f) && f.coordinates)
                    pts.push(f.coordinates);
            return [[Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1]))], [Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))]];
        }
        const Z0 = { left: 0, right: 0, top: 0, bottom: 0 };
        function viewTarget(map, view) {
            let b, pad, cap = Infinity;
            if (view === 'city') {
                b = CITY_FIT_BOUNDS;
                pad = FIT_PAD();
            }
            else if (view === 'territory') {
                b = TERRITORY_BOUNDS;
                pad = TERRITORY_PAD();
                cap = 8.5;
            }
            else {
                b = stageBounds(+view.slice(6));
                pad = TERRITORY_PAD();
                cap = 11;
            }
            map.jumpTo({ padding: Z0 });
            const cam = map.cameraForBounds(b, { padding: pad, bearing: 0 });
            return cam && cam.zoom !== undefined && Number.isFinite(cam.zoom) ? { center: cam.center, zoom: Math.min(cam.zoom, cap) } : null;
        }
        // the street/pipe overlay canvases are drawn for one fixed frame, so they fade out while the camera moves
        function overlays(on) { for (const id of ['flowlayer', 'flowfx']) {
            const e = maybeId(id);
            if (e) {
                e.style.transition = 'opacity .35s';
                e.style.opacity = on ? '1' : '0';
            }
        } }
        function flyTo(map, t) {
            const c = map.getCenter(), dz = Math.abs(map.getZoom() - t.zoom), dd = Math.hypot(c.lng - t.center.lng, c.lat - t.center.lat);
            const release = () => Promise.resolve(window.__flowRefit && window.__flowRefit()).then(() => { if (window.__pipeHold)
                window.__pipeHold(false); });
            const finish = () => release().then(() => { if (t.cb)
                t.cb(); });
            if (dz < .02 && dd < 1e-4) {
                finish();
                return;
            }
            const my = ++animTok;
            overlays(false);
            const done = () => { if (my !== animTok)
                return; overlays(true); finish(); };
            setTimeout(() => { if (my === animTok)
                done(); }, 5200);
            map.once('moveend', done);
            map.flyTo({ center: t.center, zoom: t.zoom, bearing: 0, pitch: 0, duration: 2200, curve: 1.6, essential: true });
        }
        window.__cityZoom = () => { if (!lastMap)
            return null; const t = viewTarget(lastMap, 'city'); return t ? t.zoom : null; };
        window.__goCity = () => { if (!lastMap)
            return false; cameraState.view = 'city'; animNext = true; fitCurrentView(lastMap); return true; };
        window.__zoomTo = (c, z, cb) => { if (lastMap) {
            chipView = null;
            syncChips();
            flyTo(lastMap, { center: { lng: c[0], lat: c[1] }, zoom: z, cb });
        } };
        let chipView = null;
        window.__isCityView = () => chipView === 'city';
        // scales 2, 3 and 4 (production/desalination, city, wastewater): every facility in view is shown as a small icon, never as a cluster counter
        window.__isSpreadView = () => { const v = cameraState.view; return ['stage:2', 'stage:3', 'stage:4', 'stage:5', 'city'].includes(v); };
        const CHIPS = [['basin', 'Basin', 'Basin scale · reservoirs and the river basins', 'territory'], ['regional', 'Regional', 'Regional scale · production and desalination plants', 'stage:2'], ['coast', 'Coast', 'Coast scale · wastewater treatment, regeneration and discharge', 'stage:5'], ['city', 'City', 'City scale · Barcelona and its districts', 'city']];
        const chipBox = document.createElement('div');
        chipBox.id = 'scale-chips';
        chipBox.setAttribute('role', 'group');
        chipBox.setAttribute('aria-label', 'Map scale');
        chipBox.innerHTML = '<span class="sc-lbl">Scale</span>' + CHIPS.map(c => '<button type="button" data-chip="' + c[0] + '" title="' + c[2] + '" aria-pressed="false">' + c[1] + '</button>').join('');
        document.body.append(chipBox);
        function syncChips() { chipBox.querySelectorAll('button').forEach(b => { const on = b.dataset.chip === chipView; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
        chipBox.addEventListener('click', e => { const b = e.target.closest('button[data-chip]'); if (!b || !lastMap)
            return; const c = CHIPS.find(x => x[0] === b.dataset.chip); if (!c)
            return; cameraState.view = c[3]; animNext = true; fitCurrentView(lastMap); });
        function viewToChip(v) { return v === 'territory' ? 'basin' : v === 'stage:2' ? 'regional' : (v === 'stage:4' || v === 'stage:5') ? 'coast' : v === 'city' ? 'city' : v === 'stage:3' ? 'regional' : null; }
        cameraState.override = (map) => {
            lastMap = map;
            const v = typeof cameraState.view === 'string' ? cameraState.view : 'territory';
            chipView = viewToChip(v);
            syncChips();
            window.__waterView = v === 'territory' ? 1 : v === 'city' ? 3 : v.startsWith('stage:') ? (ENGINE_STAGE[+v.slice(6)] || 1) : 1;
            if (window.__waterViewChanged)
                window.__waterViewChanged();
            if (animNext) {
                animNext = false;
                const t = viewTarget(map, v);
                if (t) {
                    flyTo(map, t);
                    return;
                }
            }
            if (v.startsWith('stage:')) {
                const t = viewTarget(map, v);
                if (t)
                    map.jumpTo({ center: t.center, zoom: t.zoom, bearing: 0, pitch: 0, padding: Z0 });
                return;
            }
            _fit(map);
        };
        function setScale(n) {
            cameraState.view = (n === 0 || n === 1) ? 'territory' : ('stage:' + n);
            if (lastMap) {
                animNext = true;
                fitCurrentView(lastMap);
            }
            else if (window.__pipeHold)
                window.__pipeHold(false);
        }
        // the three view buttons also zoom smoothly instead of jumping
        ['territory-home', 'facility-overview', 'facility-city'].forEach(id => { const b = maybeId(id); if (b)
            b.addEventListener('click', () => { animNext = true; }, true); });
        const STAGE_LAYERS = { 1: ['surface', 'wellSupply'], 2: ['surface', 'wellSupply', 'desal', 'supply'], 3: ['supply', 'surface', 'wellSupply', 'domestic', 'loss', 'leak'], 4: ['waste'], 5: ['reuse', 'discharge'] };
        function build() {
            const board = byId('waterboard');
            const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
            const labelOf = (k) => { const i = board.querySelector('input[data-key="' + k + '"]'); return i ? i.closest('label') : null; };
            // layer label + its item definition (if any), moved as a unit
            function layerNodes(k) { const l = labelOf(k); if (!l)
                return []; const out = [l]; const n = l.nextElementSibling; if (n && n.classList.contains('item-definition'))
                out.push(n); return out; }
            const FD = (typeof facilityData !== 'undefined') ? facilityData : [];
            const byKind = (k) => FD.filter(f => f.kind === k);
            const fmt = (v) => (+v).toLocaleString('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
            const KCOL = {};
            function facList(kind, opt = {}) {
                const items = byKind(kind), wrap = document.createElement('div');
                const key = opt.value || ((f) => f.volume_hm3);
                const mx = Math.max(...items.map(f => +key(f) || 0), 0) || 1;
                for (const f of items) {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'fac';
                    const v = key(f);
                    const val = v != null ? (opt.fmt ? opt.fmt(v) : fmt(v)) : '';
                    let icon = '';
                    try {
                        icon = facilityIcon(f, facilityDisplayColor(f));
                    }
                    catch (e) { }
                    b.innerHTML = '<div class="fr"><span class="fi">' + icon + '</span><span class="fn"></span>' + (val ? '<span class="fv">' + val + '</span>' : '') + '</div>' + ((opt.bars && v != null) ? '<div class="fb"><i style="width:' + Math.max(2, 100 * (+v) / mx).toFixed(1) + '%;background:' + facilityDisplayColor(f) + '"></i></div>' : '');
                    qs(b, '.fn').textContent = f.name + (f.coordinates ? '' : ' · location pending');
                    const svg = b.querySelector('.fi svg');
                    if (svg) {
                        svg.setAttribute('width', '18');
                        svg.setAttribute('height', '18');
                    }
                    b.onclick = () => { const d = qs(b.closest('.sinner'), '.sdet'); d.hidden = false; d.innerHTML = facilityPopup(f); };
                    wrap.append(b);
                }
                return wrap;
            }
            const head = (t) => $('<div class="shd">' + t + '</div>');
            const mini = (t, sub) => $('<details class="mini"><summary>' + t + (sub ? '<em>' + sub + '</em>' : '') + '</summary></details>');
            function addNodes(parent, nodes) { for (const n of nodes)
                if (n)
                    parent.append(n); }
            const capFmt = (v) => fmt(v) + ' <small>hm³ cap.</small>';
            // ---- collect pieces that already exist in the page ----
            const district = maybeId('district-section');
            const cityCons = board.querySelector('.city-consumption');
            const scopeNotes = [...board.querySelectorAll('#watergroups .scope-note')];
            const supplyNote = scopeNotes.find(p => /Surface supply, desalination/.test(p.textContent));
            const gwNote = scopeNotes.find(p => /Groundwater supply refers/.test(p.textContent));
            // ---- seven-stage informational water cycle ----
            const S = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [i + 1, document.createElement('div')]));
            const note = (t) => { const p = document.createElement('p'); p.className = 'scope-note cycle-note'; p.textContent = t; return p; };
            const number = (v, d = 0) => v == null ? 'Unknown' : Number(v).toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
            const annualLabel = (f) => { const a = f.adopted_research_20261210; if (a?.volume_range_hm3)
                return '≈ ' + a.volume_range_hm3.join('–'); return (a?.volume_basis ? '≈ ' : '') + number(f.volume_hm3, 2); };
            function dataTable(headers, records) {
                const wrap = document.createElement('div');
                wrap.className = 'cycle-table-wrap';
                const table = document.createElement('table');
                table.className = 'cycle-table';
                const tr = table.createTHead().insertRow();
                headers.forEach((t) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = t; tr.append(th); });
                const body = table.createTBody();
                for (const record of records) {
                    const row = body.insertRow();
                    record.cells.forEach((v, i) => { const td = row.insertCell(); if (i === 0 && record.f) {
                        const b = document.createElement('button');
                        b.type = 'button';
                        b.className = 'cycle-fac';
                        b.textContent = v;
                        b.title = 'Show facility details';
                        b.onclick = () => { const detail = qs(b.closest('.sinner'), '.sdet'); detail.hidden = false; detail.innerHTML = facilityPopup(record.f); detail.scrollIntoView({ block: 'nearest' }); };
                        td.append(b);
                    }
                    else
                        td.textContent = v; });
                }
                wrap.append(table);
                return wrap;
            }
            const table = (headers, items, fn) => { const wrap = document.createElement('div'); const yes = items.filter(studyIncluded), other = items.filter(f => !studyIncluded(f)); const make = (rs) => dataTable([...headers, 'Evidence year'], rs.map(f => ({ f, cells: [...fn(f).map(v => v), studyClass(f)] }))); if (yes.length)
                wrap.append(make(yes)); if (other.length) {
                const d = document.createElement('details');
                d.className = 'study-context';
                const s = document.createElement('summary');
                s.textContent = 'Reference only — not confirmed for 2025 (' + other.length + ')';
                d.append(s, make(other));
                wrap.append(d);
            } return wrap; };
            const simple = (headers, rows) => dataTable(headers, rows.map(cells => ({ cells })));
            const ordered = (names) => names.map(n => FD.find(f => f.name === n)).filter((f) => !!f);
            const basins = (f) => /Sau|Susqueda|Pasteral/.test(f.name) ? 'Ter' : /Baells/.test(f.name) ? 'Llobregat' : 'Cardener';
            S[1].append(head('Surface water reservoirs'), table(['Facility', 'Basin', 'Storage capacity (hm³)', '2025 annual throughput (hm³/year)'], byKind('Reservoir'), f => [f.name, basins(f), f.name === 'Pantà del Pasteral' ? '1.4–2' : number(f.reservoir_capacity_hm3, 2), f.name === 'Pantà de la Llosa del Cavall' ? '≈47.87 (reported subtotal)' : 'Unknown']), head('Other natural resources'), simple(['Resource', 'Type'], [['Ter', 'River'], ['Llobregat', 'River'], ['Cardener', 'River'], ['Besòs', 'River'], ['Tordera', 'River'], ['Mediterranean Sea', 'Seawater for desalination'], ['Pla de Barcelona', 'Aquifer system'], ['Llobregat Delta', 'Aquifer system'], ['Besòs basin', 'Groundwater resources']]), note('Individual groundwater abstraction wells remain incompletely identified. This stage ends where raw water enters a production facility.'));
            addNodes(S[1], layerNodes('surface'));
            if (supplyNote)
                S[1].append(supplyNote);
            const production = ordered(['Sant Joan Despí', 'Ter — Cardedeu', 'Llobregat — Abrera', 'Llobregat desalination', 'Tordera desalination', 'ETAP Estrella', 'Besòs drinking water plant', 'La Llagosta', 'ETAP Cardener — Navès']);
            const prodLabels = { 'Sant Joan Despí': 'ETAP Sant Joan Despí', 'Ter — Cardedeu': 'ETAP Ter — Cardedeu', 'Llobregat — Abrera': 'ETAP Llobregat — Abrera', 'Llobregat desalination': 'ITAM Llobregat', 'Tordera desalination': 'ITAM Tordera', 'Besòs drinking water plant': 'ETAP Besòs', 'La Llagosta': 'ETAP La Llagosta' };
            const resource = (f) => f.kind === 'Desalination' ? 'Mediterranean Sea' : f.name === 'Sant Joan Despí' ? 'Llobregat and groundwater' : f.name === 'Ter — Cardedeu' ? 'Ter' : f.name === 'Llobregat — Abrera' ? 'Llobregat' : f.name.includes('Cardener') ? 'Cardener' : 'Groundwater';
            S[2].append(note("ETAP: Estació de Tractament d’Aigua Potable. ITAM: Instal·lació de Tractament d’Aigua Marina."), table(['Facility', 'Principal resource', '2025 hm³'], production, f => [prodLabels[f.name] || f.name, resource(f), annualLabel(f)]), note('Production volumes cover the facilities’ full service areas, not necessarily Barcelona municipality. Cardener is retained as regional context; no direct Barcelona supply is reported. Grey Estrella is pending identity/commissioning review.'));
            addNodes(S[2], [...layerNodes('wellSupply'), ...layerNodes('desal')]);
            const bulk = ordered(['Fontsanta', 'Trinitat', 'Fontsanta Cota 55', 'Trinitat Cota 70', 'Trinitat Cota 100', 'Trinitat Cota 200', 'Masquefa reservoir', 'Cota 250 reservoirs', 'Sant Quirze pumping station']);
            const local = ordered(['Relleu Cota 54', 'Esplugues Cota 100', 'Central Cornellà Cota 10', 'Montjuïc Cota 70', 'Finestrelles Cota 130', 'Finestrelles Cota 200', 'Sant Pere Màrtir Cota 300', 'Montcada reservoir', 'Santa Maria de Montcada reservoir', 'Cerdanyola reservoir', 'Besòs pumping station']);
            const recent = new Set(['Masquefa reservoir', 'Cota 250 reservoirs', 'Sant Quirze pumping station', ...local.slice(3).map(f => f.name)]);
            const status = (f) => studyIncluded(f) ? '2025 reference' : 'Context only';
            const bulkRole = (f) => f.name === 'Fontsanta' || f.name === 'Trinitat' ? 'Strategic hub' : f.name === 'Masquefa reservoir' ? 'Regional regulation' : f.name === 'Cota 250 reservoirs' ? 'Regional storage' : f.name.includes('pumping') ? 'Pumping station' : 'Bulk storage';
            S[3].append(note('The Masquefa 4,000 m³ expansion is not included in 2025 capacity; commissioning unconfirmed. Trinitat C130 is a provisional logical tier, not a verified separate facility.'), table(['Facility', 'Function', 'Inventory'], bulk, f => [f.name, bulkRole(f), status(f)]), note('Additional infrastructure: Collserola water tunnel, Ter–Llobregat arterial network and Abrera–Fontsanta connection.'), head('Known storage capacities'), table(['Facility', 'Storage capacity (m³)'], ordered(['Fontsanta Cota 55', 'Trinitat Cota 100', 'Trinitat Cota 70', 'Trinitat Cota 200', 'Masquefa reservoir', 'Cota 250 reservoirs']), f => [f.name, number(f.storage_capacity_m3) + (recent.has(f.name) ? ' †' : '')]), note('Storage capacity, not annual throughput. † User-supplied capacity, unverified. Fontsanta and Cota 55 overlap: do not count twice. Shared complex anchors do not establish individual tank positions.'));
            const designation = (f) => f.name.match(/Cota \d+/)?.[0] || (f.name.includes('pumping') ? 'Pumping' : 'Unverified');
            S[4].append(note('The historic Besòs pumping station is excluded from the 2025 map. The proposed contemporary identity remains unresolved.'), table(['Facility', 'Designation', 'Storage capacity (m³)', 'Inventory'], local, f => [f.name, designation(f), f.name.includes('pumping') ? '—' : number(f.storage_capacity_m3) + (f.name.includes('Sant Pere') ? ' †' : ''), status(f)]), note('† User-supplied storage capacity, unverified. Bulk/local classification is provisional; some assets serve both functions.'), head('Why different elevations exist'));
            const section = $('<figure class="cycle-section"><svg viewBox="0 0 300 130" role="img" aria-label="Conceptual section showing increasing nominal elevations from the coast to the hills"><path d="M8 112H58L92 98 133 77 176 52 230 20 292 8V112Z" fill="#eef5f9"/><path d="M8 112H58L92 98 133 77 176 52 230 20 292 8" stroke="#7993a5" stroke-width="1.5" fill="none"/><g stroke="#3b7dc2" fill="#fff" stroke-width="1.5"><rect x="30" y="95" width="18" height="10" rx="2"/><rect x="83" y="79" width="18" height="10" rx="2"/><rect x="127" y="58" width="18" height="10" rx="2"/><rect x="180" y="34" width="18" height="10" rx="2"/><rect x="237" y="12" width="18" height="10" rx="2"/></g><g fill="#315a7d" font-size="9" font-family="Arial"><text x="23" y="91">10</text><text x="77" y="75">54–70</text><text x="112" y="54">100–130</text><text x="176" y="30">200</text><text x="259" y="20">300</text><text x="8" y="125">Coast</text><text x="265" y="125">Hills</text></g></svg><figcaption>Conceptual section · nominal cota levels (m), not surveyed infrastructure or pipe alignments.</figcaption></figure>');
            S[4].append(section, note('Different elevation levels, pumps and reservoirs allow the network to serve coastal and hillside neighbourhoods at suitable pressures. This connects infrastructure directly to the section of the city.'));
            const NET = ['supply', 'loss', 'domestic'];
            const lblText = (k) => { const l = labelOf(k); if (!l)
                return ['', '']; const sp = l.querySelector('span'); return [(l.textContent ?? '').replace(sp ? sp.textContent ?? '' : '', '').trim(), sp ? (sp.textContent ?? '').replace(' hm³/yr', '').trim() : '']; };
            const defOf = (k) => { const l = labelOf(k), n = l && l.nextElementSibling; return n && n.classList.contains('item-definition') ? n.textContent ?? '' : ''; };
            const rows = [];
            for (const k of NET) {
                const [n, v] = lblText(k);
                rows.push([n, v, defOf(k)]);
            }
            let srcNote = '';
            if (cityCons) {
                [...cityCons.querySelectorAll('.city-stat')].forEach(st => { const nm = qs(st, 'span').textContent ?? '', v = (qs(st, 'b').textContent ?? '').replace(' hm³/yr', ''); const p = st.nextElementSibling; rows.push([nm, v, p && p.classList.contains('scope-note') ? p.textContent ?? '' : '']); });
                const ps = [...cityCons.querySelectorAll('.scope-note')];
                srcNote = ps.length ? ps[ps.length - 1].textContent ?? '' : '';
            }
            const net = $('<div class="netbox"><label class="nethead"><input type="checkbox" id="net-toggle"><b>Water in the network</b><span>hm³/yr</span></label><div class="netlist">' + rows.map(r => '<div class="nrow"><div class="nr1"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>' + (r[2] ? '<div class="nr2">' + r[2] + '</div>' : '') + '</div>').join('') + '</div>' + (srcNote ? '<p class="nsrc">' + srcNote + '</p>' : '') + '</div>');
            S[5].append(note('Unlike the preceding stages, consumption is distributed across thousands of buildings and everyday activities.'), head('City-wide water consumption'), net);
            const hold = document.createElement('div');
            hold.id = 'hidden-layers';
            hold.hidden = true;
            hold.style.display = 'none';
            hold.append(...NET.flatMap(layerNodes));
            if (cityCons)
                hold.append(cityCons);
            if (district)
                S[5].append(district);
            const nat = mini('Natural water in the city', '5 layers');
            nat.append(...['rain', 'mist', 'runoff', 'subrun', 'infiltration'].flatMap(layerNodes));
            const gw = mini('Groundwater circulation', '2025 + historical context');
            gw.append(...['leak', 'wells', 'munwell', 'temporary'].flatMap(layerNodes));
            const oldMetro = mini('2024 reference — excluded from 2025 totals', '');
            oldMetro.classList.add('study-context');
            oldMetro.append(note('Metro groundwater extraction: 5.9 hm³/year (2024). Actual 2025 value unavailable.'));
            hold.append(...layerNodes('metro'));
            gw.append(oldMetro);
            if (gwNote)
                gw.append(gwNote);
            S[5].append(gw);
            addNodes(S[6], layerNodes('waste'));
            S[6].append(head('Wastewater treatment plants'), table(['Facility', '2025 hm³'], byKind('Wastewater treatment'), f => [f.name, annualLabel(f)]), note('Facility treatment volumes cover their service areas, including water from outside Barcelona municipality.'));
            const br = document.createElement('div');
            br.className = 'branch';
            const rv = document.createElement('div');
            rv.append(head('Regeneration and environmental return'));
            addNodes(rv, layerNodes('reuse'));
            rv.append(table(['Facility', '2025 hm³'], byKind('Water regeneration'), f => [f.name, annualLabel(f)]));
            const sea = document.createElement('div');
            sea.className = 'sea';
            sea.append(head('Marine discharge'));
            addNodes(sea, layerNodes('discharge'));
            const dis = mini('2026 discharge register · reference only', byKind('Registered discharge').length + '');
            dis.classList.add('study-context');
            dis.append(note('Five points have user-reported 2025 activity; specific permits and conflicting receiving-water assignments require verification. All ten remain reference records until point-level status is established.'), table(['Facility'], byKind('Registered discharge'), f => [f.name]));
            sea.append(dis);
            br.append(rv, sea);
            const future = mini('Future / unverified infrastructure — excluded', '');
            future.classList.add('study-context');
            future.append(note('ERA Montcada: reported 2028–2033 recharge and municipal/industrial reuse expansion. ERA Besòs: 2025 operational status unconfirmed. No future volume included.'));
            S[7].append(br, future, note('Registered discharge locations are authorisations, not evidence of actual discharge volumes. Regenerated water may be reused or returned to the environment.'), nat);
            // Retain the original three distribution/consumption information sections as distinct subsections.
            const merged = document.createElement('div');
            merged.append(head('Bulk distribution'), S[3], head('Local distribution'), S[4], head('Consumption'), S[5]);
            const displaySections = { 1: S[1], 2: S[2], 3: merged, 4: S[6], 5: S[7] };
            const STAGES = [
                [1, 'Natural water resources', 'Basin scale', "Untreated water is collected, stored and transported from rivers, reservoirs, aquifers and the sea to treatment intakes. Routes show raw-water movement before treatment.", 'Reservoirs, rivers, groundwater and sea'],
                [2, 'Production & desalination', 'Regional scale', "Drinking water treatment and desalination plants transform raw water into drinking water. Routes show treated water leaving production facilities for the distribution system.", production.length + ' identified production facilities'],
                [3, 'Distribution and consumption', 'Regional to city scale', "Treated water travels through regional arterial mains, large reservoirs, pumping stations and tunnels, then through local reservoirs and pressure zones to homes, businesses, industry and municipal services. Routes show distribution transfers; consumption and water losses are described without implying a mapped street-by-street network.", 'Bulk transfer, local pressure zones and urban demand'],
                [4, 'Wastewater treatment', 'Regional scale', "Sewers and wastewater collectors carry used water from urban catchments to wastewater treatment plants (EDARs) for cleaning.", byKind('Wastewater treatment').length + ' treatment plants'],
                [5, 'Regeneration & discharge', 'Basin & coast scale', "Treated wastewater is sent to regeneration plants (ERAs), reused, or discharged to rivers and the sea. Routes show the return or reuse of treated water.", 'Reuse, environmental return and marine discharge']
            ];
            const ICONS = ['<path d="M3 6c3-4 5 4 9 0s6 4 9 0M3 12c3-4 5 4 9 0s6 4 9 0M3 18c3-4 5 4 9 0s6 4 9 0"/>', '<path d="M3 21V4h4v11l6-5v5l8-5v11H3Z M7 18h1m4 0h1m4 0h1"/>', '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M12 8v5H5v3m7-3h7v3"/>', '<circle cx="5" cy="19" r="3"/><circle cx="19" cy="5" r="3"/><path d="M5 16V4m3 15c7 0 11-4 11-11"/>', '<path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-8h4v8"/>', '<path d="M3 4h18v4l-7 8v5l-4-2v-3L3 8Z"/>', '<path d="m10 3 3-1 3 5M13 2l-5 8M21 13l1 5-6 1M22 18h-9M4 20l-3-4 4-5M1 16l5 8"/>'];
            const host = byId('watergroups');
            const wrap = document.createElement('div');
            wrap.id = 'scale-stages';
            wrap.append($('<div class="sc-intro">Following the water · five stages</div>'));
            const stEls = [];
            function applyLayers(n) {
                window.__cycleStep = n;
                window.dispatchEvent(new CustomEvent('cycle-step', { detail: n }));
                window.__waterView = ENGINE_STAGE[n] || 1;
                const clr = maybeId('nowater');
                if (clr)
                    clr.click();
                for (const k of (STAGE_LAYERS[n] || [])) {
                    const i = board.querySelector('input[data-key="' + k + '"]');
                    if (i && !i.checked) {
                        i.checked = true;
                        i.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }
            }
            for (const [n, t, sc, desc, sum] of STAGES) {
                const st = $('<section class="stage cycle-stage" data-stage="' + n + '"><button type="button" class="shead cycle-head" aria-expanded="false"><span class="cycle-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[[0, 1, 2, 5, 6][n - 1]] + '</svg></span><span class="cycle-label"><span class="stitle">' + n + '. ' + t + '</span><span class="cycle-summary">' + sum + '</span></span><span class="schev">⌄</span></button><div class="sbody"><div class="sinner"><p class="cycle-description">' + desc + '</p><div class="sdet" hidden></div></div></div></section>');
                qs(st, '.sinner').append(displaySections[n]);
                const h = qs(st, '.shead');
                const toggle = () => { const open = !st.classList.contains('open'); stEls.forEach(e => { e.classList.remove('open'); qs(e, '.shead').setAttribute('aria-expanded', 'false'); qs(e, '.schev').textContent = '⌄'; }); if (open) {
                    st.classList.add('open');
                    h.setAttribute('aria-expanded', 'true');
                    qs(st, '.schev').textContent = '⌃';
                } if (window.__pipeHold)
                    window.__pipeHold(true); applyLayers(open ? n : 0); setScale(open ? n : 0); if (window.__layerFocus)
                    window.__layerFocus(open ? n : 0); };
                h.onclick = toggle;
                st._open = toggle;
                stEls.push(st);
                wrap.append(st);
            }
            host.textContent = '';
            host.append(wrap);
            wrap.append(hold);
            const netEl = byId('net-toggle'), inp = (k) => board.querySelector('input[data-key="' + k + '"]');
            let netBusy = false;
            function syncNet() { if (netBusy)
                return; const on = NET.filter(k => inp(k)?.checked).length; netEl.checked = on === NET.length; netEl.indeterminate = on > 0 && on < NET.length; }
            netEl.addEventListener('change', () => { const want = netEl.checked; netBusy = true; try {
                for (const k of NET) {
                    const i = inp(k);
                    if (i && i.checked !== want) {
                        i.checked = want;
                        i.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }
            }
            finally {
                netBusy = false;
            } syncNet(); });
            board.addEventListener('change', syncNet);
            ['allwater', 'nowater'].forEach(id => { const b = maybeId(id); if (b)
                b.addEventListener('click', () => setTimeout(syncNet, 0)); });
            // nothing selected at start: clear every layer, keep every stage closed
            const clr = maybeId('nowater');
            if (clr)
                clr.click();
            // leaving the stage view from the other view buttons closes the open stage
            ['territory-home', 'facility-overview', 'facility-city'].forEach(id => { const b = maybeId(id); if (b)
                b.addEventListener('click', () => { stEls.forEach(e => { e.classList.remove('open'); qs(e, '.shead').setAttribute('aria-expanded', 'false'); qs(e, '.schev').textContent = '⌄'; }); if (window.__layerFocus)
                    window.__layerFocus(0); }); });
            // ---- facility section → reference notes only (lists now live in the stages) ----
            const fs = maybeId('facility-section');
            if (fs) {
                const fl = maybeId('facility-list');
                if (fl)
                    fl.remove();
                const fd = maybeId('facility-detail');
                if (fd)
                    fd.remove();
                qs(fs, 'summary').textContent = 'Map icons & facility sources';
                fs.id = 'about-section';
                // keep the visibility toggle reachable at top of the panel
                const vis = fs.querySelector('label');
                if (vis) {
                    const row = document.createElement('div');
                    row.style.margin = '8px 0 0';
                    row.append(vis);
                    host.before(row);
                }
                const p = fs.querySelector('p');
                if (p && /Explore facility production/.test(p.textContent ?? ''))
                    p.textContent = 'Click a facility in any stage to see its source, volume and connections. Facility totals cover their full service areas; Barcelona-only allocations are not known unless shown separately.';
            }
            // move the sources section directly after the stages
            if (fs)
                host.after(fs);
            // ---- circular scale menu (top left) and information window (bottom left): both live in the left column, apart from the map ----
            {
                const C = 150, CY = 136, R = 76, step = 360 / STAGES.length, pt = (i, k = 0) => { const a = (-90 + step * i + k) * Math.PI / 180; return [C + R * Math.cos(a), CY + R * Math.sin(a)]; };
                const ring = document.createElement('div');
                ring.id = 'scale-ring';
                ring.setAttribute('role', 'group');
                ring.setAttribute('aria-label', 'Following the water, step by step');
                const arrows = STAGES.map((_, i) => { const [x, y] = pt(i, step / 2), a = step * i + step / 2; return '<path class="rarr" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a + ')" d="M-4.5 -3.5L3.5 0L-4.5 3.5"/>'; }).join('');
                const circ = 'M' + C + ' ' + (CY - R) + ' A' + R + ' ' + R + ' 0 0 1 ' + C + ' ' + (CY + R) + ' A' + R + ' ' + R + ' 0 0 1 ' + C + ' ' + (CY - R);
                const dots = [0, 3, 6].map(b => '<circle class="rdot" r="2.8"><animateMotion dur="10s" begin="-' + b + 's" repeatCount="indefinite" path="' + circ + '"/></circle>').join('');
                const btns = STAGES.map((st, i) => { const [x, y] = pt(i); return '<button type="button" class="rn rn' + i + '" data-i="' + i + '" style="left:' + (x / 3).toFixed(2) + '%;top:' + (y / 2.72).toFixed(2) + '%" aria-pressed="false"><i></i><span>' + st[1] + '</span></button>'; }).join('');
                ring.innerHTML = '<svg viewBox="0 0 300 272" aria-hidden="true"><circle class="rc" cx="' + C + '" cy="' + CY + '" r="' + R + '"/><g id="rg">' + arrows + '</g>' + dots + '</svg><div class="rmid"><b>Following the water</b><small id="rmid-sc">Choose a step</small></div>' + btns;
                board.classList.add('cycle-ring-board');
                board.prepend(ring);
                // the wheel turns clockwise so that the selected step always ends at the top
                let rot = 0, raf = 0;
                const rg = qs(ring, '#rg'), nodes = [...ring.querySelectorAll('.rn')];
                const place = (th) => {
                    rg.setAttribute('transform', 'rotate(' + th.toFixed(2) + ' ' + C + ' ' + CY + ')');
                    nodes.forEach((b, i) => {
                        const a = (-90 + step * i + th) * Math.PI / 180, x = C + R * Math.cos(a), y = CY + R * Math.sin(a), dx = Math.cos(a), dy = Math.sin(a);
                        b.style.left = (x / 3).toFixed(2) + '%';
                        b.style.top = (y / 2.72).toFixed(2) + '%';
                        b.dataset.pos = Math.abs(dx) < .4 ? (dy < 0 ? 't' : 'b') : (dx > 0 ? 'r' : 'l');
                    });
                };
                place(0);
                function turnTo(i) {
                    const target = -step * i, delta = (((target - rot) % 360) + 360) % 360;
                    if (delta < .5)
                        return;
                    cancelAnimationFrame(raf);
                    const from = rot, to = rot + delta, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, dur = reduce ? 0 : 900 + delta / 360 * 700, t0 = performance.now();
                    const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
                    const tick = (now) => { const t = dur ? Math.min(1, (now - t0) / dur) : 1; rot = from + (to - from) * ease(t); place(rot); if (t < 1)
                        raf = requestAnimationFrame(tick);
                    else {
                        rot = to % 360;
                        place(rot);
                    } };
                    raf = requestAnimationFrame(tick);
                }
                const info = document.createElement('div');
                info.id = 'scale-info';
                const detail = document.createElement('div');
                detail.id = 'scale-detail';
                detail.hidden = true;
                const intro = document.createElement('div');
                intro.id = 'scale-intro';
                const legend = board.querySelector('.flowlegend');
                const areaLegend = document.getElementById('area-endpoint-legend');
                if (legend)
                    ring.after(legend);
                if (legend && areaLegend)
                    legend.after(areaLegend);
                const kids = [...board.children].filter(k => k !== ring && k !== info && k !== legend && k !== areaLegend);
                const cut = kids.findIndex(k => k.classList && k.classList.contains('actions'));
                intro.append(...kids.slice(0, cut > 0 ? cut : 0));
                const sbox = document.createElement('div');
                sbox.id = 'fac-search';
                sbox.innerHTML = '<input type="search" placeholder="Search a facility by name" aria-label="Search a facility by name" autocomplete="off"><ul hidden></ul>';
                {
                    const inp = qs(sbox, 'input'), ul = qs(sbox, 'ul');
                    const run = () => {
                        const r = (window.__searchFacilities ? window.__searchFacilities(inp.value) : []);
                        ul.innerHTML = '';
                        ul.hidden = !inp.value.trim();
                        if (!r.length) {
                            if (inp.value.trim()) {
                                const li = document.createElement('li');
                                li.className = 'none';
                                li.textContent = 'No facility found';
                                ul.append(li);
                            }
                            return;
                        }
                        r.slice(0, 12).forEach(x => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<b></b><small></small>'; qs(b, 'b').textContent = x.name; qs(b, 'small').textContent = x.kind; b.onclick = () => { x.go(); ul.hidden = true; }; li.append(b); ul.append(li); });
                    };
                    inp.addEventListener('input', run);
                    inp.addEventListener('keydown', e => { if (e.key === 'Enter') {
                        const b = ul.querySelector('button');
                        if (b)
                            b.click();
                    }
                    else if (e.key === 'Escape') {
                        inp.value = '';
                        run();
                    } });
                }
                info.append(sbox, detail, intro, ...kids.slice(cut > 0 ? cut : 0));
                board.append(info);
                const inners = stEls.map(e => qs(e, '.sinner'));
                let cur = 0, curInner = null;
                const mid = qs(ring, '#rmid-sc');
                function sync() {
                    const n = stEls.findIndex(e => e.classList.contains('open')) + 1;
                    if (n === cur)
                        return;
                    if (curInner && cur)
                        qs(stEls[cur - 1], '.sbody').append(curInner);
                    cur = n;
                    curInner = null;
                    detail.textContent = '';
                    ring.querySelectorAll('.rn').forEach((b, i) => { b.classList.toggle('on', i + 1 === n); b.setAttribute('aria-pressed', i + 1 === n ? 'true' : 'false'); });
                    board.classList.toggle('has-stage', !!n);
                    const storageLegend = document.getElementById('storage-colour-legend');
                    if (storageLegend)
                        storageLegend.hidden = n !== 3;
                    const naturalLegend = document.getElementById('natural-storage-colour-legend');
                    if (naturalLegend)
                        naturalLegend.hidden = n !== 1;
                    if (n)
                        turnTo(n - 1);
                    if (n) {
                        const [, t, sc, desc] = STAGES[n - 1];
                        mid.textContent = sc;
                        const hd = $('<div class="dh"><h3>' + n + '. ' + t + '</h3><span class="stag">' + sc + '</span></div>');
                        const ds = $('<p class="ddesc">' + desc + '</p>');
                        curInner = inners[n - 1];
                        detail.append(hd, ds, curInner);
                        detail.hidden = false;
                    }
                    else {
                        mid.textContent = 'Choose a step';
                        detail.hidden = true;
                    }
                    info.scrollTop = 0;
                    if (window.__layerFocus)
                        window.__layerFocus(n);
                }
                const mo2 = new MutationObserver(sync);
                stEls.forEach(e => mo2.observe(e, { attributes: true, attributeFilter: ['class'] }));
                ring.addEventListener('click', e => { const b = e.target.closest('.rn'); if (!b)
                    return; stEls[+(b.dataset.i ?? 0)]._open?.(); });
                sync();
            }
        }
        // the layer list is created when the map finishes loading, so wait for it
        const h0 = byId('watergroups');
        let done = false;
        const go = () => { if (done || h0.querySelectorAll('input[data-key]').length < 15)
            return; done = true; mo.disconnect(); try {
            build();
        }
        catch (e) {
            console.error('scale panel', e);
        } };
        const mo = new MutationObserver(go);
        mo.observe(h0, { childList: true, subtree: true });
        go();
    })();
}
