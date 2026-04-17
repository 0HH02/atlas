/**
 * Descarga retratos desde miniaturas de Wikipedia (en) — dominio público / uso educativo.
 * node scripts/fetch-portraits.mjs
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'portraits');

/** id JSON → título exacto de la API de Wikipedia en inglés */
const WIKI_TITLE = {
  tales_mileto: 'Thales_of_Miletus',
  anaximandro: 'Anaximander',
  anaximenes: 'Anaximenes_of_Miletus',
  pitagoras: 'Pythagoras',
  heraclito: 'Heraclitus',
  xenofantes_colofon: 'Xenophanes',
  parmenides: 'Parmenides',
  zenon_elea: 'Zeno_of_Elea',
  meliso_samos: 'Melissus_of_Samos',
  protagoras: 'Protagoras',
  empedocles: 'Empedocles',
  socrates: 'Socrates',
  hipocrates: 'Hippocrates',
  democrito: 'Democritus',
  antistenes: 'Antisthenes',
  aristipo: 'Aristippus',
  platon: 'Plato',
  aristoteles: 'Aristotle',
  diogenes_sinope: 'Diogenes',
  epicuro: 'Epicurus',
  zenon_citio: 'Zeno_of_Citium',
  euclides: 'Euclid',
  arquimedes: 'Archimedes',
  herodoto: 'Herodotus',
};

async function wikiThumb(title) {
  const api = new URL('https://en.wikipedia.org/w/api.php');
  api.searchParams.set('action', 'query');
  api.searchParams.set('titles', title);
  api.searchParams.set('prop', 'pageimages');
  api.searchParams.set('format', 'json');
  api.searchParams.set('piprop', 'thumbnail');
  api.searchParams.set('pithumbsize', '320');
  api.searchParams.set('origin', '*');

  const res = await fetch(api);
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  const pages = data.query?.pages;
  if (!pages) throw new Error('sin pages');
  const page = Object.values(pages)[0];
  if (page.missing) throw new Error('página missing');
  const src = page.thumbnail?.source;
  if (!src) throw new Error('sin miniatura');
  return src;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function download(id, title) {
  const src = await wikiThumb(title);
  await sleep(400);
  let img = await fetch(src);
  if (img.status === 429) {
    await sleep(2500);
    img = await fetch(src);
  }
  if (!img.ok) throw new Error(`img HTTP ${img.status}`);
  const buf = Buffer.from(await img.arrayBuffer());
  if (buf.length < 1500) throw new Error(`archivo muy pequeño (${buf.length})`);
  const dest = path.join(outDir, `${id}.jpg`);
  await fs.writeFile(dest, buf);
  console.log(`OK ${id} ← ${title} (${buf.length} bytes)`);
}

await fs.mkdir(outDir, { recursive: true });

for (const [id, title] of Object.entries(WIKI_TITLE)) {
  try {
    await download(id, title);
    await sleep(500);
  } catch (e) {
    console.error(`FAIL ${id} (${title}):`, e.message);
    process.exitCode = 1;
  }
}
