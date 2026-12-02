// Site de demonstração (clínica fictícia) exibido na página da CognitivaAI. Sem avaliações inventadas.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { renderSite } from './template.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const agencia = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
const d = {
  slug: 'exemplo', nome: 'Clínica Exemplo', nicho: 'Odontologia', bairro: 'Boa Viagem',
  endereco: 'Endereço ilustrativo · Boa Viagem, Recife - PE', telefone: '', whatsapp: agencia.whatsapp,
  horarios: ['segunda-feira: 08:00–18:00', 'terça-feira: 08:00–18:00', 'quarta-feira: 08:00–18:00', 'quinta-feira: 08:00–18:00', 'sexta-feira: 08:00–18:00', 'sábado: 08:00–12:00', 'domingo: Fechado'],
  nota: null, avaliacoes: 0, reviews: [],
};
mkdirSync(ROOT + 'dist/exemplo', { recursive: true });
const html = renderSite(d, agencia, { previa: true })
  .replace(/✨ Prévia criada pela <b>CognitivaAI<\/b> para Clínica Exemplo/, '✨ Site de <b>exemplo</b> feito pela CognitivaAI');
writeFileSync(ROOT + 'dist/exemplo/index.html', html);
writeFileSync(ROOT + 'dist/exemplo/dados.json', JSON.stringify({
  nome: d.nome, nicho: d.nicho, bairro: d.bairro, endereco: 'Boa Viagem, Recife (clínica fictícia de demonstração)', telefone: '',
  whatsapp: d.whatsapp, horarios: d.horarios, nota: '-', avaliacoes: 0, reviews: [], slug: 'exemplo', nomeCompleto: d.nome,
}));
console.log('site de exemplo gerado');
