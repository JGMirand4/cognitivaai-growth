// Empacota dist/ em worker/sites.js (o Worker serve as páginas direto do código, sem upload de assets).
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { nomeExibir as nomeCurto } from './template.mjs';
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
const BASE = 'https://cognitiva.dev.br';
const manifesto = JSON.parse(readFileSync(ROOT + 'dist/manifesto.json', 'utf8'));
const previaPorZap = Object.fromEntries(Object.entries(manifesto).map(([slug, m]) => [m.whatsapp, `${BASE}/${slug}/`]));
const slugPorZap = Object.fromEntries(Object.entries(manifesto).map(([slug, m]) => [m.whatsapp, slug]));
const mensagens = existsSync(ROOT + 'data/mensagens.json') ? JSON.parse(readFileSync(ROOT + 'data/mensagens.json', 'utf8')) : {};
// Observações para o vendedor (checadas no registro.br)
const OBS = {
  '5581991038596': 'Domínio toquedental.com.br está LIVRE.',
  '5581999889508': 'clindoor.com.br já está registrado por uma pessoa física (pode ser o próprio dono). Livre: clindoorodonto.com.br.',
  '5581992817549': 'mariofonsecaodontologia.com.br está registrado em nome de Mário Fonseca Neto (provavelmente o próprio dentista) e sem site no ar. Se for dele, dá para usar esse domínio.',
  '5581982707222': 'Domínio harmonicagracas.com.br está LIVRE.',
  '5581982349927': 'psestetica.com.br está registrado pela própria P S Estética Avançada Ltda e sem site no ar. Dá para usar esse domínio.',
  '5581991269016': 'Franquia (Royal Face Franchising). A decisão pode depender da franqueadora.',
  '5581998188100': 'Franquia (Buddha Spa). A decisão pode depender da rede.',
  '5581989500546': 'Franquia (Buddha Spa). A decisão pode depender da rede.',
};
const leads = {};
for (const f of readdirSync(ROOT + 'data').filter(f => f.endsWith('-notion.json'))) {
  for (const { properties: p } of JSON.parse(readFileSync(ROOT + 'data/' + f, 'utf8'))) {
    const zap = p.WhatsApp.replace(/\D/g, '');
    const slug = slugPorZap[zap];
    leads[zap] = { nome: p['Negócio'] === 'Ps estetica' ? 'PS Estética' : p['Negócio'], nicho: p.Nicho, bairro: p.Bairro, nota: p['Nota Google'], avaliacoes: p['Avaliações'], whatsapp: zap,
      previa: previaPorZap[zap] || '', slug: slug || '', curto: nomeCurto(p['Negócio'] === 'Ps estetica' ? 'PS Estética' : p['Negócio']), d0: slug && mensagens[slug] ? mensagens[slug].mensagem : '', obs: OBS[zap] || '' };
  }
}
writeFileSync(ROOT + 'worker/sites.js', `export const PAGINAS = ${JSON.stringify(paginas)};\nexport const DADOS = ${JSON.stringify(dados)};\nexport const LEADS = ${JSON.stringify(leads)};\nexport const PLACES = ${JSON.stringify(Object.fromEntries(Object.entries(manifesto).map(([slug, m]) => [slug, m.placeId])))};\n`);
console.log(Object.keys(leads).length, 'leads liberados para o vendedor IA');
console.log(Object.keys(paginas).length - 1, 'sites empacotados,', Math.round(statSync(ROOT + 'worker/sites.js').size / 1024), 'KB');
