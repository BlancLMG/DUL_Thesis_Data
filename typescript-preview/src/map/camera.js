// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { city, facilityData } from '../data/loader.js?v=05b1f38914';
import { byId } from '../dom.js?v=05b1f38914';
export const status = byId('status');
export const initial = { center: [2.1755, 41.7007], zoom: 8, pitch: 0, bearing: 0 };
export function insideRing(p, r) { let yes = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i], b = r[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0])
        yes = !yes;
} return yes; }
export const polygons = city.type === 'Polygon' ? [city.coordinates] : city.coordinates;
export const CITY_BOUNDS = (() => { let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const P of polygons)
    for (const q of P[0]) {
        if (q[0] < a)
            a = q[0];
        if (q[0] > c)
            c = q[0];
        if (q[1] < b)
            b = q[1];
        if (q[1] > e)
            e = q[1];
    } return [[a, b], [c, e]]; })();
/** The organism card floats over the sea on the right; the map is fitted to the space left of it. */
export const FIT_PAD = () => ({ left: 36, top: 40, right: 44 + (window.__rightInset ? window.__rightInset() : 0), bottom: 70 + (window.__bottomInset ? window.__bottomInset() : 0) });
const TERRITORY_POINTS = facilityData.flatMap(f => f.coordinates ? [f.coordinates] : []);
export const TERRITORY_BOUNDS = (() => { const p = [...CITY_BOUNDS, ...TERRITORY_POINTS]; return [[Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1]))], [Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]]; })();
/** Facilities that were visible in the city view before the organism card took space on the right. The city fit includes them so none of them moves to an off-screen arrow. */
const CITY_VIEW_FACILITIES = new Set(["Baix Llobregat", "Besòs", "Besòs drinking water plant", "Central Cornellà Cota 10", "ERA Baix Llobregat", "ERA Sant Feliu de Llobregat", "ETAP Estrella", "Esplugues Cota 100", "Finestrelles Cota 130", "Finestrelles Cota 200", "Fontsanta", "Fontsanta Cota 55", "Relleu Cota 54", "Sant Feliu de Llobregat", "Sant Joan Despí", "Sant Pere Màrtir Cota 300", "Trinitat", "Trinitat Cota 100", "Trinitat Cota 200", "Trinitat Cota 70", "Vallvidrera"]);
export const CITY_FIT_BOUNDS = (() => { const p = [...CITY_BOUNDS, ...facilityData.flatMap(f => f.coordinates && CITY_VIEW_FACILITIES.has(f.name) ? [f.coordinates] : [])]; return [[Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1]))], [Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]]; })();
export const TERRITORY_PAD = () => { const p = FIT_PAD(); return { left: p.left + 30, right: p.right + 30, top: p.top + 30, bottom: p.bottom + 30 }; };
export const cameraState = { view: 'territory', override: null };
export function baseFitCurrentView(map) { const territory = cameraState.view === 'territory'; const padding = territory ? TERRITORY_PAD() : FIT_PAD(); map.jumpTo({ padding: { left: 0, right: 0, top: 0, bottom: 0 }, bearing: 0, pitch: 0 }); const camera = map.cameraForBounds(territory ? TERRITORY_BOUNDS : CITY_FIT_BOUNDS, { padding, bearing: 0 }); if (camera && camera.zoom !== undefined && Number.isFinite(camera.zoom)) {
    map.jumpTo({ center: camera.center, zoom: territory ? Math.min(camera.zoom, 8.5) : camera.zoom, bearing: 0, pitch: 0, padding: { left: 0, right: 0, top: 0, bottom: 0 } });
}
else if (territory) {
    map.jumpTo(initial);
} }
export function inside(p) { return polygons.some(r => insideRing(p, r[0]) && !r.slice(1).some(h => insideRing(p, h))); }
export function nearest(p) { let best = Infinity, out = initial.center; for (const poly of polygons)
    for (const r of poly)
        for (let i = 1; i < r.length; i++) {
            const a = r[i - 1], b = r[i], dx = (b[0] - a[0]) * .75, dy = b[1] - a[1], t = Math.max(0, Math.min(1, (((p[0] - a[0]) * .75) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])], d = ((p[0] - q[0]) * .75) ** 2 + (p[1] - q[1]) ** 2;
            if (d < best) {
                best = d;
                out = q;
            }
        } return out; }
const source = 'osm';
const layer = (id, type, sl, paint, extra = {}) => ({ id, type, source, 'source-layer': sl, paint, ...extra });
export const style = { version: 8, sources: { osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://openfreemap.org/">OpenFreeMap</a>' }, dem: { type: 'raster-dem', encoding: 'terrarium', tileSize: 512, url: 'https://tiles.mapterhorn.com/tilejson.json', attribution: '<a href="https://mapterhorn.com/">Mapterhorn elevation</a>' } }, layers: [{ id: 'paper', type: 'background', paint: { 'background-color': '#ffffff' } }, { id: 'relief', type: 'hillshade', source: 'dem', paint: { 'hillshade-shadow-color': '#aaaaaa', 'hillshade-highlight-color': '#ffffff', 'hillshade-accent-color': '#d7d7d7', 'hillshade-exaggeration': .22 } }, layer('wood', 'fill', 'landcover', { 'fill-color': '#f0f0f0', 'fill-opacity': .65 }, { filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass']]] }), layer('parks', 'fill', 'park', { 'fill-color': '#f2f2f2', 'fill-opacity': .7 }), layer('sea', 'fill', 'water', { 'fill-color': '#f8f8f8' }), layer('shore', 'line', 'water', { 'line-color': '#777', 'line-width': .55 }), layer('rivers', 'line', 'waterway', { 'line-color': '#aaa', 'line-width': .65 }), layer('roads', 'line', 'transportation', { 'line-color': '#a7a7a7', 'line-opacity': .65, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, .15, 14, .45, 17, .8] }, { filter: ['!', ['in', ['get', 'class'], ['literal', ['rail', 'ferry', 'aerialway']]]] }), layer('footprints', 'fill', 'building', { 'fill-color': '#ededed', 'fill-outline-color': '#999' }, { minzoom: 12 }), layer('building-edges', 'line', 'building', { 'line-color': '#777', 'line-width': .35 }, { minzoom: 13 })], light: { anchor: 'viewport', color: '#ffffff', intensity: .35, position: [1.5, 210, 35] } };
export function fitCurrentView(map) { return cameraState.override ? cameraState.override(map) : baseFitCurrentView(map); }
