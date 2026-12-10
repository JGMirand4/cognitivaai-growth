// Painel da CognitivaAI: Visão geral (funil, clientes, conversas) + CRM (todos os leads, etapas, notas).
// Acesso por link com token. Identidade igual ao site: grafite, azul, Inter Tight + Inter + JetBrains Mono.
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
const fone = z => String(z || '').replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');

const IC = {
  envio: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  olho: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  balao: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  atualizar: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  pausa: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="m6 3 14 9-14 9V3z"/>',
  zap: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  link: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  mapa: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  busca: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  voltar: '<path d="m15 18-6-6 6-6"/>',
  baixar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
};
const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

const SEQ = ['D0', 'D2', 'D5', 'D10'];
const SEQ_ROT = { D0: 'Abertura', D2: 'Dia 2', D5: 'Dia 5', D10: 'Dia 10' };
const ENTREGA = [['coletando', 'Material'], ['em_revisao', 'Revisão'], ['aguardando_aprovacao', 'Aprovação'], ['aguardando_pagamento', 'Pagamento'], ['publicado', 'No ar']];
// Etapas do CRM (ordem do quadro)
const ETAPAS_CRM = [
  ['novo', 'Novo'], ['fila', 'Na fila'], ['contatado', 'Contatado'], ['abriu', 'Abriu a prévia'],
  ['respondeu', 'Respondeu'], ['negociando', 'Negociando'], ['fechado', 'Fechado'], ['perdido', 'Perdido'], ['nao_contatar', 'Não contatar'],
];
const ROT_CRM = Object.fromEntries(ETAPAS_CRM);

export const painelUrl = env => `${env.BASE_URL}/painel?t=${env.ADMIN_TOKEN}`;

// ---------- layout ----------
const CSS = `
:root{--preto:#0e1116;--texto:#14171c;--suave:#5b616b;--fraco:#8b919b;--linha:#e6e6e2;--fundo:#f7f7f5;--card:#fff;--vinho:#2f5bff;--vinho-esc:#2049e8;--vinho-cl:#eef2ff;--verde:#15803d;--verde-cl:#e8f6ed;--azul:#0e7490;--azul-cl:#e6f6fa;--ambar:#b45309;--ambar-cl:#fdf3e3;--rosa:#be185d;--rosa-cl:#fdf0f5;--chat:#f1f1ee;--eu:#eef2ff;--sombra:0 1px 2px rgba(14,17,22,.04),0 12px 32px -18px rgba(14,17,22,.16)}
@media (prefers-color-scheme:dark){:root{--preto:#f4f5f7;--texto:#e4e6ea;--suave:#a8aeb8;--fraco:#7d838d;--linha:#262b35;--fundo:#0b0d11;--card:#141821;--vinho:#6b8cff;--vinho-esc:#86a0ff;--vinho-cl:#18203a;--verde:#4ade80;--verde-cl:#12291b;--azul:#5fd4ea;--azul-cl:#0f2a31;--ambar:#fbbf24;--ambar-cl:#2e230d;--rosa:#f472b6;--rosa-cl:#2e1424;--chat:#0e1117;--eu:#1a2240}}
*{box-sizing:border-box;margin:0}
body{font-family:Inter,system-ui,sans-serif;background:var(--fundo);color:var(--texto);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}h1,h2,h3{font-family:"Inter Tight",Inter,sans-serif;font-weight:600;color:var(--preto);letter-spacing:-.025em}
.ic{width:18px;height:18px;flex:none}.mini{width:14px;height:14px;vertical-align:-2px;flex:none}
.wrap{max-width:1080px;margin:0 auto;padding:0 18px}
.mono{font:500 .68rem "JetBrains Mono",ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--fraco)}
header{background:#0e1116;border-bottom:1px solid rgba(255,255,255,.08);position:sticky;top:0;z-index:20}
header .top{display:flex;justify-content:space-between;align-items:center;gap:12px;height:64px}
.logo{display:flex;align-items:center;gap:11px;text-decoration:none}
.logo b{font:600 1.12rem "Inter Tight",sans-serif;color:#fff;display:block;line-height:1.1;letter-spacing:-.01em}.logo b span{color:#4c7dff}.logo small{color:#8b919b;font-size:.74rem}
.tabs{display:flex;gap:4px}
.tabs a{padding:12px 14px;text-decoration:none;color:#a8aeb8;font-weight:600;font-size:.9rem;border-bottom:2px solid transparent}
.tabs a.on{color:#fff;border-bottom-color:#4c7dff}
.icbtn{display:inline-flex;box-shadow:none;align-items:center;gap:6px;border:1px solid var(--linha);background:var(--card);color:var(--texto);border-radius:10px;padding:8px 11px;font:600 .82rem Inter,sans-serif;text-decoration:none;cursor:pointer}
main.wrap{padding-top:22px;padding-bottom:60px}
.aviso{background:var(--verde-cl);color:var(--verde);border-radius:10px;padding:11px 14px;margin-bottom:14px;font-weight:600}
.estado{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--card);border:1px solid var(--linha);border-radius:14px;padding:14px 16px;margin-bottom:12px}
.estado .pill{display:flex;align-items:center;gap:4px 9px;font-weight:700;flex-wrap:wrap}.estado small{color:var(--fraco);font-weight:500}
@media(max-width:760px){.estado small{flex-basis:100%;padding-left:18px}}
.pulso{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.6);animation:p 2s infinite}.pulso.off{background:#ef4444;animation:none}
@keyframes p{70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
.kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:1px;background:var(--linha);border:1px solid var(--linha);border-radius:14px;overflow:hidden}
.kpi{background:var(--card);padding:16px}
.kpi .ic{color:var(--vinho);margin-bottom:10px}
.kpi b{display:block;font:600 1.9rem/1 "Inter Tight",sans-serif;color:var(--preto)}
.kpi span{font-size:.78rem;color:var(--suave)}
section{margin-top:30px}
.sec{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:12px;border-bottom:1px solid var(--linha);padding-bottom:8px}
.sec h2{font-size:1.3rem}.sec .n{font:500 .7rem "JetBrains Mono",monospace;color:var(--fraco)}
.box{background:var(--card);border:1px solid var(--linha);border-radius:14px;padding:16px}
.funil{display:grid;gap:10px}
.funil .l{display:grid;grid-template-columns:110px 1fr 48px;gap:10px;align-items:center;font-size:.88rem}
.funil .b{height:10px;background:var(--linha);border-radius:6px;overflow:hidden}.funil .b i{display:block;height:100%;background:var(--vinho)}
.funil .v{text-align:right;font-weight:700}
.pend{display:grid;gap:8px}
.pend a{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--linha);border-left:3px solid var(--vinho);border-radius:10px;padding:11px 14px;text-decoration:none;font-size:.92rem}
.pend a.verde{border-left-color:#22c55e}.pend a.ambar{border-left-color:#f59e0b}.pend a.azul{border-left-color:#3b82f6}
.pend a:after{content:"›";margin-left:auto;color:var(--fraco);font-size:1.2rem}
.vazio{border:1px dashed var(--linha);border-radius:14px;padding:16px;color:var(--suave);font-size:.9rem;text-align:center;background:var(--card)}
.av{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;font:600 .82rem Inter,sans-serif;flex:none;background:var(--vinho-cl);color:var(--vinho)}
.av.od{background:var(--azul-cl);color:var(--azul)}
details.lead{background:var(--card);border:1px solid var(--linha);border-radius:14px;margin-bottom:8px;overflow:hidden}
details.lead[open]{border-color:var(--vinho)}
summary{list-style:none;cursor:pointer;padding:12px 14px;display:flex;align-items:center;gap:12px}
summary::-webkit-details-marker{display:none}
.nm{flex:1;min-width:0}.nm b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nm small{color:var(--suave);font-size:.8rem}
.tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.t{font-style:normal;font-size:.7rem;font-weight:700;padding:3px 8px;border-radius:8px;white-space:nowrap;display:inline-flex;align-items:center;gap:4px;background:var(--linha);color:var(--suave)}
.t.verde{background:var(--verde-cl);color:var(--verde)}.t.azul{background:var(--azul-cl);color:var(--azul)}.t.ambar{background:var(--ambar-cl);color:var(--ambar)}.t.vinho{background:var(--vinho-cl);color:var(--vinho)}
.det{padding:0 14px 14px}
.seq{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:2px 0 10px}
.seq span{font-size:.7rem;color:var(--fraco);display:flex;flex-direction:column;gap:5px}
.seq i{height:4px;border-radius:1px;background:var(--linha)}.seq .ok i{background:var(--vinho)}.seq .prox i{background:repeating-linear-gradient(90deg,var(--vinho) 0 6px,transparent 6px 10px)}
.seq .ok,.seq .prox{color:var(--texto);font-weight:700}
.meta{font-size:.82rem;color:var(--suave);margin:6px 0}
.links{display:flex;gap:16px;flex-wrap:wrap;margin:8px 0 10px}.links a{color:var(--vinho);font-weight:700;font-size:.84rem;text-decoration:none;display:inline-flex;align-items:center;gap:5px}
.conv{display:flex;flex-direction:column;gap:6px;max-height:440px;overflow:auto;background:var(--chat);border-radius:10px;padding:12px}
.m{max-width:84%;padding:7px 10px 17px;border-radius:14px;font-size:.87rem;background:var(--card);position:relative;overflow-wrap:anywhere;border:1px solid var(--linha)}
.m .quem{display:block;font-size:.68rem;font-weight:800;color:var(--vinho);margin-bottom:1px}
.m .h{position:absolute;right:9px;bottom:3px;font-size:.64rem;color:var(--fraco)}
.m.ia,.m.jo{align-self:flex-end;background:var(--eu);border-color:transparent}.m.jo .quem{color:var(--verde)}
.m.auto{opacity:.6;font-style:italic}.m a{color:var(--vinho)}
.cli{background:var(--card);border:1px solid var(--linha);border-radius:14px;padding:16px;margin-bottom:10px}
.cli .topo{display:flex;align-items:center;gap:12px}.cli .topo>div:nth-child(2){flex:1}
.cli .topo b{display:block;font:600 1.15rem "Inter Tight",sans-serif;color:var(--preto)}.cli .topo small{color:var(--suave);font-size:.8rem}
.valor{text-align:right}.valor b{font:600 1.25rem "Inter Tight",sans-serif;color:var(--preto)}.valor small{color:var(--suave)}
.steps{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:14px 0 6px}
.steps span{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:.68rem;color:var(--fraco);text-align:center;position:relative}
.steps span:not(:first-child):before{content:"";position:absolute;top:11px;right:50%;width:100%;height:1px;background:var(--linha)}
.steps span.ok:before,.steps span.atual:before{background:var(--vinho)}
.steps i{width:23px;height:23px;border-radius:6px;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:.72rem;background:var(--linha);color:var(--suave);position:relative}
.steps .ok i{background:var(--vinho);color:#fff}.steps .atual i{background:var(--card);color:var(--vinho);box-shadow:0 0 0 1.5px var(--vinho)}
.steps .ok,.steps .atual{color:var(--texto);font-weight:700}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.chip{font-size:.74rem;padding:3px 9px;border-radius:8px;border:1px solid var(--linha);color:var(--suave)}.chip.ok{border-color:transparent;background:var(--verde-cl);color:var(--verde)}
.fotos{display:flex;gap:6px;overflow-x:auto;margin:8px 0}.fotos img{width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none}
.botoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
button,.btn{border:1px solid var(--vinho);background:var(--vinho);color:#fff;font:700 .84rem Inter,sans-serif;padding:10px 14px;border-radius:8px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
button:hover,.btn:hover{background:var(--vinho-esc)}
button.sec,.btn.sec{background:transparent;color:var(--texto);border-color:var(--linha)}button.sec:hover,.btn.sec:hover{border-color:var(--preto)}
button.perigo{background:transparent;color:#dc2626;border-color:#fecaca}
.ab{display:grid;gap:12px}
.ab .l{display:grid;grid-template-columns:32px 1fr auto;gap:10px;align-items:center;font-size:.85rem}
.ab .b{height:9px;border-radius:6px;background:var(--linha);overflow:hidden;position:relative}
.ab .b i{position:absolute;inset:0 auto 0 0}.ab .b .a{background:var(--vinho-cl)}.ab .b .r{background:var(--vinho)}
.fila{display:flex;flex-wrap:wrap;gap:6px}.fila span{background:var(--card);border:1px solid var(--linha);border-radius:8px;padding:4px 10px;font-size:.8rem}
details.grupo>summary{padding:0}
/* CRM */
.barra-crm{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.busca{flex:1;min-width:200px;display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--linha);border-radius:10px;padding:0 12px}
.busca input[type=text]{border:0;border-radius:0;background:transparent;color:var(--texto);font:500 .92rem Inter,sans-serif;padding:11px 0;width:100%;outline:none}
.seg{display:flex;border:1px solid var(--linha);border-radius:10px;overflow:hidden;background:var(--card)}
.seg button{background:transparent;border:0;color:var(--suave);border-radius:0;padding:9px 12px}.seg button.on{background:var(--preto);color:var(--fundo)}
.quadro{display:grid;grid-auto-flow:column;grid-auto-columns:260px;gap:12px;overflow-x:auto;padding-bottom:12px;scroll-snap-type:x proximity}
.col{background:var(--card);border:1px solid var(--linha);border-radius:14px;padding:10px;scroll-snap-align:start;align-self:start}
.col h3{font:700 .78rem Inter,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--suave);display:flex;justify-content:space-between;margin:2px 4px 10px}
.col h3 span{color:var(--fraco)}
.card-crm{display:block;text-decoration:none;border:1px solid var(--linha);border-radius:10px;padding:10px;margin-bottom:8px;background:var(--fundo)}
.card-crm:hover{border-color:var(--vinho)}
.card-crm b{display:block;font-size:.88rem;line-height:1.3}.card-crm small{color:var(--suave);font-size:.76rem}
.card-crm .tags{justify-content:flex-start;margin-top:6px}
.card-crm .nota{font-size:.76rem;color:var(--suave);margin-top:6px;border-top:1px dashed var(--linha);padding-top:6px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--linha);border-radius:14px;overflow:hidden;font-size:.86rem}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--linha)}th{font:700 .72rem Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--fraco)}
tr.row{cursor:pointer}tr.row:hover td{background:var(--fundo)}
.grade2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
label{display:block;font-weight:700;font-size:.8rem;color:var(--suave);margin:12px 0 5px}
input[type=text],input[type=date],input[type=tel],select,textarea{width:100%;border:1px solid var(--linha);border-radius:8px;background:var(--card);color:var(--texto);font:500 .92rem Inter,sans-serif;padding:10px}
textarea{min-height:120px;resize:vertical}
.info dl{display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:.88rem}.info dt{color:var(--fraco)}.info dd{margin:0}
footer{text-align:center;color:var(--fraco);font-size:.76rem;padding:20px 0 40px}
@media(max-width:760px){.kpis{grid-template-columns:repeat(2,1fr)}.kpis .kpi:last-child{grid-column:span 2}.tabs a{padding:12px 10px}.logo small{display:none}.grade2{grid-template-columns:1fr}.hide-m{display:none}.funil .l{grid-template-columns:90px 1fr 40px}}
`;

function pagina({ titulo, aba, t, corpo, aviso = '' }) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex"><meta name="theme-color" content="#0e1116"><title>${esc(titulo)} · Painel CognitivaAI</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>${CSS}header .icbtn{background:transparent;color:#fff;border-color:rgba(255,255,255,.22)}
.kpis,.box,.cli,details.lead,.col,.estado,table{box-shadow:var(--sombra)}
.av{background:var(--rosa-cl);color:var(--rosa)}.av.od{background:var(--azul-cl);color:var(--azul)}
</style></head><body>
<header><div class="wrap">
  <div class="top">
    <a class="logo" href="/painel?t=${t}"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#fff"/><path d="M10 21.5 16 10.5l6 11M10 21.5h12" fill="none" stroke="#0e1116" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><circle cx="16" cy="10.5" r="2.6" fill="#4c7dff"/><circle cx="10" cy="21.5" r="2.6" fill="#0e1116"/><circle cx="22" cy="21.5" r="2.6" fill="#0e1116"/></svg><span><b>Cognitiva<span>AI</span></b><small>Painel comercial · ${new Date().toLocaleTimeString('pt-BR', { ...tz, hour: '2-digit', minute: '2-digit' })}</small></span></a>
    <a class="icbtn" href="">${ic('atualizar', 'mini')} Atualizar</a>
  </div>
  <nav class="tabs"><a class="${aba === 'geral' ? 'on' : ''}" href="/painel?t=${t}">Visão geral</a><a class="${aba === 'crm' ? 'on' : ''}" href="/painel/crm?t=${t}">CRM</a></nav>
</div></header>
<main class="wrap">${aviso ? `<div class="aviso">${esc(aviso)}</div>` : ''}${corpo}</main>
<footer>CognitivaAI · link privado, não compartilhe</footer>
</body></html>`;
}
const resposta = h => new Response(h, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': 'cognitiva_interno=1; Path=/; Max-Age=31536000; Secure; SameSite=Lax' } });

const conversaHtml = conv => (conv?.msgs || []).slice(-30).map(m => {
  const quem = m.de === 'cliente' ? (ehAutomatica(m) ? 'auto' : 'cli') : m.de === 'ia' ? 'ia' : 'jo';
  const rot = { cli: 'Clínica', auto: 'Resposta automática', ia: 'Vendedor IA', jo: 'Você' }[quem];
  return `<div class="m ${quem}"><span class="quem">${rot}</span>${esc(m.texto).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank">$1</a>').replace(/\n/g, '<br>')}<span class="h">${hora(m.ts)}</span></div>`;
}).join('');

// ---------- dados do CRM ----------
async function dadosCrm(env) {
  const [f, clientes, listaCrm, listaVis, listaExtra] = await Promise.all([
    lerFunil(env), listarClientes(env),
    env.VENDEDOR.list({ prefix: 'crm:' }), env.VENDEDOR.list({ prefix: 'visitas:' }), env.VENDEDOR.list({ prefix: 'crmx:' }),
  ]);
  const pegar = async (lista) => Object.fromEntries(await Promise.all(lista.keys.map(async k => [k.name.split(':').slice(1).join(':'), await env.VENDEDOR.get(k.name, 'json')])));
  const [crm, vis, extra] = await Promise.all([pegar(listaCrm), pegar(listaVis), pegar(listaExtra)]);
  const cliPorZap = Object.fromEntries(clientes.map(c => [c.zap, c]));
  const convs = Object.fromEntries(await Promise.all(Object.keys(f.ativos).map(async z => [z, await lerConversa(env, chaveTelefone(z))])));
  const fila = new Set(f.fila);
  const base = { ...LEADS };
  for (const [z, x] of Object.entries(extra)) if (!base[z]) base[z] = { ...x, whatsapp: z, manual: true };
  const leads = Object.values(base).map(l => {
    const z = l.whatsapp, a = f.ativos[z], conv = convs[z], cli = cliPorZap[z], c = crm[z] || {};
    const visitas = vis[l.slug]?.total || 0;
    const resp = conv ? respondeuDeVerdade(conv) : false;
    let auto = 'novo';
    if (cli && cli.etapa !== 'cancelado') auto = 'fechado';
    else if (conv?.encerrada || conv?.ultimaAcao === 'nao_contatar') auto = 'nao_contatar';
    else if (a?.status === 'encerrado' && !resp) auto = 'perdido';
    else if (resp && ['quer_ligacao', 'passar_para_joao', 'fechou'].includes(conv?.ultimaAcao)) auto = 'negociando';
    else if (resp) auto = 'respondeu';
    else if (a?.D0 && visitas) auto = 'abriu';
    else if (a?.D0) auto = 'contatado';
    else if (a || fila.has(z)) auto = 'fila';
    const etapa = c.etapa && c.etapa !== 'auto' ? c.etapa : auto;
    const ultima = conv?.msgs?.at(-1)?.ts || a?.D0 || 0;
    return { ...l, z, a, conv, cli, c, visitas, resp, auto, etapa, ultima };
  });
  return { leads, f };
}

// ---------- CRM: quadro/lista ----------
async function paginaCrm(env, t, aviso) {
  const { leads } = await dadosCrm(env);
  const cartao = x => `<a class="card-crm" href="/painel/crm/${x.z}?t=${t}" data-busca="${esc((x.nome + ' ' + (x.bairro || '') + ' ' + (x.nicho || '') + ' ' + (x.c.notas || '')).toLowerCase())}" data-nicho="${esc(x.nicho || '')}">
    <b>${esc(x.curto || x.nome)}</b><small>${esc(x.bairro || '')} · ${esc(x.nicho || '')}${x.nota ? ` · ★ ${x.nota}` : ''}</small>
    <div class="tags">${x.visitas ? `<i class="t azul">${ic('olho', 'mini')} ${x.visitas}</i>` : ''}${x.resp ? '<i class="t verde">respondeu</i>' : ''}${x.c.proximo ? `<i class="t ambar">↻ ${esc(x.c.proximo.split('-').reverse().slice(0, 2).join('/'))}</i>` : ''}${x.manual ? '<i class="t">manual</i>' : ''}${x.c.etapa && x.c.etapa !== 'auto' ? '<i class="t vinho">fixado</i>' : ''}</div>
    ${x.c.notas ? `<div class="nota">${esc(x.c.notas.slice(0, 90))}${x.c.notas.length > 90 ? '…' : ''}</div>` : ''}
  </a>`;
  const porEtapa = Object.fromEntries(ETAPAS_CRM.map(([k]) => [k, []]));
  for (const x of leads) (porEtapa[x.etapa] ||= []).push(x);
  for (const k in porEtapa) porEtapa[k].sort((a, b) => (b.ultima - a.ultima) || ((b.nota || 0) - (a.nota || 0)));
  const ordemTab = [...leads].sort((a, b) => ETAPAS_CRM.findIndex(([k]) => k === b.etapa) - ETAPAS_CRM.findIndex(([k]) => k === a.etapa) || (b.ultima - a.ultima));
  const resumo = ETAPAS_CRM.map(([k, r]) => `${r}: ${porEtapa[k].length}`).join(' · ');

  const corpo = `
  <div class="sec"><h2>CRM</h2><span class="n">${leads.length} leads</span></div>
  <div class="barra-crm">
    <div class="busca">${ic('busca', 'mini')}<input id="q" type="text" placeholder="Buscar por nome, bairro, nota…" autocomplete="off"></div>
    <div class="seg" id="nicho"><button class="on" data-v="">Todos</button><button data-v="Odontologia">Odonto</button><button data-v="Estética">Estética</button></div>
    <div class="seg" id="modo"><button class="on" data-v="quadro">Quadro</button><button data-v="lista">Lista</button></div>
    <a class="icbtn" href="/painel/crm/novo?t=${t}">${ic('mais', 'mini')} Novo lead</a>
    <a class="icbtn" href="/painel/crm.csv?t=${t}">${ic('baixar', 'mini')} CSV</a>
  </div>
  <p class="meta" style="margin-bottom:12px">${resumo}</p>
  <div id="v-quadro" class="quadro">${ETAPAS_CRM.filter(([k]) => porEtapa[k].length || ['contatado', 'respondeu', 'negociando', 'fechado'].includes(k)).map(([k, r]) => `<div class="col"><h3>${r} <span>${porEtapa[k].length}</span></h3>${porEtapa[k].map(cartao).join('') || '<p class="meta" style="padding:4px">—</p>'}</div>`).join('')}</div>
  <div id="v-lista" hidden><table><thead><tr><th>Negócio</th><th>Etapa</th><th class="hide-m">Bairro</th><th class="hide-m">Google</th><th>Último contato</th></tr></thead><tbody>
  ${ordemTab.map(x => `<tr class="row" onclick="location.href='/painel/crm/${x.z}?t=${t}'" data-busca="${esc((x.nome + ' ' + (x.bairro || '') + ' ' + (x.nicho || '') + ' ' + (x.c.notas || '')).toLowerCase())}" data-nicho="${esc(x.nicho || '')}"><td><b>${esc(x.curto || x.nome)}</b><br><small style="color:var(--suave)">${esc(x.nicho || '')}</small></td><td><i class="t ${x.etapa === 'fechado' ? 'verde' : x.etapa === 'respondeu' || x.etapa === 'negociando' ? 'vinho' : x.etapa === 'abriu' ? 'azul' : ''}">${ROT_CRM[x.etapa]}</i></td><td class="hide-m">${esc(x.bairro || '')}</td><td class="hide-m">${x.nota ? `★ ${x.nota} (${x.avaliacoes})` : '–'}</td><td>${x.ultima ? hora(x.ultima) : '–'}</td></tr>`).join('')}
  </tbody></table></div>
  <script>
  (function(){var q=document.getElementById('q'),nicho='',modo='quadro';
  function filtra(){var v=q.value.toLowerCase().trim();document.querySelectorAll('[data-busca]').forEach(function(e){var ok=(!v||e.dataset.busca.indexOf(v)>-1)&&(!nicho||e.dataset.nicho===nicho);e.style.display=ok?'':'none'})}
  q.oninput=filtra;
  document.querySelectorAll('#nicho button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#nicho button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');nicho=b.dataset.v;filtra()}});
  document.querySelectorAll('#modo button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#modo button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');modo=b.dataset.v;document.getElementById('v-quadro').hidden=modo!=='quadro';document.getElementById('v-lista').hidden=modo!=='lista';try{localStorage.setItem('crm-modo',modo)}catch(e){}}});
  try{if(localStorage.getItem('crm-modo')==='lista')document.querySelector('#modo button[data-v=lista]').click()}catch(e){}
  })();
  </script>`;
  return resposta(pagina({ titulo: 'CRM', aba: 'crm', t, corpo, aviso }));
}

// ---------- CRM: ficha do lead ----------
async function paginaLead(env, t, zap, aviso) {
  const { leads } = await dadosCrm(env);
  const x = leads.find(l => l.z === zap);
  if (!x) return new Response('Lead não encontrado', { status: 404 });
  const corpo = `
  <a class="icbtn" href="/painel/crm?t=${t}" style="margin-bottom:14px">${ic('voltar', 'mini')} CRM</a>
  <div class="cli" style="margin-top:12px">
    <div class="topo"><span class="av ${x.nicho === 'Odontologia' ? 'od' : ''}">${esc(iniciais(x.curto || x.nome))}</span>
      <div><b>${esc(x.curto || x.nome)}</b><small>${esc(x.bairro || '')} · ${esc(x.nicho || '')}</small></div>
      <i class="t ${x.etapa === 'fechado' ? 'verde' : 'vinho'}">${ROT_CRM[x.etapa]}</i></div>
    <div class="links" style="margin-top:12px"><a href="https://wa.me/${x.z}" target="_blank">${ic('zap', 'mini')} ${fone(x.z)}</a>${x.previa ? `<a href="${esc(x.previa)}" target="_blank">${ic('link', 'mini')} Prévia</a>` : ''}<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((x.nome || '') + ' ' + (x.bairro || '') + ' Recife')}" target="_blank">${ic('mapa', 'mini')} Google Maps</a></div>
  </div>
  <div class="grade2">
    <div class="box info"><h3 style="font-size:1.1rem;margin-bottom:12px">Informações</h3><dl>
      <dt>Google</dt><dd>${x.nota ? `★ ${x.nota} · ${x.avaliacoes} avaliações` : '–'}</dd>
      <dt>Etapa automática</dt><dd>${ROT_CRM[x.auto]}</dd>
      <dt>Funil</dt><dd>${x.a ? `${SEQ_ROT[x.a.etapa] || x.a.etapa} · ${x.a.status}${x.a.status === 'aguardando' ? ` · próximo ${hora(x.a.proximoEm)}` : ''}` : 'fora do funil'}</dd>
      <dt>Abriu a prévia</dt><dd>${x.visitas ? `${x.visitas} vez(es)` : 'não'}</dd>
      ${x.cli ? `<dt>Cliente</dt><dd>${esc(ETAPAS_CLIENTE[x.cli.etapa])} · ${reais(x.cli.mensalidade)}/mês</dd>` : ''}
      ${x.obs ? `<dt>Observações</dt><dd>${esc(x.obs)}</dd>` : ''}
    </dl></div>
    <form class="box" method="post" action="/painel/crm/${x.z}?t=${t}">
      <h3 style="font-size:1.1rem">Anotações</h3>
      <input type="hidden" name="acao" value="salvar_crm">
      <label>Etapa</label><select name="etapa"><option value="auto">Automática (${ROT_CRM[x.auto]})</option>${ETAPAS_CRM.map(([k, r]) => `<option value="${k}" ${x.c.etapa === k ? 'selected' : ''}>${r}</option>`).join('')}</select>
      <label>Próximo contato</label><input type="date" name="proximo" value="${esc(x.c.proximo || '')}">
      <label>Notas</label><textarea name="notas" placeholder="Ex.: falei com a recepcionista, a dona volta na segunda...">${esc(x.c.notas || '')}</textarea>
      <div class="botoes"><button>Salvar</button></div>
    </form>
  </div>
  <section><div class="sec"><h2>Conversa</h2><span class="n">${x.conv?.msgs?.length || 0} mensagens</span></div>
  <div class="conv" style="max-height:none">${conversaHtml(x.conv) || '<p class="meta">Nenhuma mensagem ainda.</p>'}</div></section>`;
  return resposta(pagina({ titulo: x.curto || x.nome, aba: 'crm', t, corpo, aviso }));
}

function paginaNovo(t) {
  const corpo = `<a class="icbtn" href="/painel/crm?t=${t}" style="margin-bottom:14px">${ic('voltar', 'mini')} CRM</a>
  <form class="box" method="post" action="/painel/crm/novo?t=${t}" style="max-width:560px;margin-top:12px">
    <h3 style="font-size:1.2rem">Novo lead</h3><input type="hidden" name="acao" value="novo_lead">
    <label>Nome do negócio</label><input type="text" name="nome" required>
    <label>WhatsApp (com DDD)</label><input type="tel" name="zap" placeholder="(81) 99999-9999" required>
    <div class="grade2"><div><label>Segmento</label><select name="nicho"><option>Odontologia</option><option>Estética</option><option>Outro</option></select></div><div><label>Bairro</label><input type="text" name="bairro"></div></div>
    <label>Notas</label><textarea name="notas" placeholder="De onde veio, com quem falou..."></textarea>
    <div class="botoes"><button>Adicionar</button></div>
  </form>`;
  return resposta(pagina({ titulo: 'Novo lead', aba: 'crm', t, corpo }));
}

async function csvCrm(env) {
  const { leads } = await dadosCrm(env);
  const linha = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Negócio', 'WhatsApp', 'Segmento', 'Bairro', 'Etapa', 'Nota Google', 'Avaliações', 'Abriu prévia', 'Próximo contato', 'Notas', 'Prévia']]
    .concat(leads.map(x => [x.curto || x.nome, fone(x.z), x.nicho, x.bairro, ROT_CRM[x.etapa], x.nota, x.avaliacoes, x.visitas, x.c.proximo, x.c.notas, x.previa]));
  return new Response('﻿' + rows.map(r => r.map(linha).join(';')).join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="crm-cognitiva.csv"' } });
}

// ---------- roteador ----------
// Sessão por cookie: quem abriu o link com a chave uma vez nesse aparelho entra direto em /painel
const COOKIE = 'painel_sessao';
async function idSessao(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.ADMIN_TOKEN + ':painel-sessao'));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const cookieSessao = v => `${COOKIE}=${v}; Path=/painel; Max-Age=${90 * 86400}; HttpOnly; Secure; SameSite=Lax`;
function telaEntrar(erro) {
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Painel · CognitivaAI</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@600;700&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;display:grid;place-items:center;background:#0e1116;font-family:Inter,system-ui,sans-serif;color:#e6e8ec;padding:20px}
.box{width:100%;max-width:380px;background:#161a22;border:1px solid #262c38;border-radius:20px;padding:30px}
h1{font:700 1.4rem 'Inter Tight',sans-serif;color:#fff;margin-bottom:6px}p{color:#9aa3b2;font-size:.92rem;line-height:1.5;margin-bottom:20px}
input{width:100%;padding:13px 14px;border-radius:12px;border:1px solid #2f3746;background:#0e1116;color:#fff;font:inherit;margin-bottom:12px}
button{width:100%;padding:13px;border:0;border-radius:12px;background:#2f5bff;color:#fff;font:600 1rem Inter,sans-serif;cursor:pointer}
.erro{color:#ff8a8a;font-size:.88rem;margin:-4px 0 12px}</style></head><body>
<form class="box" method="post" action="/painel/entrar"><h1>Painel comercial</h1><p>Cole a chave de acesso (a parte depois de <b>?t=</b> no link do painel). Este aparelho fica lembrado por 90 dias.</p>
${erro ? '<div class="erro">Chave incorreta.</div>' : ''}<input type="password" name="chave" placeholder="Chave de acesso" autocomplete="current-password" required autofocus><button>Entrar</button></form></body></html>`,
    { status: erro ? 401 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function painel(request, env, url) {
  const sessao = await idSessao(env);
  if (url.pathname === '/painel/entrar') {
    if (request.method !== 'POST') return telaEntrar(false);
    const chave = String((await request.formData()).get('chave') || '').trim().replace(/^.*[?&]t=/, '');
    if (chave !== env.ADMIN_TOKEN) return telaEntrar(true);
    return new Response(null, { status: 303, headers: { Location: '/painel', 'Set-Cookie': cookieSessao(sessao) } });
  }
  const viaLink = url.searchParams.get('t') === env.ADMIN_TOKEN;
  const viaCookie = (request.headers.get('cookie') || '').split(/;\s*/).includes(`${COOKIE}=${sessao}`);
  if (!viaLink && !viaCookie) return telaEntrar(false);
  const resp = await painelInterno(request, env, url);
  if (viaLink && !viaCookie) { const r = new Response(resp.body, resp); r.headers.append('Set-Cookie', cookieSessao(sessao)); return r; }
  return resp;
}

async function painelInterno(request, env, url) {
  const t = encodeURIComponent(env.ADMIN_TOKEN);
  const p = url.pathname;

  if (request.method === 'POST') {
    const form = await request.formData();
    const acao = form.get('acao'), zap = form.get('zap');
    let aviso = '', volta = `/painel?t=${t}`;
    if (acao === 'salvar_crm') {
      const z = p.split('/').pop();
      const atual = (await env.VENDEDOR.get('crm:' + z, 'json')) || {};
      await env.VENDEDOR.put('crm:' + z, JSON.stringify({ ...atual, etapa: form.get('etapa') || 'auto', proximo: form.get('proximo') || '', notas: String(form.get('notas') || '').slice(0, 4000), editadoEm: Date.now() }));
      aviso = 'Salvo.'; volta = `/painel/crm/${z}?t=${t}`;
    } else if (acao === 'novo_lead') {
      let z = String(form.get('zap') || '').replace(/\D/g, '');
      if (z.length >= 10 && !z.startsWith('55')) z = '55' + z;
      if (z.length < 12) { aviso = 'WhatsApp inválido.'; volta = `/painel/crm/novo?t=${t}`; }
      else {
        await env.VENDEDOR.put('crmx:' + z, JSON.stringify({ nome: String(form.get('nome') || '').slice(0, 120), nicho: form.get('nicho'), bairro: String(form.get('bairro') || '').slice(0, 60), criadoEm: Date.now() }));
        const notas = String(form.get('notas') || '').slice(0, 4000);
        if (notas) await env.VENDEDOR.put('crm:' + z, JSON.stringify({ etapa: 'auto', notas, editadoEm: Date.now() }));
        aviso = 'Lead adicionado.'; volta = `/painel/crm/${z}?t=${t}`;
      }
    } else if (acao === 'ligar' || acao === 'pausar') {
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
    return Response.redirect(`${url.origin}${volta}&aviso=${encodeURIComponent(aviso)}`, 303);
  }

  const aviso = url.searchParams.get('aviso') || '';
  if (p === '/painel/crm.csv') return csvCrm(env);
  if (p === '/painel/crm') return paginaCrm(env, t, aviso);
  if (p === '/painel/crm/novo') return paginaNovo(t);
  if (p.startsWith('/painel/crm/')) return paginaLead(env, t, p.split('/').pop(), aviso);
  return visaoGeral(env, t, aviso);
}

// ---------- visão geral ----------
async function visaoGeral(env, t, aviso) {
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
    if (a.D0 && a.variante !== undefined) { const v = (ab[a.variante] ||= { e: 0, a: 0, r: 0 }); v.e++; if (vis) v.a++; if (resp) v.r++; }
    linhas.push({ zap, l, a, conv, vis, resp });
  }
  const ativos = linhas.filter(x => x.a.status !== 'encerrado').sort((x, y) => (y.resp - x.resp) || (y.vis - x.vis));
  const encerrados = linhas.filter(x => x.a.status === 'encerrado');
  const fechados = clientes.filter(c => c.etapa !== 'cancelado');
  const mrr = clientes.filter(c => c.etapa === 'publicado').reduce((s, c) => s + Number(c.mensalidade || 0), 0);

  const pend = [];
  for (const c of fechados) {
    if (c.etapa === 'em_revisao') pend.push(['azul', `Revisar o site final de <b>${esc(c.nome)}</b> e enviar para aprovação`, `#cli-${c.zap}`]);
    if (c.etapa === 'aguardando_pagamento') pend.push(['verde', `<b>${esc(c.nome)}</b> aprovou: confirme quando o pagamento de ${reais(c.implantacao)} cair`, `#cli-${c.zap}`]);
    if (c.etapa === 'publicado' && c.lembreteEnviado) pend.push(['ambar', `Mensalidade de <b>${esc(c.nome)}</b> vence ${soData(c.proximaMensalidade)}`, `#cli-${c.zap}`]);
  }
  for (const x of linhas) {
    const nome = esc(x.l.curto || x.l.nome);
    if (x.conv.ultimaAcao === 'quer_ligacao') pend.push(['ambar', `<b>${nome}</b> pediu uma ligação`, `#lead-${x.zap}`]);
    else if (x.conv.ultimaAcao === 'passar_para_joao' || x.conv.pausadoAte > Date.now()) pend.push(['', `<b>${nome}</b> precisa de você na conversa`, `#lead-${x.zap}`]);
  }
  const hojeIso = new Date().toLocaleDateString('sv-SE', tz);
  const lst = await env.VENDEDOR.list({ prefix: 'crm:' });
  for (const k of lst.keys) {
    const c = await env.VENDEDOR.get(k.name, 'json');
    const z = k.name.slice(4);
    if (c?.proximo && c.proximo <= hojeIso) pend.push(['ambar', `Retornar para <b>${esc(LEADS[z]?.curto || z)}</b> (combinado para ${c.proximo.split('-').reverse().slice(0, 2).join('/')})`, `/painel/crm/${z}?t=${t}`]);
  }

  const sequencia = a => { const idx = a.etapa === 'fim' ? 4 : SEQ.indexOf(a.etapa); return `<div class="seq">${SEQ.map((e, i) => `<span class="${i < idx ? 'ok' : i === idx && a.status === 'aguardando' ? 'prox' : ''}"><i></i>${SEQ_ROT[e]}</span>`).join('')}</div>`; };
  const cartaoLead = ({ zap, l, a, conv, vis, resp }) => `
  <details class="lead" id="lead-${zap}">
    <summary><span class="av ${l.nicho === 'Odontologia' ? 'od' : ''}">${esc(iniciais(l.curto || l.nome))}</span>
      <span class="nm"><b>${esc(l.curto || l.nome)}</b><small>${esc(l.bairro || '')} · ${esc(l.nicho || '')}</small></span>
      <span class="tags">${a.status === 'encerrado' ? `<i class="t">${esc(a.motivo || 'encerrado')}</i>` : resp ? '<i class="t verde">respondeu</i>' : ''}${vis ? `<i class="t azul">${ic('olho', 'mini')} ${vis}</i>` : ''}${conv.pausadoAte > Date.now() ? '<i class="t ambar">IA pausada</i>' : ''}</span>
    </summary>
    <div class="det">${sequencia(a)}
      <p class="meta">${a.status === 'aguardando' ? `Próximo envio: <b>${hora(a.proximoEm)}</b>` : a.status === 'conversando' ? 'Em conversa com o vendedor IA' : 'Sequência encerrada'} · Abertura ${a.variante !== undefined ? 'V' + (a.variante + 1) : '–'}</p>
      <div class="links"><a href="https://wa.me/${zap}" target="_blank">${ic('zap', 'mini')} WhatsApp</a><a href="${esc(l.previa)}" target="_blank">${ic('link', 'mini')} Prévia</a><a href="/painel/crm/${zap}?t=${t}">Ficha no CRM ›</a></div>
      <div class="conv">${conversaHtml(conv) || '<p class="meta">Nenhuma mensagem ainda.</p>'}</div>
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
  const botoes = c => (['em_revisao', 'aguardando_aprovacao', 'aguardando_pagamento', 'publicado'].includes(c.etapa) ? `<a class="btn sec" href="/${c.slug}/final/" target="_blank">${ic('link', 'mini')} Ver site final</a>` : '') + ({
    em_revisao: form(c.zap, 'enviar_aprovacao', 'Enviar ao cliente para aprovar') + form(c.zap, 'voltar_coleta', 'Voltar para coleta', 'sec'),
    aguardando_aprovacao: form(c.zap, 'implantacao_paga', 'Já pagou: publicar', 'sec'),
    aguardando_pagamento: form(c.zap, 'implantacao_paga', 'Implantação paga ✓'),
    publicado: form(c.zap, 'mensalidade_paga', 'Mensalidade paga ✓'),
  }[c.etapa] || '') + botoesIA(c) + (c.etapa !== 'cancelado' ? form(c.zap, 'cancelar', 'Cancelar', 'perigo') : '');
  const cartaoCliente = c => {
    const idx = ENTREGA.findIndex(([e]) => e === c.etapa), m = c.material;
    const chip = (ok, txt) => `<span class="chip ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${txt}</span>`;
    return `<div class="cli" id="cli-${c.zap}">
      <div class="topo"><span class="av ${c.nicho === 'Odontologia' ? 'od' : ''}">${esc(iniciais(c.nome))}</span><div><b>${esc(c.nome)}</b><small>${esc(ETAPAS_CLIENTE[c.etapa])}</small></div><div class="valor"><b>${reais(c.mensalidade)}</b><small>/mês</small></div></div>
      <div class="steps">${ENTREGA.map(([e, r], i) => `<span class="${i < idx ? 'ok' : i === idx ? 'atual' : ''}"><i>${i < idx ? '✓' : i + 1}</i>${r}</span>`).join('')}</div>
      <p class="meta">Plano <b>${c.plano === 'site_ia' ? 'Site + IA' : 'Site'}</b> · Implantação ${reais(c.implantacao)}${c.mesesGratis ? ` · ${c.mesesGratis} mês(es) grátis` : ''}${c.etapa === 'publicado' ? ` · Próxima mensalidade ${soData(c.proximaMensalidade)}` : ''}</p>
      <div class="chips">${chip(m.fotos.length, `${m.fotos.length || ''} foto(s)`)}${chip(m.logo, 'Logo')}${chip(m.servicos.length, `${m.servicos.length || ''} serviço(s)`)}${c.nicho === 'Odontologia' ? chip(m.cro, 'CRO') : ''}${chip(m.dominio, m.dominio ? esc(m.dominio) : 'Domínio')}</div>
      ${c.midias.length ? `<div class="fotos">${c.midias.slice(0, 8).map(x => `<img src="/midia/${x.id}" alt="" loading="lazy">`).join('')}</div>` : ''}
      ${comIA(c) ? `<p class="meta">Atendente IA no WhatsApp: <b>${waEstado[c.zap] === 'open' ? (c.atendente?.ativo ? '🟢 atendendo' : '⏸️ pausada') : waEstado[c.zap] ? '🔴 desconectado' : 'não conectada'}</b></p>` : ''}
      <div class="botoes">${botoes(c)}</div></div>`;
  };

  const funil = [['Receberam', num.enviadas], ['Abriram', num.abriram], ['Responderam', num.responderam], ['Fecharam', fechados.length]];
  const corpo = `
  <div class="estado"><div class="pill"><span class="pulso ${cfg.ativo ? '' : 'off'}"></span>Vendedor ${cfg.ativo ? 'ligado' : 'pausado'}${travaAte ? `<small>· envios começam ${hora(travaAte)}</small>` : cfg.ativo ? '<small>· envia em horário comercial</small>' : ''}</div>
    <form method="post"><button name="acao" value="${cfg.ativo ? 'pausar' : 'ligar'}" class="${cfg.ativo ? 'sec' : ''}">${cfg.ativo ? ic('pausa', 'mini') + ' Pausar tudo' : ic('play', 'mini') + ' Ligar'}</button></form></div>
  <div class="kpis">
    <div class="kpi">${ic('envio')}<b>${num.enviadas}</b><span>receberam</span></div>
    <div class="kpi">${ic('olho')}<b>${num.abriram}</b><span>abriram · ${pct(num.abriram, num.enviadas)}%</span></div>
    <div class="kpi">${ic('balao')}<b>${num.responderam}</b><span>responderam · ${pct(num.responderam, num.enviadas)}%</span></div>
    <div class="kpi">${ic('trofeu')}<b>${fechados.length}</b><span>fecharam</span></div>
    <div class="kpi">${ic('dinheiro')}<b>${reais(mrr)}</b><span>mensalidades/mês</span></div>
  </div>
  <section><div class="sec"><h2>Precisa de você</h2><span class="n">${pend.length}</span></div>
  ${pend.length ? `<div class="pend">${pend.map(([cor, txt, href]) => `<a class="${cor}" href="${href}">${txt}</a>`).join('')}</div>` : '<div class="vazio">Tudo em dia. O vendedor está cuidando das conversas.</div>'}</section>
  <section><div class="sec"><h2>Funil</h2><span class="n">clínicas contatadas</span></div><div class="box funil">
  ${funil.map(([r, v]) => `<div class="l"><span>${r}</span><div class="b"><i style="width:${num.enviadas ? Math.max(pct(v, num.enviadas), v ? 4 : 0) : 0}%"></i></div><span class="v">${v}</span></div>`).join('')}</div></section>
  <section><div class="sec"><h2>Clientes</h2><span class="n">${fechados.length}</span></div>
  ${fechados.length ? fechados.map(cartaoCliente).join('') : '<div class="vazio">Nenhum cliente fechado ainda. Quando o vendedor fechar, ele aparece aqui com as etapas da entrega.</div>'}</section>
  <section><div class="sec"><h2>Conversas em andamento</h2><span class="n">${ativos.length}/${f.meta}</span></div>
  ${ativos.length ? ativos.map(cartaoLead).join('') : '<div class="vazio">Nenhuma conversa em andamento.</div>'}</section>
  <section><div class="sec"><h2>Teste A/B das aberturas</h2></div><div class="box ab">
  ${[0, 1, 2].map(v => { const x = ab[v] || { e: 0, a: 0, r: 0 }; return `<div class="l"><b>V${v + 1}</b><div class="b"><i class="a" style="width:${pct(x.a, x.e)}%"></i><i class="r" style="width:${pct(x.r, x.e)}%"></i></div><small>${x.e} env · ${pct(x.a, x.e)}% abriu · <b>${pct(x.r, x.e)}%</b> resp.</small></div>`; }).join('')}</div></section>
  <section><details class="grupo"><summary><div class="sec" style="width:100%"><h2>Encerrados ›</h2><span class="n">${encerrados.length}</span></div></summary>
  ${encerrados.length ? encerrados.map(cartaoLead).join('') : '<div class="vazio">Nenhum ainda.</div>'}</details></section>
  <section><div class="sec"><h2>Fila</h2><span class="n">${f.fila.length}</span></div>
  <div class="fila">${f.fila.slice(0, 12).map(z => `<span>${esc(LEADS[z]?.curto || z)}</span>`).join('')}${f.fila.length > 12 ? `<span>+${f.fila.length - 12}</span>` : ''}</div></section>`;
  return resposta(pagina({ titulo: 'Visão geral', aba: 'geral', t, corpo, aviso }));
}
