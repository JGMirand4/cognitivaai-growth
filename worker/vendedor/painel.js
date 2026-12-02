// Painel do João: funil, conversas, clientes e botões de ação. Acesso por link com token.
import { LEADS } from '../sites.js';
import {
  lerFunil, chaveTelefone, lerConversa, config, respondeuDeVerdade, ehAutomatica, acaoCliente,
  listarClientes, ETAPAS_CLIENTE, lerCliente, enviarTexto, registrarMsgSistema,
} from './index.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reais = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR');
const hora = ts => ts ? new Date(ts).toLocaleString('pt-BR', { timeZone: 'America/Recife', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '–';
const ETAPA_FUNIL = { D0: 'Abertura', D2: 'Retorno dia 2', D5: 'Retorno dia 5', D10: 'Retorno dia 10', fim: 'Fim da sequência' };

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
    } else if (zap) {
      const c = await lerCliente(env, zap);
      const ok = c && await acaoCliente(env, c, acao, env.BASE_URL, enviarTexto, (z, b) => registrarMsgSistema(env, z, b));
      aviso = ok ? 'Feito!' : 'Essa ação não se aplica à etapa atual.';
    }
    return Response.redirect(`${url.origin}/painel?t=${t}&aviso=${encodeURIComponent(aviso)}`, 303);
  }
  aviso = url.searchParams.get('aviso') || '';

  const [cfg, f, clientes] = await Promise.all([config(env), lerFunil(env), listarClientes(env)]);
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
  const ativos = linhas.filter(x => x.a.status !== 'encerrado');
  const encerrados = linhas.filter(x => x.a.status === 'encerrado');
  const fechados = clientes.filter(c => c.etapa !== 'cancelado');
  const mrr = clientes.filter(c => c.etapa === 'publicado').reduce((s, c) => s + Number(c.mensalidade || 0), 0);

  const conversa = conv => conv.msgs.slice(-14).map(m => {
    const quem = m.de === 'cliente' ? (ehAutomatica(m) ? 'auto' : 'cli') : m.de === 'ia' ? 'ia' : 'jo';
    const rot = { cli: 'Clínica', auto: 'Resposta automática', ia: 'Vendedor IA', jo: 'Você' }[quem];
    return `<div class="m ${quem}"><small>${rot} · ${hora(m.ts)}</small>${esc(m.texto).replace(/\n/g, '<br>')}</div>`;
  }).join('');

  const cartaoLead = ({ zap, l, a, conv, vis, resp }) => `
  <details class="lead">
    <summary>
      <div><b>${esc(l.curto || l.nome)}</b><span>${esc(l.bairro || '')} · ${esc(l.nicho || '')}</span></div>
      <div class="tags">
        ${a.status === 'encerrado' ? `<i class="t cinza">${esc(a.motivo || 'encerrado')}</i>` : resp ? '<i class="t verde">respondeu</i>' : `<i class="t">${ETAPA_FUNIL[a.etapa] || a.etapa}</i>`}
        ${vis ? `<i class="t azul">abriu ${vis}x</i>` : ''}
        ${conv.pausadoAte > Date.now() ? '<i class="t amarelo">IA pausada</i>' : ''}
      </div>
    </summary>
    <div class="det">
      <p class="meta">Entrou: ${hora(a.entrouEm)} · Próximo envio: ${a.status === 'aguardando' ? hora(a.proximoEm) : '–'} · Variação da abertura: ${a.variante !== undefined ? 'V' + (a.variante + 1) : '–'}</p>
      <div class="acoes"><a href="https://wa.me/${zap}" target="_blank">Abrir no WhatsApp</a><a href="${esc(l.previa)}" target="_blank">Ver prévia</a></div>
      <div class="conv">${conversa(conv) || '<p class="meta">Sem mensagens ainda.</p>'}</div>
    </div>
  </details>`;

  const botoes = c => {
    const b = (acao, txt, cls = '') => `<form method="post"><input type="hidden" name="zap" value="${esc(c.zap)}"><button name="acao" value="${acao}" class="${cls}">${txt}</button></form>`;
    const ver = ['em_revisao', 'aguardando_aprovacao', 'aguardando_pagamento', 'publicado'].includes(c.etapa) ? `<a class="btn sec" href="/${c.slug}/final/" target="_blank">Ver site final</a>` : '';
    return ver + ({
      em_revisao: b('enviar_aprovacao', 'Enviar ao cliente para aprovar') + b('voltar_coleta', 'Voltar para coleta', 'sec'),
      aguardando_aprovacao: b('implantacao_paga', 'Implantação paga', 'sec'),
      aguardando_pagamento: b('implantacao_paga', 'Implantação paga ✓'),
      publicado: b('mensalidade_paga', 'Mensalidade paga ✓'),
    }[c.etapa] || '') + (c.etapa !== 'cancelado' ? b('cancelar', 'Cancelar', 'perigo') : '');
  };
  const cartaoCliente = c => `
  <div class="cli">
    <div class="topo"><b>${esc(c.nome)}</b><i class="t ${c.etapa === 'publicado' ? 'verde' : 'azul'}">${ETAPAS_CLIENTE[c.etapa]}</i></div>
    <p class="meta">Plano ${esc(c.plano)} · Implantação ${reais(c.implantacao)} · Mensalidade ${reais(c.mensalidade)}${c.mesesGratis ? ` · ${c.mesesGratis} mês(es) grátis` : ''}</p>
    <p class="meta">Material: ${c.material.fotos.length} foto(s)${c.material.logo ? ', logo' : ''}, ${c.material.servicos.length} serviço(s)${c.material.cro ? ', CRO ✓' : ''}${c.material.dominio ? `, domínio: ${esc(c.material.dominio)}` : ''}</p>
    ${c.midias.length ? `<div class="fotos">${c.midias.slice(0, 8).map(m => `<img src="/midia/${m.id}" alt="">`).join('')}</div>` : ''}
    ${c.etapa === 'publicado' ? `<p class="meta">Próxima mensalidade: ${hora(c.proximaMensalidade).slice(0, 5)}${c.lembreteEnviado ? ' · lembrete enviado' : ''}</p>` : ''}
    <div class="botoes">${botoes(c)}</div>
  </div>`;

  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Painel · CognitivaAI</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#14112b;--cor:#6d4aff;--fundo:#f6f5f2;--borda:#e7e4df;--suave:#6b6660}
*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,sans-serif;background:var(--fundo);color:var(--ink);font-size:15px;line-height:1.5}
.wrap{max-width:900px;margin:0 auto;padding:20px 16px 60px}
header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
h1{font-size:1.3rem}h2{font-size:1.05rem;margin:28px 0 10px}
.aviso{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;border-radius:12px;padding:10px 14px;margin-bottom:14px}
.status{background:#fff;border:1px solid var(--borda);border-radius:16px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
.kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:12px}
.kpi{background:#fff;border:1px solid var(--borda);border-radius:14px;padding:12px}
.kpi b{display:block;font-size:1.5rem}.kpi span{font-size:.8rem;color:var(--suave)}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--borda);border-radius:14px;overflow:hidden;font-size:.9rem}
td,th{padding:9px 12px;text-align:left;border-bottom:1px solid var(--borda)}th{font-size:.78rem;color:var(--suave);font-weight:600}
details.lead{background:#fff;border:1px solid var(--borda);border-radius:14px;margin-bottom:8px}
summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;justify-content:space-between;gap:10px;align-items:center}
summary span{display:block;font-size:.8rem;color:var(--suave)}
.tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.t{font-style:normal;font-size:.75rem;font-weight:600;padding:3px 9px;border-radius:99px;background:#efedff;color:#4c35c9;white-space:nowrap}
.t.verde{background:#dcfce7;color:#166534}.t.azul{background:#e0f2fe;color:#075985}.t.amarelo{background:#fef3c7;color:#92400e}.t.cinza{background:#f1f0ee;color:#57534e}
.det{padding:0 14px 14px}.meta{font-size:.82rem;color:var(--suave);margin:4px 0}
.acoes{display:flex;gap:14px;margin:8px 0}.acoes a{color:var(--cor);font-weight:600;font-size:.88rem;text-decoration:none}
.conv{display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:420px;overflow:auto;background:#faf9f7;border-radius:12px;padding:10px}
.m{max-width:85%;padding:8px 11px;border-radius:12px;font-size:.88rem;background:#fff;border:1px solid var(--borda)}
.m small{display:block;font-size:.7rem;color:var(--suave);margin-bottom:2px}
.m.ia,.m.jo{align-self:flex-end;background:#efedff;border-color:#dcd6ff}.m.auto{opacity:.6;font-style:italic}
.cli{background:#fff;border:1px solid var(--borda);border-radius:16px;padding:14px 16px;margin-bottom:10px}
.cli .topo{display:flex;justify-content:space-between;gap:10px;align-items:center}
.fotos{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.fotos img{width:64px;height:64px;object-fit:cover;border-radius:10px}
.botoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
button,.btn{border:0;background:var(--ink);color:#fff;font:600 .88rem Inter,sans-serif;padding:10px 14px;border-radius:10px;cursor:pointer;text-decoration:none;display:inline-block}
button.sec,.btn.sec{background:#fff;color:var(--ink);border:1px solid var(--borda)}button.perigo{background:#fff;color:#b91c1c;border:1px solid #fecaca}
.vazio{background:#fff;border:1px dashed var(--borda);border-radius:14px;padding:16px;color:var(--suave);font-size:.9rem}
@media(max-width:640px){.kpis{grid-template-columns:repeat(2,1fr)}}
</style></head><body><div class="wrap">
<header><h1>Painel · CognitivaAI</h1><a class="btn sec" href="?t=${t}">Atualizar</a></header>
${aviso ? `<div class="aviso">${esc(aviso)}</div>` : ''}
<div class="status">
  <div><span class="dot" style="background:${cfg.ativo ? '#22c55e' : '#ef4444'}"></span><b>Vendedor ${cfg.ativo ? 'ligado' : 'pausado'}</b>
  ${travaAte ? `<span class="meta"> · envios começam ${hora(travaAte)}</span>` : ''}</div>
  <form method="post"><button name="acao" value="${cfg.ativo ? 'pausar' : 'ligar'}" class="${cfg.ativo ? 'sec' : ''}">${cfg.ativo ? 'Pausar tudo' : 'Ligar'}</button></form>
</div>
<div class="kpis">
  <div class="kpi"><b>${num.enviadas}</b><span>receberam</span></div>
  <div class="kpi"><b>${num.abriram}</b><span>abriram (${pct(num.abriram, num.enviadas)})</span></div>
  <div class="kpi"><b>${num.responderam}</b><span>responderam (${pct(num.responderam, num.enviadas)})</span></div>
  <div class="kpi"><b>${fechados.length}</b><span>fecharam</span></div>
  <div class="kpi"><b>${reais(mrr)}</b><span>mensalidades/mês</span></div>
</div>

<h2>Clientes</h2>
${fechados.length ? fechados.map(cartaoCliente).join('') : '<div class="vazio">Nenhum cliente fechado ainda. Quando o vendedor fechar, ele aparece aqui com os botões de entrega.</div>'}

<h2>Em andamento (${ativos.length} de ${f.meta})</h2>
${ativos.length ? ativos.map(cartaoLead).join('') : '<div class="vazio">Nenhuma conversa em andamento.</div>'}

<h2>Teste A/B das aberturas</h2>
<table><tr><th>Variação</th><th>Enviadas</th><th>Abriram</th><th>Responderam</th></tr>
${[0, 1, 2].map(v => { const x = ab[v] || { e: 0, a: 0, r: 0 }; return `<tr><td>V${v + 1}</td><td>${x.e}</td><td>${x.a} (${pct(x.a, x.e)})</td><td>${x.r} (${pct(x.r, x.e)})</td></tr>`; }).join('')}
</table>

<h2>Encerrados (${encerrados.length})</h2>
${encerrados.length ? encerrados.map(cartaoLead).join('') : '<div class="vazio">Nenhum ainda.</div>'}

<h2>Fila</h2>
<div class="vazio">${f.fila.length} clínicas esperando vaga. Próximas: ${f.fila.slice(0, 5).map(z => esc(LEADS[z]?.curto || z)).join(', ') || '–'}</div>
</div></body></html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
