// Regenerates the facility and connection inventories embedded in src/data/loader.ts from the repository's source files:
//   ../barcelona_facilities_2025.json          -> rawFacilities
//   ../barcelona_water_connections_2025.csv    -> rawConnections
// Run from typescript-preview/ (npm run sync-data), then npm run build. tests/data-sync.test.mjs fails if they drift apart.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const loaderPath = join(here, '..', 'src', 'data', 'loader.ts');

const facilities = JSON.parse(readFileSync(join(root, 'barcelona_facilities_2025.json'), 'utf8'));
const connections = readFileSync(join(root, 'barcelona_water_connections_2025.csv'), 'utf8');

const lines = readFileSync(loaderPath, 'utf8').split('\n');
const set = (prefix, value) => {
  const i = lines.findIndex((l) => l.startsWith(prefix));
  if (i < 0) throw new Error('loader.ts: line not found: ' + prefix);
  lines[i] = prefix + value + ';';
};
set('const rawFacilities:Facility[]=', JSON.stringify(facilities));
set('const rawConnections=', JSON.stringify(connections));
writeFileSync(loaderPath, lines.join('\n'));
console.log(`loader.ts now embeds ${facilities.length} facilities and ${connections.trim().split('\n').length - 1} connection rows.`);
