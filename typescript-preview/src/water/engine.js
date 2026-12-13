// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { byId, maybeId, qs } from '../dom.js?v=41869e75cc';
const maplibregl = window.maplibregl;
import { facilityData, waterConnectionData, connectionRoutes, straightConnectionRoutes, city, districts } from '../data/loader.js?v=41869e75cc';
import { initial, inside, insideRing, nearest, polygons, CITY_BOUNDS, FIT_PAD, fitCurrentView } from '../map/camera.js?v=41869e75cc';
import { flowColor } from './flow-color.js?v=41869e75cc';
import { time } from '../time/shared.js?v=41869e75cc';
// Barcelona street graph (Ajuntament de Barcelona, Graf viari)
// Uploaded, precomputed OSM road proxies; never fall back to invented regional lines.
const OSRM_ROUTES = await fetch(new URL('../data/water_osrm_routes.geojson?v=20261211b', import.meta.url)).then(r => { if (!r.ok)
    throw Error('HTTP ' + r.status); return r.json(); }).then((j) => new Map(j.features.flatMap(f => f.geometry?.type === 'LineString' && f.geometry.coordinates.length > 1 ? [[f.properties.connection_id, f.geometry.coordinates]] : []))).catch(e => { console.warn('regional route geometry unavailable', e); return new Map(); });
// Precomputed selections of ICGC watercourse edges, not a blanket river overlay.
const BASIN_ROUTES = await fetch(new URL('../data/basin_river_connections.geojson?v=20261211b', import.meta.url)).then(r => { if (!r.ok)
    throw Error('HTTP ' + r.status); return r.json(); }).then((j) => new Map(j.features.flatMap(f => f.geometry?.type === 'MultiLineString' ? [[f.properties.connection_id, f.geometry.coordinates]] : []))).catch(e => { console.warn('Basin connection geometry unavailable', e); return new Map(); });
const STREETS = await fetch(new URL('../data/streets.json?v=20261211b', import.meta.url)).then(r => r.json()).catch(e => { console.warn('street graph', e); return null; });
const SAVE = new Set(['Avinguda', 'Passeig', 'Gran Via', 'Ronda', 'Rambla', 'Via', 'Carretera', 'Travessera']);
// shortest path along the Barcelona street graph (used for the two wastewater collectors)
const SG = (() => {
    if (!STREETS)
        return null;
    const id = new Map(), N = [], adj = [];
    const nid = (p) => { const k = p[0].toFixed(5) + ',' + p[1].toFixed(5); let i = id.get(k); if (i === undefined) {
        i = N.length;
        id.set(k, i);
        N.push(p);
        adj.push([]);
    } return i; };
    for (const o of STREETS) {
        if (o.t === 'Camí')
            continue;
        const f = SAVE.has(o.t) ? .7 : 1;
        for (let i = 0; i < o.p.length - 1; i++) {
            const a = nid(o.p[i]), b = nid(o.p[i + 1]);
            if (a === b)
                continue;
            const d = Math.hypot((o.p[i][0] - o.p[i + 1][0]) * 83500, (o.p[i][1] - o.p[i + 1][1]) * 111200) * f;
            adj[a].push([b, d]);
            adj[b].push([a, d]);
        }
    }
    return { N, adj };
})();
function streetRoute(coords) {
    const { N, adj } = SG, near = (p) => { let b = 0, bd = 1e18; for (let i = 0; i < N.length; i++) {
        const d = ((N[i][0] - p[0]) * .75) ** 2 + (N[i][1] - p[1]) ** 2;
        if (d < bd) {
            bd = d;
            b = i;
        }
    } return b; };
    const s = near(coords[0]), t = near(coords[coords.length - 1]), dist = new Float64Array(N.length).fill(1e18), prev = new Int32Array(N.length).fill(-1), h = [[0, s]];
    dist[s] = 0;
    const push = (e) => { h.push(e); let i = h.length - 1; while (i > 0) {
        const q = (i - 1) >> 1;
        if (h[q][0] <= h[i][0])
            break;
        [h[q], h[i]] = [h[i], h[q]];
        i = q;
    } };
    const pop = () => { const top = h[0], l = h.pop(); if (h.length) {
        h[0] = l;
        let i = 0;
        for (;;) {
            const a = 2 * i + 1, b = a + 1;
            let m = i;
            if (a < h.length && h[a][0] < h[m][0])
                m = a;
            if (b < h.length && h[b][0] < h[m][0])
                m = b;
            if (m === i)
                break;
            [h[m], h[i]] = [h[i], h[m]];
            i = m;
        }
    } return top; };
    while (h.length) {
        const [d, u] = pop();
        if (u === t)
            break;
        if (d > dist[u])
            continue;
        for (const [v, w] of adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                prev[v] = u;
                push([dist[v], v]);
            }
        }
    }
    if (dist[t] > 1e17)
        return coords;
    const path = [];
    for (let v = t; v >= 0; v = prev[v])
        path.push(N[v]);
    path.reverse();
    return [coords[0], ...path, coords[coords.length - 1]];
}
export function installWater(map) {
    // Declared first: natureUpdate() reads NV during the first update() below, before the nature-visuals section is reached.
    const NV = { ready: false, pts: null, sprite: null, xs: null, xc: null, err: false, q: 0, pt: 0, lo: {}, ema: 0, gema: 0, n: 0, lc: 0, fc: null, fx: null, fk: '' };
    byId('hydrocanvas').style.visibility = 'visible';
    const hub = [2.068649, 41.3707374], besos = [2.2222904, 41.4095042], prat = [2.1262935, 41.3124769], desal = [2.1342235, 41.306637];
    const groups = [['City-wide natural water circulation', [['rain', 'Precipitation · estimate', '68.475'], ['mist', 'Evapotranspiration · estimate', '71.477'], ['runoff', 'Surface runoff · estimate', '1.016'], ['subrun', 'Subsurface runoff · estimate', '0.206'], ['infiltration', 'Groundwater infiltration', '9.5']]], ['Human water consumption', [['domestic', 'Domestic use', '62.764']]], ['Water supply and distribution', [['supply', 'Drinking water supply', '106.9'], ['surface', 'Surface supply · shared', '131.9'], ['desal', 'Desalination · shared', '20.1'], ['wellSupply', 'Groundwater supply · shared', '31.8'], ['loss', 'Non-billed water', '14.3']]], ['Groundwater circulation', [['leak', 'Pipe leakage to aquifer', '6.4'], ['wells', 'Private wells', '0.4'], ['munwell', 'Municipal groundwater', '0.899'], ['metro', 'Metro extraction · 2024 reference only', '5.9'], ['temporary', 'Temporary extraction', '2.2']]], ['Wastewater and discharge', [['waste', 'Wastewater to treatment', '108.8'], ['reuse', 'Regeneration · shared', '26.9'], ['discharge', 'Sea discharge · shared', '174.0']]]];
    const board = byId('waterboard'), pick = byId('districtpick'), canvas = byId('hydrocanvas'), ctx = canvas.getContext('2d');
    for (let i = 0; i < districts.length; i++)
        pick.add(new Option(districts[i].name, String(i)));
    const categoryDefinitions = { "City-wide natural water circulation": "Exposes the quantity of water moving through Barcelona's natural environment without human intervention.", "Human water consumption": "Quantifies the drinking water used to sustain domestic human activities within the city.", "Water supply and distribution": "Describes where Barcelona's drinking water originates.", "Groundwater circulation": "Describes the replenishment, movement and extraction of water stored beneath the city.", "Wastewater and discharge": "Shows where wastewater is transported and treated before being reused or released back into the environment." };
    const itemDefinitions = { "supply": "Total drinking water delivered to Barcelona's distribution network, before consumption and losses.", "surface": "Water obtained from rivers and reservoirs, primarily the Ter and Llobregat.", "desal": "Seawater treated to remove salt and make it drinkable.", "wellSupply": "Water extracted from underground aquifers for drinking water production.", "loss": "Supplied water that is not recorded as billed consumption, including leakage, metering inaccuracies and other unregistered uses.", "leak": "Water escaping from the distribution network and infiltrating underground.", "wells": "Groundwater extracted through privately operated wells.", "munwell": "Groundwater used by municipal services for activities such as watering parks and cleaning streets.", "metro": "Groundwater pumped out to prevent flooding of underground metro infrastructure (2024 data).", "temporary": "Groundwater temporarily pumped out to facilitate construction and other underground works." };
    const groupsEl = byId('watergroups');
    for (const [title, items] of groups) {
        const el = document.createElement('details');
        el.innerHTML = '<summary>' + title + '</summary><p class="category-definition">' + categoryDefinitions[title] + '</p>' + items.map(([k, n, v]) => `<label><input type="checkbox" data-key="${k}">${n}<span>${v} hm³/yr</span></label>${itemDefinitions[k] ? '<p class="item-definition">' + itemDefinitions[k] + '</p>' : ''}`).join('');
        if (title === 'Human water consumption') {
            el.append(byId('district-section'));
            el.insertAdjacentHTML('beforeend', `<div class="city-consumption"><strong>Additional city-wide consumption · 2025</strong><div class="city-stat"><span>Commercial and industrial</span><b>25.348 hm³/yr</b></div><p class="scope-note">Drinking water used by businesses and industry.</p><div class="city-stat"><span>Municipal drinking water</span><b>4.445 hm³/yr</b></div><p class="scope-note">Drinking water used by municipal services and facilities.</p><p class="scope-note">City-wide recorded volumes only; no district allocation or pipe animation is assigned. Source: BCASA, <em>El consumo de agua en Barcelona 2025</em>, pp. 35–36, figures 15–16.</p></div>`);
        }
        if (title === 'Water supply and distribution') {
            el.insertAdjacentHTML('beforeend', '<p class="scope-note">Surface supply, desalination and groundwater supply refer to the shared metropolitan network, not exclusively Barcelona. Regional connections follow OpenStreetMap roads (OSRM), not surveyed water pipes. City reference points, aqueduct and tunnel routes are illustrative proxies. Purple denotes unknown annual quantity. Animated pulses are illustrative, not measured flow speed or direction. Reversible links represent available hydraulic connectivity. Only documented basin connections are animated on selected ICGC river centrelines; incomplete geometry is left as gaps. The natural rivers are never separately highlighted. Discharges and links without suitable geometry are not drawn as regional lines. No facility production or reservoir capacity is used as a link quantity. Their combined volume therefore exceeds the city’s drinking water supply.</p>');
        }
        if (title === 'Groundwater circulation') {
            el.insertAdjacentHTML('beforeend', '<p class="scope-note">Groundwater supply refers to water entering the drinking water network; groundwater circulation describes the broader interaction between underground water and urban infrastructure.</p>');
        }
        groupsEl.append(el);
    }
    const inputs = [...board.querySelectorAll('input[data-key]')], active = (k) => k !== 'metro' && inputs.some(e => e.dataset.key === k && e.checked);
    const metroInput = inputs.find(e => e.dataset.key === 'metro');
    if (metroInput) {
        metroInput.disabled = true;
        metroInput.checked = false;
        metroInput.closest('label').title = 'Historical 2024 reference; excluded from 2025 analysis';
    }
    const defaultConnections = new Set(['surface', 'supply', 'desal', 'wellSupply', 'waste', 'discharge']);
    inputs.forEach(e => { if (defaultConnections.has(e.dataset.key ?? ''))
        e.checked = true; });
    let selection = 'all';
    function chosen() { return selection === 'all' ? districts : [districts[+selection]]; }
    function info() { let x = selection === 'all' ? null : districts[+selection]; byId('districtstats').innerHTML = x ? `<b>${x.name}</b><br>Population ${x.values[4].toLocaleString()} residents (Jan 2025 snapshot per project metadata)<br><small>Provisional model estimates; 2025 daily-rate and climate inputs require verification.</small><br>Rain ${x.values[0]} hm³/yr<br>ET ${x.values[1]} hm³/yr<br>Runoff ${x.values[2]} hm³/yr<br>Domestic ${x.values[3]} hm³/yr · ${x.values[5]} L/person/day` : 'Select a district to inspect domestic consumption and local natural water data, and isolate its domestic pipe and local weather effects.'; }
    pick.onchange = () => { selection = pick.value; info(); update(); };
    info();
    byId('hidewater').onclick = () => { board.hidden = true; byId('wateropen').hidden = false; };
    byId('wateropen').onclick = () => { board.hidden = false; byId('wateropen').hidden = true; };
    // The layer key describes water type, not the cycle stage. Classify by documented connection.
    const CONNECTION_STAGE = { "C001": 1, "C002": 1, "C003": 1, "C004": 1, "C005": 1, "C006": 1, "C007": 1, "C008": 1, "C009": 2, "C010": 2, "C011": 2, "C012": 2, "C013": 2, "C014": 2, "C015": 2, "C016": 2, "C017": 2, "C018": 2, "C019": 2, "C020": 3, "C021": 3, "C022": 3, "C023": 3, "C024": 1, "C025": 1, "C026": 1, "C027": 3, "C028": 5, "C029": 5, "C030": 5, "C031": 5, "C032": 5, "C033": 5, "C034": 5, "C035": 5, "C036": 5, "C037": 5, "C038": 5, "C039": 5, "C040": 5, "C041": 5, "C042": 5, "C043": 5, "C044": 5, "C045": 4, "C046": 4, "C054": 2, "C055": 3, "C056": 3, "C057": 2, "C058": 2, "C059": 2, "C060": 2, "C061": 2, "C062": 2, "C063": 2, "C064": 2, "C065": 3, "C066": 3, "C067": 5, "C068": 5, "C069": 5, "C070": 5, "C071": 5, "C072": 5, "C073": 5, "C074": 5, "C075": 5, "C076": 5, "C077": 5, "C078": 5, "C079": 5, "C080": 5, "C081": 5, "C082": 5, "C083": 5, "C084": 5, "C085": 5, "C086": 5, "C087": 5, "C088": 5, "C089": 5, "C090": 5, "C091": 5, "C092": 1, "C093": 2, "C094": 2, "C095": 2, "C096": 1, "C097": 1, "C098": 1, "C099": 2, "C100": 5, "C101": 5, "C102": 5, "C103": 5, "C104": 4, "C105": 4, "C106": 4, "C107": 4, "C108": 4, "C109": 3, "C110": 3, "C113": 2, "C114": 3, "C115": 3, "C116": 3, "C117": 3, "C118": 3, "C119": 3, "C120": 3, "C121": 3, "C122": 3, "C123": 3, "C124": 3, "C125": 3, "C126": 3, "C127": 3, "C128": 3, "C129": 3, "C130": 3, "C131": 3, "C132": 3, "C133": 3, "C134": 3, "C135": 3, "C136": 3, "C137": 3, "C138": 5, "C139": 3, "C140": 3, "C141": 3, "C142": 3, "C143": 5, "C144": 5, "C145": 5, "C146": 5, "C147": 5, "C148": 5, "C149": 2, "C150": 3 };
    const waterStage = () => Number(window.__cycleStep ?? 1);
    const NON_RECORD_STAGE = { domestic: 3, loss: 3, leak: 3, wells: 1, temporary: 1, metro: 1, runoff: 1 };
    const ZERO_FLOW_IDS = new Set(["C080", "C083", "C085", "C088", "C089"]);
    const SUPPRESSED_ROUTE_IDS = new Set(["C014", "C015", "C025", "C033", "C059", "C133", "C134", "C135"]);
    const historical = () => time.getState().mode === 'historical';
    /** Historical months: only connections the master timeline lists, and never those confirmed absent. Routes without a
        connection record are 2025 context and are not shown. */
    /** No connection operates before, or while, either mapped endpoint is unavailable: both facilities that appear in the master must be operational that month. */
    const endpointsAvailable = (id) => { const rec = waterConnectionData.find(x => x.id === id); if (!rec)
        return true; for (const n of [rec.origin, rec.destination]) {
        const c = time.facilityClass(n);
        if (c !== null && c !== 'on')
            return false;
    } return true; };
    const histAllows = (r) => { const id = r.connectionId; if (!id || SUPPRESSED_ROUTE_IDS.has(id) || CONNECTION_STAGE[id] !== waterStage())
        return false; const c = time.connectionClass(id); if (c === null || c === 'absent')
        return false; return endpointsAvailable(id); };
    const stageAllows = (r) => historical() ? histAllows(r) : r.connectionId ? (!SUPPRESSED_ROUTE_IDS.has(r.connectionId) && !ZERO_FLOW_IDS.has(r.connectionId) && CONNECTION_STAGE[r.connectionId] === waterStage()) : NON_RECORD_STAGE[r.key] === waterStage();
    const routeVisible = (r) => CONNECTION_ROUTES_VISIBLE && stageAllows(r) && active(r.key);
    // Route geometries are retained, but all network-route displays are disabled during connectivity audit.
    const CONNECTION_ROUTES_VISIBLE = true;
    const routes = [];
    function add(key, coords, amount, opts = {}) { routes.push({ key, coords, amount, ...opts }); }
    function routeColor(r) { return flowColor(r.amount); }
    // Real facilities used as geographic anchors; avenue-following paths remain diagrammatic.
    const fontsanta = hub, westGate = [2.055, 41.362], southGate = [2.107, 41.336], northGate = [2.204, 41.451], eastGate = [2.232, 41.406];
    const AV = {
        granvia0: [2.083, 41.364], granvia1: [2.103, 41.367], granvia2: [2.121, 41.371], granvia3: [2.141, 41.376], granvia4: [2.157, 41.380], granvia5: [2.172, 41.385], granvia6: [2.189, 41.393], granvia7: [2.205, 41.401],
        diagonal0: [2.095, 41.378], diagonal1: [2.118, 41.385], diagonal2: [2.138, 41.392], diagonal3: [2.156, 41.396], diagonal4: [2.173, 41.399], diagonal5: [2.189, 41.403], diagonal6: [2.206, 41.407], diagonal7: [2.219, 41.410],
        meridiana0: [2.181, 41.392], meridiana1: [2.186, 41.401], meridiana2: [2.189, 41.410], meridiana3: [2.190, 41.419], meridiana4: [2.189, 41.430], meridiana5: [2.188, 41.440],
        litoral0: [2.120, 41.340], litoral1: [2.141, 41.348], litoral2: [2.163, 41.360], litoral3: [2.184, 41.373], litoral4: [2.205, 41.388], litoral5: [2.222, 41.401],
        arago0: [2.148, 41.391], arago1: [2.166, 41.395], arago2: [2.183, 41.400],
        vall0: [2.145, 41.404], vall1: [2.160, 41.408], vall2: [2.176, 41.414], vall3: [2.188, 41.420]
    };
    const junction = { espanya: [2.1491, 41.3750], glories: [2.1875, 41.4030], macia: [2.1432, 41.3925], maria: [2.1264, 41.3889], tetuan: [2.1755, 41.3947], llucmajor: [2.1751, 41.4380] };
    function districtRoute(name, center) {
        const via = { 'Ciutat Vella': [junction.espanya], 'Eixample': [junction.espanya], 'Sants-Montjuïc': [], 'Les Corts': [junction.maria], 'Sarrià-Sant Gervasi': [junction.maria], 'Gràcia': [junction.macia], 'Horta-Guinardó': [junction.macia], 'Nou Barris': [junction.glories, junction.llucmajor], 'Sant Andreu': [junction.glories], 'Sant Martí': [junction.glories] };
        return [fontsanta, ...(via[name] || []), center];
    }
    for (let i = 0; i < districts.length; i++) {
        let d = districts[i];
        add('domestic', districtRoute(d.name, d.center), d.values[3], { district: i });
    }
    // Regional source corridors: known source locations, but paths are visualised rather than surveyed.
    // Source-reported connectivity links, schematic only; no physical alignment inferred.
    for (const r of [...connectionRoutes, ...straightConnectionRoutes]) {
        const parts = BASIN_ROUTES.get(r.id);
        if (parts?.length) {
            const coords = [], breaks = new Set();
            for (const part of parts) {
                if (part.length < 2)
                    continue;
                if (coords.length)
                    breaks.add(coords.length);
                coords.push(...part);
            }
            if (coords.length > 1)
                add(r.key, coords, r.amount, { schematic: true, riverProxy: true, breaks, connectionId: r.id, reversible: r.reversible });
            continue;
        }
        const coords = OSRM_ROUTES.get(r.id);
        if (!coords) {
            add(r.key, r.coords, r.amount, { schematic: true, straightLine: true, connectionId: r.id, reversible: r.reversible });
            continue;
        }
        add(r.key, coords, r.amount, { schematic: true, roadProxy: true, connectionId: r.id, reversible: r.reversible });
    }
    add('loss', [junction.espanya, [2.185, 41.378]], 14.3, { pale: true, symbol: true });
    add('leak', [junction.macia, [2.177, 41.393]], 6.4, { pale: true });
    add('wells', [[2.172, 41.385], [2.183, 41.396]], .4, { pale: true });
    // Municipal groundwater quantity is retained as data only; the illustrative extraction route is not drawn.
    add('metro', [[2.148, 41.377], junction.tetuan, [2.186, 41.401]], 5.9, { pale: true });
    add('temporary', [[2.205, 41.423], [2.196, 41.415]], 2.2, { pale: true });
    const fc = (features) => ({ type: 'FeatureCollection', features });
    map.addSource('water-districts', { type: 'geojson', data: fc([]) });
    // Barcelona street graph (Ajuntament de Barcelona, Graf viari): drawn as quiet line art, and the water follows these streets
    if (STREETS) {
        const grp = { main: [], street: [] };
        for (const o of STREETS) {
            (SAVE.has(o.t) ? grp.main : grp.street).push(o.p);
        }
        map.addSource('bcn-streets', { type: 'geojson', data: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { k: 'street' }, geometry: { type: 'MultiLineString', coordinates: grp.street } }, { type: 'Feature', properties: { k: 'main' }, geometry: { type: 'MultiLineString', coordinates: grp.main } }] }, tolerance: .1 });
        const SW = (a, b, c, d) => ['interpolate', ['linear'], ['zoom'], 9, a, 12, b, 15, c, 17.5, d];
        map.addLayer({ id: 'bcn-streets-street', type: 'line', source: 'bcn-streets', filter: ['==', ['get', 'k'], 'street'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#cdd2d7', 'line-opacity': .85, 'line-width': SW(.12, .3, .6, 1.1) } });
        map.addLayer({ id: 'bcn-streets-main', type: 'line', source: 'bcn-streets', filter: ['==', ['get', 'k'], 'main'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#b9c0c6', 'line-opacity': .9, 'line-width': SW(.2, .55, 1, 1.7) } });
    }
    map.addLayer({ id: 'water-district-outline', type: 'line', source: 'water-districts', paint: { 'line-color': '#358ec1', 'line-width': 1.2, 'line-opacity': .65 } });
    function update() { map.getSource('water-districts').setData(fc(active('district') ? chosen().map(d => ({ type: 'Feature', properties: {}, geometry: d.geometry })) : [])); natureUpdate(); }
    inputs.forEach(e => e.onchange = update);
    byId('allwater').onclick = () => { inputs.forEach(e => { if (!e.disabled)
        e.checked = true; }); update(); };
    byId('nowater').onclick = () => { inputs.forEach(e => e.checked = false); update(); };
    update();
    function project(p) { return map.project(p); }
    // Native geographic line geometry, draped by MapLibre with the terrain.
    // Segment positions are fixed in geographic coordinates; only width changes.
    const pipeFeatures = [], pipeLines = [];
    function metric(a, b) { return Math.hypot((b[0] - a[0]) * 83500, (b[1] - a[1]) * 111200); }
    const OLD_CITY = new Set(['domestic', 'loss', 'leak']);
    function buildPipe(r) {
        if (!r.schematic && OLD_CITY.has(r.key))
            return; // city water is drawn on the street network instead
        const cum = [0];
        for (let i = 1; i < r.coords.length; i++)
            cum.push(cum[i - 1] + metric(r.coords[i - 1], r.coords[i]));
        const total = cum[cum.length - 1], fadeLen = Math.min(1400, total * .3), chunk = (r.fadeStart || r.fadeEnd) ? 120 : Infinity, color = routeColor(r);
        // Multipart river connections keep gaps in the animation distance but never paint them.
        if (r.riverProxy) {
            pipeLines.push({ rid: pipeLines.length, key: r.key, district: -1, coords: r.coords.slice(), cum, total, color, pale: false, schematic: true, roadProxy: true, riverProxy: true, breaks: r.breaks, connectionId: r.connectionId, unknown: r.amount == null, reversible: !!r.reversible, born: performance.now() });
            return;
        }
        let cur = [r.coords[0]], startD = 0, curLen = 0, prevD = 0;
        const push = (endD) => {
            if (cur.length < 2)
                return;
            const d = (startD + endD) / 2, fade = Math.min(1, r.fadeStart ? d / fadeLen : 1, r.fadeEnd ? (total - d) / fadeLen : 1);
            pipeFeatures.push({ type: 'Feature', properties: { rid: pipeLines.length, key: r.key, district: r.district ?? -1, distance: startD, color, schematic: !!r.schematic, reversible: !!r.reversible, opacity: (r.schematic ? .9 : r.pale ? .55 : .88) * Math.max(0, fade) }, geometry: { type: 'LineString', coordinates: cur } });
        };
        for (let i = 1; i < r.coords.length; i++) {
            const b = r.coords[i], len = cum[i] - cum[i - 1];
            if (len < .01)
                continue;
            cur.push(b);
            curLen += len;
            if (curLen >= chunk) {
                push(cum[i]);
                cur = [b];
                startD = cum[i];
                curLen = 0;
            }
        }
        push(total);
        pipeLines.push({ rid: pipeLines.length, key: r.key, district: r.district ?? -1, coords: r.coords.slice(), cum, total, color, pale: !!r.pale, schematic: !!r.schematic, roadProxy: !!r.roadProxy, connectionId: r.connectionId, unknown: r.amount == null, reversible: !!r.reversible, born: performance.now() });
    }
    if (CONNECTION_ROUTES_VISIBLE)
        for (const r of routes.filter(r => r.marine || r.schematic))
            buildPipe(r);
    map.addSource('water-pipes', { type: 'geojson', data: fc(pipeFeatures), tolerance: 0, buffer: 128 });
    // Pipe widths are now static (cheap for the GPU). The travelling double bulge is drawn on the canvas, only for active routes.
    const PIPE_STOPS = [[7, 3], [9, 3.8], [10.8, 4.5], [13.6, 7], [15.5, 10], [17.5, 15]];
    function pipeWidth(_t) { return ['interpolate', ['linear'], ['zoom'], ...PIPE_STOPS.flat()]; }
    const PIPE_PULSE = [[0, 1], [80, 1.08], [160, 1.28], [240, 1.08], [320, 1], [405, 1.13], [490, 1]];
    function pipePx(z) { const S = PIPE_STOPS; if (z <= S[0][0])
        return S[0][1]; for (let i = 1; i < S.length; i++)
        if (z <= S[i][0]) {
            const a = S[i - 1], b = S[i];
            return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]);
        } return S[S.length - 1][1]; }
    function pulseAt(p) { for (let i = 1; i < PIPE_PULSE.length; i++)
        if (p <= PIPE_PULSE[i][0]) {
            const a = PIPE_PULSE[i - 1], b = PIPE_PULSE[i];
            return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]);
        } return 1; }
    function pipeAt(l, d) { let lo = 1, hi = l.cum.length - 1; while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (l.cum[m] < d)
            lo = m + 1;
        else
            hi = m;
    } const a = l.coords[lo - 1], b = l.coords[lo], seg = l.cum[lo] - l.cum[lo - 1], f = seg > 0 ? (d - l.cum[lo - 1]) / seg : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    function pipePulse(t, W, H) {
        if (NV.q >= 2)
            return;
        const lines = pipeLines.filter(l => routeVisible(l) && (l.district < 0 || selection === 'all' || l.district === +selection));
        if (!lines.length)
            return;
        const z = map.getZoom(), pw = pipePx(z), T = (t * .55) % 1500, step = NV.q >= 1 ? 80 : 40;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const l of lines) {
            if (l.reversible)
                continue;
            ctx.strokeStyle = l.color;
            ctx.globalAlpha = l.pale ? .32 : .5;
            for (let base = T; base - 490 < l.total; base += 1500) {
                let prev = null;
                for (let p = 0; p <= 490; p += step) {
                    const d = base - p;
                    if (d < 0 || d > l.total) {
                        prev = null;
                        continue;
                    }
                    const q = map.project(pipeAt(l, d));
                    if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) {
                        prev = null;
                        continue;
                    }
                    if (prev && q.x > -40 && q.y > -40 && q.x < W + 40 && q.y < H + 40) {
                        ctx.lineWidth = pw * pulseAt(p - step / 2);
                        ctx.beginPath();
                        ctx.moveTo(prev.x, prev.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                    prev = q;
                }
            }
        }
        ctx.globalAlpha = 1;
    }
    map.addLayer({ id: 'water-pipes-layer', type: 'line', source: 'water-pipes', layout: { visibility: CONNECTION_ROUTES_VISIBLE ? 'visible' : 'none', 'line-cap': 'round', 'line-join': 'round' }, filter: ['==', ['get', 'key'], '__none__'], paint: { 'line-color': ['get', 'color'], 'line-opacity': ['get', 'opacity'], 'line-width': pipeWidth(0), ...{ 'line-width-transition': { duration: 0, delay: 0 } } } });
    /* ===== gradual pipe reveal: connection pipes grow from their source, in step with the flow animation ===== */
    map.addSource('water-pipes-rv', { type: 'geojson', data: fc([]), tolerance: 0 });
    map.addLayer({ id: 'water-pipes-rv-layer', type: 'line', source: 'water-pipes-rv', layout: { visibility: CONNECTION_ROUTES_VISIBLE ? 'visible' : 'none', 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-opacity': ['get', 'opacity'], 'line-width': pipeWidth(0), ...{ 'line-width-transition': { duration: 0, delay: 0 } } } });
    map.setPaintProperty('water-pipes-layer', 'line-opacity', 0);
    map.setPaintProperty('water-pipes-rv-layer', 'line-opacity', 0); // every pipe is drawn by the flow canvas
    const PR = { hold: false, done: new Set(), sig: null, had: false, shifted: new Set() };
    window.__pipeHold = (v) => { PR.hold = !!v; };
    /* ===== the organism's journey on the map: connections and facilities light up one by one as the light reaches them ===== */
    map.addSource('journey-lit', { type: 'geojson', data: fc([]) });
    const cur = (a, b) => ['case', ['get', 'cur'], a, b];
    const lineLayout = { 'line-cap': 'round', 'line-join': 'round' };
    map.addLayer({ id: 'journey-glow', type: 'line', source: 'journey-lit', filter: ['!=', ['geometry-type'], 'Point'], layout: lineLayout, paint: { 'line-color': '#ffc933', 'line-width': cur(18, 10), 'line-opacity': cur(.5, .28), 'line-blur': 5 } });
    map.addLayer({ id: 'journey-core', type: 'line', source: 'journey-lit', filter: ['!=', ['geometry-type'], 'Point'], layout: lineLayout, paint: { 'line-color': '#fff6c4', 'line-width': cur(4.5, 2.6), 'line-opacity': cur(.95, .7) } });
    map.addLayer({ id: 'journey-dot-glow', type: 'circle', source: 'journey-lit', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': cur(28, 20), 'circle-color': '#ffc933', 'circle-opacity': cur(.5, .3), 'circle-blur': .7 } });
    map.addLayer({ id: 'journey-dot', type: 'circle', source: 'journey-lit', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': cur(7, 5), 'circle-color': '#fff6c4', 'circle-opacity': .95, 'circle-stroke-width': 2, 'circle-stroke-color': '#ffc933' } });
    const JL = { items: [], raf: 0, zoomed: false };
    /** The connection's route if it is drawn on the map; otherwise the facilities at its ends that have a location (many destinations are areas, uses or rivers with no geometry). */
    function connectionGeometry(id) {
        const r = routes.find(x => x.connectionId === id);
        if (r && r.coords.length >= 2)
            return { lines: r.coords, ends: [r.coords[0], r.coords[r.coords.length - 1]] };
        const c = waterConnectionData.find(x => x.id === id);
        if (!c)
            return null;
        const ends = [];
        for (const n of [c.origin, c.destination]) {
            const f = facilityData.find(x => x.name === n && x.coordinates);
            if (f && f.coordinates)
                ends.push(f.coordinates);
        }
        return ends.length ? { lines: [], ends } : null;
    }
    function litFeatures(now) {
        const out = [];
        JL.items.forEach((it, n) => {
            const latest = n === JL.items.length - 1, p = Math.min(1, it.from + (1 - it.from) * (now - it.t0) / (it.dur * 1000)), done = p >= 1;
            const props = { cur: latest && !done };
            if (it.lines.length > 1) {
                const total = it.len[it.len.length - 1], upto = total * p, pts = [it.lines[0]];
                for (let i = 1; i < it.lines.length; i++) {
                    if (it.len[i] <= upto) {
                        pts.push(it.lines[i]);
                        continue;
                    }
                    const f = (upto - it.len[i - 1]) / ((it.len[i] - it.len[i - 1]) || 1), a = it.lines[i - 1], b = it.lines[i];
                    pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
                    break;
                }
                if (pts.length > 1)
                    out.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: pts } });
            }
            // the origin lights when the light enters, the destination when it arrives
            it.ends.forEach((e, i) => { if (i === 0 || done || it.ends.length === 1)
                out.push({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: e } }); });
        });
        return out;
    }
    function litFrame() {
        const now = performance.now();
        map.getSource('journey-lit').setData(fc(litFeatures(now)));
        const running = JL.items.some(it => now - it.t0 < it.dur * 1000);
        JL.raf = running ? requestAnimationFrame(litFrame) : 0;
    }
    window.__journeyStep = (id, dur, from) => {
        const g = connectionGeometry(id);
        if (!g)
            return false;
        const len = [0];
        for (let i = 1; i < g.lines.length; i++)
            len.push(len[i - 1] + Math.hypot((g.lines[i][0] - g.lines[i - 1][0]) * .75, g.lines[i][1] - g.lines[i - 1][1]));
        JL.items.push({ id, lines: g.lines, len, ends: g.ends, from: Math.max(0, Math.min(1, from)), t0: performance.now(), dur: Math.max(.5, Math.min(30, dur)), });
        for (const l of ['journey-glow', 'journey-core', 'journey-dot-glow', 'journey-dot'])
            map.moveLayer(l);
        if (!JL.raf)
            litFrame();
        return true;
    };
    /** Camera only: fit the connection inside the space left of the organism card. */
    window.__zoomToConnection = (id) => {
        const g = connectionGeometry(id);
        if (!g)
            return false;
        const pts = g.lines.length ? g.lines : g.ends;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const c of pts) {
            x0 = Math.min(x0, c[0]);
            x1 = Math.max(x1, c[0]);
            y0 = Math.min(y0, c[1]);
            y1 = Math.max(y1, c[1]);
        }
        const pad = FIT_PAD(), room = Math.min(map.getContainer().clientWidth - pad.left - pad.right, map.getContainer().clientHeight - pad.top - pad.bottom);
        if (room > 80) {
            JL.zoomed = true;
            map.fitBounds([[x0, y0], [x1, y1]], { padding: { ...pad, left: pad.left + 30, right: pad.right + 30, top: pad.top + 30, bottom: pad.bottom + 30 }, maxZoom: 12.5, duration: 1100 });
            map.once('moveend', () => { if (window.__flowRefit)
                window.__flowRefit(); });
        }
        return true;
    };
    window.__journeyReset = () => {
        JL.items = [];
        if (JL.raf) {
            cancelAnimationFrame(JL.raf);
            JL.raf = 0;
        }
        map.getSource('journey-lit').setData(fc([]));
        if (!JL.zoomed)
            return;
        JL.zoomed = false;
        // back to the current scale's view: work out where it is, then ease there from where the camera is now
        const here = { center: map.getCenter(), zoom: map.getZoom() };
        fitCurrentView(map);
        const to = { center: map.getCenter(), zoom: map.getZoom() };
        map.jumpTo(here);
        map.easeTo({ ...to, duration: 900 });
        map.once('moveend', () => { if (window.__flowRefit)
            window.__flowRefit(); });
    };
    /* pipe endpoints follow the facility icon: while a facility is folded into a cluster counter, its pipes end at the counter */
    const SITE_TOL = .004, siteAt = (c) => { const f = facilityData.find(f => f.coordinates && Math.hypot((f.coordinates[0] - c[0]) * .75, f.coordinates[1] - c[1]) < SITE_TOL); return f && f.coordinates ? f.coordinates.join(',') : null; };
    window.__setSiteShifts = function (list) {
        const M = new Map(list.map(x => [x.k, x.d])), sh = new Set();
        for (const p of pipeLines) {
            if (!p.sb) {
                const n = p.coords.length;
                p.o0 = p.coords[0].slice();
                p.o1 = p.coords[n - 1].slice();
                p.sb = [siteAt(p.o0), siteAt(p.o1)];
            }
            const n = p.coords.length, sbk = p.sb, w0 = sbk[0] && M.get(sbk[0]), w1 = sbk[1] && M.get(sbk[1]), a = (w0 || p.o0), b = (w1 || p.o1);
            if (w0 || w1)
                sh.add(p.rid);
            if (p.coords[0][0] !== a[0] || p.coords[0][1] !== a[1]) {
                p.coords[0] = a.slice();
                p.pv = -1;
                p.full = null;
            }
            if (p.coords[n - 1][0] !== b[0] || p.coords[n - 1][1] !== b[1]) {
                p.coords[n - 1] = b.slice();
                p.pv = -1;
                p.full = null;
            }
        }
        const a = [...sh].sort((x, y) => x - y).join(','), b = [...PR.shifted].sort((x, y) => x - y).join(',');
        if (a !== b) {
            PR.shifted = sh;
            PR.sig = null;
        }
    };
    function pipeReveal(now, lines) {
        const sch = lines.filter(p => p.schematic && !p.riverProxy), act = new Set(sch.map(p => p.key));
        for (const k of [...PR.done])
            if (!act.has(k))
                PR.done.delete(k);
        const feats = [], allDone = new Map();
        for (const p of sch) {
            let u = 1;
            if (!PR.done.has(p.key)) {
                u = PR.hold ? 0 : Math.max(0, Math.min(1, (now - Math.max(0, ((p.born || 0) - FV.A) / 1000)) / trunkDur(p.total)));
            }
            if (u < 1)
                allDone.set(p.key, false);
            else if (!allDone.has(p.key))
                allDone.set(p.key, true);
            if (PR.done.has(p.key)) {
                if (PR.shifted.has(p.rid))
                    feats.push({ type: 'Feature', properties: { key: p.key, color: p.color, opacity: .9 }, geometry: { type: 'LineString', coordinates: p.coords } });
                continue;
            }
            if (u <= 0)
                continue;
            const e = u >= 1 ? 1 : 1 - Math.pow(1 - u, 1.35), d = e * p.total, c = [p.coords[0]];
            for (let i = 1; i < p.cum.length; i++) {
                if (p.cum[i] <= d)
                    c.push(p.coords[i]);
                else {
                    c.push(pipeAt(p, d));
                    break;
                }
            }
            if (c.length > 1)
                feats.push({ type: 'Feature', properties: { key: p.key, color: p.color, opacity: .9 }, geometry: { type: 'LineString', coordinates: c } });
        }
        for (const [k, v] of allDone)
            if (v && !PR.hold)
                PR.done.add(k);
        const sig = [...PR.done].sort().join(',') + '|' + [...PR.shifted].join(',');
        if (sig !== PR.sig) {
            PR.sig = sig;
            map.setFilter('water-pipes-layer', ['all', ['in', ['get', 'key'], ['literal', [...PR.done]]], ['==', ['get', 'schematic'], true], ['!', ['in', ['get', 'rid'], ['literal', [...PR.shifted]]]]]);
        }
        if (feats.length || PR.had) {
            map.getSource('water-pipes-rv').setData(fc(feats));
            PR.had = feats.length > 0;
        }
    }
    const FV = { dpr: 1, W: 0, H: 0, ver: 0, A: performance.now(), key: null, last: 0, blank: true, started: false, building: false, polys: null, S: null, order: null, start: null, nb: 0, bp: 0, readyAt: 0, dc: [], tm: 0 };
    const FV_TIER = { motorway: 0, trunk: 0, primary: 0, secondary: 1, tertiary: 1, minor: 2, residential: 2, unclassified: 2, service: 3, living_street: 2, pedestrian: 3 }, FV_DELAY = [0, .25, .5];
    const fvMk = (id) => { const c = document.createElement('canvas'); c.id = id; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1'; return c; };
    const fvLayer = fvMk('flowlayer'), fvFx = fvMk('flowfx');
    canvas.after(fvLayer, fvFx);
    const lctx = fvLayer.getContext('2d'), fctx = fvFx.getContext('2d');
    /* Temporary route audit: hit-test only paths actually painted by the flow renderer. */
    const routeHoverPaths = [];
    // Area endpoints are representative anchors, never surveyed junctions or additional pipes.
    // Only existing displayed geometry is used; records without drawable endpoints remain unmapped.
    const facilityNames = new Set(facilityData.map(f => f.name));
    const areaDescription = (name) => {
        if (/sewer network|wastewater catchment/i.test(name))
            return 'Represents the wider wastewater collection network and catchment, not a single sewer junction.';
        if (/distribution network|distribution grid|arterial network|arterial potable network|bulk supply network|potable network|pressure zone|distribution sector|Cota 100 network/i.test(name))
            return 'Represents a wider water distribution system supplying its service area, not a single physical junction or a mapped set of pipes.';
        if (/aquifer|groundwater well network/i.test(name))
            return 'Represents a broader groundwater resource or abstraction system; the precise abstraction locations are not mapped here.';
        if (/Mediterranean Sea|River environmental|environmental return|upstream.*discharge|sea outfall/i.test(name))
            return 'Represents the receiving water body or environmental return area, not a verified exact discharge location.';
        if (/agricultur|irrigation|wetlands|industrial reuse|urban reuse|recreational reuse|street cleaning|green spaces|industry|aquifer seawater barrier/i.test(name))
            return 'Represents a reuse destination or service area; the exact delivery network is not mapped.';
        return null;
    };
    function areaEndpoint(name) { return name && !facilityNames.has(name) ? areaDescription(name) : null; }
    const areaLegend = byId('area-endpoint-legend');
    const areaLegendList = qs(areaLegend, '.area-endpoint-list');
    let areaLegendSignature = '', areaHits = [];
    const areaPulseStarts = new Map();
    function collectAreaEndpoints(lines) {
        const result = new Map();
        for (const p of lines) {
            const rec = routeHoverIndex.get(p.connectionId ?? '');
            if (!rec)
                continue;
            for (const [side, name] of [['origin', rec.origin], ['destination', rec.destination]]) {
                const description = areaEndpoint(name);
                if (!description)
                    continue;
                const coords = p.coords[side === 'origin' ? 0 : p.coords.length - 1];
                if (!coords)
                    continue;
                const key = name + '|' + coords.map(v => v.toFixed(5)).join(',');
                if (!result.has(key))
                    result.set(key, { name, description, coords, side, routes: [] });
                result.get(key).routes.push(p);
            }
        }
        return [...result.values()];
    }
    function updateAreaLegend(areas) {
        const names = [...new Map(areas.map((a) => [a.name, a])).values()].sort((a, b) => a.name.localeCompare(b.name));
        const signature = names.map(a => a.name).join('|');
        if (signature === areaLegendSignature)
            return;
        areaLegendSignature = signature;
        areaLegend.hidden = !names.length;
        areaLegendList.replaceChildren();
        for (const a of names) {
            const row = document.createElement('div'), dot = document.createElement('i'), label = document.createElement('span');
            dot.className = 'area-pulse-symbol';
            label.textContent = a.name;
            label.title = a.description;
            row.append(dot, label);
            areaLegendList.append(row);
        }
    }
    function drawAreaEndpoints(areas, ts) {
        areaHits = [];
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const present = new Set();
        for (const a of areas) {
            const key = a.name + '|' + a.coords.map(v => v.toFixed(5)).join(',');
            present.add(key);
            if (!areaPulseStarts.has(key))
                areaPulseStarts.set(key, ts);
            const phase = reduced ? .45 : ((ts - areaPulseStarts.get(key)) % 2000) / 2000;
            const pt = map.project(a.coords), x = pt.x, y = pt.y;
            if (x < -30 || y < -30 || x > FV.W + 30 || y > FV.H + 30)
                continue;
            fctx.save();
            fctx.setLineDash([]);
            fctx.fillStyle = 'rgba(16,86,221,.13)';
            fctx.beginPath();
            fctx.arc(x, y, 10, 0, Math.PI * 2);
            fctx.fill();
            fctx.strokeStyle = 'rgba(16,86,221,' + (.65 * (1 - phase) + .1) + ')';
            fctx.lineWidth = 1.6;
            fctx.beginPath();
            fctx.arc(x, y, 8 + phase * 15, 0, Math.PI * 2);
            fctx.stroke();
            fctx.fillStyle = '#1056dd';
            fctx.strokeStyle = '#fff';
            fctx.lineWidth = 1.2;
            fctx.beginPath();
            fctx.arc(x, y, 3.8, 0, Math.PI * 2);
            fctx.fill();
            fctx.stroke();
            fctx.restore();
            areaHits.push({ ...a, x, y });
        }
        for (const key of areaPulseStarts.keys())
            if (!present.has(key))
                areaPulseStarts.delete(key);
    }
    const routeHoverIndex = new Map(waterConnectionData.map(r => [r.id, r]));
    const routeHoverCtx = document.createElement('canvas').getContext('2d');
    const routeTip = document.createElement('div');
    routeTip.id = 'route-hover-tip';
    routeTip.setAttribute('role', 'tooltip');
    routeTip.hidden = true;
    document.body.append(routeTip);
    const routeStepNames = ['Natural water resources', 'Production & desalination', 'Distribution and consumption', 'Wastewater treatment', 'Regeneration & discharge'];
    const routeReasons = {
        C001: 'Shows raw water moving between reservoirs in the Ter system.',
        C002: 'Shows raw water moving downstream toward the Ter intake.',
        C003: 'Shows raw water reaching the treatment plant intake.',
        C004: 'Shows the raw-water supply from Baells toward Abrera.',
        C005: 'Shows the raw-water supply from Baells toward Sant Joan Despí.',
        C006: 'Shows upstream reservoir-to-reservoir transfer.',
        C007: 'Shows raw water from Sant Ponç toward Abrera.',
        C008: 'Shows raw water from Sant Ponç toward Sant Joan Despí.',
        C009: 'Shows treated water leaving production for a distribution hub.',
        C011: 'Shows the connection between Abrera production and Fontsanta.',
        C013: 'Shows treated Ter water reaching Trinitat.',
        C014: 'Shows water leaving Estrella for the urban network.',
        C017: 'Shows desalinated water entering the supply network.',
        C020: 'Shows bulk water entering Barcelona’s distribution network.',
        C022: 'Shows bulk water entering Barcelona’s distribution network.',
        C023: 'Shows the interconnection between the two distribution hubs.',
        C045: 'Shows collected wastewater going to treatment.',
        C046: 'Shows collected wastewater going to treatment.',
        C055: 'Shows transfer to a relay reservoir.',
        C056: 'Shows transfer between local storage levels.',
        C057: 'Shows supply toward the Cornellà distribution complex.',
        C058: 'Shows supply toward a relay reservoir.',
        C062: 'Shows treated water supplied to a Trinitat pressure tier.',
        C063: 'Shows treated water supplied to a Trinitat pressure tier.',
        C064: 'Shows treated water supplied to a Trinitat pressure tier.',
        C054: 'Shows desalinated water linked to the Ter supply system.',
        C092: 'Shows raw reservoir water entering production.',
        C093: 'Shows a regional link between production and regulation.',
        C094: 'Shows treated water reaching regional storage.',
        C095: 'Shows treated water reaching regional storage.',
        C100: 'Shows wastewater treatment linked to regeneration.',
        C101: 'Shows wastewater treatment linked to regeneration.',
        C102: 'Shows wastewater treatment linked to regeneration.',
        C103: 'Shows wastewater treatment linked to regeneration.',
        C121: 'Shows the storage-to-pumping relationship.',
        C126: 'Shows a reported link between local pressure tiers.',
        C129: 'Shows the reported supply to the higher pressure tier.',
        C134: 'Shows a reported contingency supply relationship.'
    };
    const layerWhy = { surface: 'Represents raw-water supply.', desal: 'Represents desalinated-water supply.', wellSupply: 'Represents groundwater used for supply.', supply: 'Represents water transfer or distribution.', domestic: 'Represents illustrative domestic supply.', loss: 'Represents non-billed water.', leak: 'Represents leakage toward the aquifer.', wells: 'Represents private groundwater extraction.', munwell: 'Represents municipal groundwater extraction.', metro: 'Represents historical metro groundwater extraction.', temporary: 'Represents temporary groundwater extraction.', waste: 'Represents wastewater moving toward treatment.', reuse: 'Represents regenerated-water reuse or return.', discharge: 'Represents a recorded discharge relationship.', runoff: 'Represents illustrative surface runoff, not a pipe.' };
    function routeHoverReason(p, _step) {
        const id = p.connectionId;
        const reason = (id && routeReasons[id]) || (id && /^C0(?:6[7-9]|7[0-6])$/.test(id) ? 'Shows a registered wastewater discharge relationship.' : layerWhy[p.key] || 'Represents a selected water-flow layer.');
        return reason + ' Assigned exclusively to this cycle step.';
    }
    const HIST_NOTE = { on: 'Documented as operating in this month. No flow quantity is shown for past months.', window: 'Within a documented activation window; the exact date is not confirmed.', unknown: 'Historical status unknown; this is not evidence that it was absent.', absent: '' };
    function hideRouteTip() { routeTip.hidden = true; }
    function showRouteTip(e, items) {
        routeTip.replaceChildren();
        const stepEl = document.querySelector('#scale-ring .rn.on'), step = stepEl ? Number(stepEl.dataset.i) + 1 : 0;
        const label = document.createElement('small');
        label.textContent = step ? 'Step ' + step + ' · ' + routeStepNames[step - 1] : 'Current water view';
        routeTip.append(label);
        for (const p of items.slice(0, 3)) {
            const rec = routeHoverIndex.get(p.connectionId ?? ''), heading = document.createElement('strong'), why = document.createElement('span');
            heading.textContent = rec ? rec.origin + (rec.direction === 'reversible' ? ' ↔ ' : ' → ') + rec.destination : (p.key === 'runoff' ? 'Surface runoff' : (layerWhy[p.key] || p.key).replace(/^Represents /, '').replace(/\.$/, ''));
            why.textContent = routeHoverReason(p, step);
            routeTip.append(heading, why);
            if (historical() && p.connectionId) {
                const st = document.createElement('em');
                st.textContent = HIST_NOTE[time.connectionClass(p.connectionId) ?? 'unknown'];
                routeTip.append(st);
            }
        }
        routeTip.hidden = false;
        const x = Math.min(e.clientX + 13, window.innerWidth - routeTip.offsetWidth - 8), y = e.clientY + 15 + routeTip.offsetHeight > window.innerHeight ? e.clientY - routeTip.offsetHeight - 10 : e.clientY + 15;
        routeTip.style.left = Math.max(8, x) + 'px';
        routeTip.style.top = Math.max(8, y) + 'px';
    }
    let routeHoverEvent = null, routeHoverRAF = 0;
    function inspectRouteHover() {
        routeHoverRAF = 0;
        const e = routeHoverEvent;
        if (!e)
            return hideRouteTip();
        const container = map.getContainer(), rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        if (x < 0 || y < 0 || x > rect.width || y > rect.height || !container.contains(e.target) || !CONNECTION_ROUTES_VISIBLE || map.isMoving())
            return hideRouteTip();
        const area = areaHits.find(a => Math.hypot(a.x - x, a.y - y) <= 23 && a.routes.some(r => routeVisible(r)));
        if (area) {
            routeTip.replaceChildren();
            const h = document.createElement('strong'), p = document.createElement('span');
            h.textContent = area.name;
            p.textContent = area.description;
            routeTip.append(h, p);
            routeTip.hidden = false;
            routeTip.style.left = Math.max(8, Math.min(e.clientX + 13, window.innerWidth - routeTip.offsetWidth - 8)) + 'px';
            routeTip.style.top = Math.max(8, Math.min(e.clientY + 15, window.innerHeight - routeTip.offsetHeight - 8)) + 'px';
            return;
        }
        const hits = [], seen = new Set();
        if (routeHoverCtx && getComputedStyle(fvFx).visibility !== 'hidden' && getComputedStyle(fvFx).display !== 'none' && Number(getComputedStyle(fvFx).opacity) > .05) {
            routeHoverCtx.lineCap = 'round';
            routeHoverCtx.lineJoin = 'round';
            for (const width of [5, 12]) {
                routeHoverCtx.lineWidth = width;
                for (let i = routeHoverPaths.length - 1; i >= 0; i--) {
                    const { p, path } = routeHoverPaths[i], id = p.connectionId || p.key + ':' + p.district;
                    if (seen.has(id) || !routeVisible(p) || !routeHoverCtx.isPointInStroke(path, x, y))
                        continue;
                    hits.push(p);
                    seen.add(id);
                }
                if (hits.length)
                    break;
            }
        }
        if (!hits.length && waterStage() === 1 && active('runoff')) {
            const layers = ['water-runoff', 'water-runoff-d0', 'water-runoff-d1', 'water-runoff-d2', 'water-runoff-d3'].filter(id => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') !== 'none');
            if (layers.length && map.queryRenderedFeatures([[x - 4, y - 4], [x + 4, y + 4]], { layers }).length)
                hits.push({ key: 'runoff' });
        }
        if (hits.length)
            showRouteTip(e, hits);
        else
            hideRouteTip();
    }
    document.addEventListener('pointermove', e => { if (e.pointerType === 'touch')
        return; routeHoverEvent = e; if (!routeHoverRAF)
        routeHoverRAF = requestAnimationFrame(inspectRouteHover); }, { passive: true });
    document.addEventListener('pointerleave', hideRouteTip);
    window.addEventListener('blur', hideRouteTip);
    map.on('movestart', hideRouteTip);
    board.addEventListener('change', hideRouteTip);
    const fvSprite = (() => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.25, 'rgba(150,200,255,.7)'); gr.addColorStop(1, 'rgba(110,168,249,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s; })();
    const tick = () => new Promise(r => setTimeout(r, 0));
    function fvSize() { const c = map.getContainer(), W = c.clientWidth, H = c.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2); if (W === FV.W && H === FV.H && d === FV.dpr)
        return; FV.W = W; FV.H = H; FV.dpr = d; for (const cv of [fvLayer, fvFx]) {
        cv.width = Math.round(W * d);
        cv.height = Math.round(H * d);
    } }
    const dBox = districts.map(d => { const g = d.geometry, P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const r of P)
        for (const q of r[0]) {
            if (q[0] < a)
                a = q[0];
            if (q[0] > c)
                c = q[0];
            if (q[1] < b)
                b = q[1];
            if (q[1] > e)
                e = q[1];
        } return { P, a, b, c, e }; });
    function distOf(x, y) { const p = [x, y]; for (let i = 0; i < dBox.length; i++) {
        const B = dBox[i];
        if (x < B.a || x > B.c || y < B.b || y > B.e)
            continue;
        if (B.P.some(r => insideRing(p, r[0]) && !r.slice(1).some(h => insideRing(p, h))))
            return i;
    } return -1; }
    const trunkLen = (i) => { const l = pipeLines.find(l => l.key === 'domestic' && l.district === i); return l ? l.total : metric(fontsanta, districts[i].center) * 1.35; };
    const trunkDur = (len) => Math.min(4.2, Math.max(1.2, len / 2400));
    async function fvCollect() {
        const flt = ['in', ['get', 'class'], ['literal', Object.keys(FV_TIER)]], seen = new Set(), polys = [];
        let n = 0;
        // one source only: mixing the coarse and the detailed tiles draws the same street twice, once as a simplified chord
        if (STREETS) {
            for (const o of STREETS) {
                if (++n % 3000 === 0)
                    await tick();
                const L = o.p;
                if (L.length < 2)
                    continue;
                const tier = SAVE.has(o.t) ? 1 : (o.t === 'Camí' || o.t === 'Passatge') ? 3 : 2;
                let run = [], rd = [], rin = null;
                const flush = () => { if (run.length > 1)
                    polys.push({ L: run, d: rin ? rd[rd.length >> 1] : -1, tier }); run = []; rd = []; };
                for (const q of L) {
                    const d = distOf(q[0], q[1]), inn = d >= 0;
                    if (rin !== null && inn !== rin) {
                        const lastq = run[run.length - 1];
                        flush();
                        run = [lastq];
                        rd = [d];
                    }
                    rin = inn;
                    run.push(q);
                    rd.push(d);
                }
                flush();
            }
            // the distribution hubs: a pipe from each station to the nearest street of the network (Fontsanta lies outside the city boundary but supplies it)
            const tri = facilityData.find(f => f.name === 'Trinitat' && f.coordinates);
            for (const h of [fontsanta, tri ? tri.coordinates : null]) {
                if (!h)
                    continue;
                let best = null, bd = 1e18;
                for (const o of STREETS)
                    for (const q of o.p) {
                        const d = ((q[0] - h[0]) * .75) ** 2 + (q[1] - h[1]) ** 2;
                        if (d < bd) {
                            bd = d;
                            best = q;
                        }
                    }
                if (best && bd > 1.6e-9)
                    polys.push({ L: [h, best], d: -1, tier: 0 });
            }
            return polys;
        }
        let used = false;
        for (const src of ['osm-detail', 'osm']) {
            if (used)
                break;
            let fs = [];
            try {
                fs = map.querySourceFeatures(src, { sourceLayer: 'transportation', filter: flt });
            }
            catch (e) {
                console.warn('streets', src, e);
            }
            if (fs.length)
                used = true;
            for (const f of fs) {
                if (++n % 3000 === 0)
                    await tick();
                const p = f.properties || {};
                if (p.brunnel === 'tunnel')
                    continue;
                const tier = FV_TIER[p.class];
                if (tier == null)
                    continue;
                const g = f.geometry, lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : null;
                if (!lines)
                    continue;
                for (const L of lines) {
                    if (L.length < 2)
                        continue;
                    const a = L[0], b = L[L.length - 1], k = tier + ':' + a[0].toFixed(5) + ',' + a[1].toFixed(5) + ';' + b[0].toFixed(5) + ',' + b[1].toFixed(5) + ';' + L.length;
                    if (seen.has(k))
                        continue;
                    seen.add(k);
                    let run = [], rd = [], rin = null;
                    const flush = () => { if (run.length > 1)
                        polys.push({ L: run, d: rin ? rd[rd.length >> 1] : -1, tier }); run = []; rd = []; };
                    for (const q of L) {
                        const d = distOf(q[0], q[1]), inn = d >= 0;
                        if (rin !== null && inn !== rin) {
                            const lastq = run[run.length - 1];
                            flush();
                            run = [lastq];
                            rd = [d];
                        }
                        rin = inn;
                        run.push(q);
                        rd.push(d);
                    }
                    flush();
                }
            }
        }
        return polys;
    }
    async function fvProject() {
        const X1 = [], Y1 = [], X2 = [], Y2 = [], SD = [], TR = [], DS = [], OT = [];
        FV.dc = districts.map((d) => { const p = map.project(d.center); return [p.x, p.y]; });
        const rmax = new Float32Array(districts.length).fill(1);
        const polys = FV.polys;
        for (let i = 0; i < polys.length; i++) {
            const { L, d: d0, tier } = polys[i], d = d0 < 0 ? 0 : d0, dc = FV.dc[d], OUT = d0 < 0 ? 1 : 0;
            let pa = map.project(L[0]);
            for (let j = 1; j < L.length; j++) {
                const pb = map.project(L[j]), dx = pb.x - pa.x, dy = pb.y - pa.y, len = Math.hypot(dx, dy), k = Math.max(1, Math.ceil(len / 10));
                for (let s = 0; s < k; s++) {
                    const u0 = s / k, u1 = (s + 1) / k, x1 = pa.x + dx * u0, y1 = pa.y + dy * u0, x2 = pa.x + dx * u1, y2 = pa.y + dy * u1, ds = Math.hypot((x1 + x2) / 2 - dc[0], (y1 + y2) / 2 - dc[1]);
                    X1.push(x1);
                    Y1.push(y1);
                    X2.push(x2);
                    Y2.push(y2);
                    SD.push(d);
                    TR.push(tier);
                    OT.push(OUT);
                    DS.push(ds);
                    if (!OUT && ds > rmax[d])
                        rmax[d] = ds;
                }
                pa = pb;
            }
            if (i % 2500 === 2499)
                await tick();
        }
        const n = X1.length, sn = new Float32Array(n);
        for (let i = 0; i < n; i++)
            sn[i] = DS[i] / rmax[SD[i]];
        FV.S = { n, x1: Float32Array.from(X1), y1: Float32Array.from(Y1), x2: Float32Array.from(X2), y2: Float32Array.from(Y2), sd: Uint8Array.from(SD), tr: Uint8Array.from(TR), out: Uint8Array.from(OT), sn };
    }
    function fvSchedule() {
        const S = FV.S;
        if (!S)
            return;
        const sel = selection === 'all' ? -1 : +selection, dom = active('domestic'), n = S.n, t = new Float32Array(n), off = Math.max(0, (FV.readyAt - FV.A) / 1000);
        // colour code: each district keeps its flow-intensity colour (lighter on the secondary streets)
        const vals = districts.map(d => d.values[3]), vmin = Math.min(...vals), vmax = Math.max(...vals);
        const dcol = districts.map((d, i) => { const l = pipeLines.find(l => l.key === 'domestic' && l.district === i); return flowColor(vals[i]); });
        const qcol = FV.qcol = [];
        for (let q = 0; q < districts.length * 4; q++) {
            qcol.push(dcol[Math.floor(q / 4)]);
        }
        FV.colFn = (q) => qcol[q];
        // the water fans out from the two distribution hubs across every street, nearest streets first
        const tri = facilityData.find(f => f.name === 'Trinitat' && f.coordinates), hubs = [fontsanta, tri && tri.coordinates ? tri.coordinates : fontsanta].map(c => map.project(c));
        // water travels along the streets themselves: shortest street-path distance from the hubs
        const G = 4, nid = new Map(), na = new Int32Array(n), nbv = new Int32Array(n);
        let nn = 0;
        const nx = [], ny = [];
        const node = (x, y) => {
            const cx = Math.floor(x / G), cy = Math.floor(y / G);
            for (let a = -1; a <= 1; a++)
                for (let b = -1; b <= 1; b++) {
                    const l = nid.get((cx + a) * 100003 + cy + b);
                    if (l)
                        for (const v of l)
                            if ((nx[v] - x) ** 2 + (ny[v] - y) ** 2 < 2.25)
                                return v;
                }
            const v = nn++, k = cx * 100003 + cy;
            (nid.get(k) || nid.set(k, []).get(k)).push(v);
            nx.push(x);
            ny.push(y);
            return v;
        };
        for (let i = 0; i < n; i++) {
            na[i] = node(S.x1[i], S.y1[i]);
            nbv[i] = node(S.x2[i], S.y2[i]);
        }
        const deg = new Int32Array(nn + 1);
        for (let i = 0; i < n; i++) {
            deg[na[i] + 1]++;
            deg[nbv[i] + 1]++;
        }
        for (let v = 0; v < nn; v++)
            deg[v + 1] += deg[v];
        const adj = new Int32Array(2 * n), fill = deg.slice();
        for (let i = 0; i < n; i++) {
            adj[fill[na[i]]++] = i;
            adj[fill[nbv[i]]++] = i;
        }
        const dj = (srcs, wantPred) => {
            const dist = new Float64Array(nn).fill(Infinity), pred = wantPred ? new Int32Array(nn).fill(-1) : null, heap = [];
            const push = (d, v) => { heap.push([d, v]); let i = heap.length - 1; while (i > 0) {
                const p = (i - 1) >> 1;
                if (heap[p][0] <= heap[i][0])
                    break;
                [heap[p], heap[i]] = [heap[i], heap[p]];
                i = p;
            } };
            const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) {
                heap[0] = last;
                let i = 0;
                for (;;) {
                    let l = 2 * i + 1, r = l + 1, m = i;
                    if (l < heap.length && heap[l][0] < heap[m][0])
                        m = l;
                    if (r < heap.length && heap[r][0] < heap[m][0])
                        m = r;
                    if (m === i)
                        break;
                    [heap[m], heap[i]] = [heap[i], heap[m]];
                    i = m;
                }
            } return top; };
            for (const [v, d0] of srcs)
                if (d0 < dist[v]) {
                    dist[v] = d0;
                    push(d0, v);
                }
            while (heap.length) {
                const [d, v] = pop();
                if (d > dist[v])
                    continue;
                for (let k = deg[v]; k < deg[v + 1]; k++) {
                    const i = adj[k], w = na[i] === v ? nbv[i] : na[i], l = Math.hypot(S.x2[i] - S.x1[i], S.y2[i] - S.y1[i]), nd = d + l;
                    if (nd < dist[w]) {
                        dist[w] = nd;
                        if (pred)
                            pred[w] = i;
                        push(nd, w);
                    }
                }
            }
            return { dist, pred };
        };
        const src = hubs.map((h) => { let bv = -1, bd = 1e18; for (let v = 0; v < nn; v++) {
            const d = (nx[v] - h.x) ** 2 + (ny[v] - h.y) ** 2;
            if (d < bd) {
                bd = d;
                bv = v;
            }
        } return bv >= 0 ? [bv, Math.sqrt(bd)] : null; }).filter((x) => x !== null);
        const { dist } = dj(src, false);
        // the stem: from each station along the street network to the first street inside the city
        const inNode = new Uint8Array(nn);
        for (let i = 0; i < n; i++)
            if (!S.out[i]) {
                inNode[na[i]] = 1;
                inNode[nbv[i]] = 1;
            }
        const feeder = new Uint8Array(n);
        for (const sc of src) {
            const R = dj([sc], true);
            let best = -1, bd = Infinity;
            for (let v = 0; v < nn; v++)
                if (inNode[v] && R.dist[v] < bd) {
                    bd = R.dist[v];
                    best = v;
                }
            const prd = R.pred;
            let v = best;
            while (v >= 0 && prd[v] >= 0) {
                const i = prd[v];
                feeder[i] = 1;
                v = na[i] === v ? nbv[i] : na[i];
            }
        }
        const show = (i) => !S.out[i] || feeder[i];
        let dmax = 1;
        for (let i = 0; i < n; i++)
            if (show(i)) {
                const dd = (dist[na[i]] + dist[nbv[i]]) / 2;
                if (isFinite(dd) && dd > dmax)
                    dmax = dd;
            }
        const start0 = Math.max(off, .35);
        let mxT = 0, kept = 0;
        for (let i = 0; i < n; i++) {
            const d = S.sd[i], dd = (dist[na[i]] + dist[nbv[i]]) / 2;
            if (!dom || !show(i) || (sel >= 0 && !S.out[i] && d !== sel) || !isFinite(dd)) {
                t[i] = -1;
                continue;
            }
            const v = start0 + 7 * Math.pow(dd / dmax, .85);
            t[i] = v;
            kept++;
            if (v > mxT)
                mxT = v;
        }
        const nb = Math.ceil(mxT / .04) + 2, cnt = new Uint32Array(nb + 2);
        for (let i = 0; i < n; i++)
            if (t[i] >= 0)
                cnt[Math.floor(t[i] / .04) + 1]++;
        for (let b = 1; b <= nb + 1; b++)
            cnt[b] += cnt[b - 1];
        const start = cnt.slice(), order = new Uint32Array(kept), pos = cnt.slice();
        for (let i = 0; i < n; i++)
            if (t[i] >= 0)
                order[pos[Math.floor(t[i] / .04)]++] = i;
        FV.order = order;
        FV.start = start;
        FV.nb = nb;
        FV.bp = 0;
        fvSize();
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, fvLayer.width, fvLayer.height);
    }
    function fvRange(ctx, from, to, wA, wB, col) {
        const S = FV.S, o = FV.order, st = FV.start;
        if (to <= from)
            return;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const paths = new Array(districts.length * 4).fill(null);
        for (let k = st[from]; k < st[to]; k++) {
            const i = o[k], q = S.sd[i] * 4 + S.tr[i], p = paths[q] || (paths[q] = new Path2D());
            p.moveTo(S.x1[i], S.y1[i]);
            p.lineTo(S.x2[i], S.y2[i]);
        }
        for (let q = 0; q < paths.length; q++) {
            if (!paths[q])
                continue;
            ctx.lineWidth = [wA, wB, wB * .8, wB * .65][Math.min(3, Math.floor(q % 4))];
            ctx.strokeStyle = (typeof col === 'function' ? col(q) : col);
            ctx.stroke(paths[q]);
        }
    }
    function fvPx(p) { if (p.pv === FV.ver)
        return; const n = p.coords.length, xy = new Float32Array(n * 2); for (let i = 0; i < n; i++) {
        const q = map.project(p.coords[i]);
        xy[2 * i] = q.x;
        xy[2 * i + 1] = q.y;
    } p.xy = xy; p.pv = FV.ver; p.full = null; let L = 0; for (let i = 1; i < n; i++)
        L += Math.hypot(xy[2 * i] - xy[2 * i - 2], xy[2 * i + 1] - xy[2 * i - 1]); p.pxlen = L; p.mpp = p.total / (L || 1); }
    function fvSeg(p, d0, d1) {
        const xy = p.xy, cum = p.cum, n = cum.length;
        d0 = Math.max(0, d0);
        d1 = Math.min(p.total, d1);
        if (d1 <= d0 || n < 2)
            return null;
        const at = (d) => { let lo = 1, hi = n - 1; while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (cum[m] < d)
                lo = m + 1;
            else
                hi = m;
        } const seg = cum[lo] - cum[lo - 1] || 1, f = Math.max(0, Math.min(1, (d - cum[lo - 1]) / seg)); return [xy[2 * lo - 2] + (xy[2 * lo] - xy[2 * lo - 2]) * f, xy[2 * lo - 1] + (xy[2 * lo + 1] - xy[2 * lo - 1]) * f, lo]; };
        const a = at(d0), b = at(d1), path = new Path2D();
        if (p.breaks) {
            let pen = false;
            for (let i = a[2]; i <= b[2]; i++) {
                if (p.breaks.has(i)) {
                    pen = false;
                    continue;
                }
                const span = cum[i] - cum[i - 1];
                if (span <= 0)
                    continue;
                const lo = Math.max(d0, cum[i - 1]), hi = Math.min(d1, cum[i]);
                if (hi <= lo)
                    continue;
                const x = xy[2 * i - 2], y = xy[2 * i - 1], dx = xy[2 * i] - x, dy = xy[2 * i + 1] - y, f = (lo - cum[i - 1]) / span, g = (hi - cum[i - 1]) / span;
                if (!pen)
                    path.moveTo(x + dx * f, y + dy * f);
                path.lineTo(x + dx * g, y + dy * g);
                pen = true;
            }
            return path;
        }
        path.moveTo(a[0], a[1]);
        for (let i = a[2]; i < b[2]; i++)
            path.lineTo(xy[2 * i], xy[2 * i + 1]);
        path.lineTo(b[0], b[1]);
        return path;
    }
    function fvGlow(path, w1, a1, w2, a2) { if (!path)
        return; fctx.setLineDash([]); fctx.lineCap = 'round'; fctx.strokeStyle = 'rgba(150,205,255,' + a1 + ')'; fctx.lineWidth = w1; fctx.stroke(path); fctx.strokeStyle = 'rgba(235,246,255,' + a2 + ')'; fctx.lineWidth = w2; fctx.stroke(path); }
    function fvPath(p, head) {
        const xy = p.xy, cum = p.cum, n = cum.length, path = new Path2D();
        path.moveTo(xy[0], xy[1]);
        let hx = xy[0], hy = xy[1];
        for (let i = 1; i < n; i++) {
            if (p.breaks?.has(i)) {
                if (cum[i] > head)
                    return { path, hx, hy, headHidden: true };
                hx = xy[2 * i];
                hy = xy[2 * i + 1];
                path.moveTo(hx, hy);
                continue;
            }
            if (cum[i] <= head) {
                hx = xy[2 * i];
                hy = xy[2 * i + 1];
                path.lineTo(hx, hy);
            }
            else {
                const f = (head - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
                hx = xy[2 * i - 2] + (xy[2 * i] - xy[2 * i - 2]) * f;
                hy = xy[2 * i - 1] + (xy[2 * i + 1] - xy[2 * i - 1]) * f;
                path.lineTo(hx, hy);
                break;
            }
        }
        return { path, hx, hy };
    }
    function fvFrame(ts) {
        requestAnimationFrame(fvFrame);
        if (ts - FV.last < 33)
            return;
        FV.last = ts;
        routeHoverPaths.length = 0;
        if (FV.order && !FV.S)
            return;
        const lines = pipeLines.filter(l => routeVisible(l) && (l.district < 0 || selection === 'all' || l.district === +selection));
        // A destination halo starts only after at least one of its visible incoming paths has finished revealing.
        const completedAreaLines = [];
        areaHits = [];
        pipeReveal((performance.now() - FV.A) / 1000, lines);
        if (!lines.length && !FV.order) {
            updateAreaLegend([]);
            if (!FV.blank) {
                fctx.setTransform(1, 0, 0, 1, 0, 0);
                fctx.clearRect(0, 0, fvFx.width, fvFx.height);
                FV.blank = true;
            }
            return;
        }
        FV.blank = false;
        fvSize();
        const now = (performance.now() - FV.A) / 1000;
        fctx.setTransform(FV.dpr, 0, 0, FV.dpr, 0, 0);
        fctx.clearRect(0, 0, FV.W, FV.H);
        if (FV.order) {
            const raw = Math.floor(now / .04) + 1, b = Math.min(FV.nb, raw), cl = (v) => Math.max(0, Math.min(FV.nb, v));
            if (b > FV.bp) {
                lctx.setTransform(FV.dpr, 0, 0, FV.dpr, 0, 0);
                fvRange(lctx, FV.bp, b, 1.5, 1.1, FV.colFn);
                FV.bp = b;
            }
            if (raw < FV.nb + 10) {
                fvRange(fctx, cl(raw - 10), cl(raw - 4), 2.6, 2.0, 'rgba(60,130,255,.3)');
                fvRange(fctx, cl(raw - 4), b, 1.9, 1.5, 'rgba(120,175,255,.9)');
            }
            // living water: bright pulses keep travelling outward through the revealed network
            if (FV.nb > 8) {
                const P = FV.nb + 34, np = Math.max(2, Math.min(4, Math.round(FV.nb / 60)));
                for (let k = 0; k < np; k++) {
                    const q = (now * 16 + k * P / np) % P, hi = Math.min(b, cl(Math.floor(q))), lo = cl(Math.floor(q) - 16);
                    if (hi > lo) {
                        fvRange(fctx, lo, hi, 2.8, 2.2, 'rgba(110,170,255,.2)');
                        fvRange(fctx, Math.max(lo, hi - 6), hi, 1.8, 1.4, 'rgba(225,240,255,.8)');
                    }
                }
            }
        }
        fctx.lineCap = fctx.lineJoin = 'round';
        for (const p of lines) {
            if (p.key === 'domestic' && p.district >= 0)
                continue;
            fvPx(p);
            const dur = trunkDur(p.total), start = Math.max(0, ((p.born || 0) - FV.A) / 1000), u = Math.max(0, Math.min(1, (now - start) / dur));
            if (now < start)
                continue;
            const e = u >= 1 ? 1 : 1 - Math.pow(1 - u, 1.35);
            let r;
            if (e >= 1) {
                r = p.full || (p.full = fvPath(p, p.total));
            }
            else
                r = fvPath(p, e * p.total);
            routeHoverPaths.push({ p, path: r.path });
            if (u >= 1)
                completedAreaLines.push(p);
            fctx.setLineDash([]);
            fctx.strokeStyle = p.unknown ? 'rgba(35,52,68,.38)' : 'rgba(120,175,250,.1)';
            fctx.lineWidth = p.roadProxy ? 3 : 4;
            fctx.stroke(r.path);
            fctx.globalAlpha = p.pale ? .6 : .95;
            fctx.strokeStyle = p.color;
            fctx.lineWidth = p.roadProxy ? 1.5 : 1.6;
            fctx.stroke(r.path);
            fctx.globalAlpha = 1;
            {
                const mppx = p.mpp, L = 70 * mppx;
                if (u < 1) {
                    const h = e * p.total;
                    fvGlow(fvSeg(p, h - L, h), p.roadProxy ? 2.6 : 5, .2, p.roadProxy ? 1.9 : 2.2, .85);
                }
                else {
                    const np = Math.max(1, Math.round(p.pxlen / 230)), sp = p.total / np, ph = (ts / 1000 * 72 * mppx) % sp;
                    for (let k = 0; k < np; k++) {
                        const hd = ph + k * sp;
                        fvGlow(fvSeg(p, hd - L * .8, hd), p.roadProxy ? 2.8 : 4.5, .14, p.roadProxy ? 1.8 : 1.9, .75);
                    }
                }
            }
            if (u < 1 && !r.headHidden)
                fctx.drawImage(fvSprite, r.hx - 13, r.hy - 13, 26, 26);
            else if (p.key === 'domestic' && p.district >= 0) {
                const age = now - start - dur;
                if (age < 1.5) {
                    const pxy = p.xy, k = pxy.length, x = pxy[k - 2], y = pxy[k - 1];
                    fctx.strokeStyle = `rgba(62,132,240,${.65 * (1 - age / 1.5)})`;
                    fctx.lineWidth = 2;
                    fctx.beginPath();
                    fctx.arc(x, y, 6 + age * 26, 0, 7);
                    fctx.stroke();
                }
            }
        }
        const areas = collectAreaEndpoints(completedAreaLines);
        updateAreaLegend(areas);
        drawAreaEndpoints(areas, ts);
    }
    function fvEnsure() {
        if (FV.S || FV.started)
            return;
        FV.started = true;
        if (STREETS) {
            fvBuild();
            return;
        }
        try {
            map.addSource('osm-detail', { type: 'vector', url: 'https://tiles.openfreemap.org/planet', tileSize: 64 });
            map.addLayer({ id: 'osm-detail-load', type: 'line', source: 'osm-detail', 'source-layer': 'transportation', filter: ['==', ['get', 'class'], '__none__'], paint: { 'line-opacity': .01 } });
        }
        catch (e) {
            console.warn('detail source', e);
        }
        const go = () => { if (FV.S || FV.building)
            return; clearTimeout(FV.tm); FV.tm = window.setTimeout(fvBuild, 450); };
        map.on('sourcedata', e => { if (e.sourceId === 'osm-detail' && map.isSourceLoaded('osm-detail'))
            go(); });
        map.on('idle', go);
        go();
    }
    async function fvTilesReady() {
        if (STREETS)
            return;
        // wait (up to ~9 s) until the detailed street tiles of the current view have finished loading
        await new Promise(r => { let d = false; const f = () => { if (!d) {
            d = true;
            r();
        } }; map.once('idle', f); setTimeout(f, 2500); });
        for (let k = 0; k < 20 && !map.isSourceLoaded('osm-detail'); k++)
            await new Promise(r => setTimeout(r, 350));
    }
    async function fvBuild() {
        if (FV.building || FV.S)
            return;
        if (!STREETS && !map.isSourceLoaded('osm-detail'))
            return;
        FV.building = true;
        try {
            FV.polys = await fvCollect();
            FV.collZ = map.getZoom();
            await fvProject();
            FV.readyAt = performance.now();
            if (waterStage() === 3 && active('domestic'))
                fvSchedule();
        }
        catch (e) {
            console.error('Street network', e);
        }
        finally {
            FV.building = false;
        }
    }
    function flowSync() {
        hideRouteTip();
        routeHoverPaths.length = 0;
        areaHits = [];
        areaPulseStarts.clear();
        updateAreaLegend([]);
        if (!CONNECTION_ROUTES_VISIBLE)
            return;
        const keys = [...new Set(routes.filter(routeVisible).map(r => r.key))].sort().join(','), k = keys + '|' + selection + '|' + waterStage() + '|' + (historical() ? 'h' : 'c');
        if (k === FV.key)
            return;
        FV.key = k;
        FV.A = performance.now();
        FV.bp = 0;
        FV.order = null;
        fvSize();
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, fvLayer.width, fvLayer.height);
        fctx.setTransform(1, 0, 0, 1, 0, 0);
        fctx.clearRect(0, 0, fvFx.width, fvFx.height);
        FV.blank = true;
    }
    window.__flowRefit = async () => {
        if (!CONNECTION_ROUTES_VISIBLE)
            return;
        FV.ver++;
        FV.W = 0;
        fvSize();
        for (let k = 0; k < 60 && FV.building; k++)
            await new Promise(r => setTimeout(r, 100));
        const cityNow = window.__isCityView && window.__isCityView();
        // the street network must be read at the city zoom: at wider zooms the tiles only hold the main roads
        if (FV.started && !FV.building && cityNow && Math.abs(map.getZoom() - (FV.collZ || 0)) > .8) {
            FV.building = true;
            try {
                await fvTilesReady();
                FV.polys = await fvCollect();
                FV.collZ = map.getZoom();
                FV.S = null;
                await fvProject();
                FV.readyAt = performance.now();
            }
            catch (e) {
                console.error(e);
            }
            FV.building = false;
        }
        else if (FV.polys && !FV.building) {
            FV.building = true;
            FV.S = null;
            try {
                await fvProject();
            }
            catch (e) {
                console.error(e);
            }
            FV.building = false;
        }
        FV.key = null;
        flowSync();
    };
    /** The shared clock changed: restyle the lines for past months (unknown colour, no 2025 amounts) and redraw. */
    let lastMode = '';
    time.subscribe(() => {
        const h = historical(), mode = h ? 'h' : 'c', changed = mode !== lastMode;
        lastMode = mode;
        for (const l of pipeLines) {
            if (l.color25 === undefined) {
                l.color25 = l.color;
                l.pale25 = l.pale;
                l.unknown25 = l.unknown;
            }
            const c = h && l.connectionId ? time.connectionClass(l.connectionId) : null;
            l.color = h ? flowColor(null) : l.color25;
            l.unknown = h ? true : !!l.unknown25;
            l.pale = h ? c !== 'on' : !!l.pale25;
        }
        // a mode change redraws everything; a month change only adds or removes the connections whose state changed
        if (changed) {
            PR.done.clear();
            PR.sig = null;
            FV.key = null;
        }
        flowSync();
    });
    if (CONNECTION_ROUTES_VISIBLE)
        requestAnimationFrame(fvFrame);
    function updatePipes() { flowSync(); }
    window.__waterViewChanged = updatePipes;
    const routeStatus = document.createElement('small');
    routeStatus.style.display = 'block';
    routeStatus.style.margin = '6px 0';
    routeStatus.setAttribute('role', 'status');
    let _rs;
    routeStatus.textContent = 'Selected connections animation is illustrative and does not represent mapped water network.';
    groupsEl.before(routeStatus);
    let routingBusy = false;
    const completed = new Set(routes.filter(r => r.marine || r.schematic));
    const failed = new Set();
    async function roadGeometry(r) {
        const way = r.coords.map(p => p.map(x => x.toFixed(6)).join(',')).join(';');
        const url = 'https://routing.openstreetmap.de/routed-car/route/v1/driving/' + way + '?overview=full&geometries=geojson&steps=false&alternatives=false&generate_hints=false';
        const ctl = new AbortController();
        const timeout = setTimeout(() => ctl.abort(), 16000);
        try {
            const response = await fetch(url, { signal: ctl.signal });
            if (!response.ok)
                throw Error('HTTP ' + response.status);
            const data = await response.json();
            const coords = data.routes?.[0]?.geometry?.coordinates;
            if (data.code !== 'Ok' || !Array.isArray(coords) || coords.length < 2)
                throw Error('No road geometry');
            return coords;
        }
        finally {
            clearTimeout(timeout);
        }
    }
    const RCACHE = 'dul-road-routes-v5';
    let rcache = {};
    try {
        rcache = JSON.parse(localStorage.getItem(RCACHE) || '{}') || {};
    }
    catch (e) {
        rcache = {};
    }
    const rid = (r) => r.coords.map(p => p[0].toFixed(4) + ',' + p[1].toFixed(4)).join(';');
    const bakedReady = CONNECTION_ROUTES_VISIBLE ? fetch('../routes_baked.json').then(x => x.ok ? x.json() : null).then(j => { if (j && typeof j === 'object')
        for (const k in j)
            if (!rcache[k])
                rcache[k] = j[k]; }).catch(() => { }) : Promise.resolve();
    let rcDirty = false, rcTimer = 0;
    function rcSave() { if (!rcDirty || rcTimer)
        return; rcTimer = window.setTimeout(() => { rcTimer = 0; rcDirty = false; try {
        localStorage.setItem(RCACHE, JSON.stringify(rcache));
    }
    catch (e) { } }, 800); }
    const PIPE_REVEAL_MS = 6000;
    let pipeTimer = 0, revealAt = 0;
    function flushPipes(now) { const go = () => { pipeTimer = 0; map.getSource('water-pipes').setData(fc(pipeFeatures)); }; if (now) {
        clearTimeout(pipeTimer);
        go();
        return;
    } if (!pipeTimer)
        pipeTimer = window.setTimeout(go, Math.max(150, revealAt - Date.now())); }
    const inflight = new Set();
    async function loadRoads() {
        if (!CONNECTION_ROUTES_VISIBLE)
            return;
        if (routingBusy)
            return;
        routingBusy = true;
        await bakedReady;
        revealAt = Date.now() + PIPE_REVEAL_MS;
        const eligible = (r) => !completed.has(r) && !failed.has(r) && !inflight.has(r) && routeVisible(r) && (r.district == null || selection === 'all' || r.district === +selection);
        let done = 0;
        const total = routes.filter(eligible).length;
        const worker = async () => {
            for (;;) {
                const r = routes.find(eligible);
                if (!r)
                    return;
                inflight.add(r);
                try {
                    const id = rid(r);
                    let coords = rcache[id];
                    if (!coords) {
                        coords = await roadGeometry(r);
                        rcache[id] = coords.map((c) => [+c[0].toFixed(5), +c[1].toFixed(5)]);
                        rcDirty = true;
                        rcSave();
                    }
                    buildPipe({ ...r, coords });
                    completed.add(r);
                    flushPipes();
                }
                catch (e) {
                    failed.add(r);
                    console.warn('Street route unavailable', r.key, e);
                }
                finally {
                    inflight.delete(r);
                    done++;
                    _rs = 'Loading mapped streets… ' + Math.min(done, total) + '/' + total;
                }
            }
        };
        try {
            _rs = 'Loading mapped streets…';
            await Promise.all([worker(), worker(), worker(), worker()]);
        }
        finally {
            routingBusy = false;
            flushPipes(true);
            const n = routes.filter(r => failed.has(r) && active(r.key)).length;
            _rs = n ? n + ' road route(s) unavailable. Use Retry to reload.' : 'Selected connections: ICGC river sections and OSM road proxies. River gaps remain unmapped; purple = unknown annual quantity. Animation is illustrative.';
            retryRoads.hidden = true;
            if (routes.some(eligible))
                loadRoads();
        }
    }
    const retryRoads = document.createElement('button');
    retryRoads.textContent = 'Retry road routes';
    retryRoads.hidden = true;
    routeStatus.after(retryRoads);
    retryRoads.onclick = () => { failed.clear(); loadRoads(); };
    // Replace handlers only after the native pipe layer exists.
    const ct = byId('connections-toggle');
    ct.hidden = !CONNECTION_ROUTES_VISIBLE;
    ct.disabled = !CONNECTION_ROUTES_VISIBLE;
    function syncConnectionButton() { ct.textContent = inputs.some(e => defaultConnections.has(e.dataset.key ?? '') && e.checked) ? 'Hide water connections' : 'Show water connections'; }
    ct.onclick = () => { const show = !inputs.some(e => defaultConnections.has(e.dataset.key ?? '') && e.checked); inputs.forEach(e => { if (defaultConnections.has(e.dataset.key ?? ''))
        e.checked = show; }); update(); updatePipes(); syncConnectionButton(); };
    inputs.forEach(e => e.onchange = () => { update(); updatePipes(); loadRoads(); syncConnectionButton(); });
    const originalPick = pick.onchange;
    pick.onchange = () => { originalPick(); updatePipes(); loadRoads(); };
    for (const id of ['allwater', 'nowater']) {
        const el = byId(id), old = el.onclick;
        el.onclick = () => { old(); updatePipes(); loadRoads(); syncConnectionButton(); };
    }
    updatePipes();
    let seed = 2025;
    function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    const particles = [];
    for (let i = 0; i < 950; i++) {
        let p = [2.052 + rand() * .176, 41.317 + rand() * .152];
        if (inside(p))
            particles.push({ p, phase: rand(), size: rand() });
    }
    function selectedPoint(p) { if (selection === 'all')
        return true; const g = districts[+selection].geometry; return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).some(r => insideRing(p, r[0]) && !r.slice(1).some(h => insideRing(p, h))); }
    const CAPCLS = { major: ['motorway', 'trunk', 'primary'], mid: ['secondary', 'tertiary'], minor: ['minor', 'service'] };
    function nvH(ix, iy, s) { let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function nvN(x, y, s) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = nvH(ix, iy, s), b = nvH(ix + 1, iy, s), c = nvH(ix, iy + 1, s), d = nvH(ix + 1, iy + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    function nvF(x, y) { return nvN(x, y, 3) * .58 + nvN(x * 2.1, y * 2.1, 11) * .3 + nvN(x * 4.3, y * 4.3, 23) * .12; }
    const nvSm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    function nvWet(u) { if (u < .10)
        return 1; if (u < .60)
        return 1 - nvSm((u - .10) / .5); if (u < .80)
        return 0; return nvSm((u - .80) / .2); }
    function nvSoak(u) { const x = (u - .08) / .84; return (x <= 0 || x >= 1) ? 0 : Math.pow(Math.sin(Math.PI * x), 1.1); }
    // simplified outlines for the 'within' street filters (the full city polygon has thousands of vertices)
    function nvSimp(g, tol) {
        const dp = (pts) => { if (pts.length < 5)
            return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]]; while (st.length) {
            const [a, b] = st.pop();
            let md = 0, mi = -1;
            const A = pts[a], B = pts[b], dx = (B[0] - A[0]) * .75, dy = B[1] - A[1], L2 = dx * dx + dy * dy;
            for (let i = a + 1; i < b; i++) {
                const P = pts[i], px = (P[0] - A[0]) * .75, py = P[1] - A[1];
                const t = L2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / L2)) : 0, ex = px - t * dx, ey = py - t * dy, d = Math.sqrt(ex * ex + ey * ey);
                if (d > md) {
                    md = d;
                    mi = i;
                }
            }
            if (md > tol && mi > 0) {
                keep[mi] = 1;
                st.push([a, mi], [mi, b]);
            }
        } return pts.filter((_, i) => keep[i]); };
        const ring = (r) => { const o = dp(r); return o.length >= 4 ? o : null; }, poly = (p) => { const o = p.map(ring).filter((x) => x !== null); return o.length ? o : null; };
        if (g.type === 'Polygon') {
            const p = poly(g.coordinates);
            return p ? { type: 'Polygon', coordinates: p } : g;
        }
        const m = g.coordinates.map(poly).filter((x) => x !== null);
        return m.length ? { type: 'MultiPolygon', coordinates: m } : g;
    }
    const NV_SIMP = {};
    function nvGeom(sel) { const k = String(sel); return NV_SIMP[k] || (NV_SIMP[k] = nvSimp(sel === 'all' ? city : districts[+sel].geometry, sel === 'all' ? .0005 : .0003)); }
    // automatic quality control: if the page is struggling, step down animation detail (never back up in a session)
    function nvPerf(ms, gap, thr, t) {
        const k = .15;
        NV.ema = NV.ema * (1 - k) + ms * k;
        NV.gema = NV.gema * (1 - k) + Math.min(gap, 500) * k;
        if (++NV.n < 20)
            return;
        if ((NV.ema > 16 || NV.gema > thr * 2.2) && NV.q < 2 && t - NV.lc > 3000) {
            NV.q++;
            NV.lc = t;
            NV.n = 0;
            NV.fk = '';
            console.info('Water layers: reducing animation detail (level ' + NV.q + ')');
        }
    }
    // soft organic film cells (a smooth noise field over the city), built once on first use
    function nvInit() {
        if (NV.pts)
            return;
        const pts = [];
        for (let lon = 2.052; lon < 2.228; lon += .0016)
            for (let lat = 41.317; lat < 41.469; lat += .0012) {
                const k1 = Math.round(lon * 1e4), k2 = Math.round(lat * 1e4);
                const p = [lon + (nvH(k1, k2, 5) - .5) * .0010, lat + (nvH(k2, k1, 9) - .5) * .0008];
                if (!inside(p))
                    continue;
                const n = nvF(lon * 70, lat * 85), w = Math.max(0, Math.min(1, (n - .36) / .30));
                if (w > .02)
                    pts.push([p[0], p[1], w * w * (3 - 2 * w), nvH(k1, k2, 1)]);
            }
        NV.pts = pts;
        const s = document.createElement('canvas');
        s.width = s.height = 64;
        const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, 'rgba(120,178,240,1)');
        gr.addColorStop(.5, 'rgba(130,185,240,.55)');
        gr.addColorStop(1, 'rgba(140,190,242,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, 64, 64);
        NV.sprite = s;
    }
    // native street layers (follow OpenStreetMap streets, width by street class, draped on the terrain)
    function nvLayers() {
        if (NV.ready)
            return;
        NV.ready = true;
        const before = map.getLayer('water-pipes-layer') ? 'water-pipes-layer' : undefined;
        const W = (a, b, c, d) => ['interpolate', ['linear'], ['zoom'], 11, a, 13.6, b, 15.5, c, 17.5, d];
        const line = (id, cl, paint, minzoom, layout = {}) => { try {
            map.addLayer({ id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom, filter: ['in', ['get', 'class'], ['literal', cl]], layout: { 'line-cap': 'round', 'line-join': 'round', visibility: 'none', ...layout }, paint }, before);
        }
        catch (e) {
            console.warn('layer', id, e);
        } };
        line('water-cap-minor', CAPCLS.minor, { 'line-color': '#6ea8f9', 'line-opacity': .85, 'line-width': W(2, 2.6, 3.6, 5.5) }, 11);
        line('water-cap-mid', CAPCLS.mid, { 'line-color': '#3e84f0', 'line-opacity': .9, 'line-width': W(3, 4.2, 6, 9) }, 10.8);
        line('water-cap-major', CAPCLS.major, { 'line-color': '#1056dd', 'line-opacity': .92, 'line-width': W(3, 4.2, 6, 9) }, 10.8);
        try {
            map.addLayer({ id: 'water-bld', type: 'fill', source: 'osm', 'source-layer': 'building', minzoom: 14.5, layout: { visibility: 'none' }, paint: { 'fill-color': '#6ea8f9', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 16, .3] } }, map.getLayer('building-edges') ? 'building-edges' : undefined);
        }
        catch (e) {
            console.warn('layer bld', e);
        }
        const all = [...CAPCLS.major, ...CAPCLS.mid, ...CAPCLS.minor];
        line('water-runoff', all, { 'line-color': '#a5cdf4', 'line-opacity': .45, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 11, .25, 14, .9, 17.5, 2.4] }, 12);
        const pat = [[1.5, 7], [0, 2.1, 1.5, 4.9], [0, 4.2, 1.5, 2.8], [0, 6.3, 1.5, .7]];
        pat.forEach((d, k) => line('water-runoff-d' + k, all, { 'line-color': '#4f97e3', 'line-opacity': 0, 'line-dasharray': d, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 13, .6, 15, 1.2, 17.5, 2.6] }, 13, { 'line-cap': 'butt' }));
    }
    const NV_RUN = ['water-runoff', 'water-runoff-d0', 'water-runoff-d1', 'water-runoff-d2', 'water-runoff-d3'], NV_CAP = ['water-cap-minor', 'water-cap-mid', 'water-cap-major', 'water-bld'];
    function natureUpdate() {
        try {
            const dom = active('domestic'), run = active('runoff'), inf = active('infiltration');
            if (dom || run)
                nvLayers();
            if (NV.ready) {
                const w = ['within', nvGeom(selection)];
                const setF = (id, cl) => { if (map.getLayer(id))
                    map.setFilter(id, ['all', ['in', ['get', 'class'], ['literal', cl]], w]); };
                setF('water-cap-minor', CAPCLS.minor);
                setF('water-cap-mid', CAPCLS.mid);
                setF('water-cap-major', CAPCLS.major);
                const all = [...CAPCLS.major, ...CAPCLS.mid, ...CAPCLS.minor];
                NV_RUN.forEach(id => setF(id, all));
                const vis = (id, on) => { if (map.getLayer(id))
                    map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none'); };
                NV_CAP.forEach(id => vis(id, false));
                NV_RUN.forEach(id => vis(id, CONNECTION_ROUTES_VISIBLE && waterStage() === 1 && run));
            }
            if (inf && !NV.xs)
                nvXs();
            if (NV.xs)
                NV.xs.style.display = inf ? 'block' : 'none';
        }
        catch (e) {
            console.warn('natureUpdate', e);
        }
    }
    // cross-section card: surface water sinking into the soil and the aquifer
    function nvXs() {
        const st = document.createElement('style');
        st.textContent = '#xsec{position:absolute;left:18px;bottom:40px;z-index:5;width:464px;background:rgba(255,255,255,.97);border:1px solid #dce5eb;border-radius:12px;padding:12px 12px 10px;box-shadow:0 6px 30px #23374b18;font:12px Arial,sans-serif;color:#202b36;pointer-events:none}#xsec b{font-size:13px}#xsec small{display:block;color:#647583;margin:2px 0 8px}#xsec canvas{display:block;border-radius:8px}@media(max-height:760px){#xsec{display:none!important}}';
        document.head.append(st);
        const d = document.createElement('div');
        d.id = 'xsec';
        d.innerHTML = '<b>Cross-section · illustrative</b><small>Surface water soaks through the soil into the aquifer</small><canvas width="440" height="236"></canvas>';
        document.body.append(d);
        NV.xs = d;
        NV.xc = qs(d, 'canvas').getContext('2d');
    }
    function nvXsDraw(u) {
        const c = NV.xc;
        if (!c)
            return;
        const w = 440, h = 236, ys0 = 78, wt = nvWet(u), sa = nvSoak(u), lvl = .5 + .5 * Math.sin(2 * Math.PI * (u - .3)), sf = (x) => ys0 + 2.4 * Math.sin(x / 26), aq = 172 - 8 * lvl;
        c.clearRect(0, 0, w, h);
        c.beginPath();
        c.moveTo(0, sf(0));
        for (let x = 0; x <= w; x += 8)
            c.lineTo(x, sf(x));
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = '#eeece8';
        c.fill();
        c.fillStyle = 'rgba(176,166,150,.8)';
        for (let i = 0; i < 220; i++) {
            const x = 6 + nvH(i, 1, 2) * (w - 12), y = ys0 + 10 + nvH(i, 2, 2) * (aq - ys0 - 16);
            c.beginPath();
            c.arc(x, y, .7 + nvH(i, 3, 2) * 1.1, 0, 7);
            c.fill();
        }
        c.strokeStyle = 'rgba(196,188,174,.7)';
        c.lineWidth = .8;
        [112, 142].forEach(y => { c.beginPath(); for (let x = 0; x <= w; x += 10)
            c.lineTo(x, y + 2.4 * Math.sin(x / 40 + y)); c.stroke(); });
        c.beginPath();
        c.moveTo(0, aq);
        for (let x = 0; x <= w; x += 6)
            c.lineTo(x, aq + 1.4 * Math.sin(x / 18 + u * Math.PI * 4));
        c.lineTo(w, 206);
        c.lineTo(0, 206);
        c.closePath();
        c.fillStyle = 'rgba(150,198,244,.55)';
        c.fill();
        c.strokeStyle = '#4686dc';
        c.lineWidth = 1.3;
        c.beginPath();
        for (let x = 0; x <= w; x += 6)
            c.lineTo(x, aq + 1.4 * Math.sin(x / 18 + u * Math.PI * 4));
        c.stroke();
        c.strokeStyle = '#788090';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, 208);
        c.lineTo(w, 208);
        c.stroke();
        c.lineWidth = .8;
        for (let x = 0; x < w; x += 10) {
            c.beginPath();
            c.moveTo(x, 208);
            c.lineTo(x - 5, 216);
            c.stroke();
        }
        if (wt > .02) {
            c.beginPath();
            c.moveTo(0, sf(0));
            for (let x = 0; x <= w; x += 5)
                c.lineTo(x, sf(x) - 3 * wt - 1 * wt * Math.sin(x / 8 - u * Math.PI * 6));
            for (let x = w; x >= 0; x -= 8)
                c.lineTo(x, sf(x));
            c.closePath();
            c.fillStyle = `rgba(150,198,244,${.8 * wt})`;
            c.fill();
            c.strokeStyle = `rgba(70,134,220,${.9 * wt})`;
            c.lineWidth = 1.2;
            c.beginPath();
            for (let x = 0; x <= w; x += 5)
                c.lineTo(x, sf(x) - 3 * wt - 1 * wt * Math.sin(x / 8 - u * Math.PI * 6));
            c.stroke();
        }
        const n = 26;
        for (let i = 0; i < n; i++) {
            const ph = (i * .6180339) % 1, q = (u * 2 + ph) % 1, x = 16 + (i + .5) * (w - 110) / n + 5 * Math.sin(q * 9 + i), top = sf(x), y = top + q * (aq - top - 2), al = nvSm(q / .08) * (1 - nvSm((q - .9) / .1)) * (.3 + .7 * sa + .3 * wt), r = 2.6 - 1.1 * q;
            c.fillStyle = `rgba(64,128,216,${Math.min(1, al)})`;
            c.beginPath();
            c.moveTo(x, y - r * 2);
            c.quadraticCurveTo(x + r * 1.1, y - r * .4, x + r, y);
            c.quadraticCurveTo(x, y + r * 1.3, x - r, y);
            c.quadraticCurveTo(x - r * 1.1, y - r * .4, x, y - r * 2);
            c.fill();
            if (q > .93) {
                const e = (q - .93) / .07;
                c.strokeStyle = `rgba(64,128,216,${.7 * (1 - e)})`;
                c.lineWidth = 1;
                c.beginPath();
                c.ellipse(x, aq, 6 * e, 1.5 * e, 0, 0, 7);
                c.stroke();
            }
        }
        const wx = w - 46;
        c.strokeStyle = '#788090';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(wx - 6, ys0 - 26);
        c.lineTo(wx - 6, 206);
        c.moveTo(wx + 6, ys0 - 26);
        c.lineTo(wx + 6, 206);
        c.stroke();
        c.fillStyle = 'rgba(110,165,230,.55)';
        c.fillRect(wx - 5, aq + 2, 10, 206 - aq - 2);
        c.fillStyle = '#3c4862';
        c.fillRect(wx - 8, ys0 - 34, 16, 8);
        c.strokeStyle = '#1056dd';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(wx, ys0 - 40, 4.5, 0, 7);
        c.stroke();
        c.font = 'bold 11px Arial';
        c.fillStyle = '#1056dd';
        c.fillText('Well', wx - 12, ys0 - 50);
        c.fillStyle = '#4f8fe0';
        c.fillText('Surface water', 10, ys0 - 20);
        c.fillStyle = '#8a806c';
        c.fillText('Soil', 10, ys0 + 62);
        c.fillStyle = '#2f6fc4';
        c.fillText('Aquifer', 10, aq + 30);
    }
    function natureDraw(t, W, H) {
        const rain = active('rain'), mist = active('mist'), inf = active('infiltration'), sub = active('subrun'), run = active('runoff'), dom = active('domestic');
        const setO = (id, o) => { o = Math.round(o * 50) / 50; if (NV.lo[id] === o)
            return; NV.lo[id] = o; if (map.getLayer(id))
            map.setPaintProperty(id, 'line-opacity', o); };
        if (NV.ready && t - NV.pt >= (NV.q >= 2 ? 560 : 280)) {
            NV.pt = t;
            if (run) {
                const ph = Math.floor(t / 280) % 4;
                for (let k = 0; k < 4; k++)
                    setO('water-runoff-d' + k, NV.q >= 2 ? 0 : (k === ph ? .85 : 0));
                setO('water-runoff', .42 + .08 * Math.sin(t * .0012));
            }
        }
        const u = (t % 8000) / 8000;
        if (inf && NV.xc)
            nvXsDraw(u);
        if (!(rain || mist || inf || sub || run))
            return;
        nvInit();
        const z = map.getZoom(), pitch = map.getPitch(), flat = .35 + .65 * (1 - pitch / 70), ok = (p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > -20 && p.y > -20 && p.x < W + 20 && p.y < H + 20;
        // 1 · the thin film of water on the ground (shared by every natural-cycle layer)
        let fa = 0;
        if (rain)
            fa = Math.max(fa, .95 + .05 * Math.sin(t * .0007));
        if (run)
            fa = Math.max(fa, .6);
        if (mist)
            fa = Math.max(fa, .38 * (.7 + .3 * Math.cos(t * .0006)));
        if (inf)
            fa = Math.max(fa, nvWet(u));
        const shrink = inf && !rain && !run && !mist;
        if (fa > .02 && NV.sprite) {
            const sc = NV.q >= 2 ? .34 : .5, fw = Math.max(2, Math.round(W * sc)), fh = Math.max(2, Math.round(H * sc));
            if (!NV.fc) {
                NV.fc = document.createElement('canvas');
                NV.fx = NV.fc.getContext('2d');
            }
            if (NV.fc.width !== fw || NV.fc.height !== fh) {
                NV.fc.width = fw;
                NV.fc.height = fh;
                NV.fk = '';
            }
            const cc = map.getCenter(), fk = cc.lng.toFixed(5) + ',' + cc.lat.toFixed(5) + ',' + z.toFixed(3) + ',' + pitch.toFixed(1) + ',' + map.getBearing().toFixed(1) + ',' + W + ',' + H + '|' + selection + '|' + Math.round(fa * 25) + '|' + (shrink ? 1 : 0) + '|' + NV.q;
            if (fk !== NV.fk) {
                NV.fk = fk;
                const g = NV.fx;
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.clearRect(0, 0, fw, fh);
                g.setTransform(sc, 0, 0, sc, 0, 0);
                const b = map.getBounds(), w0 = b.getWest() - .004, e0 = b.getEast() + .004, s0 = b.getSouth() - .004, n0 = b.getNorth() + .004, mpp = 117400 / Math.pow(2, z), vis = [];
                for (let i = 0; i < NV.pts.length; i++) {
                    const q = NV.pts[i];
                    if (q[0] < w0 || q[0] > e0 || q[1] < s0 || q[1] > n0)
                        continue;
                    if (selection !== 'all') {
                        if (q.sk !== selection) {
                            q.sk = selection;
                            q.sv = selectedPoint(q);
                        }
                        if (!q.sv)
                            continue;
                    }
                    vis.push(q);
                }
                const step = Math.max(1, Math.ceil(vis.length / (NV.q >= 1 ? 1400 : 2400))), dia = Math.max(5, Math.min(700, 136 / mpp * 2.7)) * Math.sqrt(step);
                for (let i = 0; i < vis.length; i += step) {
                    const q = vis[i];
                    let w = q[2];
                    w = shrink ? Math.max(0, (w - (1 - fa) * .7) / (1 - (1 - fa) * .7)) : w * fa;
                    if (w < .03)
                        continue;
                    const p = project(q);
                    if (!ok(p))
                        continue;
                    const d = dia * (pitch > 10 ? .45 + 1.1 * (p.y / H) : 1);
                    g.globalAlpha = Math.min(.5, .13 * w * (step > 1 ? step * .9 : 1));
                    g.drawImage(NV.sprite, p.x - d / 2, p.y - d * flat / 2, d, d * flat);
                }
                g.globalAlpha = 1;
            }
            ctx.drawImage(NV.fc, 0, 0, W, H);
        }
        // 2 · particles of each layer
        for (let pi = 0; pi < particles.length; pi += NV.q + 1) {
            const q = particles[pi];
            if (selection !== 'all') {
                if (q.sk !== selection) {
                    q.sk = selection;
                    q.sv = selectedPoint(q.p);
                }
                if (!q.sv)
                    continue;
            }
            const p = project(q.p);
            if (!ok(p))
                continue;
            if (rain) {
                const ph = (q.phase + t * .00032) % 1;
                if (ph < .8) {
                    const f = ph / .8, y = p.y - 130 * (1 - f), dx = 9 * (1 - f);
                    ctx.strokeStyle = `rgba(43,140,222,${.18 + .5 * Math.sin(f * Math.PI)})`;
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(p.x - dx - 4, y - 20);
                    ctx.lineTo(p.x - dx, y);
                    ctx.stroke();
                }
                else {
                    const f = (ph - .8) / .2, r = 2 + 11 * f;
                    ctx.strokeStyle = `rgba(43,140,222,${.55 * (1 - f)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.ellipse(p.x, p.y, r, r * flat, 0, 0, 7);
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.ellipse(p.x, p.y, r * .5, r * .5 * flat, 0, 0, 7);
                    ctx.stroke();
                }
            }
            if (mist && q.size > .45) {
                const f = (q.phase + t * .00009) % 1, x0 = p.x, y0 = p.y - f * 70;
                ctx.strokeStyle = `rgba(96,165,235,${Math.sin(f * Math.PI) * .5})`;
                ctx.lineWidth = 1.1;
                ctx.beginPath();
                for (let k = 0; k <= 6; k++) {
                    const xx = x0 + 5 * Math.sin(k * .9 + q.phase * 20 + t * .0013), yy = y0 - k * 9;
                    k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
                }
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(x0 + 3, y0 - 60 * f - 6, 1.3 + q.size * 1.4, 0, 7);
                ctx.stroke();
            }
            if (inf) {
                const wt = nvWet(u), sa = nvSoak(u), f = (q.phase * 3 + u * 2) % 1, r = 9 * (1 - f);
                ctx.strokeStyle = `rgba(40,115,210,${Math.sin(f * Math.PI) * .55 * (.3 + .7 * wt + .3 * sa)})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, r, r * flat * .9, 0, 0, 7);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.4 * (1 - f), 0, 7);
                ctx.fillStyle = ctx.strokeStyle;
                ctx.fill();
            }
            if (run && q.size < .55) {
                const f = (q.phase + t * .00005) % 1, x = p.x - 34 * f, y = p.y - 10 * f;
                ctx.strokeStyle = `rgba(110,170,236,${Math.sin(f * Math.PI) * .55})`;
                ctx.lineWidth = .9;
                ctx.beginPath();
                ctx.moveTo(x - 4, y);
                ctx.quadraticCurveTo(x - 2, y - 1.8, x, y);
                ctx.quadraticCurveTo(x + 2, y + 1.8, x + 4, y);
                ctx.stroke();
            }
            if (sub) {
                const f = (q.phase + t * .00019) % 1;
                ctx.beginPath();
                ctx.moveTo(p.x - 12 + f * 18, p.y + 5);
                ctx.lineTo(p.x - 5 + f * 18, p.y + 8);
                ctx.strokeStyle = `rgba(95,164,203,${.18 + .45 * Math.sin(f * Math.PI)})`;
                ctx.lineWidth = 1.7;
                ctx.stroke();
            }
        }
        // 3 · infiltration: saturated-soil stipple that fades in as the film sinks away
        if (inf) {
            const sa = nvSoak(u);
            if (sa > .03) {
                const b = map.getBounds(), w0 = b.getWest(), e0 = b.getEast(), s0 = b.getSouth(), n0 = b.getNorth(), rad = .9 + Math.max(0, z - 11) * .2;
                for (let i = 0; i < NV.pts.length; i += 2 * (NV.q + 1)) {
                    const q = NV.pts[i];
                    if (q[2] < .35 || q[0] < w0 || q[0] > e0 || q[1] < s0 || q[1] > n0)
                        continue;
                    if (selection !== 'all') {
                        if (q.sk !== selection) {
                            q.sk = selection;
                            q.sv = selectedPoint(q);
                        }
                        if (!q.sv)
                            continue;
                    }
                    const p = project(q);
                    if (!ok(p))
                        continue;
                    ctx.fillStyle = `rgba(50,112,205,${sa * (.25 + .6 * ((q[3] + sa * .5) % 1))})`;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, rad * (1 - .3 * (1 - sa)), 0, 7);
                    ctx.fill();
                }
            }
        }
    }
    let last = 0;
    let wasActive = false;
    function frame(t) {
        requestAnimationFrame(frame);
        const thr = NV.q >= 2 ? 130 : (NV.q >= 1 ? 100 : 65), gap = t - last;
        if (gap < thr)
            return;
        last = t;
        const enabled = inputs.some(e => e.checked && e.dataset.key !== 'district' && e.dataset.key !== 'metro');
        if (!enabled && !wasActive)
            return;
        wasActive = enabled;
        const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight, ratio = 1;
        if (!W || !H)
            return;
        if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
            canvas.width = Math.round(W * ratio);
            canvas.height = Math.round(H * ratio);
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, W, H);
        if (!enabled)
            return;
        const t0 = performance.now();
        try {
            natureDraw(t, W, H);
        }
        catch (e) {
            if (!NV.err) {
                NV.err = true;
                console.warn('natureDraw', e);
            }
        }
        nvPerf(performance.now() - t0, gap, thr, t);
    }
    requestAnimationFrame(frame);
}
