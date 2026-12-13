import test from 'node:test';
import assert from 'node:assert/strict';
import { createController } from '../src/time/controller.js';
import { classifyState, monthDurationMs, monthName, MONTH_COUNT } from '../src/time/model.js';

function fakeScheduler() {
  let now = 0, id = 0; const q = new Map();
  return {
    after(ms, fn) { q.set(++id, { at: now + ms, fn }); return id; },
    cancel(h) { q.delete(h); },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const next = [...q.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        q.delete(next[0]); now = next[1].at; next[1].fn();
      }
      now = end;
    },
    pending: () => q.size,
  };
}
const timeline = {
  facility_order: ['F1'], connection_order: ['C001', 'C002', 'C003'],
  months: Array.from({ length: MONTH_COUNT }, (_, i) => ({
    month: monthName(i), facility_states: ['operational_documented'],
    connection_states: ['operational_documented', i < 12 ? 'not_yet_operational' : 'activation_window', 'unknown'],
  })),
};
function make() { const s = fakeScheduler(); const c = createController(s); c.setTimeline(timeline); return { s, c: c.controller }; }

test('classification keeps unknown distinct from absent', () => {
  assert.equal(classifyState('unknown'), 'unknown');
  assert.equal(classifyState('not_yet_operational'), 'absent');
  assert.equal(classifyState('activation_window'), 'window');
  assert.equal(classifyState('operational_documented_by_period'), 'on');
  assert.equal(classifyState('something_new'), 'unknown');
});
test('252 months, correct labels', () => {
  assert.equal(monthName(0), '2005-01'); assert.equal(monthName(251), '2025-12');
});
test('starts contemporary; contemporary is not December 2025', () => {
  const { c } = make();
  assert.equal(c.getState().mode, 'contemporary'); assert.equal(c.getState().monthIndex, null);
  assert.equal(c.connectionClass('C001'), null);
  c.selectMonth(251); assert.equal(c.getState().mode, 'historical'); assert.equal(c.getState().monthIndex, 251);
  c.setContemporary(); assert.equal(c.getState().monthIndex, null);
});
test('every month is selectable; out of range is ignored', () => {
  const { c } = make();
  for (let i = 0; i < MONTH_COUNT; i++) { c.selectMonth(i); assert.equal(c.getState().month, monthName(i)); }
  c.selectMonth(5); c.selectMonth(252); c.selectMonth(-1); c.selectMonth(1.5);
  assert.equal(c.getState().monthIndex, 5);
});
test('connection class follows the month and unlisted ids are null', () => {
  const { c } = make();
  c.selectMonth(0); assert.equal(c.connectionClass('C002'), 'absent'); assert.equal(c.connectionClass('C003'), 'unknown');
  c.selectMonth(12); assert.equal(c.connectionClass('C002'), 'window');
  assert.equal(c.connectionClass('C999'), null);
});
test('playback advances, pauses and does not duplicate timers', () => {
  const { c, s } = make();
  c.selectMonth(0); c.play(); c.play(); c.play();
  assert.equal(s.pending(), 1);
  s.advance(monthDurationMs(0) + 1); assert.equal(c.getState().monthIndex, 1);
  c.pause(); assert.equal(s.pending(), 0);
  s.advance(100000); assert.equal(c.getState().monthIndex, 1);
});
test('pacing is slower in droughts than in the narrative-fast 2010-2019 stretch', () => {
  assert.ok(monthDurationMs(0) > monthDurationMs(12 * 8));
  assert.ok(monthDurationMs(12 * 17) > monthDurationMs(12 * 8));
});
test('hold/release resumes only what it paused', () => {
  const { c, s } = make();
  c.selectMonth(3); c.hold(); c.release(); assert.equal(c.getState().playing, false);
  c.play(); c.hold(); assert.equal(c.getState().playing, false); assert.equal(s.pending(), 0);
  c.release(); assert.equal(c.getState().playing, true); assert.equal(s.pending(), 1);
});
test('tour: contemporary, 2005-01, through 2025-12, back to contemporary', () => {
  const { c, s } = make();
  const seen = new Set(); let months = 0, last = -1;
  c.subscribe((st) => { seen.add(st.tour); if (st.monthIndex !== null && st.monthIndex !== last) { months++; last = st.monthIndex; } });
  c.startTour(); assert.equal(c.getState().tour, 'intro'); assert.equal(c.getState().mode, 'contemporary');
  s.advance(6100); assert.equal(c.getState().monthIndex, 0);
  s.advance(10 * 60 * 1000);
  assert.equal(c.getState().mode, 'contemporary'); assert.equal(c.getState().tour, 'idle');
  assert.ok(months >= MONTH_COUNT); assert.ok(seen.has('running') && seen.has('outro'));
  assert.equal(s.pending(), 0);
});
test('stopping the tour restores contemporary and clears timers', () => {
  const { c, s } = make();
  c.startTour(); s.advance(5000); c.stopTour();
  assert.equal(c.getState().mode, 'contemporary'); assert.equal(s.pending(), 0);
});
test('film beats hold the clock at their month, resume after their time or on Continue, and the tour still ends contemporary', () => {
  for (const early of [false, true]) {
    const { c, s } = make();
    c.setBeats([{ at: 0, ms: 5000 }, { at: 240, ms: 9000 }]);
    c.startTour(); s.advance(6100);
    assert.equal(c.getState().beat, 0); assert.equal(c.getState().monthIndex, 0); assert.equal(c.getState().playing, false);
    s.advance(5100); assert.equal(c.getState().beat, null); assert.equal(c.getState().playing, true);
    for (let k = 0; k < 900 && c.getState().beat !== 1; k++) s.advance(500);
    assert.equal(c.getState().beat, 1); assert.equal(c.getState().monthIndex, 240);
    if (early) c.continueTour(); else s.advance(9100);
    assert.equal(c.getState().beat, null); assert.equal(c.getState().playing, true);
    s.advance(10 * 60 * 1000);
    assert.equal(c.getState().tour, 'idle'); assert.equal(c.getState().mode, 'contemporary'); assert.equal(s.pending(), 0);
  }
});
test('selecting a month during a film beat ends the film', () => {
  const { c, s } = make();
  c.setBeats([{ at: 0, ms: 5000 }]);
  c.startTour(); s.advance(6100);
  assert.equal(c.getState().beat, 0); c.selectMonth(10);
  assert.equal(c.getState().tour, 'idle'); assert.equal(c.getState().beat, null); assert.equal(s.pending(), 0);
});
