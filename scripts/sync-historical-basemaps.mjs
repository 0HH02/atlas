/**
 * Descarga los GeoJSON usados por la app desde aourednik/historical-basemaps
 * hacia public/basemaps/ (misma lista que AVAILABLE_BASEMAPS en basemapRegistry).
 *
 * Uso: node scripts/sync-historical-basemaps.mjs
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'basemaps');

const FILES = [
  'world_bc1500.geojson',
  'world_bc1000.geojson',
  'world_bc700.geojson',
  'world_bc500.geojson',
  'world_bc400.geojson',
  'world_bc323.geojson',
  'world_bc300.geojson',
  'world_bc200.geojson',
  'world_bc100.geojson',
  'world_bc1.geojson',
  'world_100.geojson',
  'world_200.geojson',
];

const BASE =
  'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/';

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  for (const name of FILES) {
    const url = BASE + name;
    process.stdout.write(`Fetching ${name}... `);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`${url} -> ${res.status}`);
    }
    const text = await res.text();
    await writeFile(join(OUT_DIR, name), text, 'utf8');
    console.log('ok');
  }
  const placesUrl = BASE + 'places.geojson';
  process.stdout.write('Fetching places.geojson (puntos de asentamientos, ~1 MB)... ');
  const placesRes = await fetch(placesUrl);
  if (!placesRes.ok) {
    throw new Error(`${placesUrl} -> ${placesRes.status}`);
  }
  await writeFile(join(OUT_DIR, 'places.geojson'), await placesRes.text(), 'utf8');
  console.log('ok');

  console.log(`Done. Wrote ${FILES.length} world files + places.geojson to public/basemaps/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
