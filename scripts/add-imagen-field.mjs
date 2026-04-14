import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'biografias');
const files = await fs.readdir(dir);
for (const f of files) {
  if (!f.endsWith('.json')) continue;
  const id = f.replace(/\.json$/, '');
  const p = path.join(dir, f);
  const data = JSON.parse(await fs.readFile(p, 'utf8'));
  data.imagen = `/portraits/${id}.jpg`;
  await fs.writeFile(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(f);
}
