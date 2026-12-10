// Vendedor IA: recebe webhooks da Evolution API, responde leads do CRM com Claude e avisa o João.
import Anthropic from '@anthropic-ai/sdk';
import { MANUAL, SCHEMA } from './manual.js';
import { LEADS } from '../sites.js';
import { lerCliente, criarCliente, guardarMidia, contextoCliente, aplicarSaida, acaoCliente, listarClientes, lembretesMensalidade, ETAPAS_CLIENTE } from './entrega.js';

const MODELO = 'claude-opus-5-5';
const PAUSA_JOAO_MS = 24 * 3600 * 1000;   // João escreveu manualmente: IA pausa 24h naquela conversa
const DEBOUNCE_MS = 7000;                  // espera o cliente terminar de digitar várias mensagens
const MAX_HIST = 40;
const LIMITE_DIA_TOTAL = 80;   // mensagens da IA por dia, somando todas as conversas
const LIMITE_DIA_CONVERSA = 20; // mensagens da IA por dia em uma mesma conversa
const hojeRecife = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Recife' });

// ---------- utilidades ----------
const dormir = ms => new Promise(r => setTimeout(r, ms));

// Respostas automáticas do WhatsApp Business das clínicas ("agradece seu contato, responderemos em breve")
const AUTO = /(agradece|obrigad[oa]).{0,25}contato|responderemos|retornaremos|retornamos|em breve (te )?(responder|retorn)|assim que poss[ií]vel|mensagem autom[aá]tica|resposta autom[aá]tica|no momento n[aã]o (estamos|podemos|conseguimos)|hor[aá]rio de (atendimento|funcionamento)|fora do (nosso )?hor[aá]rio|como (podemos|posso) (te |lhe )?ajudar|seja bem[- ]vind[oa]/i;
export const ehAutomatica = m => m.de === 'cliente' && (m.auto || AUTO.test(m.texto || ''));
const respondeuDeVerdade = conv => conv.msgs.some(m => m.de === 'cliente' && !ehAutomatica(m));

// Chave do lead: DDD + últimos 8 dígitos (resolve o "9" extra que o WhatsApp às vezes omite)
export function chaveTelefone(numero) {
  let d = String(numero || '').replace(/\D/g, '');
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  return d.length >= 10 ? d.slice(0, 2) + d.slice(-8) : '';
}

const LEADS_POR_CHAVE = Object.fromEntries(Object.values(LEADS).map(l => [chaveTelefone(l.whatsapp), l]));

function textoDaMensagem(m = {}) {
  if (m.conversation) return m.conversation;
  if (m.extendedTextMessage?.text) return m.extendedTextMessage.text;
  if (m.imageMessage) return `[imagem${m.imageMessage.caption ? ': ' + m.imageMessage.caption : ''}]`;
  if (m.videoMessage) return `[vídeo${m.videoMessage.caption ? ': ' + m.videoMessage.caption : ''}]`;
  if (m.audioMessage) return '[áudio]';
  if (m.documentMessage) return `[documento: ${m.documentMessage.fileName || ''}]`;
  if (m.stickerMessage) return '[figurinha]';
  if (m.buttonsResponseMessage?.selectedDisplayText) return m.buttonsResponseMessage.selectedDisplayText;
  if (m.listResponseMessage?.title) return m.listResponseMessage.title;
  return '';
}

// Número real do contato (lida com JIDs @lid do WhatsApp)
function numeroDoEvento(key = {}) {
  for (const j of [key.remoteJid, key.remoteJidAlt, key.senderPn, key.participantAlt]) {
    if (j && /@s\.whatsapp\.net$/.test(j)) return j.split('@')[0];
  }
  return '';
}

// ---------- estado (KV) ----------
async function lerConversa(env, chave) {
  return (await env.VENDEDOR.get('conv:' + chave, 'json')) || { msgs: [], pausadoAte: 0, iaAtiva: false, encerrada: false };
}
const salvarConversa = (env, chave, c) => {
  c.msgs = c.msgs.slice(-MAX_HIST);
  return env.VENDEDOR.put('conv:' + chave, JSON.stringify(c));
};
async function config(env) {
  return (await env.VENDEDOR.get('config', 'json')) || { ativo: false };
}

// ---------- Evolution ----------
async function evolution(env, caminho, corpo) {
  const r = await fetch(`${env.EVOLUTION_URL}${caminho}/${env.EVOLUTION_INSTANCE}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: env.EVOLUTION_API_KEY },
    body: JSON.stringify(corpo),
  });
  if (!r.ok) throw new Error(`evolution ${caminho} ${r.status} ${await r.text()}`);
  return r.json();
}
const enviarTexto = (env, destino, texto, atrasoMs = 1500) =>
  evolution(env, '/message/sendText', { number: destino, text: texto, delay: atrasoMs });

// ---------- cérebro ----------
function montarContexto(lead, msgs, agora, cliente) {
  const quando = agora.toLocaleString('pt-BR', { timeZone: 'America/Recife', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const nomes = { joao: 'João (CognitivaAI)', ia: 'Você (assistente IA da CognitivaAI)', cliente: 'Cliente' };
  const transcricao = msgs.map(m => ehAutomatica(m) ? `[Resposta automática do WhatsApp da clínica] ${m.texto}` : `[${nomes[m.de]}] ${m.texto}`).join('\n');
  return `Agora: ${quando} (horário de Recife).

Dados do lead:
- Negócio: ${lead.nome}
- Segmento: ${lead.nicho}
- Bairro: ${lead.bairro}, Recife
- Google: nota ${lead.nota} com ${lead.avaliacoes} avaliações
- Prévia do site que enviamos: ${lead.previa || 'ainda não enviada'}
- Observações: ${lead.obs || '-'}
- Abriu a prévia? ${lead.visitas ? `sim, ${lead.visitas} vez(es)` : 'ainda não (ou não sabemos)'}. Não diga ao cliente que você sabe disso.

${contextoCliente(cliente)}

Conversa no WhatsApp até agora:
${transcricao}

Escreva a próxima resposta da CognitivaAI para o cliente.`;
}

export async function pensar(env, lead, msgs, agora = new Date(), cliente = null) {
  const vis = lead.slug ? await env.VENDEDOR.get('visitas:' + lead.slug, 'json') : null;
  lead = { ...lead, visitas: vis?.total || 0 };
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const resp = await client.beta.messages.create({
    model: MODELO,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [{ type: 'text', text: MANUAL, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: montarContexto(lead, msgs, agora, cliente) }],
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
  });
  if (resp.stop_reason === 'refusal') {
    return { mensagens: ['Vou pedir para o João te responder pessoalmente, tá bom? 🙂'], acao: 'passar_para_joao', resumo_para_joao: 'A IA não conseguiu responder esta mensagem.' };
  }
  const texto = resp.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const saida = JSON.parse(texto);
  saida.mensagens = (saida.mensagens || []).map(s => s.trim()).filter(Boolean).slice(0, 3);
  return saida;
}

// ---------- fluxo ----------
async function avisarJoao(env, lead, acao, resumo, numero) {
  const rotulos = { fechou: '🎉 FECHOU', quer_ligacao: '📞 Quer ligação', passar_para_joao: '🙋 Precisa de você', nao_contatar: '🚫 Pediu para não contatar' };
  const txt = `🤖 *Vendedor IA* · ${rotulos[acao] || acao}\n*${lead.nome}*\n${resumo || ''}\n\nConversa: https://wa.me/${numero}`;
  await enviarTexto(env, env.JOAO_NUMERO, txt, 0);
}

async function responder(env, chave, lead, destino, numero, idMsg) {
  await dormir(DEBOUNCE_MS);
  let conv = await lerConversa(env, chave);
  if (conv.ultimoIdCliente !== idMsg) return; // chegou mensagem mais nova: ela responde
  // Limites diários: protegem o número contra comportamento de robô
  const dia = hojeRecife();
  const totalHoje = Number(await env.VENDEDOR.get('cota:' + dia)) || 0;
  const daConversaHoje = conv.msgs.filter(m => m.de === 'ia' && new Date(m.ts).toLocaleDateString('sv-SE', { timeZone: 'America/Recife' }) === dia).length;
  if (totalHoje >= LIMITE_DIA_TOTAL || daConversaHoje >= LIMITE_DIA_CONVERSA) {
    if (!conv.avisoLimite || conv.avisoLimite !== dia) {
      conv.avisoLimite = dia;
      await salvarConversa(env, chave, conv);
      await avisarJoao(env, lead, 'passar_para_joao', 'Limite diário de mensagens da IA atingido; responda você ou espere até amanhã.', numero);
    }
    return;
  }
  const cliente = await lerCliente(env, lead.whatsapp);
  const saida = await pensar(env, lead, conv.msgs, new Date(), cliente);

  conv = await lerConversa(env, chave);
  if (conv.ultimoIdCliente !== idMsg || conv.pausadoAte > Date.now()) return;
  conv.recentesIA = [...(conv.recentesIA || []), ...saida.mensagens].slice(-10);
  conv.iaAtiva = true;
  for (const m of saida.mensagens) conv.msgs.push({ de: 'ia', texto: m, ts: Date.now() });
  if (saida.acao === 'nao_contatar') conv.encerrada = true;
  if (saida.acao === 'passar_para_joao') conv.pausadoAte = Date.now() + PAUSA_JOAO_MS;
  conv.ultimaAcao = saida.acao;
  await salvarConversa(env, chave, conv);

  await env.VENDEDOR.put('cota:' + dia, String(totalHoje + saida.mensagens.length), { expirationTtl: 3 * 86400 });
  for (const m of saida.mensagens) {
    await enviarTexto(env, destino, m, Math.min(800 + m.length * 15, 4000));
  }
  if (saida.acao === 'fechou' && !cliente) await criarCliente(env, lead, saida.negocio);
  await aplicarSaida(env, cliente || (saida.acao === 'fechou' ? await lerCliente(env, lead.whatsapp) : null), saida,
    txt => enviarTexto(env, env.JOAO_NUMERO, txt + `\n\nPainel: ${env.BASE_URL}/painel?t=${env.ADMIN_TOKEN}`, 0));
  if (!['nenhuma', 'aprovou_site'].includes(saida.acao)) await avisarJoao(env, lead, saida.acao, saida.resumo_para_joao, numero);
}

// Registra mensagens enviadas pelo sistema no histórico (para a IA ter contexto e não pausar)
export async function registrarMsgSistema(env, zap, baloes) {
  const chave = chaveTelefone(zap);
  const conv = await lerConversa(env, chave);
  conv.recentesIA = [...(conv.recentesIA || []), ...baloes.map(b => b.trim())].slice(-10);
  for (const b of baloes) conv.msgs.push({ de: 'joao', texto: b, ts: Date.now() });
  await salvarConversa(env, chave, conv);
}
export { enviarTexto, lerConversa, config, respondeuDeVerdade, acaoCliente, listarClientes, lembretesMensalidade, ETAPAS_CLIENTE, lerCliente };

export async function webhookEvolution(request, env, ctx) {
  const evento = await request.json().catch(() => null);
  if (!evento || !/messages[._]upsert/i.test(evento.event || '')) return new Response('ok');
  const lista = Array.isArray(evento.data) ? evento.data : [evento.data];

  for (const d of lista) {
    const key = d?.key || {};
    if (!key.remoteJid || /@g\.us$|status@broadcast|@newsletter/.test(key.remoteJid)) continue;
    const numero = numeroDoEvento(key);
    const chave = chaveTelefone(numero);
    const lead = LEADS_POR_CHAVE[chave];
    if (!lead) continue; // TRAVA 1: só conversa com leads do CRM
    const funil = await lerFunil(env);
    if (!funil.ativos[lead.whatsapp]) continue; // TRAVA 2: só com clínicas que já entraram no funil
    let texto = textoDaMensagem(d.message);
    if (!texto) continue;
    if (!key.fromMe && (d.message?.imageMessage || d.message?.documentMessage)) {
      const cli = await lerCliente(env, lead.whatsapp);
      if (cli && cli.etapa === 'coletando') {
        const id = await guardarMidia(env, cli, key, d.message).catch(e => { console.error('midia', e); return null; });
        if (id) texto = `[imagem recebida, id=${id}${d.message.imageMessage?.caption ? ': ' + d.message.imageMessage.caption : ''}]`;
      }
    }

    const conv = await lerConversa(env, chave);
    if (key.fromMe) {
      // Mensagem enviada do número do João: foi a IA ou foi ele digitando?
      const foiIA = (conv.recentesIA || []).includes(texto.trim());
      if (foiIA) continue;
      conv.msgs.push({ de: 'joao', texto, ts: Date.now() });
      if (conv.iaAtiva) conv.pausadoAte = Date.now() + PAUSA_JOAO_MS;
      await salvarConversa(env, chave, conv);
      continue;
    }

    if ((conv.ids || []).includes(key.id)) continue; // webhook repetido
    conv.ids = [...(conv.ids || []), key.id].slice(-30);
    const auto = !respondeuDeVerdade(conv) && AUTO.test(texto);
    conv.msgs.push({ de: 'cliente', texto, ts: Date.now(), ...(auto ? { auto: true } : {}) });
    conv.ultimoIdCliente = key.id;
    await salvarConversa(env, chave, conv);
    if (auto) continue; // resposta automática da clínica: espera uma pessoa de verdade

    const cfg = await config(env);
    if (!cfg.ativo || conv.encerrada || conv.pausadoAte > Date.now() || !env.ANTHROPIC_API_KEY) continue;
    // Responde dentro da própria requisição (waitUntil tem limite de 30s; aqui o tempo de espera não conta CPU)
    await responder(env, chave, lead, key.remoteJid, numero, key.id).catch(e => console.error('vendedor', e));
  }
  return new Response('ok');
}

// ---------- administração ----------
export async function admin(request, env, url) {
  if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return new Response('não autorizado', { status: 401 });
  const corpo = request.method === 'POST' ? await request.json().catch(() => ({})) : {};
  if (url.pathname.endsWith('/config')) {
    const atual = await config(env);
    if (typeof corpo.ativo === 'boolean') atual.ativo = corpo.ativo;
    if (corpo.envioAPartirDe) atual.envioAPartirDe = Date.parse(corpo.envioAPartirDe);
    if (typeof corpo.ativo === 'boolean' || corpo.envioAPartirDe) await env.VENDEDOR.put('config', JSON.stringify(atual));
    let whatsapp = 'sem chave';
    if (env.EVOLUTION_API_KEY) {
      const r = await fetch(`${env.EVOLUTION_URL}/instance/connectionState/${env.EVOLUTION_INSTANCE}`, { headers: { apikey: env.EVOLUTION_API_KEY } });
      whatsapp = r.ok ? (await r.json()).instance?.state : `erro ${r.status}`;
    }
    return Response.json({ config: await config(env), leads: Object.keys(LEADS).length, temChaveClaude: !!env.ANTHROPIC_API_KEY, whatsapp });
  }
  if (url.pathname.endsWith('/simular')) {
    const lead = LEADS[corpo.lead] || Object.values(LEADS)[0];
    const saida = await pensar(env, lead, corpo.msgs || [], new Date(), corpo.cliente || null);
    return Response.json({ lead: lead.nome, ...saida });
  }
  if (url.pathname.endsWith('/conversas')) {
    const lst = await env.VENDEDOR.list({ prefix: 'conv:' });
    const out = {};
    for (const k of lst.keys) out[k.name] = await env.VENDEDOR.get(k.name, 'json');
    return Response.json(out);
  }
  return new Response('?', { status: 404 });
}

// ---------- funil automático (cron) ----------
// Mantém N clínicas ativas: envia a abertura (D0) e os retornos (D2, D5, D10) em horário comercial,
// e puxa a próxima da fila quando uma conversa termina (fechou, recusou ou não respondeu).
const DIA = 86400000;
const ETAPAS = { D0: ['D2', 2], D2: ['D5', 3], D5: ['D10', 5], D10: ['fim', 4] };
// Mensagens do funil: curtas, em balões, do jeito que uma pessoa digita no WhatsApp.
// Variam por clínica (para não ficarem todas iguais) e usam bom dia/boa tarde conforme a hora.
function saudacao() {
  const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Recife', hour: 'numeric', hour12: false }).format(new Date()));
  return h < 12 ? 'Bom dia' : 'Boa tarde';
}
const variante = (zap, n) => [...zap].reduce((a, c) => a + c.charCodeAt(0), 0) % n;
const notaBr = n => Number(n).toFixed(1).replace('.', ',');
// Quem decide: "o Dr. Mário" / "a Dra. Ana" quando o nome da clínica traz, senão genérico
function decisor(l) {
  const dr = (l.curto || l.nome).match(/^(Dra?)\.?\s+(\S+)/);
  return dr ? `${dr[1] === 'Dra' ? 'a' : 'o'} ${dr[1]}. ${dr[2]}` : '';
}
// "a Clínica X" -> "pra Clínica X", "o Dr. Y" -> "pro Dr. Y"
const pra = t => t.replace(/^a /, 'pra ').replace(/^o /, 'pro ');
// Abordagem (dez/26): quem lê é a recepção. A mensagem é curta, fala do que o site FAZ (responde paciente
// sozinho) e termina com uma pergunta fácil de responder que leva até quem decide. O cartão do link
// (og.jpg) já mostra o site da clínica no notebook e no celular, então o texto não precisa vender o visual.
export function aberturaD0(zap, l) {
  const nome = l.curto || l.nome;
  const dr = (l.curto || l.nome).match(/^(Dra?\.?)\s+(\S+(?:\s+\S+)?)/);
  const ref = dr ? `a clínica ${/^Dra/.test(dr[1]) ? 'da' : 'do'} ${dr[1]} ${dr[2]}` : `${l.artigo} ${nome}`;
  const quem = decisor(l);
  const pac = l.nicho === 'Odontologia' ? 'paciente' : 'cliente';
  const v = [
    () => [
      `${saudacao()}! Aqui é o João, da CognitivaAI, de Recife`,
      `Montei uma prévia de site ${pra(ref)}, já com as avaliações de vocês no Google e uma assistente que responde ${pac} sozinha, até de madrugada:\n${l.previa}`,
      quem ? `É só pra ver, sem custo. Consegue mostrar ${pra(quem)}?` : 'É só pra ver, sem custo. Quem cuida dessa parte aí na clínica?',
    ],
    () => [
      `${saudacao()}, tudo bem? Pergunta rápida: quem cuida da parte de internet e divulgação ${ref.replace(/^(a|o) /, l.artigo === 'o' && !dr ? 'do ' : 'da ')}?`,
      `É que fiz um site de exemplo pra vocês, com as ${l.avaliacoes} avaliações do Google e um atendimento automático que tira dúvida de ${pac} 24h:\n${l.previa}`,
      'Se puder repassar, agradeço demais. É só uma prévia, não custa nada',
    ],
    () => [
      `Oi, ${saudacao().toLowerCase()}! Sou o João, da CognitivaAI, aqui de Recife`,
      `Fiz um site de exemplo ${pra(ref)} que responde sozinho as perguntas que mais chegam aí no WhatsApp (horário, endereço, como agendar), até fora do expediente:\n${l.previa}`,
      quem ? `Dá uma olhada e, se gostar, mostra ${pra(quem)}? É ${quem.startsWith('a ') ? 'ela' : 'ele'} quem decide essas coisas aí?` : 'Dá uma olhada e, se gostar, me diz com quem falo sobre isso?',
    ],
  ];
  return v[variante(zap, v.length)]();
}
// Retorno para quem abriu a prévia e não respondeu (não revela que sabemos da visita)
const RETORNO_ABRIU = [
  l => ['E aí, o que acharam do site?', 'Se quiserem mudar algo (cores, fotos, serviços) eu ajusto. E se puderem colocar fotos de vocês, fica ainda melhor'],
  l => [`Conseguiram ver como ficou o site ${l.artigo === 'o' ? 'do' : 'da'} ${l.curto || l.nome}?`, 'Qualquer ajuste que quiserem, é só falar'],
];
const RETORNOS = {
  D2: l => {
    const quem = decisor(l);
    return [quem ? `Oi! Conseguiu mostrar ${pra(quem)}?` : 'Oi! Conseguiu mostrar pra quem cuida dessa parte aí?',
      'Se for mais fácil, me passa o contato de quem decide que eu falo direto, sem incomodar vocês'];
  },
  D5: l => [
    `Uma coisa que talvez passou batido: o site tem uma assistente que responde os ${l.nicho === 'Odontologia' ? 'pacientes' : 'clientes'} sozinha, até de madrugada`,
    'Testa lá no botão "Tirar dúvidas agora": pergunta se vocês abrem no sábado e vê ela respondendo',
  ],
  D10: l => ['Vou parar de te encher por aqui rs', 'Se um dia quiserem colocar o site no ar, é só me chamar. Vocês só pagam depois de ver ele pronto e aprovar. Abraço!'],
};
const artigoDe = nome => /^(spa|studio|est[uú]dio|espa[cç]o|n[uú]cleo|centro|consult[oó]rio|buddha|dr\.?\s|instituto|sal[aã]o|ateli[eê])/i.test(nome) ? 'o' : 'a';

export async function lerFunil(env) {
  return (await env.VENDEDOR.get('funil', 'json')) || { meta: 0, fila: [], ativos: {} };
}
const salvarFunil = (env, f) => env.VENDEDOR.put('funil', JSON.stringify(f));

function horarioComercial(agora = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Recife', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
    .formatToParts(agora).map(x => [x.type, x.value]));
  const min = Number(p.hour) * 60 + Number(p.minute);
  return p.weekday !== 'Sun' && min >= 8 * 60 + 30 && min <= 17 * 60 + 30;
}

export async function cicloFunil(env) {
  // Trava fixa no código publicado (não depende do KV, que pode demorar a refletir mudanças)
  if (env.ENVIOS_A_PARTIR_DE && Date.now() < Date.parse(env.ENVIOS_A_PARTIR_DE)) return { pulou: 'envios só a partir de ' + env.ENVIOS_A_PARTIR_DE };
  const cfg = await config(env);
  if (!cfg.ativo || !horarioComercial()) return { pulou: 'fora do horário ou desligado' };
  if (cfg.envioAPartirDe && Date.now() < cfg.envioAPartirDe) return { pulou: 'envios agendados para ' + new Date(cfg.envioAPartirDe).toISOString() };
  const f = await lerFunil(env);
  const agora = Date.now();
  let emAndamento = 0;

  for (const [zap, a] of Object.entries(f.ativos)) {
    if (a.status === 'encerrado') continue;
    const conv = await lerConversa(env, chaveTelefone(zap));
    if (conv.encerrada || ['fechou', 'nao_contatar'].includes(conv.ultimaAcao)) { a.status = 'encerrado'; a.motivo = conv.ultimaAcao || 'encerrada'; continue; }
    const ultimaCliente = conv.msgs.filter(m => m.de === 'cliente' && !ehAutomatica(m)).at(-1);
    if (!ultimaCliente && a.status === 'conversando') a.status = 'aguardando';
    if (ultimaCliente) {
      a.status = 'conversando';
      // conversa parada há 10 dias depois que o cliente falou: libera a vaga
      const ultima = conv.msgs.at(-1);
      if (agora - ultima.ts > 10 * DIA) { a.status = 'encerrado'; a.motivo = 'parou de responder'; continue; }
    } else if (a.etapa === 'fim') { a.status = 'encerrado'; a.motivo = 'não respondeu'; continue; }
    emAndamento++;
  }

  // completa as vagas com a próxima clínica da fila
  while (emAndamento < f.meta && f.fila.length) {
    const zap = f.fila.shift();
    if (!LEADS[zap]?.previa || f.ativos[zap]) continue;
    f.ativos[zap] = { status: 'aguardando', etapa: 'D0', proximoEm: agora, entrouEm: agora };
    emAndamento++;
  }

  // envia no máximo 1 mensagem por ciclo (espalha os envios, parece humano)
  let enviado = null;
  // 1º: quem abriu a prévia há 3h ou mais e não respondeu (lead quente)
  for (const [zap, a] of Object.entries(f.ativos)) {
    if (a.status !== 'aguardando' || !a.D0 || a.abriuEnviado || a.etapa === 'fim') continue;
    const vis = await env.VENDEDOR.get('visitas:' + LEADS[zap]?.slug, 'json');
    if (!vis?.primeira || agora - vis.primeira < 3 * 3600 * 1000) continue;
    const ultimaNossa = Math.max(a.D0 || 0, a.D2 || 0, a.D5 || 0, a.D10 || 0);
    if (agora - ultimaNossa < 3 * 3600 * 1000) continue; // não colar em outra mensagem nossa
    const l = { ...LEADS[zap], artigo: artigoDe(LEADS[zap].curto || LEADS[zap].nome) };
    const baloes = RETORNO_ABRIU[variante(zap, RETORNO_ABRIU.length)](l);
    const chave = chaveTelefone(zap);
    const conv = await lerConversa(env, chave);
    conv.recentesIA = [...(conv.recentesIA || []), ...baloes.map(b => b.trim())].slice(-10);
    for (const b of baloes) conv.msgs.push({ de: 'joao', texto: b, ts: agora });
    await salvarConversa(env, chave, conv);
    for (const b of baloes) await enviarTexto(env, zap, b, Math.min(1500 + b.length * 30, 6000));
    a.abriuEnviado = agora;
    a.proximoEm = Math.max(a.proximoEm, agora + 2 * DIA); // empurra o próximo retorno
    enviado = `${l.curto || l.nome} · retorno de quem abriu`;
    break;
  }
  const vez = enviado ? null : Object.entries(f.ativos).find(([, a]) => a.status === 'aguardando' && a.etapa !== 'fim' && a.proximoEm <= agora);
  if (vez) {
    const [zap, a] = vez;
    const l = { ...LEADS[zap], artigo: artigoDe(LEADS[zap].nome) };
    const baloes = a.etapa === 'D0' ? aberturaD0(zap, l) : RETORNOS[a.etapa](l);
    if (a.etapa === 'D0') a.variante = variante(zap, 3);
    const chave = chaveTelefone(zap);
    const conv = await lerConversa(env, chave);
    conv.recentesIA = [...(conv.recentesIA || []), ...baloes.map(b => b.trim())].slice(-10);
    for (const b of baloes) conv.msgs.push({ de: 'joao', texto: b, ts: agora });
    await salvarConversa(env, chave, conv);
    for (const b of baloes) await enviarTexto(env, zap, b, Math.min(1500 + b.length * 30, 6000));
    enviado = `${l.nome} · ${a.etapa}`;
    const [prox, dias] = ETAPAS[a.etapa];
    a[a.etapa] = agora; a.etapa = prox; a.proximoEm = agora + dias * DIA;
  }
  if (!enviado) enviado = await lembretesMensalidade(env, enviarTexto, (z, b) => registrarMsgSistema(env, z, b));
  await salvarFunil(env, f);
  return { enviado, emAndamento, fila: f.fila.length };
}

export async function adminFunil(request, env) {
  if (request.headers.get('x-admin-token') !== env.ADMIN_TOKEN) return new Response('não autorizado', { status: 401 });
  const f = await lerFunil(env);
  if (request.method === 'POST') {
    const c = await request.json().catch(() => ({}));
    if (typeof c.meta === 'number') f.meta = c.meta;
    if (Array.isArray(c.fila)) f.fila = c.fila.filter(z => LEADS[z]?.previa && !f.ativos[z]);
    if (c.rodarAgora) { await salvarFunil(env, f); return Response.json(await cicloFunil(env)); }
    await salvarFunil(env, f);
  }
  const resumo = {}, porVariante = {};
  for (const [z, a] of Object.entries(f.ativos)) {
    const conv = await lerConversa(env, chaveTelefone(z));
    const respondeu = respondeuDeVerdade(conv);
    const visitas = (await env.VENDEDOR.get('visitas:' + LEADS[z]?.slug, 'json'))?.total || 0;
    resumo[LEADS[z]?.nome || z] = { ...a, respondeu, visitas, ultimaAcao: conv.ultimaAcao || null };
    if (a.variante !== undefined && a.D0) {
      const v = (porVariante['v' + a.variante] ||= { enviadas: 0, abriram: 0, responderam: 0 });
      v.enviadas++; if (visitas) v.abriram++; if (respondeu) v.responderam++;
    }
  }
  return Response.json({ meta: f.meta, fila: f.fila.map(z => LEADS[z]?.nome || z), ativos: resumo, testeAB: porVariante });
}

// ---------- visitas às prévias ----------
const ROBOS = /bot|crawl|spider|preview|WhatsApp|facebookexternalhit|Slack|Telegram|Discord|HeadlessChrome|Playwright|curl|python|node-fetch/i;
// IPs (v4 e v6) do servidor da Evolution, resolvidos via DNS e guardados por 1 dia
const prefixo = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
async function ipsEvolution(env) {
  const salvo = await env.VENDEDOR.get('ips_evolution', 'json');
  if (salvo) return salvo;
  const host = new URL(env.EVOLUTION_URL).hostname, ips = [];
  for (const t of ['A', 'AAAA']) {
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${host}&type=${t}`, { headers: { accept: 'application/dns-json' } });
      for (const x of (await r.json()).Answer || []) if (x.type === 1 || x.type === 28) ips.push(prefixo(x.data));
    } catch {}
  }
  if (ips.length) await env.VENDEDOR.put('ips_evolution', JSON.stringify(ips), { expirationTtl: 86400 });
  return ips;
}

export async function registrarVisita(env, slug, request) {
  const ua = request.headers.get('user-agent') || '';
  if (!slug || ROBOS.test(ua)) return;
  if (/(^|;\s*)cognitiva_interno=1/.test(request.headers.get('cookie') || '')) return; // visita do próprio João
  const k = 'visitas:' + slug;
  const v = (await env.VENDEDOR.get(k, 'json')) || { total: 0 };
  // O servidor do WhatsApp (Evolution) abre o link ao enviar para montar a miniatura: não é a clínica.
  const ip = request.headers.get('cf-connecting-ip') || '';
  const daEvolution = !!ip && (await ipsEvolution(env)).includes(prefixo(ip));
  v.log = [...(v.log || []), { ts: Date.now(), ua: ua.slice(0, 120), pais: request.cf?.country || '', ip: ip.replace(/\.\d+$|:[^:]*$/, '.x'), ignorada: daEvolution || undefined }].slice(-10);
  if (daEvolution) { await env.VENDEDOR.put(k, JSON.stringify(v)); return; }
  v.total++; v.ultima = Date.now(); v.primeira ||= v.ultima;
  await env.VENDEDOR.put(k, JSON.stringify(v));
  if (v.total !== 1) return;
  // primeira visita de uma clínica que está no funil: avisa o João
  const lead = Object.values(LEADS).find(l => l.slug === slug);
  const f = await lerFunil(env);
  if (lead && f.ativos[lead.whatsapp]?.D0 && env.EVOLUTION_API_KEY) {
    await enviarTexto(env, env.JOAO_NUMERO, `👀 *${lead.curto || lead.nome}* acabou de abrir a prévia do site.`, 0);
  }
}
