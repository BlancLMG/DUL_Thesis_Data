import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const reg = JSON.parse(readFileSync(new URL('data/drought-documentary-assets.json', root), 'utf8'));
const idx = (ym) => (Number(ym.slice(0, 4)) - 2005) * 12 + Number(ym.slice(5, 7)) - 1;

test('17 approved photographs, every local path resolves and matches its recorded hash and size', () => {
  assert.equal(reg.assets.length, 17);
  for (const a of reg.assets) {
    const f = new URL(a.path, root);
    assert.ok(existsSync(f), 'missing ' + a.path);
    const b = readFileSync(f);
    assert.equal(b.subarray(0, 4).toString(), 'RIFF'); assert.equal(b.subarray(8, 12).toString(), 'WEBP');
    assert.equal(createHash('sha256').update(b).digest('hex'), a.sha256, a.id);
    assert.equal(b.length, a.bytes);
    assert.ok(a.width > 0 && a.height > 0);
  }
});
test('no duplicate images and no duplicate ids', () => {
  assert.equal(new Set(reg.assets.map((a) => a.sha256)).size, 17);
  assert.equal(new Set(reg.assets.map((a) => a.id)).size, 17);
});
test('editorial approval is recorded separately from permissions; nothing claims a capture date or public clearance', () => {
  for (const a of reg.assets) {
    assert.equal(a.editorial_approval.approved, true);
    assert.equal(a.prototype_display, true);
    assert.equal(a.public_display, false);
    assert.equal(a.rights_status, 'unverified');
    assert.equal(a.photo_date, null);
    assert.ok(/to be verified/.test(a.permissions_status));
  }
});
test('narrative windows are valid months inside the timeline; the access map is documentary, not pipeline geometry', () => {
  for (const a of reg.assets) {
    const { from, to } = a.narrative_window;
    assert.ok(idx(from) >= 0 && idx(to) <= 251 && idx(from) <= idx(to), a.id);
  }
  const map = reg.assets.find((a) => a.id === 'documentary-17');
  assert.equal(map.not_evidence_of_pipeline_geometry, true);
  assert.match(map.caption, /not water pipelines/);
});
