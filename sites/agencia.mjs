// Página institucional da CognitivaAI (raiz do domínio das prévias). Gera dist/index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { ICONES } from './nichos.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const ag = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
const zap = t => `https://wa.me/${ag.whatsapp}?text=${encodeURIComponent(t)}`;
const ic = n => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n]}</svg>`;
const CTA = zap('Oi João! Vi o site da CognitivaAI e quero uma prévia grátis do site da minha clínica.');

const faq = [
  ['Preciso pagar alguma coisa antes?', 'Não. A gente monta uma prévia do seu site sem custo. Você só paga a implantação depois de aprovar a versão final.'],
  ['O domínio fica no meu nome?', 'Sim. O domínio (ex.: suaclinica.com.br) é registrado no seu CPF ou CNPJ e é seu para sempre.'],
  ['Tem fidelidade?', 'Não. Você pode cancelar a mensalidade quando quiser.'],
  ['Em quanto tempo fica pronto?', 'Em até 3 dias úteis depois de recebermos logo, fotos e a lista de serviços.'],
  ['Já tenho Instagram. Preciso de site?', 'Muita gente procura no Google ("dentista em Boa Viagem"). O site aparece nessa busca, passa credibilidade e leva o paciente direto para o seu WhatsApp e Instagram.'],
  ['O que a assistente de IA faz?', 'Responde na hora, 24h por dia, dúvidas sobre horários, endereço e serviços, e leva a pessoa para agendar no seu WhatsApp. Ela não informa preços nem dá diagnósticos.'],
];

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>CognitivaAI · Sites e atendimento com IA para clínicas em Recife</title>
<meta name="description" content="Sites profissionais e assistentes de IA que atendem seus pacientes 24h. Empresa de Recife. Prévia grátis, você só paga depois de aprovar.">
<meta name="theme-color" content="#14112b">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--ink:#14112b;--cor:#6d4aff;--clara:#ece8ff;--fundo:#fbfaf8;--texto:#1c1917;--suave:#5c5752;--borda:#ebe7e2;--sombra:0 1px 2px rgba(20,17,43,.05),0 16px 40px -16px rgba(20,17,43,.2)}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth}
body{font-family:Inter,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.1;color:var(--ink);font-weight:600;letter-spacing:-.01em}
a{color:inherit}
.ico{width:22px;height:22px;flex:none}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;z-index:10;background:rgba(251,250,248,.88);backdrop-filter:blur(10px);border-bottom:1px solid var(--borda)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:66px}
.logo{display:flex;align-items:center;gap:10px;font:600 1.2rem Fraunces,serif;color:var(--ink);text-decoration:none}
.logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--cor),#ff7a59);display:grid;place-items:center;color:#fff;font-style:normal}
.logo i .ico{width:18px;height:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--ink);color:#fff;text-decoration:none;padding:14px 24px;border-radius:14px;font-weight:600;transition:transform .15s}
.btn:hover{transform:translateY(-1px)}
.btn.claro{background:#fff;color:var(--ink);border:1.5px solid var(--borda)}
.btn.peq{padding:10px 18px;font-size:.92rem;border-radius:12px}
.hero{padding:72px 0 64px;text-align:center;position:relative;overflow:hidden}
.hero:before{content:"";position:absolute;left:50%;top:-180px;transform:translateX(-50%);width:900px;height:520px;background:radial-gradient(closest-side,var(--clara),transparent);z-index:-1}
.selo{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--borda);border-radius:99px;padding:6px 14px;font-size:.85rem;color:var(--suave)}
.selo b{color:var(--cor)}
.hero h1{font-size:clamp(2.3rem,6vw,4rem);margin:22px auto 18px;max-width:16ch}
.hero p{color:var(--suave);font-size:1.15rem;max-width:40ch;margin:0 auto}
.acoes{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:30px}
section{padding:76px 0}
.tit{text-align:center;max-width:620px;margin:0 auto 44px}
.tit h2{font-size:clamp(1.8rem,3.6vw,2.6rem);margin-bottom:10px}
.tit p{color:var(--suave)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:#fff;border:1px solid var(--borda);border-radius:22px;padding:28px}
.card .ib{width:50px;height:50px;border-radius:15px;background:var(--clara);color:var(--cor);display:grid;place-items:center;margin-bottom:16px}
.card h3{font-size:1.25rem;margin-bottom:6px}
.card p{color:var(--suave);font-size:.96rem}
.card .preco{margin-top:16px;font-size:.92rem;color:var(--ink)}
.card .preco b{font:600 1.5rem Fraunces,serif}
.passos{counter-reset:p}
.passo{position:relative;padding-left:64px}
.passo:before{counter-increment:p;content:counter(p);position:absolute;left:0;top:0;width:44px;height:44px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font:600 1.1rem Fraunces,serif}
.passo h3{font-size:1.2rem;margin-bottom:4px}
.passo p{color:var(--suave)}
.escuro{background:var(--ink);color:#fff;border-radius:32px;padding:56px;display:grid;grid-template-columns:1.1fr 1fr;gap:40px;align-items:center}
.escuro h2{color:#fff;font-size:clamp(1.7rem,3.2vw,2.4rem);margin-bottom:14px}
.escuro p{opacity:.8}
.mock{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:10px}
.mock span{max-width:85%;padding:10px 14px;border-radius:16px;font-size:.92rem}
.mock .p{align-self:flex-end;background:#fff;color:var(--ink);border-bottom-right-radius:4px}
.mock .r{align-self:flex-start;background:rgba(255,255,255,.14);border-bottom-left-radius:4px}
.mock small{opacity:.6;font-size:.75rem}
details{background:#fff;border:1px solid var(--borda);border-radius:16px;padding:18px 20px;margin-bottom:10px}
summary{cursor:pointer;font-weight:600;color:var(--ink);list-style:none;display:flex;justify-content:space-between;gap:12px}
summary:after{content:"+";color:var(--cor);font-size:1.3rem;line-height:1}
details[open] summary:after{content:"–"}
details p{color:var(--suave);margin-top:10px}
.final{text-align:center;background:linear-gradient(135deg,var(--cor),#ff7a59);color:#fff;border-radius:32px;padding:60px 24px}
.final h2{color:#fff;font-size:clamp(1.8rem,3.6vw,2.6rem);margin-bottom:12px}
.final p{opacity:.92;margin-bottom:26px}
.final .btn{background:#fff;color:var(--ink)}
footer{padding:36px 0 44px;text-align:center;color:var(--suave);font-size:.88rem}
@media (max-width:860px){.grid{grid-template-columns:1fr}.escuro{grid-template-columns:1fr;padding:36px 24px;border-radius:26px}section{padding:56px 0}.hero{padding:48px 0}.acoes .btn{flex:1 1 100%}}
</style>
</head>
<body>
<header><div class="wrap">
  <a class="logo" href="#"><i>${ic('brilho')}</i>CognitivaAI</a>
  <a class="btn peq" href="${CTA}" target="_blank" rel="noopener">Falar no WhatsApp</a>
</div></header>
<main>
<section class="hero"><div class="wrap">
  <span class="selo">${ic('pin')} Empresa de <b>Recife</b> · sites e IA para clínicas</span>
  <h1>Seu consultório encontrado no Google e atendendo 24h</h1>
  <p>Criamos o site da sua clínica e uma assistente de IA que responde seus pacientes na hora, até de madrugada, e leva todo mundo para agendar no seu WhatsApp.</p>
  <div class="acoes">
    <a class="btn" href="${CTA}" target="_blank" rel="noopener">Quero uma prévia grátis ${ic('seta')}</a>
    <a class="btn claro" href="#como">Como funciona</a>
  </div>
</div></section>

<section id="como" style="padding-top:20px"><div class="wrap">
  <div class="tit"><h2>Você vê o site pronto antes de pagar</h2><p>Sem risco, sem contrato longo e sem complicação técnica.</p></div>
  <div class="grid passos">
    <div class="passo"><h3>A gente monta uma prévia</h3><p>Com o nome, endereço, horários e avaliações da sua clínica. Sem custo.</p></div>
    <div class="passo"><h3>Você ajusta e aprova</h3><p>Mandamos com suas fotos, logo e serviços. Fica no ar em até 3 dias úteis.</p></div>
    <div class="passo"><h3>Só então você paga</h3><p>No seu domínio, no seu nome. Sem fidelidade: cancela quando quiser.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <div class="tit"><h2>O que a gente faz</h2><p>Comece pelo site e adicione a inteligência artificial quando quiser.</p></div>
  <div class="grid">
    <div class="card"><div class="ib">${ic('pin')}</div><h3>Site profissional</h3><p>Feito para celular, com seus serviços, avaliações do Google, mapa e botão de WhatsApp. Otimizado para aparecer nas buscas da sua região.</p><p class="preco">a partir de <b>R$ 69</b>/mês</p></div>
    <div class="card"><div class="ib">${ic('brilho')}</div><h3>Assistente de IA 24h</h3><p>Responde na hora dúvidas sobre horários, endereço e serviços, no site e no WhatsApp, e encaminha para o agendamento.</p><p class="preco">site + IA a partir de <b>R$ 197</b>/mês</p></div>
    <div class="card"><div class="ib">${ic('relogio')}</div><h3>Agendamento e lembretes</h3><p>Agenda online e lembretes automáticos de consulta no WhatsApp, para diminuir as faltas.</p><p class="preco">adicional sob consulta</p></div>
  </div>
</div></section>

<section style="padding-top:0"><div class="wrap"><div class="escuro">
  <div><h2>Paciente que espera resposta vai para o concorrente</h2><p>Muita gente manda mensagem à noite e no fim de semana. A assistente de IA responde em segundos, com as informações certas da sua clínica, e nunca inventa preço ou diagnóstico.</p></div>
  <div class="mock" aria-hidden="true">
    <small>23:41</small>
    <span class="p">Vocês atendem sábado?</span>
    <span class="r">Atendemos sim, sábado das 8h às 12h! Quer que eu te ajude a marcar um horário pelo WhatsApp?</span>
    <span class="p">Quero sim</span>
  </div>
</div></div></section>

<section style="padding-top:0"><div class="wrap" style="max-width:760px">
  <div class="tit"><h2>Perguntas frequentes</h2></div>
  ${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
</div></section>

<section style="padding-top:0"><div class="wrap"><div class="final">
  <h2>Quer ver como ficaria o site da sua clínica?</h2>
  <p>Mande o nome da clínica e a gente prepara uma prévia grátis.</p>
  <a class="btn" href="${CTA}" target="_blank" rel="noopener">Pedir minha prévia grátis</a>
</div></div></section>
</main>
<footer>CognitivaAI · Recife, PE · Atendimento pelo WhatsApp com ${ag.contato}</footer>
</body>
</html>`;
writeFileSync(ROOT + 'dist/index.html', html);
console.log('página da agência gerada');
