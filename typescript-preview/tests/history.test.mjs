import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatDate, summariseFacility } from '../src/time/history.js';

const facilities = JSON.parse(readFileSync(new URL('../../barcelona_facilities_2025.json', import.meta.url), 'utf8'));
const history = JSON.parse(readFileSync(new URL('../data/drought-history.json', import.meta.url), 'utf8')).facilities;
const sum = (name, state = null) => summariseFacility(facilities.find((f) => f.name === name), history.find((h) => h.name === name), state);
const row = (s, label) => s.rows.find((r) => r.label === label)?.value;

test('dates keep exactly the precision recorded', () => {
  assert.equal(formatDate('2009-07-20'), '20 July 2009');
  assert.equal(formatDate('2010'), '2010');
  assert.equal(formatDate('2023-03'), 'March 2023');
});
test('Llobregat desalination shows commencement on 20 July 2009', () => {
  const s = sum('Llobregat desalination', 'operational_documented');
  assert.equal(row(s, 'Commissioning / commencement'), '20 July 2009');
  assert.equal(row(s, 'Activation threshold in the model'), '20 July 2009');
  assert.match(row(s, 'This month'), /^Operating: documented/);
});
test('an inferred or provisional threshold is never shown as a commissioning date', () => {
  const s = sum('La Llagosta', 'operational_provisional');
  assert.equal(row(s, 'Commissioning / commencement'), 'not documented');
  assert.match(row(s, 'Provisional activation threshold'), /provisional, not a commissioning date/);
});
test('year-only commissioning invents no month', () => {
  const s = sum('ERA Gavà-Viladecans');
  assert.equal(row(s, 'Earliest documented operation'), '2010');
});
test('unknown state is labelled as not drawn, never as non-existent', () => {
  const s = sum('La Llagosta', 'unknown');
  assert.match(row(s, 'This month'), /does not mean it did not exist/);
});
