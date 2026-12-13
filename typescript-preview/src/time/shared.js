// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { browserScheduler, createController } from './controller.js?v=96a4cf3712';
let loaded = null;
const made = createController(browserScheduler);
/** The one temporal state of the page. The map, the organism and the controls all read and drive this object. */
export const time = made.controller;
const TIMELINE_URL = new URL('../../data/drought-master-timeline.json?v=20261213', import.meta.url);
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
