import { browserScheduler, createController } from './controller.js';
import type { TimeController } from './controller.js';
import type { MasterTimeline } from './model.js';
import type { HistoryFacility, HistoryFile } from './history.js';

let loaded: MasterTimeline | null = null;
const made = createController(browserScheduler);

/** The one temporal state of the page. The map, the organism and the controls all read and drive this object. */
export const time: TimeController = made.controller;

const TIMELINE_URL = new URL('../../data/drought-master-timeline.json?v=20261213g', import.meta.url);

/** Loads the authoritative 252-month master timeline once. Resolves to false if it cannot be loaded. */
export async function loadTimeline(): Promise<boolean> {
  try {
    const r = await fetch(TIMELINE_URL);
    if (!r.ok) throw Error('HTTP ' + r.status);
    loaded = (await r.json()) as MasterTimeline;
    made.setTimeline(loaded);
    return true;
  } catch (e) {
    console.error('Master timeline unavailable; the page stays in the contemporary state.', e);
    return false;
  }
}


export function timelineData(): MasterTimeline | null { return loaded; }

const HISTORY_URL = new URL('../../data/drought-history.json?v=20261213g', import.meta.url);
let history: Map<string, HistoryFacility> = new Map();

/** Loads the facility evidence file (construction, commissioning, upgrades, operating periods, sources). The panels fall back to the facility inventory if it is unavailable. */
export async function loadHistory(): Promise<boolean> {
  try {
    const r = await fetch(HISTORY_URL);
    if (!r.ok) throw Error('HTTP ' + r.status);
    const j = (await r.json()) as HistoryFile;
    history = new Map(j.facilities.map((f) => [f.name, f]));
    return true;
  } catch (e) {
    console.error('Facility evidence unavailable; panels show the inventory dates only.', e);
    return false;
  }
}
export function historyFacility(name: string): HistoryFacility | undefined { return history.get(name); }
