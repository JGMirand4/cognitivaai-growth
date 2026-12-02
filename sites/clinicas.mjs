// Página da Linha Clínicas (/clinicas/), na identidade da CognitivaAI.
import { writeFileSync, mkdirSync } from 'node:fs';
import { zap, ic, FONTES, CSS_BASE, FAVICON, header, footer, REVEAL_JS } from './marca.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const CTA = zap('Olá, João! Vi a Linha Clínicas da CognitivaAI e quero uma prévia grátis do site da minha clínica.');
const CTA_PLANO = p => zap(`Olá, João! Vi a Linha Clínicas da CognitivaAI e tenho interesse no plano ${p}.`);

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
<title>Linha Clínicas · CognitivaAI</title>
<meta name="description" content="Site profissional e assistente de IA que atende seus pacientes 24h. Prévia grátis: você só paga depois de aprovar. CognitivaAI, Recife.">
<meta name="theme-color" content="#0e1116">
<meta property="og:title" content="Linha Clínicas · CognitivaAI">
<meta property="og:description" content="Seu consultório encontrado no Google e atendendo 24h. Prévia grátis.">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="${FAVICON}">
${FONTES}
<style>${CSS_BASE}
.hero{padding:80px 0 56px;position:relative;overflow:hidden}
.hero:before{content:"";position:absolute;right:-180px;top:-200px;width:720px;height:720px;background:radial-gradient(closest-side,rgba(47,91,255,.12),transparent)}
.hero .wrap{position:relative;display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
.hero h1{font-size:clamp(2.5rem,5.2vw,4.1rem);margin:18px 0 20px}
.hero h1 span{color:var(--azul)}
.hero p.sub{color:var(--suave);font-size:1.15rem;max-width:44ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:32px}
.garantias{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:26px;color:var(--suave);font-size:.92rem}
.garantias span{display:inline-flex;align-items:center;gap:7px}.garantias .mini{color:var(--azul);stroke-width:2.4}
.palco{display:flex;flex-direction:column;align-items:center}
.celular{width:290px;height:590px;border-radius:44px;background:var(--ink);padding:11px;box-shadow:0 50px 90px -34px rgba(14,17,22,.5);position:relative}
.celular:before{content:"";position:absolute;top:19px;left:50%;transform:translateX(-50%);width:88px;height:23px;border-radius:99px;background:var(--ink);z-index:2}
.tela{width:100%;height:100%;border-radius:34px;overflow:hidden;background:#fff;position:relative}
.tela iframe{width:390px;height:790px;border:0;transform:scale(.687);transform-origin:0 0;position:absolute;inset:0}
.dica{color:var(--suave);font-size:.82rem;margin-top:18px}
.faixa{border-block:1px solid var(--borda);background:#fff}
.faixa .wrap{display:grid;grid-template-columns:repeat(4,1fr)}
.faixa .wrap>div{padding:24px 18px;display:flex;gap:12px;align-items:center;border-left:1px solid var(--borda)}
.faixa .wrap>div:first-child{border-left:0}
.faixa .ic{color:var(--azul)}
.faixa b{display:block;font-size:.95rem;color:var(--ink)}.faixa span{font-size:.82rem;color:var(--suave)}
.dor{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.dor div{background:#fff;border:1px solid var(--borda);border-radius:14px;padding:28px}
.dor .mono{display:block;margin-bottom:14px}
.dor h3{font-size:1.18rem;margin-bottom:8px}.dor p{color:var(--suave);font-size:.95rem}
.passos{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid rgba(255,255,255,.1)}
.passo{padding:30px 26px 6px 0}.passo .mono{color:#8fa8ff;display:block;margin-bottom:14px}
.passo h3{font-size:1.22rem;margin-bottom:8px}.passo p{color:#a8aeb8;font-size:.95rem}
.planos{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;align-items:stretch}
.plano{background:#fff;border:1px solid var(--borda);border-radius:16px;padding:32px 28px;display:flex;flex-direction:column;position:relative}
.plano.top{border:2px solid var(--azul);box-shadow:0 24px 50px -26px rgba(47,91,255,.45)}
.plano .rec{position:absolute;top:-12px;left:28px;background:var(--azul);color:#fff;font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;padding:4px 10px;border-radius:6px}
.plano h3{font-size:1.25rem}
.preco{margin:16px 0 2px;color:var(--suave)}.preco b{font:600 2.7rem "Inter Tight",sans-serif;letter-spacing:-.03em;color:var(--ink)}
.impl{color:var(--suave);font-size:.88rem;margin-bottom:22px}
.plano ul{list-style:none;padding:0;display:grid;gap:10px;margin-bottom:28px;flex:1}
.plano li{display:flex;gap:10px;font-size:.94rem;color:var(--texto)}.plano li .mini{color:var(--azul);margin-top:4px;stroke-width:2.4}
.plano .btn{width:100%}
.obs{text-align:center;color:var(--suave);font-size:.9rem;margin-top:26px}
.ia-box{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}
.ia-box ul{list-style:none;padding:0;margin:22px 0 30px;display:grid;gap:10px}
.ia-box li{display:flex;gap:10px;color:#dfe3ea}.ia-box li .mini{color:#8fa8ff;margin-top:4px}
.chat{background:#141922;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:10px}
.chat .hd{display:flex;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.08)}
.chat .hd b{color:#fff;font-weight:500;display:block}.chat .hd small{color:#4ade80;font-size:.74rem}
.chat span{max-width:84%;padding:10px 13px;border-radius:12px;font-size:.92rem;opacity:0;animation:surge .5s forwards}
.chat .p{align-self:flex-end;background:var(--azul);color:#fff}.chat .r{align-self:flex-start;background:#1f2530;color:#dfe3ea}
.chat span:nth-of-type(1){animation-delay:.2s}.chat span:nth-of-type(2){animation-delay:1.1s}.chat span:nth-of-type(3){animation-delay:2s}.chat span:nth-of-type(4){animation-delay:2.9s}
@keyframes surge{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.chat span{animation:none;opacity:1}}
.faq{max-width:780px;margin:0 auto}
details{background:#fff;border:1px solid var(--borda);border-radius:12px;padding:18px 22px;margin-bottom:8px}
summary{cursor:pointer;font-weight:600;color:var(--ink);list-style:none;display:flex;justify-content:space-between;gap:12px}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";color:var(--azul);font-size:1.3rem;line-height:1;transition:transform .2s}
details[open] summary:after{transform:rotate(45deg)}
details p{color:var(--suave);margin-top:10px}
.final{text-align:center}.final h2{font-size:clamp(2rem,4.2vw,3.2rem);margin:14px auto 16px;max-width:20ch}
.final p{color:#a8aeb8;margin:0 auto 30px;max-width:48ch}
@media (max-width:900px){
  .hero{padding:44px 0 36px}.hero .wrap,.ia-box{grid-template-columns:1fr}
  .hero .wrap>div:first-child{text-align:center}.hero p.sub{margin:0 auto}.acoes,.garantias{justify-content:center}.acoes .btn{flex:1 1 100%}
  .celular{width:262px;height:534px}.tela iframe{transform:scale(.618)}
  .faixa .wrap{grid-template-columns:1fr 1fr;gap:8px;padding-block:14px}.faixa{border:0;background:transparent}
  .faixa .wrap>div{flex-direction:column;text-align:center;gap:6px;border:1px solid var(--borda)!important;border-radius:12px;background:#fff;padding:16px 10px}
  .dor,.passos,.planos{grid-template-columns:1fr}.passo{padding:22px 0 4px}
}
</style>
</head>
<body>
${header(true)}
<main>
<section class="hero"><div class="wrap">
  <div>
    <span class="mono">CognitivaAI · Linha Clínicas</span>
    <h1>Seu consultório encontrado no Google e <span>atendendo 24h</span>.</h1>
    <p class="sub">Site profissional e uma assistente de IA que responde seus pacientes na hora, até de madrugada, e encaminha todo mundo para agendar no seu WhatsApp.</p>
    <div class="acoes">
      <a class="btn" href="${CTA}" target="_blank" rel="noopener">Quero uma prévia grátis ${ic('seta', 'mini')}</a>
      <a class="btn contorno esc" href="/exemplo/" target="_blank" rel="noopener">Ver site de exemplo</a>
    </div>
    <div class="garantias"><span>${ic('check', 'mini')} Prévia grátis</span><span>${ic('check', 'mini')} Só paga depois de aprovar</span><span>${ic('check', 'mini')} Sem fidelidade</span></div>
  </div>
  <div class="palco">
    <div class="celular"><div class="tela"><iframe src="/exemplo/" title="Site de exemplo" loading="lazy"></iframe></div></div>
    <p class="dica">Site de exemplo funcionando · toque e teste o chat</p>
  </div>
</div></section>
<div class="faixa"><div class="wrap">
  <div>${ic('relogio')}<div><b>Pronto em 3 dias</b><span>depois do material</span></div></div>
  <div>${ic('agente')}<div><b>IA 24 horas</b><span>responde na hora</span></div></div>
  <div>${ic('pin')}<div><b>Empresa de Recife</b><span>atendimento local</span></div></div>
  <div>${ic('escudo')}<div><b>Domínio seu</b><span>no seu CPF ou CNPJ</span></div></div>
</div></div>

<section><div class="wrap">
  <div class="tit rev"><span class="mono">O problema</span><h2>Bons profissionais perdem pacientes todos os dias</h2><p>Não por falta de qualidade, mas porque não aparecem ou não respondem a tempo.</p></div>
  <div class="dor">
    <div class="rev"><span class="mono">01</span><h3>Não aparecem no Google</h3><p>Quem procura "dentista perto de mim" encontra quem tem site. Só Instagram não basta.</p></div>
    <div class="rev"><span class="mono">02</span><h3>Demoram a responder</h3><p>À noite e no fim de semana as mensagens acumulam, e o paciente marca com quem respondeu primeiro.</p></div>
    <div class="rev"><span class="mono">03</span><h3>Passam pouca confiança</h3><p>Sem site, horários e avaliações à mostra, fica difícil para quem não conhece escolher você.</p></div>
  </div>
</div></section>

<section class="escuro grade"><div class="wrap">
  <div class="tit rev"><span class="mono" style="color:#8fa8ff">Como funciona</span><h2>Você vê o site pronto antes de pagar</h2><p>Sem risco, sem contrato longo e sem complicação técnica. Tudo pelo WhatsApp.</p></div>
  <div class="passos">
    <div class="passo rev"><span class="mono">01</span><h3>Montamos uma prévia</h3><p>Com o nome, endereço, horários e avaliações da sua clínica. Sem custo.</p></div>
    <div class="passo rev"><span class="mono">02</span><h3>Você envia o material</h3><p>Logo, fotos e serviços pelo WhatsApp. Em até 3 dias úteis está pronto.</p></div>
    <div class="passo rev"><span class="mono">03</span><h3>Aprovou, fica no ar</h3><p>No seu domínio e no seu nome. Você só paga depois de aprovar.</p></div>
  </div>
</div></section>

<section id="planos"><div class="wrap">
  <div class="tit centro rev"><span class="mono">Planos</span><h2>Comece pelo site e adicione a IA quando quiser</h2><p>Condições de lançamento para as primeiras clínicas.</p></div>
  <div class="planos">${planos.map(p => `<div class="plano rev ${p.top ? 'top' : ''}">${p.top ? '<span class="rec">Recomendado</span>' : ''}
    <h3>${p.nome}</h3><p class="preco">${p.nome === 'Agendamento' ? '+ ' : ''}<b>R$ ${p.preco}</b>/mês</p><p class="impl">${p.impl}</p>
    <ul>${p.itens.map(i => `<li>${ic('check', 'mini')}${i}</li>`).join('')}</ul>
    <a class="btn ${p.top ? '' : 'contorno esc'}" href="${CTA_PLANO(p.nome)}" target="_blank" rel="noopener">Quero este plano</a></div>`).join('')}</div>
  <p class="obs">Domínio (cerca de R$ 40 por ano) registrado no seu nome. Sem fidelidade.</p>
</div></section>

<section class="escuro grade"><div class="wrap ia-box">
  <div class="rev">
    <span class="mono" style="color:#8fa8ff">Assistente de IA</span>
    <h2 style="font-size:clamp(1.9rem,3.6vw,2.7rem);margin:14px 0 14px">Paciente que espera resposta vai para o concorrente</h2>
    <p>A assistente conhece a sua clínica e responde em segundos, a qualquer hora.</p>
    <ul>
      <li>${ic('check', 'mini')}Horários, endereço, serviços e como agendar</li>
      <li>${ic('check', 'mini')}No site e no seu WhatsApp</li>
      <li>${ic('check', 'mini')}Nunca inventa preço nem dá diagnóstico</li>
      <li>${ic('check', 'mini')}Chama a sua equipe quando precisa de um humano</li>
    </ul>
    <a class="btn" href="/exemplo/" target="_blank" rel="noopener">Testar a assistente</a>
  </div>
  <div class="chat rev" aria-hidden="true">
    <div class="hd">${ic('agente')}<div><b>Assistente da clínica</b><small>● online</small></div></div>
    <span class="p">Oi, vocês atendem sábado?</span>
    <span class="r">Atendemos sim, sábado das 8h às 12h. Quer que eu te ajude a marcar um horário?</span>
    <span class="p">Quero, de manhã</span>
    <span class="r">Perfeito! Toque aqui que eu te levo para o WhatsApp da clínica para confirmar.</span>
  </div>
</div></section>

<section><div class="wrap">
  <div class="tit centro rev"><span class="mono">Dúvidas</span><h2>Perguntas frequentes</h2></div>
  <div class="faq">${faq.map(([q, a]) => `<details class="rev"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section class="escuro grade final"><div class="wrap rev">
  <span class="mono" style="color:#8fa8ff">Prévia grátis</span>
  <h2>Quer ver como ficaria o site da sua clínica?</h2>
  <p>Mande o nome da clínica e a gente prepara uma prévia sem custo.</p>
  <a class="btn" href="${CTA}" target="_blank" rel="noopener">Pedir minha prévia ${ic('seta', 'mini')}</a>
</div></section>
</main>
${footer()}
${REVEAL_JS}
</body>
</html>`;
mkdirSync(ROOT + 'dist/clinicas', { recursive: true });
writeFileSync(ROOT + 'dist/clinicas/index.html', html);
console.log('página Linha Clínicas gerada');
