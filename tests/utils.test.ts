import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { clamp, timecode, esc } from '../src/core/utils';
import { sites } from '../src/data/work';
import { collectibles } from '../src/sections/nft-art';
import { currentProjects } from '../src/data/current';
import { film, profile, tabs, tabOrder } from '../src/data/profile';

test('clamp keeps values inside the range', () => {
  assert.equal(clamp(-1, 0, 5), 0);
  assert.equal(clamp(9, 0, 5), 5);
  assert.equal(clamp(3, 0, 5), 3);
});

test('timecode formats HH:MM:SS:FF at 24fps', () => {
  assert.equal(timecode(0), '00:00:00:00');
  assert.equal(timecode(61.5), '00:01:01:12');
  assert.equal(timecode(-4), '00:00:00:00');
});

test('esc neutralises markup', () => {
  assert.equal(esc('<img src="x">&\''), '&lt;img src=&quot;x&quot;&gt;&amp;&#39;');
});

test('media paths start at the site root, so they load from every address', () => {
  const paths = [profile.resume, profile.photo, profile.cutout, ...collectibles, ...currentProjects.flatMap((p) => [p.video, p.poster])];
  paths.forEach((p) => assert.ok(p.startsWith('/'), p));
});

test('every live site has a screenshot and an https url', () => {
  assert.equal(sites.length, 8);
  sites.forEach((s) => {
    assert.ok(existsSync(`public/work/${s.id}.jpg`), s.id);
    assert.ok(s.url.startsWith('https://'));
  });
});

test('photos and the résumé exist', () => {
  [profile.resume, profile.photo, profile.cutout].forEach((p) => assert.ok(existsSync(`public${p}`), p));
});

test('every NFT card picture exists', () => {
  assert.equal(collectibles.length, 9);
  collectibles.forEach((src) => assert.ok(existsSync(`public${src}`), src));
});

test('current project videos and posters exist', () => {
  currentProjects.forEach((p) => {
    [p.video, p.poster].forEach((f) => assert.ok(existsSync(`public${f}`), f));
  });
});

test('each tab is defined and the home film links only to real tabs', () => {
  assert.deepEqual([...tabOrder].sort(), Object.keys(tabs).sort());
  const links = film.flatMap((step) => (step.cta ? [step.cta.href] : []));
  assert.deepEqual(links, ['/web']);
});

// The router scrolls to the top only for links marked as the home tab.
test('the logo is marked as a home link, so it returns to the top', () => {
  const logo = readFileSync('index.html', 'utf8').match(/<a class="hud__logo"[^>]*>/)?.[0] ?? '';
  assert.ok(logo.includes('data-tab="home"'), logo);
});
