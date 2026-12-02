// Gera a mensagem D0 personalizada e o link wa.me para cada prévia publicada.
// Uso: node prospeccao/mensagens.mjs <url-base-das-previas>
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname;
const BASE = process.argv[2];
const agencia = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
const manifesto = JSON.parse(readFileSync(ROOT + 'dist/manifesto.json', 'utf8'));
const { DADOS } = await import(ROOT + 'worker/sites.js');
const { artigo } = await import(ROOT + 'sites/template.mjs');

const saida = {};
for (const [slug, m] of Object.entries(manifesto)) {
  const d = DADOS[slug];
  const quem = d.nicho === 'Odontologia' ? 'pacientes' : 'clientes';
  const nota = String(d.nota).replace('.', ',');
  const link = `${BASE}/${slug}/`;
  const texto =
`Olá, tudo bem? Aqui é o ${agencia.contato}, da ${agencia.nome}, aqui de Recife.

Vi ${artigo(d.nome)} ${d.nome} no Google: ${nota} estrelas com ${d.avaliacoes} avaliações, parabéns! 👏 Notei que vocês ainda não têm um site, então montei uma prévia gratuita de como ficaria:
${link}

Ela já vem com uma assistente de IA que responde seus ${quem} 24h por dia (horários, endereço, agendamento). Testa perguntando "qual o horário de vocês?" 🙂

Se fizer sentido, coloco no ar ainda essa semana. Se não for o momento, é só me avisar que não envio mais mensagens.`;
  saida[slug] = { previa: link, mensagem: texto, linkWhatsApp: `https://wa.me/${m.whatsapp}?text=${encodeURIComponent(texto)}` };
}
writeFileSync(ROOT + 'data/mensagens.json', JSON.stringify(saida, null, 2));
console.log(Object.keys(saida).length, 'mensagens geradas');
