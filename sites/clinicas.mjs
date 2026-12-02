// Página da Linha Clínicas (/clinicas/), na identidade da CognitivaIA.
import { writeFileSync, mkdirSync } from 'node:fs';
import { zap, ic, SOCIOS, FONTES, CSS_BASE, FAVICON, header, footer, REVEAL_JS } from './marca.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const MSG = 'Olá! Vi a Linha Clínicas da CognitivaIA e quero uma prévia grátis do site da minha clínica.';
const CTA = zap(MSG);
const CTA_PLANO = p => zap(`Olá! Vi a Linha Clínicas da CognitivaIA e tenho interesse no plano ${p}.`);

const planos = [
  { nome: 'Site', preco: '69', impl: 'R$ 397 de implantação (ou 3x)', top: false, itens: ['Site profissional feito para celular', 'Domínio próprio (.com.br) no seu nome', 'Avaliações do Google, mapa e horários', 'Botão direto para o seu WhatsApp', 'Otimizado para buscas na sua região', 'Hospedagem e pequenas alterações mensais'] },
  { nome: 'Site + Assistente IA', preco: '197', impl: 'R$ 697 de implantação', top: true, itens: ['Tudo do plano Site', 'Assistente de IA respondendo 24h', 'Atendimento no site e no WhatsApp', 'Respostas com as informações reais da clínica', 'Encaminha o paciente para agendar', 'Nunca informa preço nem dá diagnóstico'] },
  { nome: 'Agendamento', preco: '149', impl: 'adicional · R$ 497 de implantação', top: false, itens: ['Agenda online integrada', 'Lembretes automáticos de consulta', 'Menos faltas e remarcações', 'Funciona junto com qualquer plano'] },
];
const faq = [
  ['Preciso pagar alguma coisa antes?', 'Não. Montamos uma prévia do seu site sem custo. Você só paga a implantação depois de aprovar a versão final.'],
  ['O domínio fica no meu nome?', 'Sim. O domínio (ex.: suaclinica.com.br) é registrado no seu CPF ou CNPJ e é seu.'],
  ['Tem fidelidade?', 'Não. Você pode cancelar a mensalidade quando quiser.'],
  ['Em quanto tempo fica pronto?', 'Em até 3 dias úteis depois de recebermos logo, fotos e a lista de serviços. Tudo pelo WhatsApp.'],
  ['Já tenho Instagram. Preciso de site?', 'Muitos pacientes procuram no Google ("dentista em Boa Viagem"). O site aparece nessa busca, passa credibilidade e leva o paciente para o seu WhatsApp e Instagram.'],
  ['O que a assistente de IA faz?', 'Responde na hora, 24h por dia, dúvidas sobre horários, endereço e serviços, e encaminha a pessoa para agendar. Não informa preços nem dá diagnósticos.'],
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Linha Clínicas · CognitivaIA</title>
<meta name="description" content="Site profissional e assistente de IA que atende seus pacientes 24h. Prévia grátis: você só paga depois de aprovar. CognitivaIA, Recife.">
<meta name="theme-color" content="#881337">
<meta property="og:title" content="Linha Clínicas · CognitivaIA">
<meta property="og:description" content="Seu consultório encontrado no Google e atendendo 24h. Prévia grátis.">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${FAVICON}">
${FONTES}
<style>${CSS_BASE}
.hero{padding:80px 0 72px;border-bottom:1px solid var(--linha)}
.hero .wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:56px;align-items:center}
.hero h1{font-size:clamp(2.6rem,5.6vw,4.6rem);line-height:1;letter-spacing:-.03em;margin:28px 0 22px}
.hero p.sub{color:var(--suave);font-size:1.12rem;max-width:46ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:34px}
.garantias{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:28px;font-size:.9rem;color:var(--suave)}
.garantias span{display:inline-flex;align-items:center;gap:8px}.garantias .mini{color:var(--vinho);stroke-width:2.2}
.palco{display:flex;flex-direction:column;align-items:center}
.celular{width:290px;height:590px;border-radius:42px;background:var(--preto);padding:11px;box-shadow:0 50px 90px -40px rgba(0,0,0,.45);position:relative}
.celular:before{content:"";position:absolute;top:19px;left:50%;transform:translateX(-50%);width:88px;height:23px;border-radius:99px;background:var(--preto);z-index:2}
.tela{width:100%;height:100%;border-radius:32px;overflow:hidden;background:#fff;position:relative}
.tela iframe{width:390px;height:790px;border:0;transform:scale(.687);transform-origin:0 0;position:absolute;inset:0}
.dica{font:500 .66rem "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fraco);margin-top:20px}
.faixa{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid var(--linha)}
.faixa>div{padding:26px 28px;border-left:1px solid var(--linha);display:flex;gap:14px;align-items:center}
.faixa>div:first-child{border-left:0}
.faixa .ic{color:var(--vinho)}
.faixa b{display:block;font:500 1.15rem "Source Serif 4",serif;color:var(--preto)}.faixa span{font-size:.84rem;color:var(--suave)}
.dores{display:grid;grid-template-columns:repeat(3,1fr);gap:56px}
.dor .n{font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.2em;color:var(--fraco);padding-bottom:16px;border-bottom:1px solid var(--linha);display:block}
.dor h3{font-size:1.7rem;margin:20px 0 10px}.dor p{color:var(--suave)}
.passos{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--preto)}
.passos div{padding:28px 28px 0 0}
.passos .n{font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.2em;color:var(--vinho)}
.passos h3{font-size:1.6rem;margin:14px 0 10px}.passos p{color:var(--suave)}
.planos{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--linha)}
.plano{padding:40px 32px;display:flex;flex-direction:column;border-left:1px solid var(--linha);position:relative}
.plano:first-child{border-left:0}
.plano.top{background:var(--vinho);color:#fff;border-color:var(--vinho)}
.plano.top h3{color:#fff}.plano.top .impl,.plano.top li{color:rgba(255,255,255,.85)}.plano.top .preco{color:rgba(255,255,255,.8)}.plano.top .preco b{color:#fff}
.plano .rec{font:500 .66rem "JetBrains Mono",monospace;letter-spacing:.18em;text-transform:uppercase;color:#ffd9e3;margin-bottom:10px}
.plano h3{font-size:1.7rem}
.preco{margin:20px 0 2px;color:var(--suave)}.preco b{font:500 3.2rem "Source Serif 4",serif;letter-spacing:-.03em;color:var(--preto)}
.impl{color:var(--suave);font-size:.86rem;margin-bottom:26px}
.plano ul{list-style:none;padding:0;display:grid;gap:12px;margin-bottom:32px;flex:1}
.plano li{display:flex;gap:12px;font-size:.94rem}.plano li:before{content:"";width:12px;height:1px;background:var(--vinho);margin-top:12px;flex:none}
.plano.top li:before{background:#ffd9e3}
.plano .btn{width:100%}
.obs{color:var(--suave);font-size:.88rem;margin-top:22px}
.ia{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.ia h2{font-size:clamp(2.1rem,4vw,3.2rem);margin:22px 0 16px}
.ia p{color:var(--suave)}
.ia ul{list-style:none;padding:0;margin:24px 0 32px;display:grid;gap:12px}
.ia li{display:flex;gap:12px}.ia li:before{content:"";width:12px;height:1px;background:var(--vinho);margin-top:12px;flex:none}
.chat{background:var(--off);border:1px solid var(--linha);padding:24px;display:flex;flex-direction:column;gap:10px;font-size:.93rem}
.chat small{font:500 .66rem "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fraco)}
.chat span{max-width:84%;padding:10px 14px;border-radius:2px;opacity:0;animation:surge .5s forwards}
.chat .p{align-self:flex-end;background:var(--vinho);color:#fff}.chat .r{align-self:flex-start;background:#fff;border:1px solid var(--linha)}
.chat span:nth-of-type(1){animation-delay:.2s}.chat span:nth-of-type(2){animation-delay:1.1s}.chat span:nth-of-type(3){animation-delay:2s}.chat span:nth-of-type(4){animation-delay:2.9s}
@keyframes surge{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.chat span{animation:none;opacity:1}}
.faq{border-top:1px solid var(--preto)}
details{border-bottom:1px solid var(--linha);padding:22px 0}
summary{cursor:pointer;font:500 1.25rem "Source Serif 4",serif;color:var(--preto);list-style:none;display:flex;justify-content:space-between;gap:16px}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";color:var(--vinho);font:400 1.5rem Manrope,sans-serif;line-height:1;transition:transform .2s}
details[open] summary:after{transform:rotate(45deg)}
details p{color:var(--suave);margin-top:10px;max-width:70ch}
.cta{display:grid;grid-template-columns:7fr 4fr;gap:56px;align-items:center}
.cta h2{font-size:clamp(2.4rem,5.4vw,4.2rem);line-height:1;margin-top:22px}
.cta p{color:rgba(255,255,255,.85);margin-top:20px;max-width:52ch}
.socios{display:grid;gap:12px;border-left:1px solid rgba(255,255,255,.25);padding-left:40px}
.socios a{display:flex;align-items:center;gap:12px;color:#fff;text-decoration:none}
@media (max-width:900px){
  .hero{padding:48px 0 56px}.hero .wrap,.ia,.cta{grid-template-columns:1fr;gap:40px}
  .celular{width:262px;height:534px}.tela iframe{transform:scale(.618)}
  .faixa{grid-template-columns:1fr 1fr}.faixa>div{padding:18px;border-left:0;border-top:1px solid var(--linha);flex-direction:column;align-items:flex-start;gap:8px}
  .dores,.passos,.planos{grid-template-columns:1fr;gap:28px}.planos{gap:0}.plano{border-left:0;border-top:1px solid var(--linha)}
  .socios{border-left:0;padding-left:0}.acoes .btn{flex:1 1 100%}
}
</style>
</head>
<body>
${header()}
<main>
<section class="hero"><div class="wrap">
  <div class="rev">
    <span class="eyebrow">CognitivaIA · Linha Clínicas</span>
    <h1>Seu consultório encontrado no Google e <em>atendendo 24h</em>.</h1>
    <p class="sub">Site profissional e uma assistente de IA que responde seus pacientes na hora, até de madrugada, e encaminha todo mundo para agendar no seu WhatsApp.</p>
    <div class="acoes">
      <a class="btn" href="${CTA}" target="_blank" rel="noopener">Quero uma prévia grátis ${ic('seta', 'mini')}</a>
      <a class="btn contorno" href="/exemplo/" target="_blank" rel="noopener">Ver site de exemplo</a>
    </div>
    <div class="garantias"><span>${ic('check', 'mini')} Prévia grátis</span><span>${ic('check', 'mini')} Só paga depois de aprovar</span><span>${ic('check', 'mini')} Sem fidelidade</span></div>
  </div>
  <div class="palco rev">
    <div class="celular"><div class="tela"><iframe src="/exemplo/" title="Site de exemplo" loading="lazy"></iframe></div></div>
    <p class="dica">Site de exemplo · toque e teste o chat</p>
  </div>
</div></section>
<div class="wrap faixa">
  <div>${ic('relogio')}<div><b>Pronto em 3 dias</b><span>depois do material</span></div></div>
  <div>${ic('agente')}<div><b>IA 24 horas</b><span>responde na hora</span></div></div>
  <div>${ic('pin')}<div><b>Empresa de Recife</b><span>atendimento local</span></div></div>
  <div>${ic('escudo')}<div><b>Domínio seu</b><span>no seu CPF ou CNPJ</span></div></div>
</div>

<section><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">O problema</span><h2>Bons profissionais perdem pacientes <em>todos os dias</em>.</h2></div><p>Não por falta de qualidade, mas porque não aparecem ou não respondem a tempo.</p></div>
  <div class="dores">
    <div class="dor rev"><span class="n">01</span><h3>Não aparecem no Google</h3><p>Quem procura "dentista perto de mim" encontra quem tem site. Só Instagram não basta.</p></div>
    <div class="dor rev"><span class="n">02</span><h3>Demoram a responder</h3><p>À noite e no fim de semana as mensagens acumulam, e o paciente marca com quem respondeu primeiro.</p></div>
    <div class="dor rev"><span class="n">03</span><h3>Passam pouca confiança</h3><p>Sem site, horários e avaliações à mostra, fica difícil para quem não conhece escolher você.</p></div>
  </div>
</div></section>

<section style="padding-top:0"><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Como funciona</span><h2>Você vê o site pronto antes de pagar.</h2></div><p>Sem risco, sem contrato longo e sem complicação técnica. Tudo pelo WhatsApp.</p></div>
  <div class="passos">
    <div class="rev"><span class="n">01</span><h3>Montamos uma prévia</h3><p>Com o nome, endereço, horários e avaliações da sua clínica. Sem custo.</p></div>
    <div class="rev"><span class="n">02</span><h3>Você envia o material</h3><p>Logo, fotos e serviços pelo WhatsApp. Em até 3 dias úteis está pronto.</p></div>
    <div class="rev"><span class="n">03</span><h3>Aprovou, fica no ar</h3><p>No seu domínio e no seu nome. Você só paga depois de aprovar.</p></div>
  </div>
</div></section>

<section id="planos" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Planos</span><h2>Comece pelo site. Adicione a IA quando quiser.</h2></div><p>Condições de lançamento para as primeiras clínicas.</p></div>
  <div class="planos rev">${planos.map(p => `<div class="plano ${p.top ? 'top' : ''}">${p.top ? '<span class="rec">Recomendado</span>' : ''}
    <h3>${p.nome}</h3><p class="preco">${p.nome === 'Agendamento' ? '+ ' : ''}<b>R$ ${p.preco}</b>/mês</p><p class="impl">${p.impl}</p>
    <ul>${p.itens.map(i => `<li>${i}</li>`).join('')}</ul>
    <a class="btn ${p.top ? 'branco' : 'contorno'}" href="${CTA_PLANO(p.nome)}" target="_blank" rel="noopener">Quero este plano</a></div>`).join('')}</div>
  <p class="obs">Domínio (cerca de R$ 40 por ano) registrado no seu nome. Sem fidelidade.</p>
</div></section>

<section style="background:var(--off);border-block:1px solid var(--linha)"><div class="wrap ia">
  <div class="rev">
    <span class="eyebrow">Assistente de IA</span>
    <h2>Paciente que espera resposta vai para o <em>concorrente</em>.</h2>
    <p>A assistente conhece a sua clínica e responde em segundos, a qualquer hora.</p>
    <ul><li>Horários, endereço, serviços e como agendar</li><li>No site e no seu WhatsApp</li><li>Nunca inventa preço nem dá diagnóstico</li><li>Chama a sua equipe quando precisa de um humano</li></ul>
    <a class="btn" href="/exemplo/" target="_blank" rel="noopener">Testar a assistente</a>
  </div>
  <div class="chat rev" aria-hidden="true">
    <small>Assistente da clínica · 23:41</small>
    <span class="p">Oi, vocês atendem sábado?</span>
    <span class="r">Atendemos sim, sábado das 8h às 12h. Quer que eu te ajude a marcar um horário?</span>
    <span class="p">Quero, de manhã</span>
    <span class="r">Perfeito! Toque aqui que eu te levo para o WhatsApp da clínica para confirmar.</span>
  </div>
</div></section>

<section><div class="wrap">
  <div class="tit rev"><div><span class="eyebrow">Dúvidas</span><h2>Perguntas frequentes.</h2></div></div>
  <div class="faq rev">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section class="vinho-sec"><div class="wrap cta">
  <div class="rev">
    <span class="eyebrow">Prévia grátis</span>
    <h2>Quer ver como ficaria o site da sua <em>clínica</em>?</h2>
    <p>Mande o nome da clínica e a gente prepara uma prévia sem custo.</p>
    <div class="acoes"><a class="btn branco" href="${CTA}" target="_blank" rel="noopener">Pedir minha prévia ${ic('seta', 'mini')}</a></div>
  </div>
  <div class="socios rev">${SOCIOS.map(s => `<a href="${zap(MSG, s.zap)}" target="_blank" rel="noopener">${ic('zap')} WhatsApp ${s.fone}</a>`).join('')}</div>
</div></section>
</main>
${footer()}
${REVEAL_JS}
</body>
</html>`;
mkdirSync(ROOT + 'dist/clinicas', { recursive: true });
writeFileSync(ROOT + 'dist/clinicas/index.html', html);
console.log('página Linha Clínicas gerada');
