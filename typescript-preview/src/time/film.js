// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { time, timelineData } from './shared.js?v=221c584a00';
import { countStates, monthLabel, monthName, MONTH_COUNT } from './model.js?v=221c584a00';
import { PRINCIPLE, PRINCIPLE_NOTE } from './principle.js?v=221c584a00';
const idx = (ym) => (Number(ym.slice(0, 4)) - 2005) * 12 + Number(ym.slice(5, 7)) - 1;
export const FILM = [
    { at: idx('2005-01'), ms: 8000, title: 'Where the records begin', body: [
            'This is the earliest month in our records. Only the facilities documented as operating in this month are drawn; anything that did not exist yet, or whose status is unknown, is left out.',
            'The organism sounds the same system: every thread is a connection and has its own voice.'
        ] },
    { at: idx('2006-01'), ms: 6500, title: 'The first drought: rainfall becomes scarce', body: [
            'From 2005 to 2008 rainfall is scarce. The four golden threads of the natural water cycle follow observed rainfall and modelled evaporation and transpiration, month by month.'
        ] },
    { at: idx('2007-01'), ms: 6500, title: 'The reservoirs fall', body: [
            'In five reservoirs, dated snapshots show storage falling from 322 hm³ in January 2007 to 161 hm³ in January 2008.'
        ] },
    { at: idx('2008-01'), ms: 10000, title: 'Life reorganises', body: [
            'A study of Ter river reaches in 2008 compared drought and post-drought samples and found different fish, invertebrate and diatom communities. In the organism the relative presence of each kind changes; the number of particles does not.',
            'In January 2008 hundreds of fish were reportedly found dead at Colomers after reduced discharge.'
        ] },
    { at: idx('2009-07'), ms: 8000, title: 'Measures: the Llobregat desalination plant', body: [
            'The plant starts operating on 20 July 2009. Installed combined desalination capacity rises from 10 to 80 hm³/year between 2009 and 2011. These are capacities, not volumes produced.'
        ] },
    { at: idx('2010-01'), ms: 6500, title: 'Water reuse grows', body: [
            'The Gavà-Viladecans regeneration line is documented as entering service in 2010. The source gives no month, so the map shows it from January 2011.'
        ] },
    { at: idx('2011-01'), ms: 6500, title: 'Tordera desalination restored and expanded', body: [
            'The operator dates the plant’s expansion and its connection towards Cardedeu to 2011.'
        ] },
    { at: idx('2012-01'), ms: 7500, title: 'A decade of consolidation', body: [
            'Observed rainfall, reservoir storage and river flow continue through 2010 to 2019, and the water cycle keeps moving. The film speeds up here as a storytelling choice. Biological observation is not continuous across these years.'
        ] },
    { at: idx('2019-07'), ms: 5500, title: 'July 2019: ETAP Cardener starts', body: [
            'The operator gives 5 July 2019 as the start of the Cardener treatment plant.'
        ] },
    { at: idx('2020-01'), ms: 6000, title: 'The second drought', body: [
            'From 2020 to 2023 the drought returns. The music slows with the months, and the water cycle again follows observed rainfall and modelled evaporation and transpiration.'
        ] },
    { at: idx('2021-01'), ms: 6500, title: 'The reservoirs fall again', body: [
            'In the same five reservoirs, storage falls from 498 hm³ to 156 hm³ over 2021 to 2023.'
        ] },
    { at: idx('2022-11'), ms: 7500, title: 'Late 2022: indirect potable reuse', body: [
            'From late 2022 the water agency reports continuous supplementation of pre-potable water through the Molins de Rei pathway (connection C028). The exact month differs between reports, so it is treated as a period.'
        ] },
    { at: idx('2023-01'), ms: 11000, title: 'Life reorganises again', body: [
            'On the Riera Major, a tributary of the Ter, 7 to 8 weeks above 22 °C were reported in 2022 and 2023. Brown trout became very scarce and introduced minnows became dominant. The eight ringed fish express this; they describe one tributary, not the whole basin.',
            'In March 2023 about 4,000 fish were removed from the Sau reservoir in an emergency operation. That is not a count of natural mortality.'
        ] },
    { at: idx('2024-01'), ms: 6500, title: 'Measures: desalinated water scales up', body: [
            'Combined desalinated output from the operator rises from 20.9 hm³ in 2020 to 75.4 hm³ in 2023.'
        ] },
    { at: idx('2025-01'), ms: 24000, kind: 'principle', title: 'The limits of observation', body: [...PRINCIPLE, PRINCIPLE_NOTE] },
];
const INTRO = { title: 'Anatomy of a Drought', body: ['This is Barcelona’s water system in 2025. The film now rewinds to January 2005, the earliest month in our records, and follows two droughts and the measures that came after them.'] };
const OUTRO = { title: 'Back to 2025', body: ['This is the contemporary representation, not a claim that ecosystems have recovered. Where observations are missing, life is still shown, without inventing its composition.'] };
function el(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    Object.assign(e, props);
    e.append(...kids);
    return e;
}
const PHOTOS_URL = new URL('../../data/drought-documentary-assets.json?v=20261213k', import.meta.url);
const PHOTO_BASE = new URL('../../', import.meta.url);
const PHOTO_MS = 5500;
async function loadPhotos() {
    try {
        const r = await fetch(PHOTOS_URL);
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = (await r.json());
        return j.assets.filter((a) => a.prototype_display === true);
    }
    catch (e) {
        console.error('Documentary photographs unavailable; the film continues without them.', e);
        return [];
    }
}
/** Film mode: a locked screen (no interaction with the map or the organism), a card in the website's own style, and the music started with the film. */
export function installFilm(startAudio) {
    const block = el('div', { id: 'film-block' });
    block.hidden = true;
    const card = el('div', { id: 'film-card' });
    card.hidden = true;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Anatomy of a Drought');
    const kicker = el('small', { id: 'film-kicker' });
    const title = el('h3', { id: 'film-title' });
    const body = el('div', { id: 'film-body' });
    const live = el('p', { id: 'film-live' });
    const bar = el('div', { id: 'film-progress' }, el('i'));
    const row = el('div', { className: 'row' });
    const stop = el('button', { type: 'button', id: 'film-stop', textContent: 'Stop' });
    const next = el('button', { type: 'button', id: 'film-next', textContent: 'Continue' });
    row.append(next, stop);
    card.append(kicker, title, body, live, bar, row);
    // Documentary photographs: a fixed stage under the card, images contained (never cropped or stretched), cross-faded
    const stack = el('div', { id: 'film-stack' });
    stack.hidden = true;
    const fig = el('figure', { id: 'film-photo' });
    fig.classList.add('off');
    const stage = el('div', { className: 'stage' });
    const layers = [el('img'), el('img')];
    for (const l of layers) {
        l.alt = '';
        l.decoding = 'async';
    }
    stage.append(...layers);
    const cap = el('figcaption');
    const capText = el('span', { className: 'cap' });
    const capSrc = el('span', { className: 'src' });
    cap.append(capText, capSrc);
    fig.append(stage, cap);
    stack.append(card, fig);
    document.body.append(block, stack);
    let photos = [];
    let top = 0, shownId = '', listKey = '', since = 0;
    const win = (p) => [idx(p.narrative_window.from), idx(p.narrative_window.to)];
    const url = (p) => new URL(p.path, PHOTO_BASE).href;
    function showPhoto(p) {
        if (!p) {
            shownId = '';
            fig.classList.add('off');
            return;
        }
        if (p.id === shownId)
            return;
        shownId = p.id;
        const next = layers[1 - top], cur = layers[top];
        const done = () => {
            if (shownId !== p.id)
                return;
            cur.classList.remove('on');
            next.classList.add('on');
            top = 1 - top;
            capText.textContent = p.caption;
            capSrc.replaceChildren(document.createTextNode('Source: '));
            if (p.source_url)
                capSrc.append(Object.assign(document.createElement('a'), { href: p.source_url, target: '_blank', rel: 'noopener noreferrer', textContent: p.source_label }));
            else
                capSrc.append(p.source_label);
            capSrc.append(` \u00b7 ${p.credit_display}, capture date not recorded`);
            next.alt = p.caption;
            fig.classList.remove('off');
        };
        next.onload = done;
        next.src = url(p);
        if (next.complete && next.naturalWidth > 0)
            done();
    }
    function tick() {
        const s = time.getState();
        if (s.tour !== 'running' || s.monthIndex === null) {
            if (shownId)
                showPhoto(null);
            listKey = '';
            return;
        }
        const m = s.monthIndex;
        const active = photos.filter((p) => { const [a, b] = win(p); return m >= a && m <= b; });
        const key = active.map((p) => p.id).join(',');
        const now = performance.now();
        if (key !== listKey) {
            listKey = key;
            since = now;
        }
        if (!active.length) {
            showPhoto(null);
            return;
        }
        showPhoto(active[Math.floor((now - since) / PHOTO_MS) % active.length]);
    }
    window.setInterval(tick, 400);
    let shownBeat = null;
    const fill = (t, paras) => { title.textContent = t; body.replaceChildren(...paras.map((p) => el('p', { textContent: p }))); };
    const render = (s) => {
        const active = s.tour !== 'idle';
        block.hidden = !active;
        card.hidden = !active;
        stack.hidden = !active;
        document.documentElement.classList.toggle('film-on', active);
        if (!active) {
            shownBeat = null;
            return;
        }
        if (s.tour === 'intro') {
            fill(INTRO.title, INTRO.body);
            kicker.textContent = '2025 reference';
            live.textContent = '';
        }
        else if (s.tour === 'outro') {
            fill(OUTRO.title, OUTRO.body);
            kicker.textContent = 'December 2025';
            live.textContent = '';
        }
        else if (s.monthIndex !== null) {
            if (s.beat !== null) {
                shownBeat = FILM[s.beat] ?? shownBeat;
                if (shownBeat)
                    fill(shownBeat.title, shownBeat.body);
            }
            else if (!shownBeat)
                fill('', []);
            kicker.textContent = monthLabel(monthName(s.monthIndex));
            const t = timelineData();
            if (t) {
                const mo = t.months[s.monthIndex];
                live.textContent = `${countStates(mo.facility_states).on} of ${mo.facility_states.length} facility records documented as operating · ${countStates(mo.connection_states).on} connections documented`;
            }
        }
        const frac = s.tour === 'intro' ? 0 : s.tour === 'outro' || s.monthIndex === null ? 1 : s.monthIndex / (MONTH_COUNT - 1);
        bar.firstElementChild.style.width = `${(frac * 100).toFixed(1)}%`;
        next.hidden = !(s.tour === 'running' && s.beat !== null);
        card.classList.toggle('principle', s.tour === 'running' && shownBeat?.kind === 'principle' && s.beat !== null);
    };
    stop.addEventListener('click', () => time.stopTour());
    next.addEventListener('click', () => time.continueTour());
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && time.getState().tour !== 'idle')
        time.stopTour(); });
    time.subscribe(render);
    time.setBeats(FILM.map(({ at, ms }) => ({ at, ms })));
    return {
        start() {
            if (!time.hasTimeline())
                return;
            startAudio();
            void loadPhotos().then((ph) => { photos = ph; for (const p of ph)
                new Image().src = url(p); });
            // the regional scale shows the plants and connections that appear and disappear; the basin view clusters them
            [...document.querySelectorAll('#scale-chips button')].find((b) => /regional/i.test(b.textContent ?? ''))?.click();
            time.startTour();
        },
    };
}
