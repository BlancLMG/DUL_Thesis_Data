import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRINCIPLE, PRINCIPLE_NOTE } from '../src/time/principle.js';

const md = readFileSync(new URL('../data/BIODIVERSITY_OBSERVATION_PRINCIPLE.md', import.meta.url), 'utf8');
const template = readFileSync(new URL('../organism/template.html', import.meta.url), 'utf8');
const generated = readFileSync(new URL('../organism/threads-that-sing.html', import.meta.url), 'utf8');

test('the principle wording matches the permanent reference exactly (website tour card)', () => {
  for (const p of PRINCIPLE) assert.ok(md.includes(p), 'not in the reference: ' + p.slice(0, 40));
  assert.equal(PRINCIPLE.join('\n\n'), md.split('## Foundational methodological statement')[1].split('## Application')[0].trim());
});
test('the organism carries the same wording in its biodiversity panel (template and generated file)', () => {
  for (const p of [...PRINCIPLE, PRINCIPLE_NOTE]) { assert.ok(template.includes(p)); assert.ok(generated.includes(p)); }
});

test('the film script carries the principle card at January 2025', async () => {
  const film = readFileSync(new URL('../src/time/film.ts', import.meta.url), 'utf8');
  assert.match(film, /at: idx\('2025-01'\)[^\n]*kind: 'principle'/);
  assert.match(film, /\.\.\.PRINCIPLE, PRINCIPLE_NOTE/);
});
