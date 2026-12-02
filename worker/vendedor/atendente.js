// Atendente IA no WhatsApp da CLÍNICA cliente (produto Site + Assistente IA).
// Conecta o número da clínica na Evolution, responde pacientes com os dados reais da clínica
// e passa para a equipe quando o paciente quer agendar ou precisa de um humano.
import Anthropic from '@anthropic-ai/sdk';
import { DADOS } from '../sites.js';
import { lerCliente, salvarCliente } from './entrega.js';

const PAUSA_EQUIPE_MS = 12 * 3600 * 1000;  // equipe assumiu a conversa: IA pausa 12h com aquele paciente
const DEBOUNCE_MS = 6000;
const LIMITE_DIA = 400;                    // mensagens da IA por dia, por clínica
const dormir = ms => new Promise(r => setTimeout(r, ms));
const hoje = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Recife' });
const instancia = c => `cli-${c.slug}`.slice(0, 40);

async function evo(env, metodo, caminho, corpo) {
  const r = await fetch(`${env.EVOLUTION_URL}${caminho}`, {
    method: metodo, headers: { 'Content-Type': 'application/json', apikey: env.EVOLUTION_API_KEY },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const txt = await r.text();
  let j; try { j = JSON.parse(txt); } catch { j = { raw: txt }; }
  if (!r.ok) throw new Error(`evolution ${caminho} ${r.status} ${txt.slice(0, 200)}`);
  return j;
}

// ---------- conexão ----------
export async function conectar(env, c) {
  const nome = instancia(c);
  const webhook = `${env.BASE_URL}/webhook/clinica/${c.slug}/${env.ADMIN_TOKEN}`;
  let j;
  try {
    j = await evo(env, 'POST', '/instance/create', {
      instanceName: nome, integration: 'WHATSAPP-BAILEYS', qrcode: true, number: c.zap,
      rejectCall: false, groupsIgnore: true, alwaysOnline: false, readMessages: false, readStatus: false, syncFullHistory: false,
      webhook: { url: webhook, byEvents: false, base64: false, events: ['MESSAGES_UPSERT'] },
    });
  } catch (e) {
    if (!/already|exist|in use/i.test(String(e))) throw e;
    j = { qrcode: await evo(env, 'GET', `/instance/connect/${nome}?number=${c.zap}`) };
  }
  c.atendente = { ...(c.atendente || {}), instancia: nome, ativo: c.atendente?.ativo ?? true, modo: c.atendente?.modo || 'sempre', conectadoEm: null };
  await salvarCliente(env, c);
  return { pairingCode: j.qrcode?.pairingCode || null, qr: j.qrcode?.base64 || null };
}

export async function estado(env, c) {
  if (!c.atendente?.instancia) return 'não configurado';
  try { return (await evo(env, 'GET', `/instance/connectionState/${c.atendente.instancia}`)).instance?.state || '?'; }
  catch { return 'erro'; }
}

// Página com QR que se atualiza sozinho (o João abre na hora de conectar com o cliente)
export async function paginaQR(env, c) {
  const nome = instancia(c);
  let q = {};
  try { q = await evo(env, 'GET', `/instance/connect/${nome}?number=${c.zap}`); } catch (e) { q = { erro: String(e) }; }
  const st = await estado(env, c);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">${st === 'open' ? '' : '<meta http-equiv="refresh" content="20">'}<title>Conectar WhatsApp · ${esc(c.nome)}</title>
<style>body{font-family:system-ui,sans-serif;background:#fafafa;color:#171717;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;text-align:center}
.c{background:#fff;border:1px solid #e5e5e5;padding:32px;max-width:420px}h1{font:500 1.5rem Georgia,serif}img{width:280px;height:280px}
.cod{font:600 2rem ui-monospace,monospace;letter-spacing:.2em;color:#881337;margin:10px 0}.ok{color:#15803d;font-weight:600}ol{text-align:left;color:#525252;font-size:.92rem}</style></head>
<body><div class="c"><h1>WhatsApp da ${esc(c.nome)}</h1>
${st === 'open' ? '<p class="ok">✓ Conectado! A assistente já está atendendo.</p>' : `
${q.base64 ? `<img src="${q.base64}" alt="QR code">` : ''}
${q.pairingCode ? `<p>ou digite o código:</p><div class="cod">${esc(q.pairingCode)}</div>` : ''}
<ol><li>No celular da clínica: WhatsApp → <b>Aparelhos conectados</b> → <b>Conectar um aparelho</b></li><li>Escaneie o QR, ou toque em <b>Conectar com número de telefone</b> e digite o código</li></ol>
<p style="color:#737373;font-size:.8rem">A página se atualiza sozinha a cada 20 segundos.</p>`}
${q.erro ? `<p style="color:#b91c1c">${esc(q.erro)}</p>` : ''}</div></body></html>`;
}

// ---------- cérebro ----------
const SCHEMA = {
  type: 'object', additionalProperties: false,
  properties: {
    mensagens: { type: 'array', items: { type: 'string' } },
    acao: { type: 'string', enum: ['nenhuma', 'agendar', 'humano'] },
    resumo: { type: 'string' },
  },
  required: ['mensagens', 'acao', 'resumo'],
};

function prompt(d, c) {
  const servicos = c.material?.servicos?.length ? c.material.servicos.join('; ') : 'não informados (diga que a equipe confirma)';
  return `Você é a assistente virtual da ${d.nome}, ${d.nicho === 'Odontologia' ? 'clínica odontológica' : 'clínica de estética'} no bairro ${d.bairro}, Recife-PE, atendendo pacientes no WhatsApp da própria clínica.
Escreva como uma boa recepcionista no WhatsApp: simpática, natural, mensagens curtas (1 ou 2 balões), sem frases de robô, emoji só de vez em quando.

Informações confirmadas:
- Endereço: ${d.endereco}
- Horários: ${d.horarios?.length ? d.horarios.join('; ') : 'não informados'}
- Serviços: ${servicos}
- Responsável técnico: ${c.material?.cro || '-'}

Regras:
- Nunca informe preços, prazos de tratamento ou promessas de resultado: isso é definido na avaliação.
- Não dê diagnóstico. Em caso de dor forte, inchaço, febre ou urgência, diga que vai chamar a equipe agora e use a ação "humano".
- Para AGENDAR: pergunte o nome, o procedimento de interesse e a preferência de dia e turno, uma coisa por vez. Quando tiver isso, diga que a equipe vai confirmar o horário em breve e use a ação "agendar", com um resumo (nome, procedimento, preferência).
- Pedido que você não sabe responder, reclamação, assunto financeiro ou pedido para falar com uma pessoa: diga que vai passar para a equipe e use a ação "humano".
- Se perguntarem se é robô: diga que é a assistente virtual da clínica e que a equipe acompanha.
- Não invente nada que não esteja acima.`;
}

export async function pensar(env, d, c, hist) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const transcricao = hist.map(m => `[${m.de === 'paciente' ? 'Paciente' : m.de === 'equipe' ? 'Equipe da clínica' : 'Você'}] ${m.texto}`).join('\n');
  const r = await client.beta.messages.create({
    model: 'claude-opus-5-5', max_tokens: 3000,
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    system: [{ type: 'text', text: prompt(d, c), cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: `Agora: ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Recife', weekday: 'long', hour: '2-digit', minute: '2-digit' })}.\n\nConversa:\n${transcricao}\n\nEscreva a próxima resposta.` }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
  });
  if (r.stop_reason === 'refusal') return { mensagens: ['Vou pedir para a equipe te responder, tá bom?'], acao: 'humano', resumo: 'A IA não conseguiu responder.' };
  return JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}

// ---------- webhook ----------
function texto(m = {}) {
  return m.conversation || m.extendedTextMessage?.text || (m.audioMessage ? '[áudio]' : m.imageMessage ? `[imagem${m.imageMessage.caption ? ': ' + m.imageMessage.caption : ''}]` : '');
}

export async function webhookClinica(request, env, slug, zapClinica) {
  const ev = await request.json().catch(() => null);
  if (!ev || !/messages[._]upsert/i.test(ev.event || '')) return new Response('ok');
  const c = await lerCliente(env, zapClinica);
  if (!c?.atendente?.ativo || !env.ANTHROPIC_API_KEY) return new Response('ok');
  const d = DADOS[slug];
  for (const m of Array.isArray(ev.data) ? ev.data : [ev.data]) {
    const key = m?.key || {};
    if (!key.remoteJid || /@g\.us$|status@broadcast|@newsletter/.test(key.remoteJid)) continue;
    const t = texto(m.message);
    if (!t) continue;
    const k = `pac:${slug}:${key.remoteJid}`;
    const conv = (await env.VENDEDOR.get(k, 'json')) || { msgs: [], pausaAte: 0, nossas: [] };
    if (key.fromMe) {
      if ((conv.nossas || []).includes(t.trim())) continue; // foi a própria IA
      conv.msgs.push({ de: 'equipe', texto: t, ts: Date.now() });
      conv.pausaAte = Date.now() + PAUSA_EQUIPE_MS;          // equipe assumiu
      await env.VENDEDOR.put(k, JSON.stringify({ ...conv, msgs: conv.msgs.slice(-20) }));
      continue;
    }
    if ((conv.ids || []).includes(key.id)) continue;
    conv.ids = [...(conv.ids || []), key.id].slice(-20);
    conv.msgs.push({ de: 'paciente', texto: t, ts: Date.now() });
    conv.ultimo = key.id;
    await env.VENDEDOR.put(k, JSON.stringify({ ...conv, msgs: conv.msgs.slice(-20) }));
    if (conv.pausaAte > Date.now()) continue;
    await dormir(DEBOUNCE_MS);
    const atual = await env.VENDEDOR.get(k, 'json');
    if (atual.ultimo !== key.id || atual.pausaAte > Date.now()) continue;
    const cota = 'cota-cli:' + slug + ':' + hoje();
    const usadas = Number(await env.VENDEDOR.get(cota)) || 0;
    if (usadas >= LIMITE_DIA) continue;
    const s = await pensar(env, d, c, atual.msgs).catch(e => { console.error('atendente', e); return null; });
    if (!s?.mensagens?.length) continue;
    const msgs = s.mensagens.map(x => x.trim()).filter(Boolean).slice(0, 2);
    atual.nossas = [...(atual.nossas || []), ...msgs].slice(-10);
    for (const x of msgs) atual.msgs.push({ de: 'ia', texto: x, ts: Date.now() });
    if (s.acao !== 'nenhuma') atual.pausaAte = Date.now() + PAUSA_EQUIPE_MS;
    await env.VENDEDOR.put(k, JSON.stringify({ ...atual, msgs: atual.msgs.slice(-20) }));
    await env.VENDEDOR.put(cota, String(usadas + msgs.length), { expirationTtl: 3 * 86400 });
    for (const x of msgs) await evo(env, 'POST', `/message/sendText/${c.atendente.instancia}`, { number: key.remoteJid, text: x, delay: Math.min(900 + x.length * 18, 4000) });
    if (s.acao !== 'nenhuma') {
      // Aviso para a equipe na conversa "Você" do próprio WhatsApp da clínica
      const rot = s.acao === 'agendar' ? '📅 *Pedido de agendamento*' : '🙋 *Paciente precisa da equipe*';
      const num = (key.remoteJidAlt || key.senderPn || key.remoteJid).split('@')[0];
      await evo(env, 'POST', `/message/sendText/${c.atendente.instancia}`, { number: c.zap, text: `${rot}\n${s.resumo || ''}\n\nConversa: https://wa.me/${num}\n(A assistente pausou nessa conversa por 12h.)` }).catch(() => {});
    }
  }
  return new Response('ok');
}

export async function alternar(env, c, ativo) {
  c.atendente = { ...(c.atendente || {}), ativo };
  await salvarCliente(env, c);
}
