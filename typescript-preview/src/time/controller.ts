import { CONTEMPORARY, MONTH_COUNT, PRINCIPLE_MONTH_INDEX, TOUR_PRINCIPLE_MS, classifyState, monthDurationMs, monthName } from './model.js';
import type { MasterTimeline, StateClass, TimeState, TourStage } from './model.js';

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
export const TOUR_INTRO_MS = 1500;
export const TOUR_OUTRO_MS = 2000;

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
  /** Ends the pause on the observation principle and resumes the tour. */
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
      if (state.tour === 'running' && i + 1 === PRINCIPLE_MONTH_INDEX) { holdPrinciple(); return; }
      schedule();
    });
  }

  function holdPrinciple(): void {
    clearTimer();
    set({ playing: false, tour: 'principle' });
    timer = scheduler.after(TOUR_PRINCIPLE_MS, () => { timer = null; controller.continueTour(); });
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
      const tour: TourStage = state.tour === 'running' ? 'running' : 'idle';
      set({ ...at(index), playing: false, tour });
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
      timer = scheduler.after(TOUR_INTRO_MS, () => { timer = null; set({ ...at(0), playing: true, tour: 'running' }); schedule(); });
    },
    continueTour() {
      if (state.tour !== 'principle') return;
      clearTimer();
      set({ playing: true, tour: 'running' });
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
