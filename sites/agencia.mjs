// Página institucional da CognitivaAI (raiz do domínio). Gera dist/index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { ICONES } from './nichos.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const ag = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
const zap = t => `https://wa.me/${ag.whatsapp}?text=${encodeURIComponent(t)}`;
const ic = (n, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n]}</svg>`;
const CTA = zap('Oi João! Vi o site da CognitivaAI e quero uma prévia grátis do site da minha clínica.');
const CTA_PLANO = p => zap(`Oi João! Vi o site da CognitivaAI e tenho interesse no plano ${p}.`);

const faq = [
  ['Preciso pagar alguma coisa antes?', 'Não. A gente monta uma prévia do seu site sem custo. Você só paga a implantação depois de aprovar a versão final.'],
  ['O domínio fica no meu nome?', 'Sim. O domínio (ex.: suaclinica.com.br) é registrado no seu CPF ou CNPJ e é seu para sempre.'],
  ['Tem fidelidade?', 'Não. Você pode cancelar a mensalidade quando quiser.'],
  ['Em quanto tempo fica pronto?', 'Em até 3 dias úteis depois de recebermos logo, fotos e a lista de serviços. Tudo pelo WhatsApp.'],
  ['Já tenho Instagram. Preciso de site?', 'Muita gente procura no Google ("dentista em Boa Viagem"). O site aparece nessa busca, passa credibilidade e leva o paciente direto para o seu WhatsApp e Instagram.'],
  ['O que a assistente de IA faz?', 'Responde na hora, 24h por dia, dúvidas sobre horários, endereço e serviços, e leva a pessoa para agendar no seu WhatsApp. Ela não informa preços nem dá diagnósticos.'],
  ['Funciona para outros tipos de negócio?', 'Sim. Começamos por clínicas odontológicas e de estética, mas atendemos qualquer negócio local que dependa de agendamento.'],
];

const planos = [
  { nome: 'Site', preco: '69', impl: 'R$ 397 de implantação (ou 3x)', destaque: false, itens: ['Site profissional feito para celular', 'Seu domínio próprio (.com.br)', 'Avaliações do Google, mapa e horários', 'Botão direto para o seu WhatsApp', 'Otimizado para buscas na sua região', 'Hospedagem e pequenas alterações todo mês'] },
  { nome: 'Site + Assistente IA', preco: '197', impl: 'R$ 697 de implantação', destaque: true, itens: ['Tudo do plano Site', 'Assistente de IA respondendo 24h no site', 'Atendimento também no seu WhatsApp', 'Respostas com as informações reais da clínica', 'Leva o paciente para agendar com você', 'Nunca informa preço nem dá diagnóstico'] },
  { nome: 'Agendamento', preco: '149', impl: 'adicional · R$ 497 de implantação', destaque: false, itens: ['Agenda online integrada', 'Lembretes automáticos de consulta no WhatsApp', 'Menos faltas e remarcações', 'Funciona junto com qualquer plano'] },
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>CognitivaAI · Sites e atendimento com IA para clínicas em Recife</title>
<meta name="description" content="Sites profissionais e assistentes de IA que atendem seus pacientes 24h. Empresa de Recife. Prévia grátis: você só paga depois de aprovar.">
<meta name="theme-color" content="#14112b">
<meta property="og:title" content="CognitivaAI · Sites e atendimento com IA para clínicas">
<meta property="og:description" content="Seu consultório encontrado no Google e atendendo 24h. Prévia grátis, você só paga depois de aprovar.">
<meta property="og:image" content="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&amp;fit=crop&amp;w=1200&amp;h=630&amp;q=72">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#6d4aff'/><stop offset='1' stop-color='#ff7a59'/></linearGradient></defs><rect width='64' height='64' rx='16' fill='url(#g)'/><path fill='white' d='M30 44a4 4 0 0 0-2.9-2.9l-12.3-3.2a1 1 0 0 1 0-1.9l12.3-3.2A4 4 0 0 0 30 29.9l3.2-12.3a1 1 0 0 1 1.9 0l3.2 12.3a4 4 0 0 0 2.9 2.9l12.3 3.2a1 1 0 0 1 0 1.9l-12.3 3.2a4 4 0 0 0-2.9 2.9l-3.2 12.3a1 1 0 0 1-1.9 0z' transform='translate(-2 -6)'/></svg>`)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--ink:#14112b;--cor:#6d4aff;--cor2:#ff7a59;--clara:#efebff;--fundo:#fbfaf8;--texto:#1c1917;--suave:#5c5752;--borda:#ebe7e2;--card:#fff;--sombra:0 1px 2px rgba(20,17,43,.05),0 20px 50px -24px rgba(20,17,43,.28)}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth}
body{font-family:Inter,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6;-webkit-font-smoothing:antialiased}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.08;color:var(--ink);font-weight:600;letter-spacing:-.015em}
em{font-style:italic;font-weight:500}
a{color:inherit}
.ico{width:22px;height:22px;flex:none}.mini{width:16px;height:16px;flex:none}
.wrap{max-width:1140px;margin:0 auto;padding:0 20px}
.grad{background:linear-gradient(100deg,var(--cor),var(--cor2));-webkit-background-clip:text;background-clip:text;color:transparent}
header{position:sticky;top:0;z-index:20;background:rgba(251,250,248,.86);backdrop-filter:saturate(1.5) blur(12px);-webkit-backdrop-filter:saturate(1.5) blur(12px);border-bottom:1px solid var(--borda)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:16px}
.logo{display:flex;align-items:center;gap:10px;font:600 1.22rem Fraunces,serif;color:var(--ink);text-decoration:none}
.logo i{width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,var(--cor),var(--cor2));display:grid;place-items:center;color:#fff;box-shadow:0 6px 16px -6px var(--cor)}
.logo i .ico{width:18px;height:18px}
nav{display:flex;gap:28px}nav a{text-decoration:none;color:var(--suave);font-weight:500;font-size:.95rem}nav a:hover{color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--ink);color:#fff;text-decoration:none;padding:15px 26px;border-radius:15px;font-weight:600;transition:transform .15s,box-shadow .15s;box-shadow:0 10px 24px -12px rgba(20,17,43,.6)}
.btn:hover{transform:translateY(-2px)}
.btn.claro{background:#fff;color:var(--ink);border:1.5px solid var(--borda);box-shadow:none}
.btn.peq{padding:10px 18px;font-size:.92rem;border-radius:12px}
.btn.zap{background:#25d366;color:#05301a;box-shadow:0 10px 24px -12px #25d366}
/* hero */
.hero{position:relative;overflow:hidden;padding:64px 0 40px}
.hero:before{content:"";position:absolute;right:-200px;top:-220px;width:760px;height:760px;background:radial-gradient(closest-side,rgba(109,74,255,.18),transparent);z-index:-1}
.hero:after{content:"";position:absolute;left:-220px;bottom:-260px;width:620px;height:620px;background:radial-gradient(closest-side,rgba(255,122,89,.14),transparent);z-index:-1}
.hero .wrap{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}
.selo{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--borda);border-radius:99px;padding:7px 14px 7px 8px;font-size:.86rem;color:var(--suave);box-shadow:var(--sombra)}
.selo b{background:var(--clara);color:var(--cor);border-radius:99px;padding:2px 9px;font-size:.78rem}
.hero h1{font-size:clamp(2.5rem,5.6vw,4.4rem);margin:22px 0 20px}
.hero p.sub{color:var(--suave);font-size:1.18rem;max-width:44ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:32px}
.garantias{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:28px;color:var(--suave);font-size:.92rem}
.garantias span{display:inline-flex;align-items:center;gap:7px}
.garantias .mini{color:#16a34a;stroke-width:2.6}
/* celular */
.palco{position:relative;display:flex;justify-content:center}
.celular{width:300px;height:610px;border-radius:46px;background:#0c0a1a;padding:12px;box-shadow:0 50px 90px -30px rgba(20,17,43,.55),0 0 0 1px rgba(255,255,255,.06) inset;position:relative;transform:rotate(-2deg)}
.celular:before{content:"";position:absolute;top:20px;left:50%;transform:translateX(-50%);width:92px;height:24px;border-radius:99px;background:#0c0a1a;z-index:2}
.tela{width:100%;height:100%;border-radius:36px;overflow:hidden;background:#fff;position:relative}
.tela iframe{width:390px;height:780px;border:0;transform:scale(.7);transform-origin:0 0;position:absolute;inset:0}
.balao{position:absolute;background:#fff;border:1px solid var(--borda);border-radius:18px;padding:11px 14px;font-size:.86rem;box-shadow:var(--sombra);max-width:230px;z-index:3;animation:flutua 6s ease-in-out infinite}
.balao small{display:block;color:var(--suave);font-size:.72rem;margin-bottom:2px}
.balao.b1{left:-8%;top:16%}.balao.b2{right:-6%;bottom:18%;animation-delay:-3s;background:var(--ink);color:#fff;border-color:transparent}
.balao.b2 small{color:#c7c2e0}
@keyframes flutua{50%{transform:translateY(-10px)}}
.dica{text-align:center;color:var(--suave);font-size:.82rem;margin-top:22px}
/* faixa */
.faixa{border-block:1px solid var(--borda);background:#fff;margin-top:40px}
.faixa .wrap{display:grid;grid-template-columns:repeat(4,1fr)}
.faixa .wrap>div{padding:24px 18px;display:flex;gap:12px;align-items:center;border-left:1px solid var(--borda)}
.faixa .wrap>div:first-child{border-left:0}
.faixa .ib{width:42px;height:42px;border-radius:13px;background:var(--clara);color:var(--cor);display:grid;place-items:center;flex:none}
.faixa b{display:block;font-size:.95rem}.faixa span{font-size:.82rem;color:var(--suave)}
section{padding:92px 0}
.tit{text-align:center;max-width:660px;margin:0 auto 52px}
.tit .tag{display:inline-block;color:var(--cor);font-weight:600;font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;margin-bottom:12px}
.tit h2{font-size:clamp(2rem,4vw,3rem);margin-bottom:14px}
.tit p{color:var(--suave);font-size:1.08rem}
/* problema */
.dor{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.dor div{background:#fff;border:1px solid var(--borda);border-radius:24px;padding:28px;box-shadow:var(--sombra)}
.dor .n{font:italic 600 2.6rem Fraunces,serif;line-height:1;margin-bottom:12px;display:block}
.dor h3{font-size:1.2rem;margin-bottom:8px}.dor p{color:var(--suave);font-size:.96rem}
/* passos */
.passos{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;position:relative}
.passos:before{content:"";position:absolute;top:28px;left:16%;right:16%;height:2px;background:repeating-linear-gradient(90deg,var(--cor) 0 8px,transparent 8px 16px);opacity:.4}
.passo{text-align:center;position:relative}
.passo .num{width:56px;height:56px;border-radius:50%;margin:0 auto 18px;display:grid;place-items:center;background:var(--ink);color:#fff;font:600 1.3rem Fraunces,serif;box-shadow:0 0 0 8px var(--fundo)}
.passo h3{font-size:1.25rem;margin-bottom:8px}.passo p{color:var(--suave);max-width:30ch;margin:0 auto}
/* planos */
.planos{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:stretch}
.plano{background:#fff;border:1px solid var(--borda);border-radius:28px;padding:32px 28px;display:flex;flex-direction:column;box-shadow:var(--sombra);position:relative}
.plano.top{background:var(--ink);color:#fff;border-color:transparent;transform:translateY(-10px)}
.plano.top h3{color:#fff}.plano.top .impl,.plano.top li{color:#d6d1ee}
.plano .rec{position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:linear-gradient(100deg,var(--cor),var(--cor2));color:#fff;font-size:.76rem;font-weight:700;padding:5px 14px;border-radius:99px;white-space:nowrap}
.plano h3{font-size:1.4rem}
.preco{margin:18px 0 4px;font-size:1rem}.preco b{font:600 3rem Fraunces,serif;letter-spacing:-.02em}
.impl{color:var(--suave);font-size:.88rem;margin-bottom:22px}
.plano ul{list-style:none;padding:0;display:grid;gap:11px;margin-bottom:28px;flex:1}
.plano li{display:flex;gap:10px;font-size:.95rem;color:var(--suave)}
.plano li .mini{color:var(--cor);margin-top:3px;stroke-width:2.6}
.plano.top li .mini{color:#a594ff}
.plano .btn{width:100%}.plano.top .btn{background:#fff;color:var(--ink)}
.obs{text-align:center;color:var(--suave);font-size:.9rem;margin-top:30px}
/* ia */
.ia .wrap>div{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;background:var(--ink);color:#fff;border-radius:36px;padding:64px;position:relative;overflow:hidden}
.ia .wrap>div:before{content:"";position:absolute;right:-140px;top:-160px;width:460px;height:460px;border-radius:50%;background:var(--cor);opacity:.35;filter:blur(60px)}
.ia h2{color:#fff;font-size:clamp(1.9rem,3.6vw,2.8rem);margin-bottom:16px}
.ia p{color:#d6d1ee;font-size:1.05rem}
.ia ul{list-style:none;padding:0;margin:24px 0 30px;display:grid;gap:10px}
.ia li{display:flex;gap:10px;color:#ece9fb}.ia li .mini{color:#a594ff;margin-top:4px;stroke-width:2.6}
.ia .btn{background:#fff;color:var(--ink)}
.chat{position:relative;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:26px;padding:20px;display:flex;flex-direction:column;gap:10px}
.chat .hd{display:flex;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:4px}
.chat .hd i{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--cor),var(--cor2));display:grid;place-items:center}
.chat .hd small{display:block;color:#9ee6b4;font-size:.74rem}
.chat span{max-width:84%;padding:10px 14px;border-radius:16px;font-size:.92rem;line-height:1.45;opacity:0;animation:surge .5s forwards}
.chat .p{align-self:flex-end;background:#fff;color:var(--ink);border-bottom-right-radius:4px}
.chat .r{align-self:flex-start;background:rgba(255,255,255,.12);border-bottom-left-radius:4px}
.chat span:nth-of-type(1){animation-delay:.2s}.chat span:nth-of-type(2){animation-delay:1.1s}.chat span:nth-of-type(3){animation-delay:2s}.chat span:nth-of-type(4){animation-delay:2.9s}
@keyframes surge{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.chat .hora{align-self:center;font-size:.72rem;color:#a39fbf;background:rgba(255,255,255,.06);padding:3px 10px;border-radius:99px}
/* faq */
.faq{max-width:780px;margin:0 auto}
details{background:#fff;border:1px solid var(--borda);border-radius:18px;padding:20px 22px;margin-bottom:10px;transition:box-shadow .2s}
details[open]{box-shadow:var(--sombra)}
summary{cursor:pointer;font-weight:600;color:var(--ink);list-style:none;display:flex;justify-content:space-between;gap:12px;font-size:1.02rem}
summary::-webkit-details-marker{display:none}
summary:after{content:"+";color:var(--cor);font-size:1.4rem;line-height:1;transition:transform .2s}
details[open] summary:after{transform:rotate(45deg)}
details p{color:var(--suave);margin-top:10px}
/* final */
.final{text-align:center;background:linear-gradient(120deg,var(--cor),var(--cor2));color:#fff;border-radius:36px;padding:72px 24px;position:relative;overflow:hidden}
.final:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.18),transparent 40%)}
.final h2{color:#fff;font-size:clamp(2rem,4vw,3rem);margin-bottom:14px;position:relative}
.final p{opacity:.92;margin-bottom:30px;font-size:1.08rem;position:relative}
.final .btn{background:#fff;color:var(--ink);position:relative}
footer{padding:44px 0 50px}
footer .wrap{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;color:var(--suave);font-size:.9rem}
footer a{color:var(--cor);text-decoration:none;font-weight:600}
.rev{opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .7s ease}.rev.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rev{opacity:1;transform:none}.balao,.chat span{animation:none;opacity:1}}
@media (max-width:900px){
  nav{display:none}
  .hero{padding:36px 0 20px}
  .hero .wrap,.ia .wrap>div{grid-template-columns:1fr}
  .hero .wrap{text-align:center}.hero p.sub{margin:0 auto}.acoes,.garantias{justify-content:center}
  .acoes .btn{flex:1 1 100%}
  .celular{width:260px;height:530px;transform:none}
  .tela iframe{transform:scale(.607)}
  .balao.b1{left:0;top:10%}.balao.b2{right:0;bottom:10%}
  .faixa .wrap{grid-template-columns:1fr 1fr}
  .faixa .wrap>div:nth-child(3){border-left:0}
  .faixa .wrap>div:nth-child(n+3){border-top:1px solid var(--borda)}
  .faixa{background:transparent;border:0;margin-top:28px}
  .faixa .wrap{gap:10px}
  .faixa .wrap>div{flex-direction:column;text-align:center;gap:8px;padding:18px 10px;border:1px solid var(--borda)!important;border-radius:18px;background:#fff}
  .balao{display:none}
  .btn.peq{padding:9px 13px;font-size:.84rem}
  .logo{font-size:1.1rem}
  .dor,.passos,.planos{grid-template-columns:1fr}
  .passos:before{display:none}
  .plano.top{transform:none}
  section{padding:64px 0}
  .ia .wrap>div{padding:40px 24px;border-radius:28px}
  .final{border-radius:28px;padding:52px 22px}
}
</style>
</head>
<body>
<header><div class="wrap">
  <a class="logo" href="#"><i>${ic('brilho')}</i>CognitivaAI</a>
  <nav><a href="#como">Como funciona</a><a href="#planos">Planos</a><a href="#ia">Assistente IA</a><a href="#duvidas">Dúvidas</a></nav>
  <a class="btn peq" href="${CTA}" target="_blank" rel="noopener">Falar no WhatsApp</a>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <div>
    <span class="selo"><b>Recife</b> Sites e IA para clínicas e negócios locais</span>
    <h1>Seu consultório <em class="grad">encontrado</em> no Google e atendendo <em class="grad">24h</em></h1>
    <p class="sub">Criamos o site da sua clínica e uma assistente de IA que responde seus pacientes na hora, até de madrugada, e leva todo mundo para agendar no seu WhatsApp.</p>
    <div class="acoes">
      <a class="btn" href="${CTA}" target="_blank" rel="noopener">Quero uma prévia grátis ${ic('seta', 'mini')}</a>
      <a class="btn claro" href="/exemplo/" target="_blank" rel="noopener">Ver site de exemplo</a>
    </div>
    <div class="garantias">
      <span>${ic('check', 'mini')} Prévia grátis</span>
      <span>${ic('check', 'mini')} Só paga depois de aprovar</span>
      <span>${ic('check', 'mini')} Sem fidelidade</span>
    </div>
  </div>
  <div>
    <div class="palco">
      <div class="balao b1"><small>Paciente · 23:41</small>Vocês atendem sábado?</div>
      <div class="celular"><div class="tela"><iframe src="/exemplo/" title="Site de exemplo" loading="lazy"></iframe></div></div>
      <div class="balao b2"><small>Assistente IA · na hora</small>Atendemos sim, das 8h às 12h! Quer que eu te ajude a marcar?</div>
    </div>
    <p class="dica">↑ Site de exemplo funcionando. Toque e teste o chat.</p>
  </div>
</div>
<div class="faixa"><div class="wrap">
  <div><span class="ib">${ic('relogio')}</span><div><b>Pronto em 3 dias</b><span>depois do material</span></div></div>
  <div><span class="ib">${ic('brilho')}</span><div><b>IA 24 horas</b><span>responde na hora</span></div></div>
  <div><span class="ib">${ic('pin')}</span><div><b>Empresa de Recife</b><span>atendimento local</span></div></div>
  <div><span class="ib">${ic('check')}</span><div><b>Domínio seu</b><span>no seu CPF ou CNPJ</span></div></div>
</div></div>
</section>

<section><div class="wrap">
  <div class="tit rev"><span class="tag">O problema</span><h2>Bons profissionais perdem pacientes <em>todo dia</em></h2><p>Não por falta de qualidade, mas porque não aparecem ou não respondem a tempo.</p></div>
  <div class="dor">
    <div class="rev"><span class="n grad">01</span><h3>Não aparecem no Google</h3><p>Quem procura "dentista perto de mim" encontra quem tem site. Só Instagram não basta.</p></div>
    <div class="rev"><span class="n grad">02</span><h3>Demoram a responder</h3><p>À noite e no fim de semana as mensagens acumulam, e o paciente marca com quem respondeu primeiro.</p></div>
    <div class="rev"><span class="n grad">03</span><h3>Passam pouca confiança</h3><p>Sem site, horários e avaliações à mostra, fica difícil para quem não conhece escolher você.</p></div>
  </div>
</div></section>

<section id="como" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><span class="tag">Como funciona</span><h2>Você vê o site pronto <em>antes</em> de pagar</h2><p>Sem risco, sem contrato longo e sem complicação técnica. Tudo pelo WhatsApp.</p></div>
  <div class="passos">
    <div class="passo rev"><div class="num">1</div><h3>A gente monta uma prévia</h3><p>Com o nome, endereço, horários e avaliações da sua clínica. Sem custo.</p></div>
    <div class="passo rev"><div class="num">2</div><h3>Você manda o material</h3><p>Logo, fotos e serviços pelo WhatsApp. Em até 3 dias úteis está pronto.</p></div>
    <div class="passo rev"><div class="num">3</div><h3>Aprovou? Fica no ar</h3><p>No seu domínio, no seu nome. Você só paga depois de aprovar.</p></div>
  </div>
</div></section>

<section id="planos" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><span class="tag">Planos</span><h2>Comece pelo site, adicione a IA quando quiser</h2><p>Preços de lançamento para as primeiras clínicas.</p></div>
  <div class="planos">
    ${planos.map(p => `<div class="plano rev ${p.destaque ? 'top' : ''}">${p.destaque ? '<span class="rec">Recomendado</span>' : ''}
      <h3>${p.nome}</h3>
      <p class="preco">${p.nome === 'Agendamento' ? '+ ' : ''}<b>R$ ${p.preco}</b>/mês</p>
      <p class="impl">${p.impl}</p>
      <ul>${p.itens.map(i => `<li>${ic('check', 'mini')}${i}</li>`).join('')}</ul>
      <a class="btn ${p.destaque ? '' : 'claro'}" href="${CTA_PLANO(p.nome)}" target="_blank" rel="noopener">Quero este</a>
    </div>`).join('')}
  </div>
  <p class="obs">Domínio (cerca de R$ 40 por ano) registrado no seu nome. Sem fidelidade: cancele quando quiser.</p>
</div></section>

<section class="ia" id="ia" style="padding-top:0"><div class="wrap"><div class="rev">
  <div>
    <h2>Paciente que espera resposta vai para o <em>concorrente</em></h2>
    <p>A assistente de IA conhece a sua clínica e responde em segundos, a qualquer hora.</p>
    <ul>
      <li>${ic('check', 'mini')}Horários, endereço, serviços e como agendar</li>
      <li>${ic('check', 'mini')}No site e no seu WhatsApp</li>
      <li>${ic('check', 'mini')}Nunca inventa preço nem dá diagnóstico</li>
      <li>${ic('check', 'mini')}Chama você quando precisa de um humano</li>
    </ul>
    <a class="btn" href="/exemplo/" target="_blank" rel="noopener">${ic('brilho', 'mini')} Testar a assistente agora</a>
  </div>
  <div class="chat" aria-hidden="true">
    <div class="hd"><i>${ic('brilho', 'mini')}</i><div><b>Assistente da clínica</b><small>● online agora</small></div></div>
    <div class="hora">hoje · 23:41</div>
    <span class="p">Oi, vocês atendem sábado?</span>
    <span class="r">Oi! Atendemos sim, sábado das 8h às 12h 😊 Quer que eu te ajude a marcar um horário?</span>
    <span class="p">Quero sim, de manhã</span>
    <span class="r">Perfeito! Toca aqui que já te levo pro WhatsApp da clínica pra confirmar o horário.</span>
  </div>
</div></div></section>

<section id="duvidas" style="padding-top:0"><div class="wrap">
  <div class="tit rev"><span class="tag">Dúvidas</span><h2>Perguntas frequentes</h2></div>
  <div class="faq">${faq.map(([q, a]) => `<details class="rev"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section style="padding-top:0"><div class="wrap"><div class="final rev">
  <h2>Quer ver como ficaria o site da sua clínica?</h2>
  <p>Mande o nome da clínica e a gente prepara uma prévia grátis.</p>
  <a class="btn" href="${CTA}" target="_blank" rel="noopener">Pedir minha prévia grátis ${ic('seta', 'mini')}</a>
</div></div></section>
</main>
<footer><div class="wrap">
  <a class="logo" href="#"><i>${ic('brilho')}</i>CognitivaAI</a>
  <span>Recife, PE · Atendimento pelo WhatsApp com ${ag.contato} · <a href="${CTA}" target="_blank" rel="noopener">(81) 98435-9787</a></span>
</div></footer>
<script>
(function(){var els=document.querySelectorAll('.rev');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.12});
els.forEach(function(e){io.observe(e)})})();
</script>
</body>
</html>`;
writeFileSync(ROOT + 'dist/index.html', html);
console.log('página da agência gerada');
