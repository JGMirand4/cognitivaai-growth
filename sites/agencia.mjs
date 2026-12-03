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

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>CognitivaAI · Software e inteligência artificial para empresas e setor público</title>
<meta name="description" content="A CognitivaAI desenvolve software sob medida, automações e agentes de inteligência artificial para empresas e organizações públicas. Recife, PE.">
<meta name="theme-color" content="#0e1116">
<meta property="og:title" content="CognitivaAI · Software e inteligência artificial para empresas e setor público">
<meta property="og:description" content="Software sob medida, automações e agentes de IA para empresas e organizações públicas.">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${FAVICON}">
${FONTES}
<style>${CSS_BASE}
.hero{padding:110px 0 120px;position:relative;overflow:hidden}
.hero:before{content:"";position:absolute;inset:0;background:radial-gradient(60% 60% at 75% 30%,rgba(47,91,255,.22),transparent 70%)}
.hero .wrap{position:relative;display:grid;grid-template-columns:1.08fr .92fr;gap:56px;align-items:center}
.hero h1{font-size:clamp(2.6rem,5.4vw,4.4rem);margin:20px 0 22px}
.hero h1 span{color:#8fa8ff}
.hero p.sub{font-size:1.15rem;color:#a8aeb8;max-width:46ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:34px}
.console{background:#141922;border:1px solid rgba(255,255,255,.08);border-radius:14px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);overflow:hidden;font-size:.9rem}
.console .bar{display:flex;align-items:center;gap:7px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.07)}
.console .bar i{width:10px;height:10px;border-radius:50%;background:#2a303b}
.console .bar span{margin-left:8px;font:500 .74rem "JetBrains Mono",monospace;color:#7a818c}
.passo-f{display:flex;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.05);align-items:flex-start;opacity:0;animation:entra .5s forwards}
.passo-f .n{width:30px;height:30px;border-radius:8px;background:rgba(47,91,255,.14);color:#8fa8ff;display:grid;place-items:center;flex:none}
.passo-f .n .ic{width:16px;height:16px}
.passo-f b{color:#e8ebf0;display:block;font-weight:500}
.passo-f small{color:#7a818c;font-size:.8rem}
.passo-f .ok{margin-left:auto;font:500 .7rem "JetBrains Mono",monospace;color:#4ade80;white-space:nowrap}
.passo-f:nth-child(2){animation-delay:.3s}.passo-f:nth-child(3){animation-delay:1s}.passo-f:nth-child(4){animation-delay:1.7s}.passo-f:nth-child(5){animation-delay:2.4s}
@keyframes entra{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.passo-f{animation:none;opacity:1}}
.console .rod{padding:10px 16px;font:500 .72rem "JetBrains Mono",monospace;color:#7a818c;background:rgba(255,255,255,.02);display:flex;justify-content:space-between}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--borda);border-left:1px solid var(--borda)}
.cel{padding:34px 30px;border-right:1px solid var(--borda);border-bottom:1px solid var(--borda);background:var(--card);transition:background .2s}
.cel:hover{background:#fbfbfa}
.cel .ib{width:44px;height:44px;border-radius:10px;border:1px solid var(--borda);display:grid;place-items:center;color:var(--azul);margin-bottom:22px}
.cel h3{font-size:1.2rem;margin-bottom:8px}.cel p{color:var(--suave);font-size:.96rem}
.setores{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.setor{background:var(--card);border:1px solid var(--borda);border-radius:14px;padding:26px}
.setor .ic{color:var(--azul);margin-bottom:16px}
.setor h3{font-size:1.08rem;margin-bottom:6px}.setor p{color:var(--suave);font-size:.92rem}
.passos{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(255,255,255,.1)}
.passo{padding:30px 26px 6px 0}
.passo .mono{color:#8fa8ff;display:block;margin-bottom:16px}
.passo h3{font-size:1.25rem;margin-bottom:8px}.passo p{color:#a8aeb8;font-size:.95rem}
.princ{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.pr{display:flex;gap:18px;background:var(--card);border:1px solid var(--borda);border-radius:14px;padding:26px}
.pr .ic{color:var(--azul);margin-top:3px}.pr h3{font-size:1.1rem;margin-bottom:6px}.pr p{color:var(--suave);font-size:.95rem}
.linha{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;background:var(--card);border:1px solid var(--borda);border-radius:18px;padding:44px;box-shadow:var(--sombra)}
.linha h2{font-size:clamp(1.7rem,3vw,2.3rem);margin:12px 0 12px}.linha p{color:var(--suave)}
.linha ul{list-style:none;padding:0;display:grid;gap:10px;margin:20px 0 28px}
.linha li{display:flex;gap:10px;color:var(--texto)}.linha li .mini{color:var(--azul);margin-top:4px}
.linha .vis{background:var(--ink);border-radius:14px;padding:22px;color:#c9ced6;font-size:.9rem;display:flex;flex-direction:column;gap:10px}
.linha .vis span{max-width:85%;padding:9px 13px;border-radius:12px}
.linha .vis .p{align-self:flex-end;background:#2f5bff;color:#fff}.linha .vis .r{align-self:flex-start;background:#1f2530}
.linha .vis small{font:500 .7rem "JetBrains Mono",monospace;color:#7a818c}
.publicos{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.pub{background:var(--card);border:1px solid var(--borda);border-radius:16px;padding:34px;box-shadow:var(--sombra)}
.pub .ib{width:48px;height:48px;border-radius:12px;background:var(--azulc);color:var(--azul);display:grid;place-items:center;margin-bottom:20px}
.pub h3{font-size:1.5rem;margin-bottom:10px}.pub p{color:var(--suave)}
.pub ul{list-style:none;padding:0;display:grid;gap:10px;margin-top:22px;padding-top:22px;border-top:1px solid var(--borda)}
.pub li{display:flex;gap:10px;font-size:.96rem}.pub li .mini{color:var(--azul);margin-top:4px;stroke-width:2.4}
.nota-pub{display:flex;gap:10px;align-items:flex-start;margin-top:18px;color:var(--suave);font-size:.94rem}.nota-pub .mini{color:var(--azul);margin-top:3px}
.contato{text-align:center}
.contato h2{font-size:clamp(2.1rem,4.4vw,3.4rem);margin:16px auto 18px;max-width:18ch}
.contato p{color:#a8aeb8;max-width:52ch;margin:0 auto 34px;font-size:1.08rem}
@media (max-width:900px){
  .hero{padding:64px 0 72px}.hero .wrap,.linha{grid-template-columns:1fr}
  .grid3,.publicos,.passos,.princ{grid-template-columns:1fr}
  .pub{padding:26px 22px}.passo{padding:24px 0 6px}
  .linha{padding:28px 22px}
  .acoes .btn{flex:1 1 100%}
}
@media (min-width:901px) and (max-width:1080px){.grid3{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
${header()}
<main>
<section class="hero escuro grade"><div class="wrap">
  <div>
    <span class="mono" style="color:#8fa8ff">Software · Automação · Inteligência Artificial</span>
    <h1>Tecnologia que faz a sua organização <span>operar melhor</span>.</h1>
    <p class="sub">A CognitivaAI desenvolve software sob medida, automações e agentes de inteligência artificial para empresas e órgãos públicos: menos trabalho manual, dados conectados e decisões mais rápidas, com segurança e rastreabilidade.</p>
    <div class="acoes">
      <a class="btn" href="${CTA}" target="_blank" rel="noopener">Fale com a gente ${ic('seta', 'mini')}</a>
      <a class="btn contorno" href="#solucoes">Conheça as soluções</a>
    </div>
  </div>
  <div class="console" aria-hidden="true">
    <div class="bar"><i></i><i></i><i></i><span>exemplo de fluxo automatizado</span></div>
    <div class="passo-f"><span class="n">${ic('balao')}</span><div><b>Requerimento recebido</b><small>portal · PDF com 12 páginas anexado</small></div><span class="ok">● 0,0s</span></div>
    <div class="passo-f"><span class="n">${ic('agente')}</span><div><b>IA lê e extrai os dados</b><small>tipo de pedido, solicitante, documentos</small></div><span class="ok">✓ 1,8s</span></div>
    <div class="passo-f"><span class="n">${ic('dados')}</span><div><b>Confere no sistema interno</b><small>cadastro e pendências</small></div><span class="ok">✓ 2,6s</span></div>
    <div class="passo-f"><span class="n">${ic('fluxo')}</span><div><b>Processo aberto e encaminhado</b><small>setor responsável notificado, prazo registrado</small></div><span class="ok">✓ 3,1s</span></div>
    <div class="rod"><span>sem intervenção manual</span><span>auditável</span></div>
  </div>
</div></section>

<section id="solucoes"><div class="wrap">
  <div class="tit rev"><span class="mono">Soluções</span><h2>Do diagnóstico ao sistema em produção</h2><p>Projetamos, construímos e mantemos tecnologia que resolve problemas reais da operação.</p></div>
  <div class="grid3">${solucoes.map(([i, t, p]) => `<div class="cel rev"><div class="ib">${ic(i)}</div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section style="padding-top:0" id="publicos"><div class="wrap">
  <div class="tit rev"><span class="mono">Para quem trabalhamos</span><h2>Empresas e organizações públicas</h2><p>A mesma engenharia, aplicada à realidade de cada operação.</p></div>
  <div class="publicos">${publicos.map(([i, t, p, itens]) => `<div class="pub rev"><div class="ib">${ic(i)}</div><h3>${t}</h3><p>${p}</p><ul>${itens.map(x => `<li>${ic('check', 'mini')}${x}</li>`).join('')}</ul></div>`).join('')}</div>
  <p class="nota-pub rev">${ic('escudo', 'mini')} Para o setor público, trabalhamos com escopo fechado, documentação técnica e entregas verificáveis, o que facilita a contratação e a prestação de contas.</p>
</div></section>

<section class="escuro grade" id="como"><div class="wrap">
  <div class="tit rev"><span class="mono" style="color:#8fa8ff">Como trabalhamos</span><h2>Um processo claro, com entregas desde cedo</h2><p>Você acompanha cada etapa e vê a solução funcionando antes do fim do projeto.</p></div>
  <div class="passos">${passos.map(([t, p], i) => `<div class="passo rev"><span class="mono">0${i + 1}</span><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section><div class="wrap">
  <div class="tit rev"><span class="mono">Princípios</span><h2>Como pensamos tecnologia</h2></div>
  <div class="princ">${principios.map(([i, t, p]) => `<div class="pr rev">${ic(i)}<div><h3>${t}</h3><p>${p}</p></div></div>`).join('')}</div>
</div></section>
<section class="escuro grade contato" id="contato"><div class="wrap rev">
  <span class="mono" style="color:#8fa8ff">Contato</span>
  <h2>Vamos conversar sobre o seu desafio</h2>
  <p>Conte o que está travando a operação da sua empresa ou do seu órgão. A gente responde rápido e diz, com franqueza, se e como a tecnologia pode ajudar.</p>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn" href="${CTA}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[0].fone} ${ic('seta', 'mini')}</a><a class="btn contorno" href="${zap('Olá! Vim pelo site da CognitivaAI e gostaria de conversar sobre um projeto.', SOCIOS[1].zap)}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[1].fone}</a></div>
</div></section>
</main>
${footer()}
${REVEAL_JS}
</body>
</html>`;
writeFileSync(ROOT + 'dist/index.html', html);
console.log('página institucional gerada');
