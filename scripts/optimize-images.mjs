// Genera las versiones WebP que sirve la web a partir de los originales.
// Solo procesa las fotos nuevas o modificadas.
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const assets = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/assets');
const source = path.join(assets, 'images');
const variants = [
  { dir: 'thumb', width: 180, height: 240, fit: 'cover', quality: 72 },
  { dir: 'full', width: 1600, height: 1600, fit: 'inside', quality: 78 },
];

const mtime = (file) => stat(file).then((s) => s.mtimeMs, () => 0);

const files = (await readdir(source)).filter((f) => /\.jpe?g$/i.test(f));
let generated = 0;

for (const { dir, quality, ...size } of variants) {
  const target = path.join(assets, 'images-web', dir);
  await mkdir(target, { recursive: true });

  for (const file of files) {
    const input = path.join(source, file);
    const output = path.join(target, `${path.parse(file).name}.webp`);
    if ((await mtime(output)) >= (await mtime(input))) continue;
    await sharp(input)
      .rotate() // aplica la orientación EXIF
      .resize({ ...size, withoutEnlargement: true })
      .webp({ quality })
      .toFile(output);
    generated++;
  }
}

console.log(`Imágenes: ${files.length} originales, ${generated} versiones generadas.`);
