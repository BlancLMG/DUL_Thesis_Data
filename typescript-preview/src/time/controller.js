// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { CONTEMPORARY, MONTH_COUNT, classifyState, monthDurationMs, monthName } from './model.js?v=e9268272ad';
export const browserScheduler = {
    after: (ms, fn) => window.setTimeout(fn, ms),
    cancel: (h) => window.clearTimeout(h),
};
/** Hold time on the contemporary state before the tour moves to January 2005, and on December 2025 before returning. */
export const TOUR_INTRO_MS = 6000;
export const TOUR_OUTRO_MS = 6000;
export function createController(scheduler) {
    let timeline = null;
    let state = CONTEMPORARY;
    let timer = null;
    let held = false;
    let beats = [];
    const shown = new Set();
    let connIndex = new Map();
    let facIndex = new Map();
    const listeners = new Set();
    const emit = () => { for (const l of [...listeners])
        l(state); };
    const set = (patch) => { state = { ...state, ...patch }; emit(); };
    const clearTimer = () => { if (timer !== null) {
        scheduler.cancel(timer);
        timer = null;
    } };
    const at = (index) => ({ mode: 'historical', monthIndex: index, month: monthName(index) });
    function schedule() {
        clearTimer();
        if (!state.playing || state.monthIndex === null)
            return;
        const i = state.monthIndex;
        timer = scheduler.after(monthDurationMs(i), () => {
            timer = null;
            if (!state.playing || state.monthIndex !== i)
                return;
            if (i >= MONTH_COUNT - 1) {
                finish();
                return;
            }
            set(at(i + 1));
            if (state.tour === 'running' && beginBeat(i + 1))
                return;
            schedule();
        });
    }
    /** Holds the clock if a film beat starts at this month. Returns true when it did. */
    function beginBeat(index) {
        const k = beats.findIndex((b, n) => b.at === index && !shown.has(n));
        if (k < 0)
            return false;
        shown.add(k);
        clearTimer();
        set({ playing: false, beat: k });
        timer = scheduler.after(beats[k].ms, () => { timer = null; controller.continueTour(); });
        return true;
    }
    function finish() {
        if (state.tour === 'running') {
            set({ playing: false, tour: 'outro' });
            timer = scheduler.after(TOUR_OUTRO_MS, () => { timer = null; controller.setContemporary(); });
        }
        else
            set({ playing: false });
    }
    const controller = {
        getState: () => state,
        subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
        setContemporary() { clearTimer(); held = false; state = { ...CONTEMPORARY }; emit(); },
        selectMonth(index) {
            if (!timeline || !Number.isInteger(index) || index < 0 || index >= MONTH_COUNT)
                return;
            clearTimer();
            set({ ...at(index), playing: false, tour: 'idle', beat: null });
        },
        play() {
            if (!timeline)
                return;
            clearTimer();
            const start = state.monthIndex === null || state.monthIndex >= MONTH_COUNT - 1 ? 0 : state.monthIndex;
            set({ ...at(start), playing: true });
            schedule();
        },
        pause() { clearTimer(); held = false; if (state.playing)
            set({ playing: false }); },
        startTour() {
            if (!timeline)
                return;
            clearTimer();
            state = { ...CONTEMPORARY, tour: 'intro' };
            emit();
            timer = scheduler.after(TOUR_INTRO_MS, () => { timer = null; shown.clear(); set({ ...at(0), playing: true, tour: 'running', beat: null }); if (!beginBeat(0))
                schedule(); });
        },
        setBeats(b) { beats = b; },
        continueTour() {
            if (state.tour !== 'running' || state.beat === null)
                return;
            clearTimer();
            set({ playing: true, beat: null });
            schedule();
        },
        stopTour() { controller.setContemporary(); },
        hold() { if (state.playing) {
            held = true;
            clearTimer();
            set({ playing: false });
        } },
        release() { if (held) {
            held = false;
            if (state.mode === 'historical') {
                set({ playing: true });
                schedule();
            }
        } },
        connectionClass(id) {
            if (state.mode !== 'historical' || state.monthIndex === null || !timeline)
                return null;
            const k = connIndex.get(id);
            return k === undefined ? null : classifyState(timeline.months[state.monthIndex].connection_states[k] ?? 'unknown');
        },
        facilityClass(name) {
            if (state.mode !== 'historical' || state.monthIndex === null || !timeline)
                return null;
            const k = facIndex.get(name);
            return k === undefined ? null : classifyState(timeline.months[state.monthIndex].facility_states[k] ?? 'unknown');
        },
        facilityState(name) {
            if (state.mode !== 'historical' || state.monthIndex === null || !timeline)
                return null;
            const k = facIndex.get(name);
            return k === undefined ? null : (timeline.months[state.monthIndex].facility_states[k] ?? 'unknown');
        },
        connectionState(id) {
            if (state.mode !== 'historical' || state.monthIndex === null || !timeline)
                return null;
            const k = connIndex.get(id);
            return k === undefined ? null : (timeline.months[state.monthIndex].connection_states[k] ?? 'unknown');
        },
        hasTimeline: () => timeline !== null,
    };
    return {
        controller,
        setTimeline(t) {
            timeline = t;
            connIndex = new Map(t.connection_order.map((id, i) => [id, i]));
            facIndex = new Map(t.facility_order.map((n, i) => [n, i]));
        },
    };
}
