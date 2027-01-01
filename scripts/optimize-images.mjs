// Genera las versiones ligeras que sirve la web a partir de los originales.
// Solo procesa las fotos nuevas o modificadas.
import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/assets');
const source = path.join(assets, 'images');
const variants = [
  { dir: 'thumb', width: 180, height: 240, fit: 'cover', format: 'webp', quality: 72 },
  { dir: 'card', width: 600, height: 800, fit: 'cover', format: 'webp', quality: 74 },
  { dir: 'full', width: 1600, height: 1600, fit: 'inside', format: 'webp', quality: 78 },
  // Vista previa al compartir un enlace: JPG, que admiten todas las aplicaciones
  { dir: 'share', width: 900, height: 900, fit: 'cover', format: 'jpg', quality: 74, firstOnly: true },
];

const mtime = (file) => stat(file).then((s) => s.mtimeMs, () => 0);

const files = (await readdir(source)).filter((f) => /\.jpe?g$/i.test(f));
let generated = 0;

const wines = JSON.parse(await readFile(path.join(assets, '../generated/wines.json'), 'utf8'));
const covers = new Set(wines.map((wine) => wine.photos[0]));

for (const { dir, format, quality, firstOnly, ...size } of variants) {
  const target = path.join(assets, 'images-web', dir);
  await mkdir(target, { recursive: true });

  for (const file of files) {
    if (firstOnly && !covers.has(path.parse(file).name)) continue;
    const input = path.join(source, file);
    const output = path.join(target, `${path.parse(file).name}.${format}`);
    if ((await mtime(output)) >= (await mtime(input))) continue;
    await sharp(input)
      .rotate() // aplica la orientación EXIF
      .resize({ ...size, withoutEnlargement: true })
      .toFormat(format, { quality })
      .toFile(output);
    generated++;
  }
}

console.log(`Imágenes: ${files.length} originales, ${generated} versiones generadas.`);
