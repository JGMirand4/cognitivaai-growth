// Converte leads qualificados em propriedades do CRM no Notion (top N com celular).
import { readFileSync, writeFileSync } from 'node:fs';
const [,, arquivo, n = '60', minScore = '90'] = process.argv;
const { qualificados } = JSON.parse(readFileSync(arquivo, 'utf8'));
const nicho = l => {
  const t = `${l.tipo} ${l.nome}`.toLowerCase();
  if (/odont|dent|orto|implant|sorriso/.test(t)) return 'Odontologia';
  if (/est[ée]tic|harmoniz|spa|beleza|face|pele|laser|depila|capilar|massag|bem-estar|derma/.test(t)) return 'Estética';
  return 'Outro';
};
const sel = qualificados.filter(l => l.celular && l.score >= +minScore && nicho(l) !== 'Outro').slice(0, +n);
const pages = sel.map(l => ({ properties: {
  'Negócio': l.nome, 'Status': 'Novo', 'Nicho': nicho(l), 'Bairro': l.bairro,
  'WhatsApp': '+' + l.whatsapp, 'Google Maps': l.maps, 'Nota Google': l.nota,
  'Avaliações': l.avaliacoes, 'Score': l.score,
  'Observações': (l.siteKind === 'rede social' ? `Só rede social: ${l.site}` : 'Sem site') + ` · ${l.tipo} · place_id ${l.id}`,
}}));
writeFileSync(arquivo.replace('.json', '-notion.json'), JSON.stringify(pages));
console.log(sel.length, 'leads;', 'Odonto:', sel.filter(l=>nicho(l)==='Odontologia').length, 'Estética:', sel.filter(l=>nicho(l)==='Estética').length);
