// Página institucional da CognitivaAI (raiz). Gera dist/index.html.
import { writeFileSync } from 'node:fs';
import { zap, ic, FONTES, CSS_BASE, FAVICON, header, footer, REVEAL_JS, SOCIOS } from './marca.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CTA = zap('Olá, João! Vim pelo site da CognitivaAI e gostaria de conversar sobre um projeto.');

const solucoes = [
  ['codigo', 'Software sob medida', 'Sistemas web, portais e aplicações desenhados para o seu processo, e não o contrário. Do levantamento à operação.'],
  ['fluxo', 'Automação de processos com IA', 'Rotinas repetitivas viram fluxos automáticos: leitura de documentos, triagem, cadastros, relatórios e notificações.'],
  ['agente', 'Agentes de IA', 'Assistentes que atendem clientes e cidadãos, respondem servidores e equipes e executam tarefas em sistemas internos, com regras e supervisão humana.'],
  ['dados', 'Integração e dados', 'Conectamos ERPs, sistemas legados, planilhas e APIs para que a informação circule sozinha e vire painel de decisão.'],
  ['tela', 'Portais e atendimento digital', 'Portais do cliente e do cidadão, serviços online e canais de atendimento que funcionam 24h, com foco em clareza e acessibilidade.'],
  ['alvo', 'Consultoria em IA', 'Diagnóstico de onde a IA gera retorno de verdade na sua operação e um plano prático, com prioridades e custos claros.'],
];
const publicos = [
  ['predio', 'Empresas', 'Indústria, serviços, varejo, logística e saúde. Tecnologia para vender mais, atender melhor e operar com menos retrabalho.', [
    'Atendimento e pré-venda com agentes de IA', 'Propostas, contratos e rotinas administrativas automatizadas', 'Integração entre ERP, CRM e planilhas', 'Painéis de gestão em tempo real']],
  ['escudo', 'Setor público', 'Prefeituras, secretarias, autarquias, câmaras e demais órgãos. Serviços mais rápidos para o cidadão e menos papel para o servidor.', [
    'Atendimento ao cidadão 24h em canais digitais', 'Digitalização e tramitação de processos e requerimentos', 'Leitura, triagem e classificação de documentos com IA', 'Integração de sistemas legados e painéis de transparência']],
];
const passos = [
  ['Diagnóstico', 'Entendemos o processo, os dados e onde está o gargalo. Saímos com um escopo claro e mensurável.'],
  ['Protótipo rápido', 'Uma primeira versão funcionando em poucas semanas, para validar com quem usa no dia a dia.'],
  ['Implantação', 'Integração com seus sistemas, segurança, treinamento da equipe e acompanhamento da virada.'],
  ['Evolução contínua', 'Medimos o resultado e melhoramos sempre. A solução cresce junto com a organização.'],
];
const principios = [
  ['alvo', 'Resultado mensurável', 'Cada projeto começa com uma meta clara: horas economizadas, tempo de resposta, custo ou erro evitado.'],
  ['escudo', 'Segurança e LGPD', 'Dados tratados com cuidado, acesso controlado e IA com limites definidos e supervisão humana.'],
  ['camadas', 'Rastreabilidade', 'O que a automação e a IA fazem fica registrado e pode ser revisado. Decisões importantes passam por uma pessoa.'],
  ['ciclo', 'Sem dependência', 'Escopo claro, documentação técnica e transferência de conhecimento. O código e os dados são da sua organização.'],
]

const CAPS = ['Agentes de IA', 'Leitura de documentos', 'WhatsApp e portais', 'Integração com ERP', 'Sistemas legados', 'Painéis de gestão', 'APIs', 'Automação de processos', 'Python', 'Node.js', 'PostgreSQL', 'Nuvem', 'LGPD'];
const destaque = {
  agente: `<div class="mini-chat" aria-hidden="true"><small>exemplo · atendimento ao cidadão</small><span class="q">Qual a situação do meu protocolo 2026/0187?</span><span class="a">Está em análise na Secretaria de Obras desde 28/11. A previsão de resposta é de 5 dias úteis. Quer que eu te avise quando mudar?</span><span class="q">Quero sim</span></div>`,
  fluxo: `<div class="mini-flow" aria-hidden="true"><span>PDF</span><i></i><span>Extração</span><i></i><span>Validação</span><i></i><span class="ok">Sistema</span></div>`,
  dados: `<div class="mini-bars" aria-hidden="true">${[38, 54, 46, 70, 62, 84, 78].map((h, i) => `<i style="height:${h}%;animation-delay:${i * 0.08}s"></i>`).join('')}</div>`,
};
const ordemSol = ['agente', 'fluxo', 'codigo', 'dados', 'tela', 'alvo'];
const sol = ordemSol.map(k => solucoes.find(x => x[0] === k));

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>CognitivaAI · Software e inteligência artificial para empresas e setor público</title>
<meta name="description" content="A CognitivaAI desenvolve software sob medida, automações e agentes de inteligência artificial para empresas e organizações públicas. Recife, PE.">
<meta name="theme-color" content="#0b0e14">
<meta property="og:title" content="CognitivaAI · Software e inteligência artificial para empresas e setor público">
<meta property="og:description" content="Software sob medida, automações e agentes de IA para empresas e organizações públicas.">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${FAVICON}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'CognitivaAI', legalName: 'Cognitiva AI Ltda', taxID: '67.263.239/0001-25', url: 'https://cognitiva.dev.br/', address: { '@type': 'PostalAddress', addressLocality: 'Igarassu', addressRegion: 'PE', addressCountry: 'BR' }, telephone: '+55 81 98435-9787' })}</script>
${FONTES}
<style>${CSS_BASE}
:root{--ink:#0b0e14;--grad:linear-gradient(100deg,#7c9cff 0%,#a78bfa 45%,#5eead4 100%)}
header{background:#0b0e14}
.grad{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.olho{display:inline-flex;align-items:center;gap:10px;padding:7px 14px 7px 10px;border:1px solid rgba(255,255,255,.12);border-radius:999px;background:rgba(255,255,255,.04);font:500 .76rem "JetBrains Mono",monospace;letter-spacing:.05em;color:#c9d3ff;text-transform:uppercase}
.olho i{width:8px;height:8px;border-radius:50%;background:#5eead4;box-shadow:0 0 0 4px rgba(94,234,212,.15)}
.olho.claro{border-color:var(--borda);background:#fff;color:var(--azul)}.olho.claro i{background:var(--azul);box-shadow:0 0 0 4px rgba(47,91,255,.12)}
/* hero */
.hero{position:relative;overflow:hidden;padding:120px 0 96px;background:var(--ink)}
.hero .fundo{position:absolute;inset:0;pointer-events:none}
.hero .fundo:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:64px 64px;-webkit-mask-image:radial-gradient(70% 70% at 60% 30%,#000 30%,transparent 80%);mask-image:radial-gradient(70% 70% at 60% 30%,#000 30%,transparent 80%)}
.orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;animation:flutua 14s ease-in-out infinite alternate}
.orb.a{width:520px;height:520px;background:#2f5bff;top:-180px;right:-80px}
.orb.b{width:380px;height:380px;background:#7c3aed;top:180px;right:300px;opacity:.35;animation-duration:18s}
.orb.c{width:300px;height:300px;background:#14b8a6;bottom:-160px;left:-60px;opacity:.25;animation-duration:20s}
@keyframes flutua{to{transform:translate(-40px,30px) scale(1.08)}}
.hero .wrap{position:relative;display:grid;grid-template-columns:1.12fr .88fr;gap:56px;align-items:center}
.hero h1{font-size:clamp(2.6rem,5vw,4.25rem);line-height:1.02;letter-spacing:-.035em;margin:26px 0 24px}
.hero p.sub{font-size:1.16rem;color:#a8b0bd;max-width:48ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:36px}
.btn{border-radius:12px;box-shadow:0 10px 30px -12px rgba(47,91,255,.7)}
.btn.contorno{box-shadow:none}
.selos{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:40px;color:#8b93a1;font-size:.88rem}
.selos span{display:inline-flex;align-items:center;gap:8px}.selos .mini{color:#5eead4}
.console{position:relative;background:linear-gradient(180deg,rgba(23,28,38,.92),rgba(14,18,26,.92));border:1px solid rgba(255,255,255,.09);border-radius:18px;box-shadow:0 50px 100px -40px rgba(0,0,0,.8),0 0 0 1px rgba(124,156,255,.08) inset;overflow:hidden;font-size:.9rem;backdrop-filter:blur(8px)}
.console:before{content:"";position:absolute;inset:-1px;border-radius:18px;padding:1px;background:linear-gradient(140deg,rgba(124,156,255,.6),transparent 35%,transparent 65%,rgba(94,234,212,.45));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.console .bar{display:flex;align-items:center;gap:7px;padding:13px 16px;border-bottom:1px solid rgba(255,255,255,.07)}
.console .bar i{width:10px;height:10px;border-radius:50%;background:#2a303b}
.console .bar span{margin-left:8px;font:500 .74rem "JetBrains Mono",monospace;color:#7a818c}
.passo-f{display:flex;gap:13px;padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.05);align-items:flex-start;opacity:0}
.console.play .passo-f{animation:entra .5s forwards}
.passo-f .n{width:32px;height:32px;border-radius:9px;background:rgba(124,156,255,.14);color:#a9bbff;display:grid;place-items:center;flex:none}
.passo-f .n .ic{width:16px;height:16px}
.passo-f b{color:#eef1f6;display:block;font-weight:500}
.passo-f small{color:#7a818c;font-size:.8rem}
.passo-f .ok{margin-left:auto;font:500 .7rem "JetBrains Mono",monospace;color:#5eead4;white-space:nowrap}
.console.play .passo-f:nth-child(3){animation-delay:.9s}.console.play .passo-f:nth-child(4){animation-delay:1.8s}.console.play .passo-f:nth-child(5){animation-delay:2.7s}
@keyframes entra{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.console .rod{padding:12px 18px;font:500 .72rem "JetBrains Mono",monospace;color:#7a818c;display:flex;justify-content:space-between}
.console .rod b{color:#5eead4;font-weight:500}
/* faixa */
.faixa{background:var(--ink);border-top:1px solid rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.06);overflow:hidden;padding:18px 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.faixa .trilho{display:flex;gap:44px;width:max-content;animation:corre 38s linear infinite}
.faixa span{font:500 .82rem "JetBrains Mono",monospace;color:#8b93a1;white-space:nowrap;letter-spacing:.04em;display:flex;align-items:center;gap:44px}
.faixa span:after{content:"✦";color:#3b4252}
@keyframes corre{to{transform:translateX(-50%)}}
/* títulos */
.tit{max-width:760px}
.tit h2{font-size:clamp(2.1rem,4.2vw,3.3rem);letter-spacing:-.03em;margin:18px 0 14px}
/* bento */
.bento{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.card{position:relative;background:#fff;border:1px solid var(--borda);border-radius:22px;padding:30px;transition:transform .25s,box-shadow .25s,border-color .25s;overflow:hidden}
.card:hover{transform:translateY(-4px);box-shadow:0 30px 60px -30px rgba(14,17,22,.28);border-color:#d5dbff}
.card .ib{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2f5bff,#7c3aed);box-shadow:0 10px 24px -10px rgba(47,91,255,.7);margin-bottom:22px}
.card h3{font-size:1.24rem;margin-bottom:8px}.card p{color:var(--suave);font-size:.97rem}
.card.grande{grid-column:span 2;display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:center}
.card.faixa-c{grid-column:1/-1;display:flex;align-items:center;gap:28px;background:var(--ink);border-color:transparent;color:#c9ced6}
.card.faixa-c:before{content:"";position:absolute;width:360px;height:360px;border-radius:50%;background:#7c3aed;filter:blur(90px);opacity:.3;right:-80px;top:-160px}
.card.faixa-c>*{position:relative}.card.faixa-c .ib{margin:0;flex:none}.card.faixa-c h3{color:#fff}.card.faixa-c p{color:#a8b0bd;max-width:62ch}
.card.faixa-c .btn{margin-left:auto;white-space:nowrap;flex:none}.card.faixa-c:hover{border-color:transparent}
.mini-chat{background:var(--ink);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:9px;font-size:.86rem}
.mini-chat small{font:500 .68rem "JetBrains Mono",monospace;color:#7a818c;text-transform:uppercase;letter-spacing:.05em}
.mini-chat span{max-width:88%;padding:9px 13px;border-radius:13px;line-height:1.45}
.mini-chat .q{align-self:flex-end;background:#2f5bff;color:#fff;border-bottom-right-radius:4px}
.mini-chat .a{align-self:flex-start;background:#1c2230;color:#dde3ee;border-bottom-left-radius:4px}
.mini-flow{display:flex;align-items:center;gap:6px;margin-top:22px;flex-wrap:wrap}
.mini-flow span{font:500 .72rem "JetBrains Mono",monospace;padding:6px 10px;border-radius:8px;background:var(--azulc);color:var(--azul)}
.mini-flow span.ok{background:#e7f8f3;color:#0f766e}
.mini-flow i{width:14px;height:1px;background:#c7cfe8}
.mini-bars{display:flex;align-items:flex-end;gap:7px;height:70px;margin-top:22px}
.mini-bars i{flex:1;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#7c9cff,#2f5bff);transform-origin:bottom;animation:sobe 1s both}
@keyframes sobe{from{transform:scaleY(.1)}}
/* públicos */
.publicos{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.pub{position:relative;border-radius:24px;padding:40px;overflow:hidden;background:#fff;border:1px solid var(--borda)}
.pub .tag{font:500 .72rem "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--azul)}
.pub h3{font-size:clamp(1.6rem,2.6vw,2.1rem);margin:12px 0 12px;letter-spacing:-.025em}.pub p{color:var(--suave);font-size:1.02rem}
.pub ul{list-style:none;padding:0;display:grid;gap:12px;margin-top:26px;padding-top:26px;border-top:1px solid var(--borda)}
.pub li{display:flex;gap:12px;font-size:.98rem}.pub li .mini{color:var(--azul);margin-top:4px;stroke-width:2.4;flex:none}
.pub.escura{background:var(--ink);border-color:transparent;color:#c9ced6}
.pub.escura:before{content:"";position:absolute;width:420px;height:420px;border-radius:50%;background:#2f5bff;filter:blur(90px);opacity:.35;top:-200px;right:-160px}
.pub.escura>*{position:relative}
.pub.escura h3{color:#fff}.pub.escura p{color:#a8b0bd}.pub.escura .tag{color:#5eead4}
.pub.escura ul{border-color:rgba(255,255,255,.1)}.pub.escura li .mini{color:#5eead4}
.pub .ico{position:absolute;right:34px;top:34px;width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:var(--azulc);color:var(--azul)}
.pub.escura .ico{background:rgba(94,234,212,.12);color:#5eead4}
.nota-pub{display:flex;gap:12px;align-items:center;margin-top:18px;background:#fff;border:1px dashed #cfd6f5;border-radius:14px;padding:16px 20px;color:var(--suave);font-size:.95rem}.nota-pub .mini{color:var(--azul);flex:none}
/* processo */
.como{position:relative;overflow:hidden}
.linha-tempo{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;position:relative;margin-top:10px}
.linha-tempo:before{content:"";position:absolute;top:21px;left:22px;right:22px;height:1px;background:linear-gradient(90deg,#2f5bff,#a78bfa,#5eead4)}
.etapa .no{position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--ink);border:1px solid rgba(124,156,255,.5);color:#c9d3ff;font:500 .82rem "JetBrains Mono",monospace;box-shadow:0 0 0 6px var(--ink),0 0 30px -4px rgba(47,91,255,.7);margin-bottom:26px}
.etapa h3{font-size:1.25rem;margin-bottom:8px}.etapa p{color:#a8b0bd;font-size:.96rem}
/* princípios */
.princ{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.pr{background:#fff;border:1px solid var(--borda);border-radius:20px;padding:28px;position:relative;overflow:hidden}
.pr:after{content:"";position:absolute;left:0;top:0;height:3px;width:100%;background:var(--grad);opacity:.85}
.pr .ic{color:var(--azul);margin-bottom:18px;width:26px;height:26px}.pr h3{font-size:1.12rem;margin-bottom:8px}.pr p{color:var(--suave);font-size:.94rem}
/* cta */
.cta{position:relative;border-radius:30px;padding:72px 56px;overflow:hidden;background:linear-gradient(120deg,#1e3fd9 0%,#4f46e5 50%,#7c3aed 100%);color:#e6e9ff;text-align:center}
.cta:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px);background-size:44px 44px;-webkit-mask-image:radial-gradient(60% 80% at 50% 0%,#000,transparent);mask-image:radial-gradient(60% 80% at 50% 0%,#000,transparent)}
.cta>*{position:relative}
.cta h2{color:#fff;font-size:clamp(2.1rem,4.4vw,3.4rem);letter-spacing:-.03em;margin:18px auto 16px;max-width:18ch}
.cta p{max-width:54ch;margin:0 auto 34px;font-size:1.08rem;color:#dfe3ff}
.cta .btn{background:#fff;color:#1e2a5a;box-shadow:0 14px 30px -12px rgba(0,0,0,.4)}.cta .btn:hover{background:#eef1ff}
.cta .btn.contorno{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.4)}
.cta .olho{border-color:rgba(255,255,255,.25);color:#fff;background:rgba(255,255,255,.08)}
@media (max-width:980px){
  .hero{padding:72px 0 64px}.hero .wrap{grid-template-columns:1fr;gap:44px}
  .bento,.publicos,.princ{grid-template-columns:1fr}.card.faixa-c{flex-direction:column;align-items:flex-start;gap:18px}.card.faixa-c .btn{margin-left:0;width:100%}.card.grande{grid-column:auto;grid-template-columns:1fr}
  .linha-tempo{grid-template-columns:1fr;gap:0}.linha-tempo:before{top:22px;bottom:22px;left:21px;right:auto;width:1px;height:auto;background:linear-gradient(180deg,#2f5bff,#a78bfa,#5eead4)}
  .etapa{display:grid;grid-template-columns:44px 1fr;gap:0 18px;padding-bottom:26px}.etapa .no{margin:0;grid-row:span 2}
  .pub{padding:30px 24px}.pub .ico{display:none}.cta{padding:52px 22px;border-radius:24px}
  .olho{font-size:.64rem;letter-spacing:.02em;padding:6px 12px 6px 9px}.acoes .btn{flex:1 1 100%}.orb.a{width:340px;height:340px}.orb.b{display:none}
}
@media (min-width:981px) and (max-width:1120px){.princ{grid-template-columns:repeat(2,1fr)}}
@media (prefers-reduced-motion:reduce){.orb,.faixa .trilho,.mini-bars i{animation:none}.passo-f{opacity:1}.console.play .passo-f{animation:none}}
</style>
</head>
<body>
${header()}
<main>
<section class="hero escuro"><div class="fundo"><span class="orb a"></span><span class="orb b"></span><span class="orb c"></span></div><div class="wrap">
  <div>
    <span class="olho"><i></i>Software · Automação · Inteligência Artificial</span>
    <h1>Tecnologia que faz a sua organização <span class="grad">operar melhor</span>.</h1>
    <p class="sub">A CognitivaAI desenvolve software sob medida, automações e agentes de inteligência artificial para empresas e órgãos públicos: menos trabalho manual, dados conectados e decisões mais rápidas.</p>
    <div class="acoes">
      <a class="btn" href="${CTA}" target="_blank" rel="noopener">Fale com a gente ${ic('seta', 'mini')}</a>
      <a class="btn contorno" href="#solucoes">Conheça as soluções</a>
    </div>
    <div class="selos"><span>${ic('escudo', 'mini')} LGPD desde o projeto</span><span>${ic('camadas', 'mini')} Auditável</span><span>${ic('codigo', 'mini')} Código e dados seus</span></div>
  </div>
  <div class="console play" id="console" aria-hidden="true">
    <div class="bar"><i></i><i></i><i></i><span>exemplo de fluxo automatizado</span></div>
    <div class="passo-f"><span class="n">${ic('balao')}</span><div><b>Requerimento recebido</b><small>portal · PDF com 12 páginas anexado</small></div><span class="ok">● 0,0s</span></div>
    <div class="passo-f"><span class="n">${ic('agente')}</span><div><b>IA lê e extrai os dados</b><small>tipo de pedido, solicitante, documentos</small></div><span class="ok">✓ 1,8s</span></div>
    <div class="passo-f"><span class="n">${ic('dados')}</span><div><b>Confere no sistema interno</b><small>cadastro e pendências</small></div><span class="ok">✓ 2,6s</span></div>
    <div class="passo-f"><span class="n">${ic('fluxo')}</span><div><b>Processo aberto e encaminhado</b><small>setor responsável notificado, prazo registrado</small></div><span class="ok">✓ 3,1s</span></div>
    <div class="rod"><span>sem intervenção manual</span><span><b>●</b> registrado para auditoria</span></div>
  </div>
</div></section>
<div class="faixa" aria-hidden="true"><div class="trilho">${[...CAPS, ...CAPS].map(c => `<span>${c}</span>`).join('')}</div></div>

<section id="solucoes"><div class="wrap">
  <div class="tit rev"><span class="olho claro"><i></i>Soluções</span><h2>Do diagnóstico ao sistema em produção</h2><p>Projetamos, construímos e mantemos tecnologia que resolve problemas reais da operação.</p></div>
  <div class="bento">${sol.map(([i, t, p], n) => n === 0
    ? `<div class="card grande rev"><div><div class="ib">${ic(i)}</div><h3>${t}</h3><p>${p}</p></div>${destaque.agente}</div>`
    : i === 'alvo' ? `<div class="card faixa-c rev"><div class="ib">${ic(i)}</div><div><h3>Não sabe por onde começar? ${t}</h3><p>${p}</p></div><a class="btn" href="${zap('Olá! Vim pelo site da CognitivaAI e queria um diagnóstico de onde a IA pode ajudar na nossa operação.')}" target="_blank" rel="noopener">Pedir diagnóstico ${ic('seta', 'mini')}</a></div>`
    : `<div class="card rev"><div class="ib">${ic(i)}</div><h3>${t}</h3><p>${p}</p>${destaque[i] || ''}</div>`).join('')}</div>
</div></section>

<section style="padding-top:0" id="publicos"><div class="wrap">
  <div class="tit rev"><span class="olho claro"><i></i>Para quem trabalhamos</span><h2>Empresas e organizações públicas</h2><p>A mesma engenharia, aplicada à realidade de cada operação.</p></div>
  <div class="publicos">${publicos.map(([i, t, p, itens], n) => `<div class="pub rev ${n === 1 ? 'escura' : ''}"><span class="ico">${ic(i)}</span><span class="tag">${n === 0 ? 'Iniciativa privada' : 'Governo e órgãos públicos'}</span><h3>${t}</h3><p>${p}</p><ul>${itens.map(x => `<li>${ic('check', 'mini')}${x}</li>`).join('')}</ul></div>`).join('')}</div>
  <p class="nota-pub rev">${ic('escudo', 'mini')} No setor público, trabalhamos com escopo fechado, documentação técnica e entregas verificáveis, o que facilita a contratação e a prestação de contas.</p>
</div></section>

<section class="escuro como" id="como"><div class="wrap">
  <div class="tit rev"><span class="olho"><i></i>Como trabalhamos</span><h2>Um processo claro, com entregas desde cedo</h2><p>Você acompanha cada etapa e vê a solução funcionando antes do fim do projeto.</p></div>
  <div class="linha-tempo">${passos.map(([t, p], i) => `<div class="etapa rev"><span class="no">0${i + 1}</span><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section><div class="wrap">
  <div class="tit rev"><span class="olho claro"><i></i>Princípios</span><h2>Como pensamos tecnologia</h2></div>
  <div class="princ">${principios.map(([i, t, p]) => `<div class="pr rev">${ic(i)}<h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section style="padding-top:0" id="contato"><div class="wrap">
  <div class="cta rev">
    <span class="olho"><i></i>Contato</span>
    <h2>Vamos conversar sobre o seu desafio</h2>
    <p>Conte o que está travando a operação da sua empresa ou do seu órgão. A gente responde rápido e diz, com franqueza, se e como a tecnologia pode ajudar.</p>
    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn" href="${CTA}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[0].fone} ${ic('seta', 'mini')}</a><a class="btn contorno" href="${zap('Olá! Vim pelo site da CognitivaAI e gostaria de conversar sobre um projeto.', SOCIOS[1].zap)}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[1].fone}</a></div>
  </div>
</div></section>
</main>
${footer()}
${REVEAL_JS}
<script>(function(){var c=document.getElementById('console');if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;setInterval(function(){c.classList.remove('play');void c.offsetWidth;c.classList.add('play')},7000)})();</script>
</body>
</html>`;
writeFileSync(ROOT + 'dist/index.html', html);
console.log('página institucional gerada');
