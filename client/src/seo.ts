import { brandName } from './branding';
import { language, type Language } from './i18n';

export const siteOrigin = 'https://eugene-online.com';
export const publicPages = {
  '/': {
    en: { title: 'Web Development for Small Businesses in Gothenburg', description: 'Eugene-Online builds websites for small businesses in Gothenburg. Work directly with Eugene from the first sketch to launch.' },
    sv: { title: 'Webbutveckling för småföretag i Göteborg', description: 'Eugene-Online bygger hemsidor för småföretag i Göteborg. Du har direktkontakt med Eugene från första skiss till lansering.' },
  },
  '/products': {
    en: { title: 'Web Development, App Development & Design Services', description: 'Explore Eugene-Online’s services for businesses, including website development, app development, design and IT consulting.' },
    sv: { title: 'Webbutveckling, apputveckling & design', description: 'Se Eugene-Onlines tjänster för företag inom webbutveckling, apputveckling, design och IT-konsulting.' },
  },
  '/about-us': {
    en: { title: 'Meet Eugene, a Web Developer in Gothenburg', description: 'Meet Eugene and see how a website project works, from the first conversation through design, testing and launch.' },
    sv: { title: 'Om Eugene, webbutvecklare i Göteborg', description: 'Lär känna Eugene och se hur ett webbprojekt går till, från första samtal till design, test och lansering.' },
  },
  '/contact': {
    en: { title: 'Contact Our Web Development Team', description: 'Contact Eugene-Online to discuss your website, web application or IT consulting project.' },
    sv: { title: 'Kontakta oss om din hemsida eller ditt IT-projekt', description: 'Kontakta Eugene-Online om du vill diskutera en hemsida, en webbapplikation eller IT-konsulting för ditt företag.' },
  },
  '/blogs': {
    en: { title: 'Blog', description: 'Read the latest posts from Eugene-Online, a Swedish web development and IT consultancy.' },
    sv: { title: 'Blogg', description: 'Läs de senaste inläggen från Eugene-Online om företaget och vårt arbete med webbutveckling och IT.' },
  },
  '/career': {
    en: { title: 'Careers in Web Development, Design & Marketing', description: 'Explore careers at Eugene-Online in software development, design and digital marketing.' },
    sv: { title: 'Karriär inom webbutveckling, design & marknadsföring', description: 'Läs om karriärmöjligheter hos Eugene-Online inom utveckling, design och digital marknadsföring.' },
  },
} satisfies Record<string, Record<Language, { title: string; description: string }>>;

export type PublicPath = keyof typeof publicPages;
export const publicPaths = Object.keys(publicPages) as PublicPath[];
export const languages = ['en', 'sv'] as const;

declare module 'vue-router' {
  interface RouteMeta {
    publicPath?: PublicPath;
    language?: Language;
  }
}

export function publicUrl(path: PublicPath, locale: Language): string {
  return locale === 'sv' ? `/sv${path === '/' ? '' : path}` : path;
}

export function publicLink(path: PublicPath, suffix = ''): string {
  return publicUrl(path, language.value) + suffix;
}

type HeadTag = {
  tag: 'meta' | 'link' | 'script';
  attributes: Record<string, string>;
  text?: string;
};

export const noIndex: HeadTag = { tag: 'meta', attributes: { name: 'robots', content: 'noindex' } };

export function publicHead(path: PublicPath, locale: Language) {
  const page = publicPages[path][locale];
  const title = `${page.title} | ${brandName}`;
  const url = siteOrigin + publicUrl(path, locale);
  const englishUrl = siteOrigin + path;
  const swedishUrl = siteOrigin + publicUrl(path, 'sv');
  const tags: HeadTag[] = [
    { tag: 'meta', attributes: { name: 'description', content: page.description } },
    { tag: 'link', attributes: { rel: 'canonical', href: url } },
    { tag: 'link', attributes: { rel: 'alternate', hreflang: 'en', href: englishUrl } },
    { tag: 'link', attributes: { rel: 'alternate', hreflang: 'sv', href: swedishUrl } },
    { tag: 'link', attributes: { rel: 'alternate', hreflang: 'x-default', href: englishUrl } },
  ];

  const openGraph = {
    type: 'website',
    site_name: brandName,
    title,
    description: page.description,
    url,
    locale: locale === 'sv' ? 'sv_SE' : 'en_GB',
  };
  for (const [name, content] of Object.entries(openGraph)) {
    tags.push({ tag: 'meta', attributes: { property: `og:${name}`, content } });
  }

  if (path === '/') {
    const organizationId = `${siteOrigin}/#organization`;
    tags.push({
      tag: 'script',
      attributes: { type: 'application/ld+json' },
      text: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'Organization', '@id': organizationId, name: brandName, url: `${siteOrigin}/` },
          { '@type': 'WebSite', '@id': `${siteOrigin}/#website`, name: brandName, url: `${siteOrigin}/`, publisher: { '@id': organizationId } },
        ],
      }),
    });
  }

  return { title, tags };
}
