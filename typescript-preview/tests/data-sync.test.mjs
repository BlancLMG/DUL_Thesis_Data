import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const loader = readFileSync(join(here, '..', 'src', 'data', 'loader.ts'), 'utf8').split('\n');
const line = (prefix) => {
  const l = loader.find((x) => x.startsWith(prefix));
  assert.ok(l, 'loader.ts must contain ' + prefix);
  return l.slice(prefix.length).replace(/;$/, '');
};

test('loader.ts embeds exactly the facility inventory in barcelona_facilities_2025.json', () => {
  const embedded = JSON.parse(line('const rawFacilities:Facility[]='));
  const source = JSON.parse(readFileSync(join(root, 'barcelona_facilities_2025.json'), 'utf8'));
  assert.deepEqual(embedded, source, 'run npm run sync-data, then npm run build');
});

test('loader.ts embeds exactly the connection records in barcelona_water_connections_2025.csv', () => {
  const embedded = JSON.parse(line('const rawConnections='));
  const source = readFileSync(join(root, 'barcelona_water_connections_2025.csv'), 'utf8');
  assert.equal(embedded, source, 'run npm run sync-data, then npm run build');
});

test('every master-timeline facility and connection has a record in the embedded data or is a documented research-only record', () => {
  const master = JSON.parse(readFileSync(join(here, '..', 'data', 'drought-master-timeline.json'), 'utf8'));
  const names = new Set(JSON.parse(line('const rawFacilities:Facility[]=')).map((f) => f.name));
  const researchOnly = master.facility_order.filter((n) => !names.has(n));
  // Only the two Trinitat sub-records are research-only (no registered 2025 facility).
  assert.deepEqual(researchOnly.sort(), ['Trinitat Cota 130 (provisional tier)', 'Trinitat lower chambers (unspecified)']);
});
