// Painel do João: funil, conversas, clientes e botões de ação. Acesso por link com token.
import { LEADS } from '../sites.js';
import {
  lerFunil, chaveTelefone, lerConversa, config, respondeuDeVerdade, ehAutomatica, acaoCliente,
  listarClientes, ETAPAS_CLIENTE, lerCliente, enviarTexto, registrarMsgSistema,
} from './index.js';
import { conectar, estado, alternar } from './atendente.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reais = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR');
const tz = { timeZone: 'America/Recife' };
const hora = ts => ts ? new Date(ts).toLocaleString('pt-BR', { ...tz, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–';
const soData = ts => ts ? new Date(ts).toLocaleDateString('pt-BR', { ...tz, day: '2-digit', month: '2-digit' }) : '–';
const iniciais = n => String(n || '?').replace(/^(dra?)\.?\s+/i, '').split(/\s+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;

const IC = {
  envio: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  olho: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  balao: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  alerta: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  brilho: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
  atualizar: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  pausa: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="m6 3 14 9-14 9V3z"/>',
  zap: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  link: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  fila: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
};
const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

const SEQ = ['D0', 'D2', 'D5', 'D10'];
const SEQ_ROT = { D0: 'Abertura', D2: 'Dia 2', D5: 'Dia 5', D10: 'Dia 10' };
const ENTREGA = [['coletando', 'Material'], ['em_revisao', 'Revisão'], ['aguardando_aprovacao', 'Aprovação'], ['aguardando_pagamento', 'Pagamento'], ['publicado', 'No ar']];

export const painelUrl = env => `${env.BASE_URL}/painel?t=${env.ADMIN_TOKEN}`;

export async function painel(request, env, url) {
  if (url.searchParams.get('t') !== env.ADMIN_TOKEN) return new Response('Link inválido.', { status: 401 });
  const t = encodeURIComponent(env.ADMIN_TOKEN);
  let aviso = '';

  if (request.method === 'POST') {
    const form = await request.formData();
    const acao = form.get('acao'), zap = form.get('zap');
    if (acao === 'ligar' || acao === 'pausar') {
      const cfg = await config(env); cfg.ativo = acao === 'ligar';
      await env.VENDEDOR.put('config', JSON.stringify(cfg));
      aviso = cfg.ativo ? 'Vendedor ligado.' : 'Vendedor pausado: nada será enviado nem respondido.';
    } else if (zap && ['conectar_whatsapp', 'atendente_on', 'atendente_off'].includes(acao)) {
      const c = await lerCliente(env, zap);
      if (c && acao === 'conectar_whatsapp') {
        try { await conectar(env, c); return Response.redirect(`${url.origin}/painel/qr/${c.slug}?t=${t}`, 303); }
        catch (e) { aviso = 'Não consegui criar a conexão: ' + String(e).slice(0, 120); }
      } else if (c) { await alternar(env, c, acao === 'atendente_on'); aviso = acao === 'atendente_on' ? 'Atendente ligada.' : 'Atendente pausada.'; }
    } else if (zap) {
      const c = await lerCliente(env, zap);
      const ok = c && await acaoCliente(env, c, acao, env.BASE_URL, enviarTexto, (z, b) => registrarMsgSistema(env, z, b));
      aviso = ok ? 'Feito!' : 'Essa ação não se aplica à etapa atual.';
    }
    return Response.redirect(`${url.origin}/painel?t=${t}&aviso=${encodeURIComponent(aviso)}`, 303);
  }
  aviso = url.searchParams.get('aviso') || '';

  const [cfg, f, clientes] = await Promise.all([config(env), lerFunil(env), listarClientes(env)]);
  const waEstado = {};
  for (const c of clientes) if (c.atendente?.instancia) waEstado[c.zap] = await estado(env, c);
  const travaAte = env.ENVIOS_A_PARTIR_DE && Date.now() < Date.parse(env.ENVIOS_A_PARTIR_DE) ? Date.parse(env.ENVIOS_A_PARTIR_DE) : 0;

  const linhas = [];
  const num = { enviadas: 0, abriram: 0, responderam: 0 };
  const ab = {};
  for (const [zap, a] of Object.entries(f.ativos)) {
    const l = LEADS[zap] || {};
    const conv = await lerConversa(env, chaveTelefone(zap));
    const vis = (await env.VENDEDOR.get('visitas:' + l.slug, 'json'))?.total || 0;
    const resp = respondeuDeVerdade(conv);
    if (a.D0) { num.enviadas++; if (vis) num.abriram++; if (resp) num.responderam++; }
    if (a.D0 && a.variante !== undefined) {
      const v = (ab[a.variante] ||= { e: 0, a: 0, r: 0 }); v.e++; if (vis) v.a++; if (resp) v.r++;
    }
    linhas.push({ zap, l, a, conv, vis, resp });
  }
  const ativos = linhas.filter(x => x.a.status !== 'encerrado').sort((x, y) => (y.resp - x.resp) || (y.vis - x.vis));
  const encerrados = linhas.filter(x => x.a.status === 'encerrado');
  const fechados = clientes.filter(c => c.etapa !== 'cancelado');
  const mrr = clientes.filter(c => c.etapa === 'publicado').reduce((s, c) => s + Number(c.mensalidade || 0), 0);

  // O que precisa do João agora
  const pendencias = [];
  for (const c of fechados) {
    if (c.etapa === 'em_revisao') pendencias.push(['azul', `Revisar o site final de <b>${esc(c.nome)}</b> e enviar para aprovação`, `#cli-${c.zap}`]);
    if (c.etapa === 'aguardando_pagamento') pendencias.push(['verde', `<b>${esc(c.nome)}</b> aprovou: confirme quando o pagamento de ${reais(c.implantacao)} cair`, `#cli-${c.zap}`]);
    if (c.etapa === 'publicado' && c.lembreteEnviado) pendencias.push(['amarelo', `Mensalidade de <b>${esc(c.nome)}</b> vence ${soData(c.proximaMensalidade)}`, `#cli-${c.zap}`]);
  }
  for (const x of linhas) {
    const nome = esc(x.l.curto || x.l.nome);
    if (x.conv.ultimaAcao === 'quer_ligacao') pendencias.push(['amarelo', `<b>${nome}</b> pediu uma ligação`, `#lead-${x.zap}`]);
    else if (x.conv.ultimaAcao === 'passar_para_joao' || x.conv.pausadoAte > Date.now()) pendencias.push(['vermelho', `<b>${nome}</b> precisa de você na conversa`, `#lead-${x.zap}`]);
  }

  const conversa = conv => conv.msgs.slice(-16).map(m => {
    const quem = m.de === 'cliente' ? (ehAutomatica(m) ? 'auto' : 'cli') : m.de === 'ia' ? 'ia' : 'jo';
    const rot = { cli: 'Clínica', auto: 'Resposta automática', ia: 'Vendedor IA', jo: 'Você' }[quem];
    return `<div class="m ${quem}"><span class="quem">${rot}</span>${esc(m.texto).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank">$1</a>').replace(/\n/g, '<br>')}<span class="h">${hora(m.ts)}</span></div>`;
  }).join('');

  const sequencia = a => {
    const idx = a.etapa === 'fim' ? 4 : SEQ.indexOf(a.etapa);
    return `<div class="seq">${SEQ.map((e, i) => `<span class="${i < idx ? 'ok' : i === idx && a.status === 'aguardando' ? 'prox' : ''}" title="${SEQ_ROT[e]}${a[e] ? ' · ' + hora(a[e]) : ''}"><i></i>${SEQ_ROT[e]}</span>`).join('')}</div>`;
  };

  const cartaoLead = ({ zap, l, a, conv, vis, resp }) => `
  <details class="lead" id="lead-${zap}">
    <summary>
      <span class="av ${l.nicho === 'Odontologia' ? 'od' : 'es'}">${esc(iniciais(l.curto || l.nome))}</span>
      <span class="nm"><b>${esc(l.curto || l.nome)}</b><small>${esc(l.bairro || '')} · ${esc(l.nicho || '')}</small></span>
      <span class="tags">
        ${a.status === 'encerrado' ? `<i class="t cinza">${esc(a.motivo || 'encerrado')}</i>` : resp ? '<i class="t verde">respondeu</i>' : ''}
        ${vis ? `<i class="t azul">${ic('olho', 'mini')} ${vis}</i>` : ''}
        ${conv.pausadoAte > Date.now() ? '<i class="t amarelo">IA pausada</i>' : ''}
      </span>
    </summary>
    <div class="det">
      ${sequencia(a)}
      <p class="meta">${a.status === 'aguardando' ? `Próximo envio: <b>${hora(a.proximoEm)}</b>` : a.status === 'conversando' ? 'Em conversa com o vendedor IA' : 'Sequência encerrada'} · Abertura ${a.variante !== undefined ? 'V' + (a.variante + 1) : '–'}</p>
      <div class="links"><a href="https://wa.me/${zap}" target="_blank">${ic('zap', 'mini')} WhatsApp</a><a href="${esc(l.previa)}" target="_blank">${ic('link', 'mini')} Prévia</a></div>
      <div class="conv">${conversa(conv) || '<p class="meta">Nenhuma mensagem ainda.</p>'}</div>
    </div>
  </details>`;

  const form = (zap, acao, txt, cls = '') => `<form method="post"><input type="hidden" name="zap" value="${esc(zap)}"><button name="acao" value="${acao}" class="${cls}">${txt}</button></form>`;
  const comIA = c => /ia/.test(c.plano || '') && ['aguardando_pagamento', 'publicado'].includes(c.etapa);
  const botoesIA = c => {
    if (!comIA(c)) return '';
    const st = waEstado[c.zap];
    if (st !== 'open') return form(c.zap, 'conectar_whatsapp', st ? 'Reconectar WhatsApp da clínica' : 'Conectar WhatsApp da clínica', 'sec');
    return c.atendente?.ativo ? form(c.zap, 'atendente_off', 'Pausar atendente IA', 'sec') : form(c.zap, 'atendente_on', 'Ligar atendente IA');
  };
  const botoes = c => {
    const ver = ['em_revisao', 'aguardando_aprovacao', 'aguardando_pagamento', 'publicado'].includes(c.etapa) ? `<a class="btn sec" href="/${c.slug}/final/" target="_blank">${ic('link', 'mini')} Ver site final</a>` : '';
    return ver + ({
      em_revisao: form(c.zap, 'enviar_aprovacao', 'Enviar ao cliente para aprovar') + form(c.zap, 'voltar_coleta', 'Voltar para coleta', 'sec'),
      aguardando_aprovacao: form(c.zap, 'implantacao_paga', 'Já pagou: publicar', 'sec'),
      aguardando_pagamento: form(c.zap, 'implantacao_paga', 'Implantação paga ✓'),
      publicado: form(c.zap, 'mensalidade_paga', 'Mensalidade paga ✓'),
    }[c.etapa] || '') + botoesIA(c) + (c.etapa !== 'cancelado' ? form(c.zap, 'cancelar', 'Cancelar', 'perigo') : '');
  };
  const cartaoCliente = c => {
    const idx = ENTREGA.findIndex(([e]) => e === c.etapa);
    const m = c.material;
    const chip = (ok, txt) => `<span class="chip ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${txt}</span>`;
    return `
  <div class="cli" id="cli-${c.zap}">
    <div class="topo"><span class="av grande ${c.nicho === 'Odontologia' ? 'od' : 'es'}">${esc(iniciais(c.nome))}</span>
      <div><b>${esc(c.nome)}</b><small>${esc(ETAPAS_CLIENTE[c.etapa])}</small></div>
      <div class="valor"><b>${reais(c.mensalidade)}</b><small>/mês</small></div></div>
    <div class="steps">${ENTREGA.map(([e, rot], i) => `<span class="${i < idx ? 'ok' : i === idx ? 'atual' : ''}"><i>${i < idx ? '✓' : i + 1}</i>${rot}</span>`).join('')}</div>
    <p class="meta">Plano <b>${esc(c.plano.replace(/_/g, ' + ').replace('ia', 'IA'))}</b> · Implantação ${reais(c.implantacao)}${c.mesesGratis ? ` · ${c.mesesGratis} mês(es) grátis` : ''}${c.etapa === 'publicado' ? ` · Próxima mensalidade ${soData(c.proximaMensalidade)}` : ''}</p>
    <div class="chips">${chip(m.fotos.length, `${m.fotos.length || ''} foto(s)`)}${chip(m.logo, 'Logo')}${chip(m.servicos.length, `${m.servicos.length || ''} serviço(s)`)}${c.nicho === 'Odontologia' ? chip(m.cro, 'CRO') : ''}${chip(m.dominio, m.dominio ? esc(m.dominio) : 'Domínio')}</div>
    ${c.midias.length ? `<div class="fotos">${c.midias.slice(0, 8).map(x => `<img src="/midia/${x.id}" alt="" loading="lazy">`).join('')}</div>` : ''}
    ${comIA(c) ? `<p class="meta">Atendente IA no WhatsApp: <b>${waEstado[c.zap] === 'open' ? (c.atendente?.ativo ? '🟢 atendendo' : '⏸️ pausada') : waEstado[c.zap] ? '🔴 desconectado' : 'não conectada'}</b></p>` : ''}
    <div class="botoes">${botoes(c)}</div>
  </div>`;
  };

  const funil = [['Receberam', num.enviadas], ['Abriram', num.abriram], ['Responderam', num.responderam], ['Fecharam', fechados.length]];
  const atualizado = new Date().toLocaleTimeString('pt-BR', { ...tz, hour: '2-digit', minute: '2-digit' });

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#14112b"><title>Painel · CognitivaIA</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,600&display=swap" rel="stylesheet">
<style>
:root{--ink:#14112b;--cor:#6d4aff;--cor2:#ff7a59;--fundo:#f5f4f1;--card:#fff;--borda:#e8e5e0;--texto:#1c1917;--suave:#6b6660;--chat:#efeae2;--eu:#d9fdd3;--sombra:0 1px 2px rgba(20,17,43,.04),0 8px 24px -12px rgba(20,17,43,.12)}
@media (prefers-color-scheme:dark){:root{--fundo:#0f0d1a;--card:#1a1728;--borda:#2b2740;--texto:#ece9f5;--suave:#a29db3;--chat:#14121f;--eu:#1f3a2c;--sombra:none}}
*{box-sizing:border-box;margin:0}
body{font-family:Inter,system-ui,sans-serif;background:var(--fundo);color:var(--texto);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}
.ic{width:20px;height:20px;flex:none}.mini{width:14px;height:14px;vertical-align:-2px}
.topo-app{background:radial-gradient(120% 140% at 0% 0%,#2b1f6b 0%,var(--ink) 55%);color:#fff;padding:18px 0 64px}
.wrap{max-width:960px;margin:0 auto;padding:0 16px}
.barra{display:flex;justify-content:space-between;align-items:center;gap:12px}
.marca{display:flex;align-items:center;gap:10px}
.marca i{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--cor),var(--cor2));display:grid;place-items:center}
.marca i .ic{width:18px;height:18px}
.marca b{font:600 1.2rem Fraunces,serif;display:block;line-height:1.1}.marca small{opacity:.65;font-size:.78rem}
.ghost{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:11px;padding:8px 12px;display:inline-flex;align-items:center;gap:6px;text-decoration:none;font:600 .85rem Inter,sans-serif;cursor:pointer}
.estado{margin-top:22px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.estado .pill{display:inline-flex;align-items:center;gap:8px;font-weight:600}
.pulso{width:10px;height:10px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:p 2s infinite}
.pulso.off{background:#ef4444;animation:none}
@keyframes p{70%{box-shadow:0 0 0 10px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
.estado small{opacity:.7;font-weight:400}
.estado button{border:0;border-radius:11px;padding:10px 16px;font:600 .9rem Inter,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.estado .on{background:#fff;color:var(--ink)}.estado .off{background:#22c55e;color:#052e16}
main.wrap{margin-top:-44px}
.aviso{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;border-radius:14px;padding:11px 14px;margin-bottom:12px;font-weight:500}
.kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.kpi{background:var(--card);border:1px solid var(--borda);border-radius:18px;padding:14px;box-shadow:var(--sombra)}
.kpi .ib{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;margin-bottom:10px}
.kpi .ib .ic{width:17px;height:17px}
.kpi b{display:block;font-size:1.6rem;line-height:1.1;letter-spacing:-.02em}
.kpi span{font-size:.8rem;color:var(--suave)}
.c1{background:#efedff;color:#5b3df5}.c2{background:#e0f2fe;color:#0369a1}.c3{background:#dcfce7;color:#15803d}.c4{background:#fef3c7;color:#b45309}.c5{background:#fce7f3;color:#be185d}
@media (prefers-color-scheme:dark){.c1{background:#2a2350;color:#b3a6ff}.c2{background:#0c2a3d;color:#7cc8f5}.c3{background:#0f2e1c;color:#6ee7a0}.c4{background:#33270b;color:#fbbf24}.c5{background:#3a1430;color:#f9a8d4}}
section{margin-top:26px}
h2{font-size:.82rem;text-transform:uppercase;letter-spacing:.08em;color:var(--suave);margin:0 0 10px;display:flex;align-items:center;gap:8px}
h2 .n{background:var(--borda);color:var(--texto);border-radius:99px;padding:1px 8px;font-size:.75rem;letter-spacing:0}
.box{background:var(--card);border:1px solid var(--borda);border-radius:18px;padding:16px;box-shadow:var(--sombra)}
.funil{display:grid;gap:9px}
.funil .l{display:grid;grid-template-columns:96px 1fr 54px;align-items:center;gap:10px;font-size:.88rem}
.funil .b{height:12px;border-radius:99px;background:var(--borda);overflow:hidden}
.funil .b i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--cor),var(--cor2))}
.funil .v{text-align:right;font-weight:600}
.pend{display:grid;gap:8px}
.pend a{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--borda);border-left:4px solid;border-radius:14px;padding:11px 14px;text-decoration:none;font-size:.92rem;box-shadow:var(--sombra)}
.pend a.azul{border-left-color:#0ea5e9}.pend a.verde{border-left-color:#22c55e}.pend a.amarelo{border-left-color:#f59e0b}.pend a.vermelho{border-left-color:#ef4444}
.pend a:after{content:"›";margin-left:auto;color:var(--suave);font-size:1.2rem}
.vazio{border:1px dashed var(--borda);border-radius:16px;padding:16px;color:var(--suave);font-size:.9rem;text-align:center}
.av{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:700;font-size:.85rem;flex:none}
.av.od{background:#e0f2fe;color:#0369a1}.av.es{background:#fce7f3;color:#be185d}
.av.grande{width:44px;height:44px;border-radius:14px}
@media (prefers-color-scheme:dark){.av.od{background:#0c2a3d;color:#7cc8f5}.av.es{background:#3a1430;color:#f9a8d4}}
details.lead{background:var(--card);border:1px solid var(--borda);border-radius:16px;margin-bottom:8px;box-shadow:var(--sombra);overflow:hidden}
details.lead[open]{border-color:var(--cor)}
summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;align-items:center;gap:12px}
summary::-webkit-details-marker{display:none}
.nm{flex:1;min-width:0}.nm b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nm small{color:var(--suave);font-size:.8rem}
.tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.t{font-style:normal;font-size:.72rem;font-weight:600;padding:3px 9px;border-radius:99px;white-space:nowrap;display:inline-flex;align-items:center;gap:4px}
.t.verde{background:#dcfce7;color:#166534}.t.azul{background:#e0f2fe;color:#075985}.t.amarelo{background:#fef3c7;color:#92400e}.t.cinza{background:var(--borda);color:var(--suave)}
.det{padding:0 14px 14px}
.seq{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:2px 0 10px}
.seq span{font-size:.72rem;color:var(--suave);display:flex;flex-direction:column;gap:5px}
.seq i{height:5px;border-radius:99px;background:var(--borda)}
.seq .ok i{background:var(--cor)}.seq .prox i{background:repeating-linear-gradient(90deg,var(--cor) 0 6px,transparent 6px 10px)}
.seq .ok,.seq .prox{color:var(--texto);font-weight:600}
.meta{font-size:.82rem;color:var(--suave);margin:6px 0}
.links{display:flex;gap:16px;margin:8px 0 10px}.links a{color:var(--cor);font-weight:600;font-size:.85rem;text-decoration:none;display:inline-flex;align-items:center;gap:5px}
.conv{display:flex;flex-direction:column;gap:6px;max-height:440px;overflow:auto;background:var(--chat);border-radius:14px;padding:12px}
.m{max-width:84%;padding:7px 10px 18px;border-radius:12px;font-size:.88rem;background:var(--card);position:relative;box-shadow:0 1px 1px rgba(0,0,0,.06);overflow-wrap:anywhere}
.m .quem{display:block;font-size:.7rem;font-weight:700;color:var(--cor);margin-bottom:1px}
.m .h{position:absolute;right:9px;bottom:3px;font-size:.66rem;color:var(--suave)}
.m.ia,.m.jo{align-self:flex-end;background:var(--eu)}.m.jo .quem{color:#15803d}
.m.auto{opacity:.65;font-style:italic}.m a{color:var(--cor)}
.cli{background:var(--card);border:1px solid var(--borda);border-radius:18px;padding:16px;margin-bottom:10px;box-shadow:var(--sombra)}
.cli .topo{display:flex;align-items:center;gap:12px}
.cli .topo>div:nth-child(2){flex:1}.cli .topo b{display:block;font-size:1.02rem}.cli .topo small{color:var(--suave);font-size:.82rem}
.valor{text-align:right}.valor b{font-size:1.15rem}.valor small{color:var(--suave)}
.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:14px 0 6px;position:relative}
.steps span{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:.7rem;color:var(--suave);text-align:center;position:relative}
.steps span:not(:first-child):before{content:"";position:absolute;top:12px;right:50%;width:100%;height:2px;background:var(--borda);z-index:0}
.steps span.ok:before,.steps span.atual:before{background:var(--cor)}
.steps i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:.75rem;background:var(--borda);color:var(--suave);position:relative;z-index:1}
.steps .ok i{background:var(--cor);color:#fff}.steps .atual i{background:var(--card);color:var(--cor);box-shadow:0 0 0 2px var(--cor)}
.steps .ok,.steps .atual{color:var(--texto);font-weight:600}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.chip{font-size:.76rem;padding:4px 10px;border-radius:99px;border:1px solid var(--borda);color:var(--suave)}
.chip.ok{border-color:transparent;background:#dcfce7;color:#166534}
@media (prefers-color-scheme:dark){.chip.ok{background:#0f2e1c;color:#6ee7a0}}
.fotos{display:flex;gap:6px;overflow-x:auto;margin:8px 0}.fotos img{width:68px;height:68px;object-fit:cover;border-radius:12px;flex:none}
.botoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
button,.btn{border:0;background:var(--ink);color:#fff;font:600 .86rem Inter,sans-serif;padding:10px 14px;border-radius:11px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
@media (prefers-color-scheme:dark){button,.btn{background:var(--cor)}}
button.sec,.btn.sec{background:transparent;color:var(--texto);border:1px solid var(--borda)}
button.perigo{background:transparent;color:#dc2626;border:1px solid #fecaca}
.ab{display:grid;gap:12px}
.ab .l{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;font-size:.86rem}
.ab .b{height:10px;border-radius:99px;background:var(--borda);overflow:hidden;position:relative}
.ab .b i{position:absolute;inset:0 auto 0 0;border-radius:99px}
.ab .b .a{background:#bae6fd}.ab .b .r{background:var(--cor)}
.ab small{color:var(--suave)}
.legenda{display:flex;gap:14px;font-size:.76rem;color:var(--suave);margin-top:10px}
.legenda i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.fila{display:flex;flex-wrap:wrap;gap:6px}
.fila span{background:var(--card);border:1px solid var(--borda);border-radius:99px;padding:5px 11px;font-size:.8rem}
details.grupo>summary{padding:0;margin-bottom:10px}
footer{text-align:center;color:var(--suave);font-size:.78rem;padding:30px 0 40px}
@media(max-width:700px){.kpis{grid-template-columns:repeat(2,1fr)}.kpis .kpi:last-child{grid-column:span 2}.funil .l{grid-template-columns:84px 1fr 44px}}
</style></head><body>
<div class="topo-app"><div class="wrap">
  <div class="barra">
    <div class="marca"><i>${ic('brilho')}</i><div><b>CognitivaIA</b><small>Painel de vendas · atualizado às ${atualizado}</small></div></div>
    <a class="ghost" href="?t=${t}">${ic('atualizar', 'mini')} Atualizar</a>
  </div>
  <div class="estado">
    <div class="pill"><span class="pulso ${cfg.ativo ? '' : 'off'}"></span>Vendedor ${cfg.ativo ? 'ligado' : 'pausado'}
      ${travaAte ? `<small>· envios começam ${hora(travaAte)}</small>` : cfg.ativo ? '<small>· enviando em horário comercial</small>' : ''}</div>
    <form method="post"><button name="acao" value="${cfg.ativo ? 'pausar' : 'ligar'}" class="${cfg.ativo ? 'on' : 'off'}">${cfg.ativo ? ic('pausa', 'mini') + ' Pausar tudo' : ic('play', 'mini') + ' Ligar'}</button></form>
  </div>
</div></div>

<main class="wrap">
${aviso ? `<div class="aviso">${esc(aviso)}</div>` : ''}
<div class="kpis">
  <div class="kpi"><div class="ib c1">${ic('envio')}</div><b>${num.enviadas}</b><span>receberam</span></div>
  <div class="kpi"><div class="ib c2">${ic('olho')}</div><b>${num.abriram}</b><span>abriram · ${pct(num.abriram, num.enviadas)}%</span></div>
  <div class="kpi"><div class="ib c3">${ic('balao')}</div><b>${num.responderam}</b><span>responderam · ${pct(num.responderam, num.enviadas)}%</span></div>
  <div class="kpi"><div class="ib c4">${ic('trofeu')}</div><b>${fechados.length}</b><span>fecharam</span></div>
  <div class="kpi"><div class="ib c5">${ic('dinheiro')}</div><b>${reais(mrr)}</b><span>em mensalidades/mês</span></div>
</div>

<section><h2>${ic('alerta', 'mini')} Precisa de você <span class="n">${pendencias.length}</span></h2>
${pendencias.length ? `<div class="pend">${pendencias.map(([cor, txt, ancora]) => `<a class="${cor}" href="${ancora}">${txt}</a>`).join('')}</div>` : '<div class="vazio">Tudo em dia. O vendedor está cuidando das conversas. ✨</div>'}
</section>

<section><h2>Funil</h2><div class="box funil">
${funil.map(([rot, v]) => `<div class="l"><span>${rot}</span><div class="b"><i style="width:${num.enviadas ? Math.max(pct(v, num.enviadas), v ? 4 : 0) : 0}%"></i></div><span class="v">${v}</span></div>`).join('')}
</div></section>

<section><h2>Clientes <span class="n">${fechados.length}</span></h2>
${fechados.length ? fechados.map(cartaoCliente).join('') : '<div class="vazio">Nenhum cliente fechado ainda. Quando o vendedor fechar, ele aparece aqui com as etapas da entrega.</div>'}
</section>

<section><h2>Conversas em andamento <span class="n">${ativos.length}/${f.meta}</span></h2>
${ativos.length ? ativos.map(cartaoLead).join('') : '<div class="vazio">Nenhuma conversa em andamento.</div>'}
</section>

<section><h2>Teste A/B das aberturas</h2><div class="box ab">
${[0, 1, 2].map(v => { const x = ab[v] || { e: 0, a: 0, r: 0 }; return `<div class="l"><b>V${v + 1}</b><div class="b"><i class="a" style="width:${pct(x.a, x.e)}%"></i><i class="r" style="width:${pct(x.r, x.e)}%"></i></div><small>${x.e} env · ${pct(x.a, x.e)}% abriu · <b>${pct(x.r, x.e)}%</b> resp.</small></div>`; }).join('')}
<div class="legenda"><span><i style="background:#bae6fd"></i>abriram</span><span><i style="background:var(--cor)"></i>responderam</span></div>
</div></section>

<section><details class="grupo"><summary><h2>Encerrados <span class="n">${encerrados.length}</span> ›</h2></summary>
${encerrados.length ? encerrados.map(cartaoLead).join('') : '<div class="vazio">Nenhum ainda.</div>'}
</details></section>

<section><h2>${ic('fila', 'mini')} Fila <span class="n">${f.fila.length}</span></h2>
<div class="fila">${f.fila.slice(0, 12).map(z => `<span>${esc(LEADS[z]?.curto || z)}</span>`).join('')}${f.fila.length > 12 ? `<span>+${f.fila.length - 12}</span>` : ''}</div>
</section>
</main>
<footer>CognitivaIA · este link é privado, não compartilhe</footer>
</body></html>`;
  // Marca este aparelho como interno: as visitas do João às prévias não contam nem geram aviso
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
    'Set-Cookie': 'cognitiva_interno=1; Path=/; Max-Age=31536000; Secure; SameSite=Lax' } });
}
