// Convierte src/assets/data/wines.csv en el JSON que se compila con la web.
// Falla si falta una foto o un dato obligatorio, para no publicar fichas rotas.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const images = path.join(root, 'src/assets/images');
const output = path.join(root, 'src/generated');

export const slugify = (text) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const splitLine = (line) =>
  line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((cell) => cell.trim().replace(/^"|"$/g, '').trim());

const csv = await readFile(path.join(root, 'src/assets/data/wines.csv'), 'utf8');
const [header, ...lines] = csv.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
const columns = splitLine(header);
const slugs = new Set();
const wines = [];

for (const line of lines) {
  const cells = splitLine(line);
  const row = Object.fromEntries(columns.map((column, i) => [column, cells[i] ?? '']));
  const photos = row.images.split(',').map((name) => name.trim()).filter(Boolean);
  const bottles = Number(row.bottles);
  const year = row.year ? Number(row.year) : null;

  if (!row.name || !row.region || !photos.length || !Number.isInteger(bottles) || Number.isNaN(year)) {
    throw new Error(`Faltan datos o no son válidos en: ${line}`);
  }
  for (const photo of photos) {
    await access(path.join(images, `${photo}.jpg`)).catch(() => {
      throw new Error(`No existe la foto ${photo}.jpg (${row.name})`);
    });
  }

  const slug = slugify(`${row.name} ${row.year}`);
  if (slugs.has(slug)) throw new Error(`Vino repetido: ${row.name} ${row.year}`);
  slugs.add(slug);

  wines.push({
    slug,
    name: row.name,
    year,
    bottles,
    photos,
    winery: row.winery,
    region: row.region,
    aging: row.aging,
    format: row.format || 'Botella, 75 cl',
    condition: row.condition,
    featured: row.featured ? Number(row.featured) : null,
  });
}

// De la añada más antigua a la más reciente; sin añada, al final
wines.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.name.localeCompare(b.name, 'es'));

await mkdir(output, { recursive: true });
await writeFile(path.join(output, 'wines.json'), JSON.stringify(wines, null, 1));
console.log(`Datos: ${wines.length} vinos, ${wines.reduce((sum, wine) => sum + wine.bottles, 0)} botellas.`);
