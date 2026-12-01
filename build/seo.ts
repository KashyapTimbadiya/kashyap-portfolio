// Build-time SEO: everything that needs the public address of the site, plus the structured data.
import { loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';
import { profile } from '../src/data/profile.ts';
import { skills } from '../src/data/career.ts';

type Env = Record<string, string | undefined>;

/** `VITE_SITE_URL` wins; on Vercel the production domain is provided automatically. */
export function resolveSiteUrl(env: Env): string | null {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = env.VITE_SITE_URL?.trim() || (vercel ? `https://${vercel}` : '');
  if (!raw) return null;
  const url = URL.canParse(raw) ? new URL(raw) : null;
  if (!url || !['http:', 'https:'].includes(url.protocol)) {
    throw new Error(`VITE_SITE_URL must be a full address such as https://example.com, but is "${raw}"`);
  }
  return `${url.origin}${url.pathname.replace(/\/?$/, '/')}`;
}

/** Search engines and link previews need full addresses, so there is no relative fallback. */
export function buildHeadTags(site: string | null): HtmlTagDescriptor[] {
  if (!site) return [];
  const image = `${site}og-image.jpg`;
  const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });
  return [
    { tag: 'link', attrs: { rel: 'canonical', href: site }, injectTo: 'head' },
    meta({ property: 'og:url', content: site }),
    meta({ property: 'og:image', content: image }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ property: 'og:image:alt', content: `${profile.name}, web developer` }),
    meta({ name: 'twitter:image', content: image }),
  ];
}

export function buildPersonJsonLd(site: string | null): string {
  const [locality, country] = profile.city.split(', ');
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: ['Web Developer', 'Frontend Developer'],
    address: { '@type': 'PostalAddress', addressLocality: locality, addressCountry: country },
    sameAs: [profile.linkedin],
    knowsAbout: skills.flatMap((s) => s.items),
    ...(site ? { url: site, image: `${site}${profile.photo.slice(1)}` } : {}),
  };
  // A literal "<" could close the script tag early.
  return JSON.stringify(person).replace(/</g, '\\u003c');
}

export function buildRobots(site: string | null): string {
  return `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}sitemap.xml\n` : ''}`;
}

/** Only the home address is listed; other tabs point to it as their canonical page. */
export function buildSitemap(site: string): string {
  const loc = site.replace(/&/g, '&amp;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${loc}</loc></url>
</urlset>
`;
}

export function seo(): Plugin {
  let site: string | null = null;
  return {
    name: 'portfolio-seo',
    configResolved(config) {
      site = resolveSiteUrl(loadEnv(config.mode, config.root, ''));
      if (!site && config.command === 'build') {
        config.logger.warn('SEO: no site address. Set VITE_SITE_URL to add the canonical link, preview image and sitemap.');
      }
    },
    transformIndexHtml: () => [
      ...buildHeadTags(site),
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: buildPersonJsonLd(site), injectTo: 'head' },
    ],
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: buildRobots(site) });
      if (site) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(site) });
    },
  };
}
