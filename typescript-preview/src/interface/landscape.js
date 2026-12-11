// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { facilityData } from '../data/loader.js?v=6b15472958';
import { qs } from '../dom.js?v=6b15472958';
// Barcelona landscape section: distribution tanks by position (distance from the sea) and height (cota, m above sea level).
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tanks = facilityData.filter(f => f.kind === 'Distribution reservoir' && f.coordinates).map((f) => { const m = /cota\s*(\d+)/i.exec(f.name); return { f, name: f.name, h: m ? +m[1] : null, cap: f.storage_capacity_m3 || null, alta: /ATL/.test(f.network || '') || /Xarxa en Alta|ATL/.test(f.location_source_note || '') || false, d: 0 }; });
// the CSV network column is not in the facility JSON: use the known high-network (ATL) complexes
const ATL = new Set(['Fontsanta Cota 55', 'Trinitat Cota 70', 'Trinitat Cota 100', 'Trinitat Cota 200', 'Masquefa reservoir', 'Cota 250 reservoirs']);
tanks.forEach(t => t.alta = ATL.has(t.name));
// section axis: sea (SE) → Collserola (NW), bearing 320°, origin on the Barcelona waterfront
const O = [2.19, 41.375], ux = -0.643, uy = 0.766;
tanks.forEach(t => { const c = t.f.coordinates, dx = (c[0] - O[0]) * 83.5, dy = (c[1] - O[1]) * 111.2; t.d = Math.max(0, dx * ux + dy * uy); });
const placed = tanks.filter(t => t.h != null).sort((a, b) => a.d - b.d), unknown = tanks.filter(t => t.h == null).sort((a, b) => a.name.localeCompare(b.name));
const W = 900, H = 420, L = 54, R = 24, T = 26, B = 58, HMAX = 320, BREAK = 8.5, FAR = Math.max(...placed.map(t => t.d));
const xs = (d) => d <= BREAK ? L + (d / BREAK) * (W - L - R) * .8 : L + (W - L - R) * .8 + (W - L - R) * .2 * Math.min(1, (d - BREAK) / (FAR - BREAK || 1)) * .9 + 10;
const ys = (h) => H - B - (h / HMAX) * (H - B - T);
const tw = (c) => c ? Math.round(14 + 16 * Math.sqrt(c / 116000)) : 14;
const lay = placed.map(t => ({ t, x: xs(t.d), y: ys(t.h), w: tw(t.cap), lab: { a: 'start', x: 0, y: 0, txt: '' } }));
const short = (t) => t.name.replace(/ Cota.*/, '').replace(' reservoirs', '').replace(' reservoir', '');
const boxes = lay.map(o => ({ x0: o.x - o.w / 2 - 2, x1: o.x + o.w / 2 + 2, y0: o.y - 12, y1: o.y + 2 }));
const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
lay.forEach(o => {
    const txt = short(o.t) + ' · ' + o.t.h + ' m', tw_ = txt.length * 5.6, hh = 12;
    const c = [['start', o.x + o.w / 2 + 5, o.y - 3, o.x + o.w / 2 + 5, o.x + o.w / 2 + 5 + tw_], ['end', o.x - o.w / 2 - 5, o.y - 3, o.x - o.w / 2 - 5 - tw_, o.x - o.w / 2 - 5], ['middle', o.x, o.y - 17, o.x - tw_ / 2, o.x + tw_ / 2], ['middle', o.x, o.y + 16, o.x - tw_ / 2, o.x + tw_ / 2]];
    let pick = c[0];
    for (const k of c) {
        const bx = { x0: k[3], x1: k[4], y0: k[2] - 9, y1: k[2] + 3 };
        if (!boxes.some(b => hit(b, bx)) && bx.x0 > L && bx.x1 < W - R + 8) {
            pick = k;
            boxes.push(bx);
            break;
        }
    }
    if (pick === c[0])
        boxes.push({ x0: pick[3], x1: pick[4], y0: pick[2] - 9, y1: pick[2] + 3 });
    o.lab = { a: pick[0], x: pick[1], y: pick[2], txt };
});
const grid = [0, 50, 100, 150, 200, 250, 300].map((h) => `<line x1="${L}" x2="${W - R}" y1="${ys(h)}" y2="${ys(h)}" class="ls-g"/><text x="${L - 8}" y="${ys(h) + 3.5}" text-anchor="end" class="ls-a">${h}</text>`).join('');
const kmT = [0, 2, 4, 6, 8].map(k => `<line x1="${xs(k)}" x2="${xs(k)}" y1="${H - B}" y2="${H - B + 5}" class="ls-t"/><text x="${xs(k)}" y="${H - B + 18}" text-anchor="middle" class="ls-a">${k}</text>`).join('') + `<text x="${xs(FAR)}" y="${H - B + 18}" text-anchor="middle" class="ls-a">${Math.round(FAR)}</text><line x1="${xs(FAR)}" x2="${xs(FAR)}" y1="${H - B}" y2="${H - B + 5}" class="ls-t"/>`;
const sea = `<path class="ls-sea" d="M${L - 34} ${H - B + 1} q6 -5 12 0 t12 0 t12 0 t12 0"/>`;
const stems = '';
const glyph = lay.map(({ t, x, y, w, lab }) => `<g class="ls-tank ${t.alta ? 'alta' : ''}" tabindex="0" role="button" data-n="${esc(t.name)}" aria-label="${esc(t.name)}, ${t.h} m"><rect x="${x - w / 2}" y="${y - 10}" width="${w}" height="10" rx="2"/><path d="M${x - w / 2 + 2} ${y - 5.5} q${w / 8} -2.4 ${w / 4} 0 t${w / 4} 0 t${w / 4} 0" class="ls-w"/><text x="${lab.x}" y="${lab.y}" text-anchor="${lab.a}" class="ls-n">${esc(lab.txt)}</text></g>`).join('');
const unk = unknown.map((t, i) => { const x = L + 14 + (i % 2) * 104, y = T + 14 + Math.floor(i / 2) * 20; return `<g class="ls-tank unk" tabindex="0" role="button" data-n="${esc(t.name)}"><rect x="${x}" y="${y}" width="14" height="10" rx="2"/><text x="${x + 20}" y="${y + 9}" class="ls-n" text-anchor="start">${esc(t.name.replace(' reservoir', '').replace('Santa Maria de ', 'S. M. '))}</text></g>`; }).join('');
const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Section from the sea to Collserola with distribution tank heights">${grid}${sea}<line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" class="ls-base"/>${kmT}<text x="${W / 2}" y="${H - 12}" text-anchor="middle" class="ls-a">distance from the sea along the section (km, bearing 320°)</text><text transform="translate(14 ${(H - B + T) / 2}) rotate(-90)" text-anchor="middle" class="ls-a">tank height · m above sea level</text><text x="${xs(BREAK) + 6}" y="${H - B - 5}" class="ls-a">//</text>${stems}${glyph}<text x="${L + 14}" y="${T + 4}" class="ls-a" text-anchor="start">height not recorded (not placed)</text>${unk}</svg>`;
const el = document.createElement('section');
el.id = 'landscape';
el.hidden = true;
el.innerHTML = `<header><b>Barcelona landscape section</b><span>Distribution tanks · position and height</span><button type="button" class="ls-x" aria-label="Close">×</button></header><div class="ls-body">${svg}</div><div class="ls-leg"><i class="alta"></i>High network (ATL)<i></i>Local network (Aigües de Barcelona)<em>Tank width ∝ storage capacity · hover or click a tank</em></div><p class="ls-note">Height is the pressure level (cota) in each tank’s name, in metres above sea level. Position is each tank’s recorded map coordinate projected onto a sea → Collserola line; the axis is compressed beyond 8.5 km. Terrain is not drawn: no elevation model is attached. Tanks without a cota in their name are listed, not placed.</p><div class="ls-tip" hidden></div>`;
document.body.append(el);
const btn = document.createElement('button');
btn.type = 'button';
btn.id = 'landscape-toggle';
btn.textContent = 'Tank elevations';
btn.setAttribute('aria-expanded', 'false');
document.body.append(btn);
const tip = qs(el, '.ls-tip'), byName = new Map(tanks.map(t => [t.name, t]));
const show = (g, fly) => {
    const t = byName.get(g.dataset.n ?? '');
    if (!t)
        return;
    const f = t.f;
    tip.innerHTML = '<b>' + esc(t.name) + '</b><br>' + (t.h != null ? t.h + ' m cota' : 'height not recorded') + (t.cap ? ' · ' + t.cap.toLocaleString('en') + ' m³' : ' · capacity not recorded') + '<br><small>' + esc(f.role || '') + '</small>';
    const r = g.getBoundingClientRect(), p = el.getBoundingClientRect();
    tip.hidden = false;
    tip.style.left = Math.min(Math.max(8, r.left - p.left - 60), p.width - 230) + 'px';
    tip.style.top = (r.top - p.top - tip.offsetHeight - 8) + 'px';
    if (fly) {
        const on = window.__highlightFacility ? window.__highlightFacility(t.name) : false;
        el.querySelectorAll('.ls-tank.sel').forEach(n => n.classList.remove('sel'));
        g.classList.add('sel');
        tip.innerHTML += on ? '' : '<br><small>Not drawn as a marker on the map.</small>';
        if (window.__flyToCoord && f.coordinates)
            window.__flyToCoord(f.coordinates);
    }
};
// map → section: only while the section is displayed
window.addEventListener('facility-selected', e => { if (el.hidden)
    return; const names = new Set(e.detail || []); el.querySelectorAll('.ls-tank').forEach(n => n.classList.toggle('sel', names.has(n.dataset.n ?? ''))); });
el.addEventListener('mouseover', e => { const g = e.target.closest('.ls-tank'); if (g)
    show(g, false); });
el.addEventListener('mouseleave', () => { tip.hidden = true; });
el.addEventListener('click', e => { const tg = e.target, g = tg.closest('.ls-tank'); if (g)
    show(g, true);
else if (tg.closest('.ls-x'))
    toggle(false); });
el.addEventListener('keydown', e => { const g = e.target.closest('.ls-tank'); if ((e.key === 'Enter' || e.key === ' ') && g) {
    e.preventDefault();
    show(g, true);
} });
function toggle(v) { const on = v == null ? el.hidden : v; el.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); btn.classList.toggle('on', on); if (!on) {
    tip.hidden = true;
    el.querySelectorAll('.ls-tank.sel').forEach(n => n.classList.remove('sel'));
    if (window.__highlightFacility)
        window.__highlightFacility(null);
} }
btn.onclick = () => toggle();
// the elevation section is offered only in the distribution and consumption step
const syncBtn = () => { const on = window.__cycleStep === 3; btn.hidden = !on; if (!on)
    toggle(false); };
btn.hidden = true;
window.addEventListener('cycle-step', syncBtn);
syncBtn();
