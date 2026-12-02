// Empacota dist/ em worker/sites.js (o Worker serve as páginas direto do código, sem upload de assets).
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname;
const paginas = {}, dados = {};
paginas[''] = readFileSync(ROOT + 'dist/index.html', 'utf8');
for (const slug of readdirSync(ROOT + 'dist')) {
  const dir = `${ROOT}dist/${slug}`;
  if (!statSync(dir).isDirectory()) continue;
  paginas[slug] = readFileSync(`${dir}/index.html`, 'utf8');
  if (existsSync(`${dir}/dados.json`)) dados[slug] = JSON.parse(readFileSync(`${dir}/dados.json`, 'utf8'));
}
writeFileSync(ROOT + 'worker/sites.js', `export const PAGINAS = ${JSON.stringify(paginas)};\nexport const DADOS = ${JSON.stringify(dados)};\n`);
console.log(Object.keys(paginas).length - 1, 'sites empacotados,', Math.round(statSync(ROOT + 'worker/sites.js').size / 1024), 'KB');
