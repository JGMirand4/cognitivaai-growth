// Worker das prévias: serve os sites estáticos (dist/) e o endpoint do assistente IA.
import { PAGINAS, DADOS } from './sites.js';
import Anthropic from '@anthropic-ai/sdk';
import { webhookEvolution, admin, adminFunil, cicloFunil, registrarVisita } from './vendedor/index.js';
// IA: usa Gemini se o secret GEMINI_API_KEY existir; senão, Workers AI (grátis até a cota diária).

const LIMITE_MSGS = 10;
const LIMITE_CHARS = 400;

function promptSistema(d) {
  return `Você é a assistente virtual de ${d.nome}, ${d.nicho === 'Odontologia' ? 'clínica odontológica' : 'clínica de estética'} no bairro ${d.bairro}, Recife-PE.
Responda em português do Brasil, de forma simpática, natural e curta (no máximo 3 frases), como uma boa recepcionista escrevendo no chat. Evite frases prontas de robô.

Informações confirmadas:
- Endereço: ${d.endereco}
- Telefone: ${d.telefone || 'não informado'}
- WhatsApp para agendamento: ${d.whatsapp ? d.whatsapp.replace(/^55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3') : 'não informado'}
- Horários: ${d.horarios?.length ? d.horarios.join('; ') : 'não informados, oriente a confirmar pelo WhatsApp'}
- Avaliação no Google: ${d.nota ?? '-'} estrelas (${d.avaliacoes} avaliações)
- O que pacientes dizem: ${(d.reviews || []).map(r => `"${r.texto}"`).join(' | ') || '-'}

Regras:
- Nunca informe preços, prazos de tratamento ou promessas de resultado: diga que isso é definido na avaliação.
- Sobre um procedimento específico, explique brevemente o que é e diga que a equipe confirma a disponibilidade pelo WhatsApp.
- Não dê diagnóstico. Em caso de dor ou urgência, oriente a chamar no WhatsApp imediatamente.
- Para agendar, convide a pessoa a clicar no botão "Agendar pelo WhatsApp" do site.
- Se perguntarem quem é você: assistente virtual com IA criada pela CognitivaAI.
- Não invente informações que não estão acima.`;
}

async function gemini(env, sistema, mensagens) {
  const modelo = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sistema }] },
      contents: mensagens.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: 300, temperature: 0.4 },
    }),
  });
  if (!r.ok) throw new Error('gemini ' + r.status);
  const j = await r.json();
  return j.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
}

async function claude(env, sistema, mensagens) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const r = await client.beta.messages.create({
    model: 'claude-opus-5-5', max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    system: [{ type: 'text', text: sistema, cache_control: { type: 'ephemeral' } }],
    messages: mensagens, output_config: { effort: 'low' },
  });
  if (r.stop_reason === 'refusal') return 'Essa eu prefiro deixar a equipe te responder pelo WhatsApp, tá bom?';
  return r.content.filter(b => b.type === 'text').map(b => b.text).join('');
}

async function workersAI(env, sistema, mensagens) {
  const r = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
    messages: [{ role: 'system', content: sistema }, ...mensagens], max_tokens: 300, temperature: 0.4,
  });
  return r.response || '';
}

async function chat(request, env) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ erro: 'json' }, { status: 400 }); }
  const slug = String(body.slug || '').replace(/[^a-z0-9-]/g, '');
  const mensagens = (Array.isArray(body.mensagens) ? body.mensagens : [])
    .slice(-LIMITE_MSGS)
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, LIMITE_CHARS) }));
  if (!slug || !mensagens.length || mensagens.at(-1).role !== 'user') return Response.json({ erro: 'entrada' }, { status: 400 });

  if (!DADOS[slug]) return Response.json({ erro: 'site' }, { status: 404 });
  const sistema = promptSistema(DADOS[slug]);

  try {
    const resposta = env.ANTHROPIC_API_KEY ? await claude(env, sistema, mensagens) : env.GEMINI_API_KEY ? await gemini(env, sistema, mensagens) : await workersAI(env, sistema, mensagens);
    return Response.json({ resposta: resposta.replace(/\*\*(.+?)\*\*/g, '$1').replace(/__(.+?)__/g, '$1').trim() });
  } catch (e) {
    console.error(e);
    return Response.json({ resposta: 'Estou com instabilidade agora 😕 Fale com a equipe pelo botão do WhatsApp!' });
  }
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cicloFunil(env).then(r => console.log('funil', JSON.stringify(r))).catch(e => console.error('funil', e)));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === `/webhook/evolution/${env.ADMIN_TOKEN}` && request.method === 'POST') return webhookEvolution(request, env, ctx);
    if (url.pathname === '/api/vendedor/funil') return adminFunil(request, env);
    if (url.pathname.startsWith('/api/vendedor/')) return admin(request, env, url);
    if (url.pathname === '/api/chat' && request.method === 'POST') return chat(request, env);
    const slug = url.pathname.replace(/^\/+|\/+$/g, '');
    if (slug && !url.pathname.endsWith('/') && PAGINAS[slug]) return Response.redirect(url.origin + '/' + slug + '/', 301);
    const html = PAGINAS[slug];
    if (html === undefined) return new Response('Página não encontrada', { status: 404 });
    if (slug) ctx.waitUntil(registrarVisita(env, slug, request).catch(e => console.error('visita', e)));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': slug ? 'noindex' : 'all' } });
  },
};
