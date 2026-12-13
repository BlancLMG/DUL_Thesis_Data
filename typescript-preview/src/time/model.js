// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
/** Pure model of the shared historical clock: no DOM, no timers. Unit-tested. */
const CLASSES = {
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
export function classifyState(state) {
    return CLASSES[state] ?? 'unknown';
}
export const FIRST_MONTH = '2005-01';
export const LAST_MONTH = '2025-12';
export const MONTH_COUNT = 252;
/** The tour holds here (January 2025, after the second drought) to state the methodological principle on ecological observation. */
export const PRINCIPLE_MONTH_INDEX = 240;
export const TOUR_PRINCIPLE_MS = 22000;
export const CONTEMPORARY = { mode: 'contemporary', monthIndex: null, month: null, playing: false, tour: 'idle' };
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function monthLabel(month) {
    const m = Number(month.slice(5, 7));
    return `${NAMES[m - 1] ?? month} ${month.slice(0, 4)}`;
}
export function monthName(index) {
    return `${2005 + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}
/**
 * Milliseconds each month is held during guided playback: slower through the two droughts (2005–2008, 2021–2024),
 * a little faster around them, fastest through the intervening decade 2010–2019.
 */
export function monthDurationMs(index) {
    const year = 2005 + Math.floor(index / 12);
    if ((year >= 2005 && year <= 2008) || (year >= 2021 && year <= 2024))
        return 900;
    if (year === 2009 || year === 2020 || year === 2025)
        return 650;
    return 140;
}
export function countStates(states) {
    const c = { on: 0, window: 0, unknown: 0, absent: 0 };
    for (const s of states)
        c[classifyState(s)]++;
    return c;
}
