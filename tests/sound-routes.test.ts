import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewFromHash, hashFor, sectionFromHash } from '../src/core/routes';
import { CHORDS, THEMES, chordAt, midiToHz, scaleNote, softLimit, strengthFor } from '../src/audio/theory';
import { frontIndex, ringRadius } from '../src/web/ring-math';

test('hashes map to tabs and unknown ones fall back to home', () => {
  assert.equal(viewFromHash('#/web'), 'web');
  assert.equal(viewFromHash('#/web/'), 'web');
  // Links to tabs this portfolio does not have still land somewhere.
  assert.equal(viewFromHash('#/graphics'), 'home');
  assert.equal(viewFromHash('#video'), 'home');
  assert.equal(viewFromHash(''), 'home');
  assert.equal(viewFromHash('#/nope'), 'home');
  assert.equal(viewFromHash(hashFor('web')), 'web');
});

test('section links open the home tab at that section', () => {
  assert.equal(sectionFromHash('#/experience'), 'experience');
  assert.equal(sectionFromHash('#/contact'), 'contact');
  assert.equal(viewFromHash('#/experience'), 'home');
  assert.equal(sectionFromHash('#/web'), null);
  assert.equal(sectionFromHash('#/'), null);
});

test('every note the interface can play is in A minor pentatonic', () => {
  const allowed = new Set([9, 0, 2, 4, 7]);
  for (let n = 0; n < 40; n += 1) assert.ok(allowed.has(scaleNote(n) % 12), `note ${n}`);
  assert.equal(midiToHz(69), 440);
});

test('every chord stays in the key of A minor', () => {
  const key = new Set([9, 11, 0, 2, 4, 5, 7]);
  CHORDS.flat().forEach((midi) => assert.ok(key.has(midi % 12), String(midi)));
  assert.deepEqual(chordAt(4), chordAt(0));
  assert.deepEqual(chordAt(-1), chordAt(3));
});

test('a still page is silent, and scrolling plays harder as it speeds up', () => {
  assert.equal(strengthFor(0), 0);
  assert.equal(strengthFor(0.8), 0);
  assert.ok(strengthFor(5) > 0);
  assert.ok(strengthFor(30) > strengthFor(5));
  assert.equal(strengthFor(500), 1);
});

test('the limiter keeps quiet sound untouched and never lets peaks clip', () => {
  assert.equal(softLimit(0.5), 0.5);
  assert.equal(softLimit(-0.5), -0.5);
  [0.8, 1.34, 2, -2].forEach((x) => assert.ok(Math.abs(softLimit(x)) < 1, String(x)));
  assert.ok(softLimit(1.2) > softLimit(0.9));
});

test('each tab has its own tune built only from soft waves', () => {
  assert.equal(new Set(Object.values(THEMES).map((t) => t.name)).size, 2);
  Object.values(THEMES).forEach((t) => assert.ok(t.wave === 'sine' || t.wave === 'triangle'));
});

test('the website ring brings the right card to the front', () => {
  assert.equal(frontIndex(0, 7), 0);
  assert.equal(frontIndex(360 / 7, 7), 1);
  assert.equal(frontIndex(-360 / 7, 7), 6);
  assert.equal(frontIndex(720, 7), 0);
  assert.ok(ringRadius(600, 7) > 600);
});
