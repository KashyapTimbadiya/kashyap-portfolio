import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewFromPath, pathFor, sectionFromPath, isRoutePath, pathFromLegacyHash } from '../src/core/routes';
import { CHORDS, THEMES, chordAt, midiToHz, scaleNote, softLimit, strengthFor } from '../src/audio/theory';
import { frontIndex, ringRadius } from '../src/web/ring-math';

test('paths map to tabs and unknown ones fall back to home', () => {
  assert.equal(viewFromPath('/web'), 'web');
  assert.equal(viewFromPath('/web/'), 'web');
  // Links to tabs this portfolio does not have still land somewhere.
  assert.equal(viewFromPath('/graphics'), 'home');
  assert.equal(viewFromPath('/'), 'home');
  assert.equal(viewFromPath(''), 'home');
  assert.equal(viewFromPath(pathFor('web')), 'web');
  assert.equal(pathFor('home'), '/');
});

test('section links open the home tab at that section', () => {
  assert.equal(sectionFromPath('/experience'), 'experience');
  assert.equal(sectionFromPath('/contact/'), 'contact');
  assert.equal(viewFromPath('/experience'), 'home');
  assert.equal(sectionFromPath('/web'), null);
  assert.equal(sectionFromPath('/'), null);
});

test('only the site’s own pages are handled without a reload', () => {
  ['/', '/web', '/web/', '/experience', '/contact'].forEach((p) => assert.ok(isRoutePath(p), p));
  ['/resume/cv.pdf', '/work/axis.jpg', '/web/more', '/nope'].forEach((p) => assert.ok(!isRoutePath(p), p));
});

test('shared links with # move to the clean address', () => {
  assert.equal(pathFromLegacyHash('#/'), '/');
  assert.equal(pathFromLegacyHash('#/web'), '/web');
  assert.equal(pathFromLegacyHash('#/experience'), '/experience');
  assert.equal(pathFromLegacyHash('#/nope'), '/');
  assert.equal(pathFromLegacyHash('#//example.com'), '/');
  // A jump to a spot on the page is not an old link.
  assert.equal(pathFromLegacyHash('#main'), null);
  assert.equal(pathFromLegacyHash(''), null);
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
