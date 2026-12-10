// Gera prévias de sites a partir dos leads qualificados.
// Uso: node sites/gerar.mjs data/leads-AAAA-MM-DD.json [quantidade=10] [scoreMin=90]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { renderSite, nomeCurto, nomeExibir } from './template.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const env = Object.fromEntries((existsSync(ROOT + '.env') ? readFileSync(ROOT + '.env', 'utf8') : '')
  .split('\n').filter(Boolean).map(l => l.split(/=(.*)/s).slice(0, 2)));
const KEY = process.env.GOOGLE_PLACES_KEY || env.GOOGLE_PLACES_KEY;
const agencia = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
const FOTOS_GOOGLE = existsSync(ROOT + 'data/fotos-google.json') ? JSON.parse(readFileSync(ROOT + 'data/fotos-google.json', 'utf8')) : {};

const [,, arquivo, qtd = '10', minScore = '90'] = process.argv;
const { qualificados } = JSON.parse(readFileSync(arquivo, 'utf8'));

export const nichoDe = l => {
  const t = `${l.tipo} ${l.nome}`.toLowerCase();
  if (/odont|dent|orto|implant|sorriso/.test(t)) return 'Odontologia';
  if (/est[ée]tic|harmoniz|spa|beleza|face|pele|laser|depila|capilar|massag|bem-estar|derma/.test(t)) return 'Estética';
  return 'Outro';
};
export const slugDe = nome => nomeCurto(nome).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function reviews(id) {
  if (!KEY) return [];
  const r = await fetch(`https://places.googleapis.com/v1/places/${id}?languageCode=pt-BR`, {
    headers: { 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': 'reviews' },
  });
  if (!r.ok) { console.error('reviews falhou', id, r.status); return []; }
  const j = await r.json();
  return (j.reviews || []).map(v => ({
    nota: v.rating, texto: v.text?.text || v.originalText?.text || '',
    autor: (v.authorAttribution?.displayName || 'Paciente').split(' ').slice(0, 2).join(' '),
    quando: v.relativePublishTimeDescription,
  }));
}

// Correções de nomes mal escritos no Google
const NOMES = { 'Ps estetica': 'PS Estética' };
const sel = qualificados
  .map(l => ({ ...l, nome: NOMES[l.nome] || l.nome, nicho: nichoDe(l) }))
  .filter(l => l.celular && l.score >= +minScore && l.nicho !== 'Outro')
  .slice(0, +qtd);

const manifesto = existsSync(ROOT + 'dist/manifesto.json') ? JSON.parse(readFileSync(ROOT + 'dist/manifesto.json', 'utf8')) : {};
for (const l of sel) {
  const slug = slugDe(l.nome);
  const d = { ...l, slug, google: FOTOS_GOOGLE[slug], reviews: await reviews(l.id) };
  mkdirSync(`${ROOT}dist/${slug}`, { recursive: true });
  writeFileSync(`${ROOT}dist/${slug}/index.html`, renderSite(d, agencia));
  // Dados que o assistente IA usa para responder (sem nada sensível)
  writeFileSync(`${ROOT}dist/${slug}/dados.json`, JSON.stringify({
    nome: nomeExibir(l.nome), nicho: l.nicho, bairro: l.bairro, endereco: l.endereco, telefone: l.telefone,
    whatsapp: l.whatsapp, horarios: l.horarios, nota: l.nota, avaliacoes: l.avaliacoes,
    reviews: d.reviews.slice(0, 5).map(r => ({ nota: r.nota, texto: r.texto.slice(0, 400), autor: r.autor })), slug, nomeCompleto: l.nome,
  }));
  manifesto[slug] = { nome: l.nome, placeId: l.id, nicho: l.nicho, whatsapp: l.whatsapp };
  console.log('✓', slug, `(${d.reviews.length} avaliações)`);
}
writeFileSync(ROOT + 'dist/manifesto.json', JSON.stringify(manifesto, null, 2));
