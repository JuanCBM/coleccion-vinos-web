// Crea una página HTML por vino con su título, descripción y foto, para que los
// enlaces directos respondan bien en GitHub Pages y se vean al compartirlos.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist/coleccion-vinos-web/browser');
const site = 'https://juancbm.github.io/coleccion-vinos-web/';

const html = await readFile(path.join(dist, 'index.html'), 'utf8');
const wines = JSON.parse(await readFile(path.join(root, 'src/generated/wines.json'), 'utf8'));
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replaceOnce(text, pattern, value) {
  if (!pattern.test(text)) throw new Error(`No se encuentra ${pattern} en index.html`);
  return text.replace(pattern, () => value);
}

async function write(route, content) {
  const directory = path.join(dist, route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), content);
}

for (const wine of wines) {
  const title = escape(`${wine.name}${wine.year ? ` ${wine.year}` : ''} | Vinoteca 72`);
  const stock = wine.bottles === 1 ? '1 botella disponible' : `${wine.bottles} botellas disponibles`;
  const description = escape(`${[wine.winery, wine.region].filter(Boolean).join(', ')}. ${stock}. Conservado en vinoteca profesional. Precio a consultar.`);
  const url = `${site}vino/${wine.slug}/`;

  let page = replaceOnce(html, /<title>.*?<\/title>/, `<title>${title}</title>`);
  page = replaceOnce(page, /<meta name="description"[^>]*>/, `<meta name="description" content="${description}">`);
  page = replaceOnce(page, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${title}">`);
  page = replaceOnce(page, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${description}">`);
  page = replaceOnce(page, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${site}assets/images-web/share/${wine.photos[0]}.jpg">`);
  page = replaceOnce(page, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`);
  page = replaceOnce(page, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`);
  await write(`vino/${wine.slug}`, page);
}

await write('home', html); // dirección antigua
await write('seleccion', html);
await writeFile(path.join(dist, '404.html'), html);
await writeFile(path.join(dist, '.nojekyll'), '');
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...wines.map((wine) => `vino/${wine.slug}/`)]
    .map((route) => `<url><loc>${site}${route}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
console.log(`Páginas: ${wines.length} vinos.`);
