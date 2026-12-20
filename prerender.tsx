import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { renderToString } from 'react-dom/server';
import App from './App';
import { CONTENT, EMAIL, LINKEDIN, PORTFOLIO_OWNER as name } from './constants';
import { paths } from './context/LanguageContext';
import { github } from './projects';
import type { Language } from './types';

const site = 'https://porfolio-omega-puce.vercel.app/';
const languages: Language[] = ['es', 'en'];
const href = (language: Language) => new URL(paths[language], site).href;
const descriptions = {
  es: 'Porfolio de Jesús Canicio Ruiz, desarrollador web en Pinoso, Alicante. Proyectos con React, TypeScript, Laravel y Python, integraciones con Odoo y automatización.',
  en: 'Explore the work of Jesús Canicio Ruiz, a full stack developer in Alicante, Spain. Web apps with React, TypeScript, Laravel and Python, Odoo integrations and automation.',
};
const locales = { es: 'es_ES', en: 'en_GB' };

function metadata(lang: Language) {
  const url = href(lang);
  const title = name + (lang === 'es'
    ? ' | Desarrollador web full stack en Alicante'
    : ' | Full stack web developer in Alicante');
  const role = CONTENT[lang].hero.role;
  const image = site + 'images/jesus-canicio-' + lang + '.png';
  const alt = name + ' · ' + role + ' · React, TypeScript, Laravel, Python';
  const person = site + '#person';
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': site + '#website', url: site, name,
        alternateName: 'Jesús.dev', inLanguage: languages, author: { '@id': person },
      },
      {
        '@type': 'ProfilePage', '@id': url + '#profile', url, name: title,
        description: descriptions[lang], inLanguage: lang, isPartOf: { '@id': site + '#website' },
        mainEntity: { '@id': person },
        hasPart: CONTENT[lang].projects.list.map((project) => ({
          '@type': 'SoftwareSourceCode', name: project.title, codeRepository: project.link,
          description: project.description, author: { '@id': person },
        })),
      },
      {
        '@type': 'Person', '@id': person, name, url: site, jobTitle: role,
        email: EMAIL, sameAs: [LINKEDIN, github],
        worksFor: { '@type': 'Organization', name: 'Ángulo Tres' },
        address: { '@type': 'PostalAddress', addressLocality: 'Pinoso', addressRegion: 'Alicante', addressCountry: 'ES' },
        knowsAbout: ['React', 'TypeScript', 'Node.js', 'PHP', 'Laravel', 'Python', 'FastAPI', 'Java',
          'PostgreSQL', 'Docker', 'Linux', 'WordPress', 'WooCommerce', 'Odoo', 'n8n', 'Playwright'],
      },
    ],
  };

  return `<title>${title}</title>
    <meta name="author" content="${name}" />
    <meta name="description" content="${descriptions[lang]}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="es" href="${href('es')}" />
    <link rel="alternate" hreflang="en" href="${href('en')}" />
    <link rel="alternate" hreflang="x-default" href="${href('es')}" />
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="${name}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:locale" content="${locales[lang]}" />
    <meta property="og:locale:alternate" content="${locales[lang === 'es' ? 'en' : 'es']}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${descriptions[lang]}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${alt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${descriptions[lang]}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${alt}" />
    <script type="application/ld+json">${JSON.stringify(graph).replaceAll('<', '\\u003c')}</script>`;
}

async function generate() {
  const template = await readFile('dist/index.html', 'utf8');
  const placeholder = '<div id="root"></div>';
  if (!template.includes(placeholder) || !template.includes('<title>')) {
    throw new Error('Missing HTML template markers');
  }
  for (const language of languages) {
    const content = renderToString(<App language={language} />);
    const html = template
      .replace('<html lang="es"', `<html lang="${language}"`)
      .replace(/<title>.*?<\/title>/, () => metadata(language))
      .replace(placeholder, () => `<div id="root">${content}</div>`);
    const directory = 'dist' + paths[language];
    await mkdir(directory, { recursive: true });
    await writeFile(directory + 'index.html', html);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${languages.map((lang) => `  <url><loc>${href(lang)}</loc></url>`).join('\n')}
</urlset>\n`;
  await writeFile('dist/sitemap.xml', sitemap);
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
}

await generate();
