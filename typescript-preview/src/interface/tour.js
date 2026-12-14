// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
// First-visit guided tour: a dimmed screen, one highlighted element and one pop-up at a time.
const KEY = 'dtTourSeen';
import { qs } from '../dom.js?v=ae3f8c2d40';
const STEPS = [
    { sel: null, title: 'Welcome to this digital twin', body: 'It shows the flows of water that sustain everyday life in Barcelona: from the rivers and reservoirs that feed the city, through treatment, distribution and use, to the sea and rivers it returns to.', next: 'Start the tour' },
    { sel: '#organism-dock', side: 'left', title: 'Meet the organism', body: 'On the right, the water system is drawn as a living organism: 128 threads, one for each water connection. A glowing thread is documented; a faint dotted one is unknown. Four golden threads carry rain, evaporation, transpiration and runoff. Press Listen to hear it.', before: async () => { const d = document.getElementById('organism-dock'); if (d?.classList.contains('collapsed')) {
            const b = [...d.querySelectorAll('button')].find(x => /Show organism/.test(x.textContent ?? ''));
            b?.click();
            await new Promise(r => setTimeout(r, 300));
        } } },
    { sel: '#anatomy-open', side: 'right', title: 'Anatomy of a Drought', body: 'A guided film through Barcelona’s water system, from January 2005 to December 2025. It follows two droughts and the measures that came after them, month by month, with short notes, documentary photographs and the organism’s sound. The screen is locked while it plays: Continue moves on, and Stop (or Esc) leaves.' },
    { sel: '.flowlegend', side: 'right', title: 'Reading the colours', body: 'Colours show how much water moves each year, in hm³: from light blue (little) to dark blue (175 or more). Purple marks quantities that are unknown; grey is context only.' },
    { sel: '#scale-chips', side: 'top', title: 'Change the scale', body: 'Switch between basin, regional, coast and city views. Each step of the cycle also moves the map to the scale that suits it.' },
    { sel: '#landscape-toggle', side: 'left', title: 'Tank elevations', body: 'Appears in the distribution step. It shows the reservoirs that hold pressure across the city, placed by distance from the sea and by height.', next: 'Finish', before: async () => { const n = [...document.querySelectorAll('#scale-ring .rn')].find(x => /Distribution/.test(x.textContent ?? '')); if (n && window.__cycleStep !== 3)
            n.click(); await new Promise(r => setTimeout(r, 1400)); } }
];
let i = -1, dim = null, card = null, block = null;
const seen = () => { try {
    return localStorage.getItem(KEY) === '1';
}
catch (e) {
    return false;
} };
const mark = () => { try {
    localStorage.setItem(KEY, '1');
}
catch (e) { } };
function end() { mark(); [dim, card, block].forEach(e => e && e.remove()); dim = card = block = null; i = -1; document.removeEventListener('keydown', onKey); window.removeEventListener('resize', draw); }
function onKey(e) { if (e.key === 'Escape')
    end();
else if (e.key === 'Enter' && i >= 0) {
    e.preventDefault();
    go(i + 1);
} }
async function go(n) { if (n >= STEPS.length) {
    end();
    return;
} i = n; const s = STEPS[n]; if (s.before)
    await s.before(); draw(); }
function draw() {
    if (i < 0)
        return;
    const s = STEPS[i], total = STEPS.length;
    [dim, card, block].forEach(e => e && e.remove());
    block = document.createElement('div');
    block.id = 'tour-block';
    dim = document.createElement('div');
    dim.id = 'tour-dim';
    card = document.createElement('div');
    card.id = 'tour-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', s.title);
    card.innerHTML = '<h3></h3><p></p><div class="row"><span class="dots">' + STEPS.map((_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') + '</span>' + (i < total - 1 ? '<button type="button" class="skip">Skip tour</button>' : '') + '<button type="button" class="go"></button></div>';
    qs(card, 'h3').textContent = s.title;
    qs(card, 'p').textContent = s.body;
    qs(card, '.go').textContent = s.next || 'Next';
    qs(card, '.go').onclick = () => go(i + 1);
    const sk = card.querySelector('.skip');
    if (sk)
        sk.onclick = end;
    document.body.append(block, dim, card);
    const W = innerWidth, H = innerHeight, el = s.sel ? document.querySelector(s.sel) : null;
    if (!el || el.hidden || !el.getBoundingClientRect().width) {
        dim.style.cssText += 'left:50%;top:50%;width:0;height:0';
        card.classList.add('center');
        const cw = Math.min(420, W - 24);
        card.style.width = cw + 'px';
        card.style.left = (W - cw) / 2 + 'px';
        card.style.top = Math.max(12, (H - card.offsetHeight) / 2 - 20) + 'px';
        qs(card, '.go').focus();
        return;
    }
    const r = el.getBoundingClientRect(), pad = 8, cw = Math.min(330, W - 24), ch = card.offsetHeight;
    dim.style.left = r.left - pad + 'px';
    dim.style.top = r.top - pad + 'px';
    dim.style.width = r.width + 2 * pad + 'px';
    dim.style.height = r.height + 2 * pad + 'px';
    const arr = document.createElement('i');
    arr.className = 'arr';
    card.append(arr);
    let x, y, side = s.side;
    if (side === 'right' && r.right + pad + 22 + cw > W - 12)
        side = 'top';
    if (side === 'right') {
        x = r.right + pad + 22;
        y = Math.max(14, Math.min(H - ch - 14, r.top + r.height / 2 - ch / 2));
        arr.style.left = '-8px';
        arr.style.top = Math.max(14, Math.min(ch - 30, r.top + r.height / 2 - y - 7)) + 'px';
        arr.style.borderRight = '0';
        arr.style.borderTop = '0';
    }
    else if (side === 'left') {
        x = Math.max(12, r.left - pad - 22 - cw);
        y = Math.max(12, r.top + r.height / 2 - 30);
        arr.style.right = '-8px';
        arr.style.top = '23px';
        arr.style.borderLeft = '0';
        arr.style.borderBottom = '0';
    }
    else {
        x = Math.max(12, Math.min(W - cw - 12, r.left));
        y = Math.max(12, r.top - pad - 22 - ch);
        arr.style.bottom = '-8px';
        arr.style.left = Math.max(14, Math.min(cw - 30, r.left + r.width / 2 - x - 7)) + 'px';
        arr.style.borderTop = '0';
        arr.style.borderLeft = '0';
    }
    card.style.width = cw + 'px';
    card.style.left = x + 'px';
    card.style.top = y + 'px';
    qs(card, '.go').focus();
}
export function startTour() { if (i >= 0)
    return; document.addEventListener('keydown', onKey); window.addEventListener('resize', draw); go(0); }
const rb = document.createElement('button');
rb.type = 'button';
rb.id = 'tour-replay';
rb.textContent = 'Take the tour';
rb.onclick = startTour;
document.body.append(rb);
// The tour dims and blocks the whole page, including the organism card, so it is not started automatically while the card is docked.
if (!seen())
    window.addEventListener('load', () => setTimeout(() => { if (!document.documentElement.classList.contains('has-dock'))
        startTour(); }, 1800));
