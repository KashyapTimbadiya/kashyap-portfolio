import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { buildHeadTags, buildPersonJsonLd, buildRobots, buildSitemap, resolveSiteUrl } from '../build/seo';
import { profile } from '../src/data/profile';

const SITE = 'https://example.com/';
const html = readFileSync('index.html', 'utf8');

test('site address comes from VITE_SITE_URL first, then Vercel', () => {
  const vercel = { VERCEL_PROJECT_PRODUCTION_URL: 'demo.vercel.app' };
  assert.equal(resolveSiteUrl({ ...vercel, VITE_SITE_URL: 'https://example.com' }), SITE);
  assert.equal(resolveSiteUrl(vercel), 'https://demo.vercel.app/');
  assert.equal(resolveSiteUrl({}), null);
});

test('site address keeps a subfolder and drops query and hash', () => {
  assert.equal(resolveSiteUrl({ VITE_SITE_URL: ' https://a.github.io/repo?x=1#/web ' }), 'https://a.github.io/repo/');
});

test('a bad site address stops the build instead of being published', () => {
  assert.throws(() => resolveSiteUrl({ VITE_SITE_URL: 'example.com' }), /VITE_SITE_URL/);
  assert.throws(() => resolveSiteUrl({ VITE_SITE_URL: 'ftp://example.com' }), /VITE_SITE_URL/);
});

test('address tags are absolute, and left out when the address is unknown', () => {
  const content = JSON.stringify(buildHeadTags(SITE));
  for (const name of ['canonical', 'og:url', 'og:image', 'twitter:image']) assert.ok(content.includes(name), name);
  assert.ok(content.includes(`${SITE}og-image.jpg`));
  const without = JSON.stringify(buildHeadTags(null));
  for (const name of ['canonical', 'og:url', 'og:image', 'twitter:image']) assert.ok(!without.includes(name), name);
});

test('structured data describes the person without a phone number', () => {
  const data = JSON.parse(buildPersonJsonLd(SITE));
  assert.equal(data['@type'], 'Person');
  assert.equal(data.name, profile.name);
  assert.equal(data.url, SITE);
  assert.equal(data.image, `${SITE}${profile.photo}`);
  assert.deepEqual(data.sameAs, [profile.linkedin]);
  assert.ok(data.knowsAbout.includes('TypeScript'));
  assert.ok(!('telephone' in data));
  assert.ok(!('url' in JSON.parse(buildPersonJsonLd(null))));
  assert.ok(!buildPersonJsonLd(SITE).includes('<'));
});

test('robots and sitemap point at the single indexable page', () => {
  assert.match(buildRobots(SITE), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  assert.ok(!buildRobots(null).includes('Sitemap:'));
  const sitemap = buildSitemap(SITE);
  assert.equal(sitemap.match(/<loc>/g)?.length, 1);
  assert.ok(sitemap.includes(`<loc>${SITE}</loc>`));
});

test('index.html has the search and sharing tags exactly once', () => {
  for (const key of ['name="description"', 'name="robots"', 'property="og:title"', 'property="og:description"', 'property="og:site_name"', 'name="twitter:card"', 'name="twitter:title"', 'name="twitter:description"', 'rel="apple-touch-icon"']) {
    assert.equal(html.split(key).length - 1, 1, key);
  }
});

test('visitors without JavaScript get a summary, and the share images exist', () => {
  const noscript = html.slice(html.indexOf('<body>')).match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';
  // The loading screen covers the page until a script removes it.
  assert.match(html.slice(0, html.indexOf('</head>')), /<noscript>\s*<style>[^<]*\.intro[^<]*display:\s*none/);
  for (const text of [profile.name, 'Ahmedabad', profile.email, profile.linkedin, profile.resume]) {
    assert.ok(noscript.includes(text), text);
  }
  assert.ok(existsSync('public/og-image.jpg'));
  assert.ok(existsSync('public/apple-touch-icon.png'));
});
