// Entrega pós-venda: cliente fechado → coleta de material → site final → aprovação → pagamento → no ar → mensalidade.
import { renderSite } from '../../sites/template.mjs';
import { DADOS } from '../sites.js';

const DIA = 86400000;
export const ETAPAS_CLIENTE = {
  coletando: 'Coletando material',
  em_revisao: 'Site final pronto: revisar',
  aguardando_aprovacao: 'Aguardando aprovação do cliente',
  aguardando_pagamento: 'Aprovado: aguardando pagamento',
  publicado: 'No ar',
  cancelado: 'Cancelado',
};
const PIX = '(81) 98435-9787 (João Guilherme Miranda)';
const reais = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const lerCliente = (env, zap) => env.VENDEDOR.get('cliente:' + zap, 'json');
export const salvarCliente = (env, c) => env.VENDEDOR.put('cliente:' + c.zap, JSON.stringify(c));
export async function listarClientes(env) {
  const lst = await env.VENDEDOR.list({ prefix: 'cliente:' });
  const out = [];
  for (const k of lst.keys) { const c = await env.VENDEDOR.get(k.name, 'json'); if (c) out.push(c); }
  return out.sort((a, b) => b.criadoEm - a.criadoEm);
}

export async function criarCliente(env, lead, negocio) {
  const existente = await lerCliente(env, lead.whatsapp);
  if (existente) return existente;
  const c = {
    zap: lead.whatsapp, slug: lead.slug, nome: lead.curto || lead.nome, nicho: lead.nicho,
    plano: negocio?.plano || 'site_ia', implantacao: negocio?.implantacao || 0, mensalidade: negocio?.mensalidade || 0,
    mesesGratis: negocio?.meses_gratis || 0, etapa: 'coletando', criadoEm: Date.now(),
    midias: [], material: { logo: '', fotos: [], servicos: [], cro: '', dominio: '' },
  };
  await salvarCliente(env, c);
  return c;
}

// Baixa a mídia que o cliente mandou no WhatsApp e guarda no KV
export async function guardarMidia(env, c, key, message) {
  const tipo = message.imageMessage ? 'imagem' : message.documentMessage ? 'documento' : null;
  if (!tipo) return null;
  const r = await fetch(`${env.EVOLUTION_URL}/chat/getBase64FromMediaMessage/${env.EVOLUTION_INSTANCE}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: env.EVOLUTION_API_KEY },
    body: JSON.stringify({ message: { key: { id: key.id } }, convertToMp4: false }),
  });
  if (!r.ok) { console.error('midia', r.status, await r.text()); return null; }
  const j = await r.json();
  const mime = j.mimetype || message.imageMessage?.mimetype || message.documentMessage?.mimetype || 'application/octet-stream';
  if (!/^image\//.test(mime)) return null; // por enquanto só imagens entram no site
  const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await env.VENDEDOR.put('midia:' + id, JSON.stringify({ mime, b64: j.base64 }));
  const legenda = message.imageMessage?.caption || message.documentMessage?.caption || message.documentMessage?.fileName || '';
  c.midias.push({ id, legenda, ts: Date.now() });
  await salvarCliente(env, c);
  return id;
}

export async function servirMidia(env, id) {
  const m = await env.VENDEDOR.get('midia:' + id.replace(/[^a-z0-9]/gi, ''), 'json');
  if (!m) return new Response('não encontrado', { status: 404 });
  const bin = Uint8Array.from(atob(m.b64), ch => ch.charCodeAt(0));
  return new Response(bin, { headers: { 'Content-Type': m.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}

// Contexto extra para o vendedor quando a conversa é de um cliente já fechado
export function contextoCliente(c) {
  if (!c) return '';
  const m = c.material;
  return `
CLIENTE FECHADO. Etapa atual: ${c.etapa} (${ETAPAS_CLIENTE[c.etapa]}).
Negócio: plano ${c.plano}, implantação ${reais(c.implantacao)}, mensalidade ${reais(c.mensalidade)}, ${c.mesesGratis} mês(es) grátis.
Material já recebido:
- Logo: ${m.logo || 'não'}
- Fotos: ${m.fotos.length ? m.fotos.join(', ') : 'nenhuma'}
- Serviços: ${m.servicos.length ? m.servicos.join('; ') : 'não informados'}
- CRO do responsável técnico: ${m.cro || (c.nicho === 'Odontologia' ? 'não informado' : 'não se aplica')}
- Domínio desejado: ${m.dominio || 'não informado'}
Imagens recebidas (use estes IDs no campo coleta): ${c.midias.length ? c.midias.map(x => `${x.id}${x.legenda ? ` ("${x.legenda}")` : ''}`).join(', ') : 'nenhuma'}`;
}

// Aplica o que o vendedor extraiu da conversa
export async function aplicarSaida(env, c, saida, avisar) {
  if (!c) return;
  const k = saida.coleta || {};
  const ids = new Set(c.midias.map(x => x.id));
  if (c.etapa === 'coletando') {
    if (k.logo_midia && ids.has(k.logo_midia)) c.material.logo = k.logo_midia;
    if (k.fotos_midia?.length) c.material.fotos = k.fotos_midia.filter(i => ids.has(i) && i !== c.material.logo).slice(0, 6);
    if (k.servicos?.length) c.material.servicos = k.servicos.slice(0, 9);
    if (k.cro) c.material.cro = k.cro;
    if (k.dominio) c.material.dominio = k.dominio.toLowerCase().replace(/^https?:\/\//, '');
    const m = c.material;
    const pronto = m.fotos.length >= 1 && m.servicos.length >= 1 && (c.nicho !== 'Odontologia' || m.cro);
    if (pronto && k.completo) {
      c.etapa = 'em_revisao';
      await avisar(`✅ *${c.nome}* mandou todo o material. A versão final já está pronta para você revisar no painel antes de enviar.`);
    }
  }
  if (saida.acao === 'aprovou_site' && c.etapa === 'aguardando_aprovacao') {
    c.etapa = 'aguardando_pagamento'; c.aprovadoEm = Date.now();
    await avisar(`👍 *${c.nome}* aprovou o site. Implantação: ${reais(c.implantacao)} (Pix ou cartão). Quando o pagamento cair, marque como pago no painel.`);
  }
  await salvarCliente(env, c);
}

// Site final renderizado na hora com o material do cliente
export function renderFinal(c, agencia, { publicado }) {
  const base = DADOS[c.slug];
  if (!base) return null;
  const d = { ...base, nome: base.nome, slug: c.slug, fotos: c.material.fotos.map(id => `/midia/${id}`),
    logo: c.material.logo ? `/midia/${c.material.logo}` : '', servicos: c.material.servicos, cro: c.material.cro };
  let html = renderSite(d, agencia, { previa: false });
  if (!publicado) html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');
  return html;
}

// Ações disparadas pelo painel
export async function acaoCliente(env, c, acao, base, enviarTexto, registrarMsg) {
  const agora = Date.now();
  if (acao === 'enviar_aprovacao' && c.etapa === 'em_revisao') {
    const baloes = ['Ficou pronto! Dá uma olhada na versão final, já com o material de vocês:', `${base}/${c.slug}/final/`, 'Se quiser mudar alguma coisa é só me falar. Se estiver tudo certo, me confirma que a gente coloca no ar'];
    await registrarMsg(c.zap, baloes);
    for (const b of baloes) await enviarTexto(env, c.zap, b, Math.min(1200 + b.length * 25, 5000));
    c.etapa = 'aguardando_aprovacao'; c.enviadoAprovacaoEm = agora;
  } else if (acao === 'implantacao_paga' && ['aguardando_pagamento', 'aguardando_aprovacao', 'em_revisao'].includes(c.etapa)) {
    c.etapa = 'publicado'; c.pagoEm = agora; c.publicadoEm = agora;
    c.proximaMensalidade = agora + (1 + Number(c.mesesGratis || 0)) * 30 * DIA; c.lembreteEnviado = false;
    const baloes = ['Pagamento recebido, muito obrigado! 🙌', `O site de vocês já está no ar: ${base}/${c.slug}/`,
      c.material.dominio ? `Agora é só finalizar o domínio ${c.material.dominio}, o João vai te chamar pra combinar` : 'Agora é só escolher o domínio (ex.: nomedaclinica.com.br), o João vai te chamar pra combinar'];
    await registrarMsg(c.zap, baloes);
    for (const b of baloes) await enviarTexto(env, c.zap, b, Math.min(1200 + b.length * 25, 5000));
  } else if (acao === 'mensalidade_paga' && c.etapa === 'publicado') {
    c.proximaMensalidade = Math.max(c.proximaMensalidade || agora, agora) + 30 * DIA; c.lembreteEnviado = false;
    c.ultimaMensalidadePaga = agora;
  } else if (acao === 'cancelar') {
    c.etapa = 'cancelado'; c.canceladoEm = agora;
  } else if (acao === 'voltar_coleta') {
    c.etapa = 'coletando';
  } else return false;
  await salvarCliente(env, c);
  return true;
}

// Lembrete de mensalidade, 3 dias antes do vencimento, em horário comercial
export async function lembretesMensalidade(env, enviarTexto, registrarMsg) {
  const agora = Date.now();
  for (const c of await listarClientes(env)) {
    if (c.etapa !== 'publicado' || c.lembreteEnviado || !c.proximaMensalidade || !c.mensalidade) continue;
    if (c.proximaMensalidade - agora > 3 * DIA) continue;
    const venc = new Date(c.proximaMensalidade).toLocaleDateString('pt-BR', { timeZone: 'America/Recife', day: '2-digit', month: '2-digit' });
    const baloes = [`Oi! Passando pra lembrar da mensalidade do site (${reais(c.mensalidade)}), que vence dia ${venc}.`, `Pode ser no Pix: ${PIX}. Qualquer coisa me chama!`];
    await registrarMsg(c.zap, baloes);
    for (const b of baloes) await enviarTexto(env, c.zap, b, 2000);
    c.lembreteEnviado = true;
    await salvarCliente(env, c);
    return `lembrete de mensalidade: ${c.nome}`; // um por ciclo
  }
  return null;
}
