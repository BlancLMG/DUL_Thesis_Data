import { CONTEMPORARY, MONTH_COUNT, classifyState, monthDurationMs, monthName } from './model.js';
import type { MasterTimeline, StateClass, TimeState, TourBeat } from './model.js';

/** Timer functions are injected so the clock can be tested without real time. */
export interface Scheduler {
  after(ms: number, fn: () => void): number;
  cancel(handle: number): void;
}

export const browserScheduler: Scheduler = {
  after: (ms, fn) => window.setTimeout(fn, ms),
  cancel: (h) => window.clearTimeout(h),
};

/** Hold time on the contemporary state before the tour moves to January 2005, and on December 2025 before returning. */
export const TOUR_INTRO_MS = 6000;
export const TOUR_OUTRO_MS = 6000;

export interface TimeController {
  getState(): TimeState;
  subscribe(listener: (s: TimeState) => void): () => void;
  /** The complete 2025 annual reference system. Not the same as December 2025. */
  setContemporary(): void;
  /** A selected historical month (0 = January 2005 … 251 = December 2025). */
  selectMonth(index: number): void;
  play(): void;
  pause(): void;
  startTour(): void;
  /** Declares the narration beats of the film; the clock holds at each one while the tour runs. */
  setBeats(beats: readonly TourBeat[]): void;
  /** Ends the current film beat early and resumes. */
  continueTour(): void;
  stopTour(): void;
  /** A visitor action (an interactive journey) holds the clock, then gives it back. */
  hold(): void;
  release(): void;
  connectionClass(id: string): StateClass | null;
  facilityClass(name: string): StateClass | null;
  /** The raw master state string for the selected month (null outside the historical mode or when the record is not in the master). */
  facilityState(name: string): string | null;
  connectionState(id: string): string | null;
  hasTimeline(): boolean;
}

export function createController(scheduler: Scheduler): { controller: TimeController; setTimeline(t: MasterTimeline): void } {
  let timeline: MasterTimeline | null = null;
  let state: TimeState = CONTEMPORARY;
  let timer: number | null = null;
  let held = false;
  let beats: readonly TourBeat[] = [];
  const shown = new Set<number>();
  let connIndex = new Map<string, number>();
  let facIndex = new Map<string, number>();
  const listeners = new Set<(s: TimeState) => void>();

  const emit = (): void => { for (const l of [...listeners]) l(state); };
  const set = (patch: Partial<TimeState>): void => { state = { ...state, ...patch }; emit(); };
  const clearTimer = (): void => { if (timer !== null) { scheduler.cancel(timer); timer = null; } };
  const at = (index: number): Partial<TimeState> => ({ mode: 'historical', monthIndex: index, month: monthName(index) });

  function schedule(): void {
    clearTimer();
    if (!state.playing || state.monthIndex === null) return;
    const i = state.monthIndex;
    timer = scheduler.after(monthDurationMs(i), () => {
      timer = null;
      if (!state.playing || state.monthIndex !== i) return;
      if (i >= MONTH_COUNT - 1) { finish(); return; }
      set(at(i + 1));
      if (state.tour === 'running' && beginBeat(i + 1)) return;
      schedule();
    });
  }

  /** Holds the clock if a film beat starts at this month. Returns true when it did. */
  function beginBeat(index: number): boolean {
    const k = beats.findIndex((b, n) => b.at === index && !shown.has(n));
    if (k < 0) return false;
    shown.add(k);
    clearTimer();
    set({ playing: false, beat: k });
    timer = scheduler.after(beats[k].ms, () => { timer = null; controller.continueTour(); });
    return true;
  }

  function finish(): void {
    if (state.tour === 'running') {
      set({ playing: false, tour: 'outro' });
      timer = scheduler.after(TOUR_OUTRO_MS, () => { timer = null; controller.setContemporary(); });
    } else set({ playing: false });
  }

  const controller: TimeController = {
    getState: () => state,
    subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
    setContemporary() { clearTimer(); held = false; state = { ...CONTEMPORARY }; emit(); },
    selectMonth(index) {
      if (!timeline || !Number.isInteger(index) || index < 0 || index >= MONTH_COUNT) return;
      clearTimer();
      set({ ...at(index), playing: false, tour: 'idle', beat: null });
    },
    play() {
      if (!timeline) return;
      clearTimer();
      const start = state.monthIndex === null || state.monthIndex >= MONTH_COUNT - 1 ? 0 : state.monthIndex;
      set({ ...at(start), playing: true });
      schedule();
    },
    pause() { clearTimer(); held = false; if (state.playing) set({ playing: false }); },
    startTour() {
      if (!timeline) return;
      clearTimer();
      state = { ...CONTEMPORARY, tour: 'intro' }; emit();
      timer = scheduler.after(TOUR_INTRO_MS, () => { timer = null; shown.clear(); set({ ...at(0), playing: true, tour: 'running', beat: null }); if (!beginBeat(0)) schedule(); });
    },
    setBeats(b) { beats = b; },
    continueTour() {
      if (state.tour !== 'running' || state.beat === null) return;
      clearTimer();
      set({ playing: true, beat: null });
      schedule();
    },
    stopTour() { controller.setContemporary(); },
    hold() { if (state.playing) { held = true; clearTimer(); set({ playing: false }); } },
    release() { if (held) { held = false; if (state.mode === 'historical') { set({ playing: true }); schedule(); } } },
    connectionClass(id) {
      if (state.mode !== 'historical' || state.monthIndex === null || !timeline) return null;
      const k = connIndex.get(id);
      return k === undefined ? null : classifyState(timeline.months[state.monthIndex].connection_states[k] ?? 'unknown');
    },
    facilityClass(name) {
      if (state.mode !== 'historical' || state.monthIndex === null || !timeline) return null;
      const k = facIndex.get(name);
      return k === undefined ? null : classifyState(timeline.months[state.monthIndex].facility_states[k] ?? 'unknown');
    },
    facilityState(name) {
      if (state.mode !== 'historical' || state.monthIndex === null || !timeline) return null;
      const k = facIndex.get(name);
      return k === undefined ? null : (timeline.months[state.monthIndex].facility_states[k] ?? 'unknown');
    },
    connectionState(id) {
      if (state.mode !== 'historical' || state.monthIndex === null || !timeline) return null;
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
