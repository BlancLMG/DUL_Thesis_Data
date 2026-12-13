// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { browserScheduler, createController } from './controller.js?v=f29b491f45';
let loaded = null;
const made = createController(browserScheduler);
/** The one temporal state of the page. The map, the organism and the controls all read and drive this object. */
export const time = made.controller;
const TIMELINE_URL = new URL('../../data/drought-master-timeline.json?v=20261213b', import.meta.url);
/** Loads the authoritative 252-month master timeline once. Resolves to false if it cannot be loaded. */
export async function loadTimeline() {
    try {
        const r = await fetch(TIMELINE_URL);
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        loaded = (await r.json());
        made.setTimeline(loaded);
        return true;
    }
    catch (e) {
        console.error('Master timeline unavailable; the page stays in the contemporary state.', e);
        return false;
    }
}
export function timelineData() { return loaded; }
const HISTORY_URL = new URL('../../data/drought-history.json?v=20261213b', import.meta.url);
let history = new Map();
/** Loads the facility evidence file (construction, commissioning, upgrades, operating periods, sources). The panels fall back to the facility inventory if it is unavailable. */
export async function loadHistory() {
    try {
        const r = await fetch(HISTORY_URL);
        if (!r.ok)
            throw Error('HTTP ' + r.status);
        const j = (await r.json());
        history = new Map(j.facilities.map((f) => [f.name, f]));
        return true;
    }
    catch (e) {
        console.error('Facility evidence unavailable; panels show the inventory dates only.', e);
        return false;
    }
}
export function historyFacility(name) { return history.get(name); }
