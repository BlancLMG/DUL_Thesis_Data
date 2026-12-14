// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { waterConnectionData } from '../data/loader.js?v=dbf90ad85d';
import { time, loadTimeline, loadHistory, timelineData } from './shared.js?v=dbf90ad85d';
import { countStates, monthLabel, monthName, MONTH_COUNT } from './model.js?v=dbf90ad85d';
import { installFilm } from './film.js?v=dbf90ad85d';
const ORGANISM_URL = new URL('../../organism/threads-that-sing.html?embed=1&v=20261214e', import.meta.url);
function el(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    const { class: cls, ...rest } = props;
    if (cls)
        e.className = cls;
    Object.assign(e, rest);
    e.append(...kids);
    return e;
}
/** What biological evidence exists for the selected year and where it applies. Scope is regional or river-reach level; no sampling coordinates are implied and nothing is spread over facilities. */
export function biologyLine(year) {
    if (year === 2008)
        return 'Biology: one study of Ter river reaches compared drought and post-drought samples (April to September 2008); not a count, and not a facility record';
    if (year === 2023)
        return 'Biology: Riera Major fish (a Ter tributary) described as trout very scarce, barbel stable, introduced minnows dominant; Ter reports on biological quality; no local counts';
    if (year > 2023 && year < 2025)
        return 'Biology: Riera Major shows its last documented (2023) composition; no later comparable observation; Ter reports describe lower biological quality under low flow';
    if (year >= 2021 && year <= 2022)
        return 'Biology: Ter basin reports of declining biological quality under low flow; no species counts; the Riera Major fish are not yet documented';
    if (year === 2025)
        return 'Biology: regional monitoring at Osona points, no facility link; Riera Major keeps its last documented (2023) composition; not a species inventory';
    return 'Biology: no comparable observations integrated for this year; life is still shown, without inventing its composition';
}
/** Plain-language description of the month's environmental inputs. Missing values are said to be missing, never shown as zero. */
function environmentLine(i) {
    const t = timelineData();
    if (!t)
        return '';
    const m = t.months[i];
    const rain = m.rain_station_mean_mm;
    const obs = rain ? Object.values(rain).filter((v) => typeof v === 'number') : [];
    const rainText = obs.length
        ? `Rain: observed station mean ${(obs.reduce((a, b) => a + b, 0) / obs.length).toFixed(0)} mm (Meteocat, monthly total)`
        : `Rain: ERA5-Land modelled ${m.modelled_precipitation_mm.toFixed(0)} mm (not observed, monthly total)`;
    const res = m.reservoir_mean_hm3;
    const resText = typeof res === 'number' ? `Reservoirs: ${res.toFixed(0)} hm³ mean` : 'Reservoirs: no data (missing, not empty)';
    return `${rainText} · ${resText}`;
}
function statusLine(s) {
    if (s.tour === 'intro')
        return 'Tour: the 2025 reference system, then back to January 2005';
    if (s.tour === 'outro')
        return 'Tour: December 2025, returning to the 2025 reference';
    if (s.mode === 'contemporary' || s.monthIndex === null)
        return 'Showing the 2025 annual reference system (not December 2025)';
    const t = timelineData();
    if (!t)
        return '';
    const mo = t.months[s.monthIndex];
    const c = countStates(mo.connection_states);
    const f = countStates(mo.facility_states);
    return `${f.on} of ${mo.facility_states.length} facility records operating · ${c.on} connections documented · ${c.window} in an activation window · ${c.unknown} unknown · ${c.absent} not yet operating`;
}
/** Builds the dock under the map: the shared controls and the embedded organism. Both read the one controller. */
export function installTimeDock() {
    const dock = el('section', { id: 'organism-dock' });
    dock.setAttribute('aria-label', 'Threads that Sing and the historical time controls');
    const bar = el('div', { id: 'time-bar' });
    const reference = el('button', { type: 'button', id: 'time-reference', textContent: '2025 reference' });
    const play = el('button', { type: 'button', id: 'time-play', textContent: 'Play' });
    const slider = el('input', { type: 'range', id: 'time-slider', min: '0', max: String(MONTH_COUNT - 1), step: '1', value: '0', disabled: true });
    slider.setAttribute('aria-label', 'Historical month, January 2005 to December 2025');
    const label = el('output', { id: 'time-label' });
    label.setAttribute('role', 'status');
    const env = el('span', { id: 'time-env' });
    const info = el('span', { id: 'time-info' });
    const fold = el('button', { type: 'button', id: 'dock-toggle', textContent: 'Hide organism' });
    fold.setAttribute('aria-expanded', 'true');
    bar.append(reference, play, fold, slider, label, info, env);
    const frame = el('iframe', { id: 'organism-frame', title: 'Threads that Sing: an interactive musical organism of the water cycle' });
    frame.setAttribute('allow', 'autoplay');
    frame.src = ORGANISM_URL.href;
    dock.append(bar, frame);
    document.body.append(dock);
    document.documentElement.classList.add('has-dock');
    // Wide screens: a card at the right. Narrow screens: a sheet at the bottom. The map is always fitted to what is left.
    const narrow = () => window.innerWidth < 760;
    const free = () => dock.classList.contains('collapsed');
    window.__rightInset = () => (free() || narrow() ? 0 : dock.offsetWidth + 18);
    window.__bottomInset = () => (free() || !narrow() ? 0 : dock.offsetHeight);
    const syncVars = () => document.documentElement.style.setProperty('--card-w', window.__rightInset() + 'px');
    syncVars();
    window.addEventListener('resize', syncVars);
    fold.addEventListener('click', () => {
        const c = dock.classList.toggle('collapsed');
        fold.textContent = c ? 'Show organism' : 'Hide organism';
        fold.setAttribute('aria-expanded', String(!c));
        syncVars();
        window.dispatchEvent(new Event('resize'));
    });
    let film = null;
    installChrome(() => film?.start());
    let ready = false;
    const post = (s) => {
        if (!ready || !frame.contentWindow)
            return;
        frame.contentWindow.postMessage({ type: 'time-state', mode: s.mode, index: s.monthIndex ?? 0, playing: s.playing }, location.origin);
    };
    film = installFilm(() => { if (ready && frame.contentWindow)
        frame.contentWindow.postMessage({ type: 'listen' }, location.origin); });
    /** The website's selected water step (0 = none) is mirrored in the organism, which only highlights that group's label. */
    const postStep = () => { if (ready && frame.contentWindow)
        frame.contentWindow.postMessage({ type: 'step', n: Number(window.__cycleStep ?? 0) }, location.origin); };
    window.addEventListener('cycle-step', postStep);
    const render = (s) => {
        const hist = s.mode === 'historical' && s.monthIndex !== null;
        slider.value = String(s.monthIndex ?? slider.value);
        label.textContent = hist ? monthLabel(monthName(s.monthIndex)) : '2025 reference';
        play.textContent = s.playing ? 'Pause' : 'Play';
        play.setAttribute('aria-pressed', String(s.playing));
        reference.setAttribute('aria-pressed', String(!hist));
        info.textContent = statusLine(s);
        env.textContent = hist ? environmentLine(s.monthIndex) + ' · ' + biologyLine(2005 + Math.floor(s.monthIndex / 12)) : '';
        dock.dataset.mode = s.mode;
        post(s);
    };
    slider.addEventListener('input', () => time.selectMonth(Number(slider.value)));
    reference.addEventListener('click', () => time.setContemporary());
    play.addEventListener('click', () => (time.getState().playing ? time.pause() : time.play()));
    window.addEventListener('message', (e) => {
        if (e.origin !== location.origin || e.source !== frame.contentWindow)
            return;
        const d = e.data;
        const type = typeof d === 'object' && d !== null ? d.type : null;
        if (type === 'organism-ready') {
            ready = true;
            post(time.getState());
            postStep();
        }
        else if (type === 'step-select') {
            const n = Number(d.n);
            const b = Number.isInteger(n) && n >= 1 && n <= 5 ? document.querySelector(`#scale-ring .rn[data-i="${n - 1}"]`) : null;
            if (b)
                b.click();
        }
        else if (type === 'journey-start') {
            const id = d.id, zoom = d.zoom === true;
            if (window.__journeyReset)
                window.__journeyReset();
            if (zoom && typeof id === 'string' && /^C\d{3}$/.test(id) && window.__zoomToConnection)
                window.__zoomToConnection(id);
        }
        else if (type === 'journey-step') {
            const m = d;
            if (typeof m.id === 'string' && /^C\d{3}$/.test(m.id) && typeof m.dur === 'number' && typeof m.from === 'number' && window.__journeyStep)
                window.__journeyStep(m.id, m.dur, m.from);
        }
        else if (type === 'journey-end') {
            if (window.__journeyReset)
                window.__journeyReset();
        }
        else if (type === 'request-pause')
            time.hold();
        else if (type === 'request-play')
            time.release();
    });
    // a facility selected on the map lights the organism threads of its mapped connections (conceptual nodes are never mapped)
    window.addEventListener('facility-selected', (e) => {
        if (!ready || !frame.contentWindow)
            return;
        const names = new Set(e.detail);
        const ids = names.size ? waterConnectionData.filter((c) => names.has(c.origin) || names.has(c.destination)).map((c) => c.id) : [];
        frame.contentWindow.postMessage({ type: 'focus-connections', ids }, location.origin);
    });
    time.subscribe(render);
    render(time.getState());
    void loadHistory();
    void loadTimeline().then((ok) => {
        slider.disabled = !ok;
        play.disabled = !ok;
        if (!ok)
            info.textContent = 'Historical data could not be loaded; the 2025 reference is shown.';
        window.dispatchEvent(new Event('resize'));
    });
}
/** The legend card can be dragged (mouse, touch or arrow keys on the grip) and keeps its place for the next visit. Double-click the grip to put it back. */
function makeLegendMovable(dock) {
    const KEY = 'legend-dock-position';
    const grip = el('div', { class: 'legend-grip', textContent: '⠿ Legend · drag to move' });
    grip.setAttribute('role', 'button');
    grip.tabIndex = 0;
    grip.title = 'Drag to move the legend. Arrow keys also move it. Double-click to reset.';
    dock.prepend(grip);
    const clamp = (x, y) => {
        const r = dock.getBoundingClientRect();
        return [Math.max(0, Math.min(window.innerWidth - r.width, x)), Math.max(0, Math.min(window.innerHeight - r.height, y))];
    };
    const place = (x, y, save) => {
        const [cx, cy] = clamp(x, y);
        dock.style.left = cx + 'px';
        dock.style.top = cy + 'px';
        dock.style.bottom = 'auto';
        if (save) {
            try {
                localStorage.setItem(KEY, JSON.stringify([cx, cy]));
            }
            catch { /* storage unavailable: the position lasts for this visit only */ }
        }
    };
    const reset = () => {
        dock.style.left = '';
        dock.style.top = '';
        dock.style.bottom = '';
        try {
            localStorage.removeItem(KEY);
        }
        catch { /* ignore */ }
    };
    let drag = null;
    grip.addEventListener('pointerdown', (e) => {
        const r = dock.getBoundingClientRect();
        drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        grip.setPointerCapture(e.pointerId);
        e.preventDefault();
    });
    grip.addEventListener('pointermove', (e) => { if (drag)
        place(e.clientX - drag.dx, e.clientY - drag.dy, false); });
    const end = () => {
        if (!drag)
            return;
        drag = null;
        const r = dock.getBoundingClientRect();
        place(r.left, r.top, true);
    };
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
    grip.addEventListener('dblclick', reset);
    grip.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 40 : 10;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const m = d[e.key];
        if (!m)
            return;
        e.preventDefault();
        const r = dock.getBoundingClientRect();
        place(r.left + m[0], r.top + m[1], true);
    });
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
        if (Array.isArray(saved) && saved.length === 2 && typeof saved[0] === 'number' && typeof saved[1] === 'number')
            place(saved[0], saved[1], false);
    }
    catch { /* ignore a missing or unreadable saved position */ }
    window.addEventListener('resize', () => {
        if (dock.style.top) {
            const r = dock.getBoundingClientRect();
            place(r.left, r.top, false);
        }
    });
}
/**
 * Top-right row (Information, Full territory, connections, Anatomy of a Drought) and a legend dock, bottom left by default and movable.
 * The existing elements are moved, not recreated, so their handlers keep working.
 */
function installChrome(startFilm) {
    const row = el('div', { id: 'toprow' });
    const info = el('button', { type: 'button', id: 'info-open', textContent: 'Information' });
    info.setAttribute('aria-expanded', 'false');
    row.append(info);
    for (const sel of ['#territory-home', '#connections-toggle']) {
        const e = document.querySelector(sel);
        if (e)
            row.append(e);
    }
    // Anatomy of a Drought is a locked-screen film on this page (the old separate preview page is no longer linked)
    const old = document.querySelector('a[href="./drought-history.html"]');
    if (old)
        old.hidden = true;
    const anatomy = el('button', { type: 'button', id: 'anatomy-open', textContent: 'Anatomy of a Drought' });
    anatomy.addEventListener('click', startFilm);
    row.append(anatomy);
    document.body.append(row);
    const board = document.getElementById('waterboard');
    const open = document.getElementById('wateropen');
    const hide = document.getElementById('hidewater');
    if (board)
        board.hidden = true;
    const sync = () => info.setAttribute('aria-expanded', String(!!board && !board.hidden));
    info.addEventListener('click', () => {
        if (!board)
            return;
        if (board.hidden) {
            if (open)
                open.click();
            else
                board.hidden = false;
        }
        else if (hide)
            hide.click();
        else
            board.hidden = true;
        sync();
    });
    hide?.addEventListener('click', sync);
    // The legends belong to the map, not to the panel: they sit bottom left above the scale selector.
    const dock = el('div', { id: 'legend-dock' });
    document.body.append(dock);
    makeLegendMovable(dock);
    let tries = 0;
    const timer = window.setInterval(() => {
        const flow = document.querySelector('#waterboard .flowlegend');
        const area = document.getElementById('area-endpoint-legend');
        if (flow && document.getElementById('scale-ring')) {
            dock.append(flow);
            if (area)
                dock.append(area);
            window.clearInterval(timer);
        }
        else if (++tries > 200)
            window.clearInterval(timer);
    }, 150);
}
