/**
 * Solo descarga geojson/places.geojson (asentamientos) desde historical-basemaps.
 * Uso: npm run sync-places
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'public', 'basemaps', 'places.geojson');
const URL =
  'https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/places.geojson';

await mkdir(dirname(OUT), { recursive: true });
const res = await fetch(URL);
if (!res.ok) throw new Error(`${URL} -> ${res.status}`);
await writeFile(OUT, await res.text(), 'utf8');
console.log('Wrote', OUT);
