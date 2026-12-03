// Página institucional da CognitivaIA (raiz). Conteúdo baseado no site oficial, sem dados fictícios. Gera dist/index.html.
import { writeFileSync } from 'node:fs';
import { zap, ic, LOGO, SOCIOS, FONTES, CSS_BASE, FAVICON, header, footer, REVEAL_JS } from './marca.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const MSG = 'Olá! Vim pelo site da CognitivaIA e gostaria de agendar um diagnóstico.';

const dores = [
  ['Trabalho manual', 'Times seniores gastam semanas em tarefas de baixo valor: conferência, transcrição, reconciliação. O custo real não está na hora-homem; está na decisão que não foi tomada.'],
  ['Dados isolados', 'A informação existe, mas mora em sistemas que não conversam. Relatórios chegam tarde demais para servir de base à decisão executiva.'],
  ['Ciclo lento', 'Mercados aceleram; o ciclo interno de aprovação não. Iniciativas de IA morrem na governança antes de tocar a operação.'],
];
const disciplinas = [
  ['fluxo', 'Automação de Processos', 'Processos administrativos ponta a ponta: desenhados, instrumentados e operados.', 'Mapeamos o fluxo, identificamos o ponto de inflexão entre julgamento humano e decisão automatizada, e implantamos no seu próprio ambiente. Sem caixa-preta.', ['Conciliação fiscal e contábil', 'Onboarding de fornecedores', 'Roteamento de tickets críticos']],
  ['doc', 'Documentos Complexos', 'Extração estruturada de contratos, laudos, faturas e formulários longos.', 'Pipeline auditável que combina visão, linguagem e regras de negócio. Cada campo extraído carrega origem, confiança e trilha para revisão humana quando relevante.', ['Contratos jurídicos extensos', 'Documentação técnica regulatória', 'Faturas e notas em volume']],
  ['agente', 'Agentes Autônomos', 'Agentes com perímetro, política e responsabilidade definidos.', 'Construímos o agente, sua política operacional e o painel de supervisão. O time interno mantém o controle; o agente faz o trabalho repetitivo de alta densidade cognitiva.', ['Triagem comercial qualificada', 'Atendimento no WhatsApp', 'Suporte interno e operações']],
  ['codigo', 'Software sob Medida', 'Sistemas, integrações e painéis construídos para o seu processo.', 'Quando a solução exige mais que automação, desenvolvemos o software: APIs, integrações entre ERPs e CRMs, portais e painéis de decisão.', ['Integração entre sistemas', 'Portais e aplicações web', 'Painéis executivos']],
];
const metodo = [
  ['Diagnóstico', 'Quatorze dias para mapear o processo, qualificar o dado disponível e dimensionar o ganho realista.'],
  ['Desenho', 'Definição de SLA, política operacional, métricas de sucesso e protocolo de fallback humano.'],
  ['Implantação', 'Engenharia no ambiente do cliente. Sem dependência opaca de plataformas de terceiros.'],
  ['Operação', 'Plantão técnico, revisão periódica com a diretoria e melhoria contínua documentada.'],
];
const principios = [
  ['Auditável', 'Cada decisão automatizada deixa rastro: o que foi feito, com qual dado e por quê.'],
  ['Mensurável', 'Todo projeto nasce com métricas de sucesso definidas antes da primeira linha de código.'],
  ['Reversível', 'Quando aplicável, a operação pode voltar ao fluxo humano sem ruptura.'],
  ['Seu', 'A empresa cliente entende, opera e é dona do que foi construído.'],
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>CognitivaIA · Inteligência Artificial com rigor corporativo</title>
<meta name="description" content="Engenharia de IA para empresas: automação de processos, documentos complexos, agentes autônomos e software sob medida. Recife, PE.">
<meta name="theme-color" content="#881337">
<meta property="og:title" content="CognitivaIA · Inteligência Artificial com rigor corporativo">
<meta property="og:description" content="Não vendemos mágica. Construímos engenharia de processos com IA: auditável, mensurável e operada pelo seu time.">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${FAVICON}">
${FONTES}
<style>${CSS_BASE}
.hero{padding:96px 0 104px;border-bottom:1px solid var(--linha)}
.hero h1{font-size:clamp(3rem,8vw,6.6rem);line-height:.98;letter-spacing:-.035em;margin-top:34px;max-width:14ch}
.hero .grid{display:grid;grid-template-columns:6fr 5fr;gap:56px;margin-top:64px;align-items:start}
.hero p.sub{font-size:1.15rem;color:var(--suave);max-width:52ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:36px}
.posic{border-left:1px solid var(--linha);padding-left:40px}
.posic blockquote{font:400 1.45rem/1.42 "Source Serif 4",serif;color:var(--preto);margin-top:16px}
.posic .fatos{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:36px;padding-top:24px;border-top:1px solid var(--linha)}
.posic .fatos b{display:block;font:500 2.6rem/1 "Source Serif 4",serif;color:var(--vinho)}
.posic .fatos span{font:500 .66rem "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--fraco);display:block;margin-top:8px}
.dores{display:grid;grid-template-columns:repeat(3,1fr);gap:56px}
.dor .n{font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.2em;color:var(--fraco);display:flex;justify-content:space-between;padding-bottom:16px;border-bottom:1px solid var(--linha)}
.dor h3{font-size:1.75rem;margin:20px 0 12px}.dor p{color:var(--suave);font-size:.97rem}
.disc{border-top:1px solid var(--linha)}
.d{display:grid;grid-template-columns:2fr 6fr 4fr;gap:40px;padding:52px 0;border-bottom:1px solid var(--linha)}
.d .num{font:500 3.4rem/1 "Source Serif 4",serif;color:var(--preto)}
.d .ib{width:42px;height:42px;border:1px solid var(--linha);display:grid;place-items:center;color:var(--vinho);border-radius:2px;margin-top:22px}
.d h3{font-size:clamp(1.7rem,2.6vw,2.2rem)}
.d .lead{font-size:1.12rem;color:var(--texto);margin-top:12px}
.d .det{color:var(--suave);margin-top:16px;font-size:.97rem;max-width:58ch}
.d ul{list-style:none;padding:0 0 0 32px;border-left:1px solid var(--linha);display:grid;gap:14px;align-content:start}
.d li{display:flex;gap:12px;font-size:.95rem;color:var(--texto)}
.d li:before{content:"";width:12px;height:1px;background:var(--vinho);margin-top:12px;flex:none}
.d ul .eyebrow{color:var(--fraco);margin-bottom:6px}.d ul .eyebrow:before{display:none}
.met{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--preto)}
.met div{padding:28px 28px 0 0}
.met .n{font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.2em;color:var(--vinho)}
.met h3{font-size:1.6rem;margin:14px 0 10px}.met p{color:var(--suave);font-size:.95rem}
.eng{display:grid;grid-template-columns:5fr 6fr;gap:64px}
.eng h2{font-size:clamp(2.3rem,4.6vw,3.6rem);margin-top:22px}
.eng p.intro{color:var(--suave);font-size:1.05rem}
.princ{display:grid;grid-template-columns:1fr 1fr;gap:36px 32px;margin-top:40px}
.princ div{padding-top:18px;border-top:1px solid #d4d4d4}
.princ h3{font-size:1.35rem;margin-bottom:6px}.princ p{color:var(--suave);font-size:.94rem}
.clin{display:grid;grid-template-columns:6fr 5fr;gap:48px;align-items:center;border:1px solid var(--linha);padding:56px}
.clin h2{font-size:clamp(2rem,3.6vw,2.9rem);margin:20px 0 14px}.clin p{color:var(--suave)}
.clin ul{list-style:none;padding:0;margin:24px 0 32px;display:grid;gap:10px}
.clin li{display:flex;gap:12px}.clin li:before{content:"";width:12px;height:1px;background:var(--vinho);margin-top:12px;flex:none}
.chat{background:var(--off);border:1px solid var(--linha);padding:24px;display:flex;flex-direction:column;gap:10px;font-size:.92rem}
.chat small{font:500 .66rem "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fraco)}
.chat span{max-width:84%;padding:10px 14px;border-radius:2px}
.chat .p{align-self:flex-end;background:var(--vinho);color:#fff}.chat .r{align-self:flex-start;background:#fff;border:1px solid var(--linha)}
.cta{display:grid;grid-template-columns:7fr 4fr;gap:56px;align-items:center}
.cta h2{font-size:clamp(2.6rem,6vw,4.8rem);line-height:1;margin-top:24px}
.cta p{color:rgba(255,255,255,.85);margin-top:24px;max-width:56ch;font-size:1.04rem}
.cta .acoes{margin-top:36px}
.comp{border-left:1px solid rgba(255,255,255,.25);padding-left:40px}
.comp ul{list-style:none;padding:0;margin-top:18px;display:grid;gap:16px;font:400 1.2rem/1.35 "Source Serif 4",serif}
.comp li span{display:block;font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.18em;color:rgba(255,255,255,.6);margin-bottom:2px}
.socios{display:grid;gap:10px;margin-top:28px}
.socios a{display:flex;align-items:center;gap:12px;color:#fff;text-decoration:none;font-size:.95rem}
.socios a .ic{opacity:.8}
@media (max-width:900px){
  .hero{padding:56px 0 64px}.hero .grid,.eng,.clin,.cta{grid-template-columns:1fr;gap:40px}
  .posic,.comp{border-left:0;padding-left:0;border-top:1px solid var(--linha);padding-top:32px}.comp{border-top-color:rgba(255,255,255,.25)}
  .dores,.met{grid-template-columns:1fr;gap:36px}.met div{padding-right:0}
  .d{grid-template-columns:1fr;gap:18px;padding:40px 0}.d ul{padding-left:0;border-left:0}
  .princ{grid-template-columns:1fr}.clin{padding:28px 22px}
  .acoes .btn{flex:1 1 100%}
}
</style>
</head>
<body>
${header()}
<main>
<section class="hero"><div class="wrap">
  <span class="eyebrow rev">Engenharia de IA · B2B</span>
  <h1 class="rev">Inteligência Artificial com <em>rigor corporativo</em>.</h1>
  <div class="grid">
    <div class="rev">
      <p class="sub">Não vendemos mágica. Construímos engenharia de processos: agentes autônomos, extração de dados, automação operacional e software sob medida, tudo auditável e operado pelo seu time.</p>
      <div class="acoes">
        <a class="btn" href="#contato">Agendar diagnóstico ${ic('seta', 'mini')}</a>
        <a class="btn contorno" href="#solucoes">Conhecer soluções</a>
      </div>
    </div>
    <div class="posic rev">
      <span class="eyebrow">Posicionamento</span>
      <blockquote>A maturidade da IA empresarial não está no modelo escolhido, mas na disciplina com que ele se integra ao processo, ao dado e à decisão.</blockquote>
      <div class="fatos"><div><b>14 dias</b><span>de diagnóstico técnico</span></div><div><b>0</b><span>caixa-preta: tudo auditável</span></div></div>
    </div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Padrão observado</span><h2>O que trava sua operação raramente é o <em>modelo</em>.</h2></div><p>Na maioria dos casos, o problema antecede a tecnologia. É processo, é dado, é decisão. A IA entra depois, e entra bem.</p></div>
  <div class="dores">${dores.map(([t, p], i) => `<div class="dor rev"><div class="n"><span>0${i + 1}</span><span>${t}</span></div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section id="solucoes" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Soluções</span><h2>Quatro disciplinas. Um padrão de entrega.</h2></div><p>Cada linha de serviço segue o mesmo método de engenharia, com métricas definidas e governança documentada.</p></div>
  <div class="disc">${disciplinas.map(([i, t, lead, det, apps], k) => `<div class="d rev">
    <div><span class="num">0${k + 1}</span><div class="ib">${ic(i)}</div></div>
    <div><h3>${t}</h3><p class="lead">${lead}</p><p class="det">${det}</p></div>
    <ul><li class="eyebrow" style="display:block">Aplicações</li>${apps.map(a => `<li>${a}</li>`).join('')}</ul>
  </div>`).join('')}</div>
</div></section>

<section id="metodo" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Método</span><h2>Do diagnóstico à operação.</h2></div><p>Sem proposta comercial antes do diagnóstico. Você sabe o que vai ser feito, como será medido e quem opera.</p></div>
  <div class="met">${metodo.map(([t, p], i) => `<div class="rev"><span class="n">0${i + 1}</span><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
</div></section>

<section style="background:var(--off);border-block:1px solid var(--linha)"><div class="wrap eng">
  <div class="rev"><span class="eyebrow">Princípio</span><h2>Engenharia, não <em>demonstração</em>.</h2></div>
  <div class="rev">
    <p class="intro">Tratamos cada projeto como infraestrutura crítica desde o primeiro dia. O que entregamos é auditável, mensurável e, quando aplicável, reversível.</p>
    <div class="princ">${principios.map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join('')}</div>
  </div>
</div></section>

<section><div class="wrap"><div class="clin rev">
  <div>
    <span class="eyebrow">Linha Clínicas</span>
    <h2>Presença digital e atendimento com IA para clínicas.</h2>
    <p>Uma solução pronta para clínicas e consultórios, construída sobre a nossa engenharia de agentes.</p>
    <ul><li>Site profissional no domínio da clínica</li><li>Assistente de IA que responde pacientes 24h</li><li>Pedidos de agendamento anotados e repassados à equipe</li></ul>
    <a class="btn contorno" href="/clinicas/">Conhecer a Linha Clínicas ${ic('seta', 'mini')}</a>
  </div>
  <div class="chat" aria-hidden="true">
    <small>Assistente da clínica · 23:41</small>
    <span class="p">Vocês atendem sábado?</span>
    <span class="r">Atendemos sim, das 8h às 12h. Quer que eu te ajude a marcar um horário?</span>
    <span class="p">Quero, de manhã</span>
  </div>
</div></div></section>

<section class="vinho-sec" id="contato"><div class="wrap cta">
  <div class="rev">
    <span class="eyebrow">Diagnóstico</span>
    <h2>Traga o processo. Saímos com um <em>plano técnico</em>.</h2>
    <p>Uma conversa com a nossa direção técnica: você descreve o gargalo e nós devolvemos uma leitura de viabilidade, complexidade e risco, por escrito.</p>
    <div class="acoes">
      <a class="btn branco" href="${zap(MSG, SOCIOS[0].zap)}" target="_blank" rel="noopener">Agendar conversa ${ic('seta', 'mini')}</a>
      <a class="btn linha-branca" href="#solucoes">Revisitar soluções</a>
    </div>
    <div class="socios">${SOCIOS.map(s => `<a href="${zap(MSG, s.zap)}" target="_blank" rel="noopener">${ic('zap')} WhatsApp ${s.fone}</a>`).join('')}</div>
  </div>
  <div class="comp rev">
    <span class="eyebrow">Compromisso</span>
    <ul>
      <li><span>01</span>Sem proposta comercial sem diagnóstico.</li>
      <li><span>02</span>Sem cobrança pela conversa inicial.</li>
      <li><span>03</span>Sem promessa que a engenharia não sustente.</li>
    </ul>
  </div>
</div></section>
</main>
${footer()}
${REVEAL_JS}
</body>
</html>`;
writeFileSync(ROOT + 'dist/index.html', html);
console.log('página institucional gerada');
