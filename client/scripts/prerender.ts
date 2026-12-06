import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createMemoryHistory } from 'vue-router';
import App from '../src/App.vue';
import { brandName } from '../src/branding';
import type { Language } from '../src/i18n';
import { createSiteRouter } from '../src/router';
import { languages, noIndex, publicHead, publicPaths, publicUrl, siteOrigin } from '../src/seo';

const output = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', output), 'utf8');

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function renderDocument(locale: Language, title: string, tags: ReturnType<typeof publicHead>['tags'], body: string): string {
  const head = tags.map(({ tag, attributes, text }) => {
    const markup = Object.entries(attributes).map(([name, value]) => ` ${name}="${escapeHtml(value)}"`).join('');
    const element = `<${tag} data-site-seo${markup}>`;
    return tag === 'script' ? `${element}${text?.replaceAll('<', '\\u003c') ?? ''}</script>` : element;
  }).join('\n    ');

  return template
    .replace('lang="en"', `lang="${locale}"`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace('<!--site-head-->', () => head)
    .replace('<!--site-app-->', () => body);
}

const sitemapUrls: string[] = [];

await writeFile(new URL('app.html', output), renderDocument('en', brandName, [noIndex], ''));

for (const locale of languages) {
  for (const path of publicPaths) {
    const url = publicUrl(path, locale);
    const app = createSSRApp(App);
    const router = createSiteRouter(createMemoryHistory());
    app.use(router);
    await router.push(url);
    await router.isReady();

    const body = await renderToString(app);
    const { title, tags } = publicHead(path, locale);
    const directory = url === '/' ? output : new URL(`${url.slice(1)}/`, output);
    await mkdir(directory, { recursive: true });
    await writeFile(new URL('index.html', directory), renderDocument(locale, title, tags, body));
    sitemapUrls.push(`  <url><loc>${escapeHtml(siteOrigin + url)}</loc></url>`);
  }
}

await writeFile(new URL('sitemap.xml', output), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls,
  '</urlset>',
  '',
].join('\n'));

await writeFile(new URL('robots.txt', output), `User-agent: *\nDisallow: /api\n\nSitemap: ${siteOrigin}/sitemap.xml\n`);

console.log(`Prerendered ${sitemapUrls.length} public pages.`);
