/** Pure model of the shared historical clock: no DOM, no timers. Unit-tested. */

/** How a master-timeline state is shown. Unknown status is never treated as confirmed absence. */
export type StateClass = 'on' | 'window' | 'unknown' | 'absent';

const CLASSES: Readonly<Record<string, StateClass>> = {
  operational_documented: 'on',
  operational_documented_by_period: 'on',
  documented_by_or_inferred: 'on',
  operational_provisional: 'on',
  documentation_window: 'window',
  activation_window: 'window',
  provisional_service_year_window: 'window',
  possible_not_confirmed: 'window',
  continuous_activation_not_yet_documented: 'unknown',
  unknown: 'unknown',
  before_earliest_possible: 'absent',
  not_yet_operational: 'absent',
  not_operational_in_2007: 'absent',
};

/** Unlisted states are unknown, never absent and never operational. */
export function classifyState(state: string): StateClass {
  return CLASSES[state] ?? 'unknown';
}

export interface MasterMonth {
  month: string;
  days: number;
  facility_states: string[];
  connection_states: string[];
  reservoir_mean_hm3: number | null;
  reservoir_observed_days: number | null;
  rain_station_mean_mm: Record<string, number | null> | null;
  modelled_precipitation_mm: number;
  event_ids: string[];
}

export interface MasterTimeline {
  months: MasterMonth[];
  facility_order: string[];
  connection_order: string[];
}

export const FIRST_MONTH = '2005-01';
export const LAST_MONTH = '2025-12';
export const MONTH_COUNT = 252;

export type TimeMode = 'contemporary' | 'historical';
/** Film (guided tour) stage: idle, holding the contemporary state, running through the months, or holding the last month. */
export type TourStage = 'idle' | 'intro' | 'running' | 'outro';
/** A pause in the film: the clock holds at month `at` for `ms` while a narration card is read. */
export interface TourBeat { at: number; ms: number }

export interface TimeState {
  mode: TimeMode;
  /** Index into the 252 months; null in the contemporary reference state. */
  monthIndex: number | null;
  month: string | null;
  playing: boolean;
  tour: TourStage;
  /** Index of the film beat being narrated while the clock holds, else null. */
  beat: number | null;
}

export const CONTEMPORARY: TimeState = { mode: 'contemporary', monthIndex: null, month: null, playing: false, tour: 'idle', beat: null };

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function monthLabel(month: string): string {
  const m = Number(month.slice(5, 7));
  return `${NAMES[m - 1] ?? month} ${month.slice(0, 4)}`;
}

export function monthName(index: number): string {
  return `${2005 + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

/**
 * Milliseconds each month is held during guided playback: slower through the two droughts (2005–2008, 2021–2024),
 * a little faster around them, fastest through 2010–2019. The speed is a narrative choice; hydrological data are continuous across the whole timeline.
 */
export function monthDurationMs(index: number): number {
  const year = 2005 + Math.floor(index / 12);
  if ((year >= 2005 && year <= 2008) || (year >= 2021 && year <= 2024)) return 900;
  if (year === 2009 || year === 2020 || year === 2025) return 650;
  return 140;
}

export interface StateCounts { on: number; window: number; unknown: number; absent: number }
export function countStates(states: readonly string[]): StateCounts {
  const c: StateCounts = { on: 0, window: 0, unknown: 0, absent: 0 };
  for (const s of states) c[classifyState(s)]++;
  return c;
}
