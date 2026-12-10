// Worker das prévias: serve os sites estáticos (dist/) e o endpoint do assistente IA.
import { PAGINAS, DADOS } from './sites.js';
import Anthropic from '@anthropic-ai/sdk';
import { webhookEvolution, admin, adminFunil, cicloFunil, registrarVisita, lerCliente } from './vendedor/index.js';
import { painel } from './vendedor/painel.js';
import { webhookClinica, paginaQR, pensar as pensarAtendente } from './vendedor/atendente.js';
import { servirMidia, renderFinal } from './vendedor/entrega.js';
import { LEADS, PLACES } from './sites.js';
import agencia from '../agencia.json';
const ZAP_POR_SLUG = Object.fromEntries(Object.values(LEADS).filter(l => l.slug).map(l => [l.slug, l.whatsapp]));
const htmlResp = (h, extra = {}) => new Response(h, { headers: { 'Content-Type': 'text/html; charset=utf-8', ...extra } });
// IA: usa Gemini se o secret GEMINI_API_KEY existir; senão, Workers AI (grátis até a cota diária).

// Fotos reais da clínica no Google (Places API): buscadas na hora, guardadas só no cache da borda.
async function fotoGoogle(env, ctx, request, slug, n) {
  const placeId = PLACES[slug];
  if (!placeId || !env.GOOGLE_PLACES_KEY) return new Response('não encontrada', { status: 404 });
  const cache = caches.default, chave = new Request(new URL(request.url).toString());
  const salvo = await cache.match(chave);
  if (salvo) return salvo;
  const r = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, { headers: { 'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': 'photos' } });
  if (!r.ok) return new Response('erro ' + r.status, { status: 502 });
  const fotos = (await r.json()).photos || [];
  let resp;
  if (n === 'info') {
    resp = Response.json(fotos.map((f, i) => ({ i, w: f.widthPx, h: f.heightPx, autor: (f.authorAttributions || []).map(a => a.displayName) })), { headers: { 'Cache-Control': 'public, max-age=86400' } });
  } else {
    const f = fotos[+n];
    if (!f) return new Response('não encontrada', { status: 404 });
    const img = await fetch(`https://places.googleapis.com/v1/${f.name}/media?maxWidthPx=1600&key=${env.GOOGLE_PLACES_KEY}`);
    if (!img.ok) return new Response('erro ' + img.status, { status: 502 });
    resp = new Response(img.body, { headers: { 'Content-Type': img.headers.get('content-type') || 'image/jpeg', 'Cache-Control': 'public, max-age=604800' } });
  }
  ctx.waitUntil(cache.put(chave, resp.clone()));
  return resp;
}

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
    if (url.pathname === '/painel' || url.pathname === '/painel/entrar' || url.pathname === '/painel/crm.csv' || url.pathname.startsWith('/painel/crm')) return painel(request, env, url);
    // Atendente IA no WhatsApp das clínicas clientes
    const wc = url.pathname.match(/^\/webhook\/clinica\/([a-z0-9-]+)\/(.+)$/);
    if (wc && request.method === 'POST' && wc[2] === env.ADMIN_TOKEN && ZAP_POR_SLUG[wc[1]]) return webhookClinica(request, env, wc[1], ZAP_POR_SLUG[wc[1]]);
    if (url.pathname === '/api/atendente/simular' && request.headers.get('x-admin-token') === env.ADMIN_TOKEN) {
      const b = await request.json();
      const c = { slug: b.slug, material: b.material || {}, zap: '' };
      return Response.json(await pensarAtendente(env, DADOS[b.slug], c, b.msgs || []));
    }
    const qr = url.pathname.match(/^\/painel\/qr\/([a-z0-9-]+)$/);
    if (qr && url.searchParams.get('t') === env.ADMIN_TOKEN && ZAP_POR_SLUG[qr[1]]) {
      const cli = await lerCliente(env, ZAP_POR_SLUG[qr[1]]);
      if (!cli) return new Response('Cliente não encontrado', { status: 404 });
      return new Response(await paginaQR(env, cli), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
    if (url.pathname.startsWith('/midia/')) return servirMidia(env, url.pathname.slice(7));
    const fg = url.pathname.match(/^\/foto\/([a-z0-9-]+)\/(\d{1,2}|info)$/);
    if (fg) return fotoGoogle(env, ctx, request, fg[1], fg[2]);
    const og = url.pathname.match(/^\/([a-z0-9-]+)\/og\.jpg$/);
    if (og) {
      const img = await env.VENDEDOR.get('og:' + og[1], 'arrayBuffer');
      if (!img) return new Response('não encontrada', { status: 404 });
      return new Response(img, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' } });
    }
    // Site final de clientes: /<slug>/final/ (revisão) e /<slug>/ depois de publicado
    const partes = url.pathname.split('/').filter(Boolean);
    if (partes.length && ZAP_POR_SLUG[partes[0]] && (partes[1] === 'final' || partes.length === 1)) {
      const cli = await lerCliente(env, ZAP_POR_SLUG[partes[0]]);
      const temFinal = cli && ['em_revisao', 'aguardando_aprovacao', 'aguardando_pagamento', 'publicado'].includes(cli.etapa);
      if (partes[1] === 'final') {
        if (!temFinal) return new Response('Versão final ainda não está pronta.', { status: 404 });
        return htmlResp(renderFinal(cli, agencia, { publicado: cli.etapa === 'publicado' }), { 'Cache-Control': 'no-store' });
      }
      if (cli?.etapa === 'publicado' && url.pathname.endsWith('/')) {
        ctx.waitUntil(registrarVisita(env, partes[0], request).catch(() => {}));
        return htmlResp(renderFinal(cli, agencia, { publicado: true }), { 'Cache-Control': 'public, max-age=300' });
      }
    }
    const slug = url.pathname.replace(/^\/+|\/+$/g, '');
    if (slug && !url.pathname.endsWith('/') && PAGINAS[slug]) return Response.redirect(url.origin + '/' + slug + '/', 301);
    const html = PAGINAS[slug];
    if (html === undefined) return new Response('Página não encontrada', { status: 404 });
    if (slug) ctx.waitUntil(registrarVisita(env, slug, request).catch(e => console.error('visita', e)));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': slug ? 'noindex' : 'all' } });
  },
};
