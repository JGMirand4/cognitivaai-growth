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
// Leads do CRM que o vendedor IA pode atender (trava de segurança: só esses números)
const BASE = 'https://cognitivaai-demos.cognitivaai-growth.workers.dev';
const manifesto = JSON.parse(readFileSync(ROOT + 'dist/manifesto.json', 'utf8'));
const previaPorZap = Object.fromEntries(Object.entries(manifesto).map(([slug, m]) => [m.whatsapp, `${BASE}/${slug}/`]));
const leads = {};
for (const f of readdirSync(ROOT + 'data').filter(f => f.endsWith('-notion.json'))) {
  for (const { properties: p } of JSON.parse(readFileSync(ROOT + 'data/' + f, 'utf8'))) {
    const zap = p.WhatsApp.replace(/\D/g, '');
    leads[zap] = { nome: p['Negócio'], nicho: p.Nicho, bairro: p.Bairro, nota: p['Nota Google'], avaliacoes: p['Avaliações'], whatsapp: zap, previa: previaPorZap[zap] || '' };
  }
}
writeFileSync(ROOT + 'worker/sites.js', `export const PAGINAS = ${JSON.stringify(paginas)};\nexport const DADOS = ${JSON.stringify(dados)};\nexport const LEADS = ${JSON.stringify(leads)};\n`);
console.log(Object.keys(leads).length, 'leads liberados para o vendedor IA');
console.log(Object.keys(paginas).length - 1, 'sites empacotados,', Math.round(statSync(ROOT + 'worker/sites.js').size / 1024), 'KB');
