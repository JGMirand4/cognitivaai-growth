// Template de site para clínicas (página única + assistente IA embutido).
import { NICHOS } from './nichos.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wa = (num, txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;

// Artigo de gênero para o nome do negócio ("o Buddha Spa", "a Toque Dental")
export function artigo(nome) {
  return /^(spa|studio|est[uú]dio|espa[cç]o|n[uú]cleo|centro|consult[oó]rio|buddha|dr\.?\s|instituto|sal[aã]o|ateli[eê])/i.test(nome) ? 'o' : 'a';
}
export const da = nome => (artigo(nome) === 'o' ? 'do ' : 'da ') + nome;

export function nomeCurto(nome) {
  // "Dr. Rodrigo Jucá | Precision Odontologia" -> "Dr. Rodrigo Jucá"; remove sufixos de SEO do Google Maps
  return nome.split(/\s[|•–]\s|\s-\s/)[0].trim();
}

export function renderSite(d, agencia, { previa = true } = {}) {
  const n = NICHOS[d.nicho] || NICHOS.Odontologia;
  const nome = nomeCurto(d.nome);
  const zap = d.whatsapp ? wa(d.whatsapp, `Olá! Vim pelo site ${da(nome)} e gostaria de agendar um horário.`) : '#contato';
  const estrelas = d.nota ? '★'.repeat(Math.round(d.nota)) + '☆'.repeat(5 - Math.round(d.nota)) : '';
  const mapa = `https://www.google.com/maps?q=${encodeURIComponent(d.nome + ', ' + d.endereco)}&output=embed`;
  const reviews = (d.reviews || []).filter(r => r.texto && r.texto.length > 40 && r.nota >= 4).slice(0, 3);
  const contatoAgencia = agencia.whatsapp
    ? wa(agencia.whatsapp, `Oi ${agencia.contato}! Vi a prévia do site ${da(nome)} e quero saber mais.`) : '';

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(nome)} · ${esc(d.bairro)}, Recife</title>
<meta name="description" content="${esc(n.subtitulo)} ${esc(d.bairro)}, Recife.">
${previa ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': d.nicho === 'Odontologia' ? 'Dentist' : 'BeautySalon',
    name: nome, address: d.endereco, telephone: d.telefone,
    aggregateRating: d.nota ? { '@type': 'AggregateRating', ratingValue: d.nota, reviewCount: d.avaliacoes } : undefined,
  }).replace(/</g, '\\u003c')}</script>
<style>
:root{--cor:${n.cor};--clara:${n.corClara};--escura:${n.corTexto};--fundo:#fafaf9;--texto:#1c1917;--suave:#57534e;--borda:#e7e5e4;--card:#fff}
*{box-sizing:border-box;margin:0}
body{font-family:Inter,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.15;color:var(--escura)}
a{color:inherit}
.wrap{max-width:1100px;margin:0 auto;padding:0 20px}
.previa{background:#1c1917;color:#fafaf9;font-size:.85rem;text-align:center;padding:8px 16px}
.previa a{color:#fde68a;font-weight:600}
header{position:sticky;top:0;z-index:10;background:rgba(250,250,249,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--borda)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
.marca{font-family:Fraunces,serif;font-size:1.25rem;font-weight:600;color:var(--escura);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
nav a{margin-left:20px;text-decoration:none;color:var(--suave);font-size:.95rem}
nav a:hover{color:var(--cor)}
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--cor);color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;border:0;cursor:pointer;font-size:1rem}
.btn:hover{filter:brightness(1.08)}
.btn.sec{background:transparent;color:var(--escura);border:1.5px solid var(--escura)}
.hero{padding:56px 0 64px}
.hero .wrap{display:grid;grid-template-columns:1.1fr 1fr;gap:48px;align-items:center}
.hero h1{font-size:clamp(2.1rem,4.5vw,3.4rem);margin:14px 0 16px}
.hero p{color:var(--suave);font-size:1.12rem;max-width:34ch}
.selo{display:inline-flex;align-items:center;gap:8px;background:var(--clara);color:var(--escura);padding:6px 14px;border-radius:999px;font-size:.9rem;font-weight:500}
.selo b{color:#b45309;letter-spacing:1px}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.hero img{width:100%;aspect-ratio:4/3.4;object-fit:cover;border-radius:28px;box-shadow:0 30px 60px -30px rgba(0,0,0,.35)}
section{padding:72px 0}
.titulo-sec{text-align:center;max-width:640px;margin:0 auto 40px}
.titulo-sec h2{font-size:clamp(1.7rem,3vw,2.3rem);margin-bottom:10px}
.titulo-sec p{color:var(--suave)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:var(--card);border:1px solid var(--borda);border-radius:20px;padding:26px}
.card .ic{font-size:1.7rem;width:52px;height:52px;display:grid;place-items:center;background:var(--clara);border-radius:14px;margin-bottom:14px}
.card h3{font-size:1.15rem;margin-bottom:6px}
.card p{color:var(--suave);font-size:.95rem}
.sobre{background:var(--clara)}
.sobre .wrap{display:grid;grid-template-columns:1fr 1.1fr;gap:48px;align-items:center}
.sobre img{width:100%;border-radius:24px;aspect-ratio:4/3;object-fit:cover}
.sobre ul{list-style:none;padding:0;margin-top:20px;display:grid;gap:16px}
.sobre li b{display:block;color:var(--escura)}
.sobre li span{color:var(--suave)}
.depo{font-size:.98rem}
.depo .est{color:#b45309;letter-spacing:2px;margin-bottom:10px}
.depo footer{margin-top:14px;font-weight:600;color:var(--escura);font-size:.9rem}
.depo footer span{font-weight:400;color:var(--suave)}
.contato .wrap{display:grid;grid-template-columns:1fr 1.2fr;gap:32px}
.contato iframe{width:100%;height:100%;min-height:320px;border:0;border-radius:20px}
.horarios{list-style:none;padding:0;margin:16px 0 24px}
.horarios li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--borda);font-size:.95rem;text-transform:capitalize}
.cta{background:var(--escura);color:#fff;text-align:center;border-radius:28px;padding:56px 24px}
.cta h2{color:#fff;font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:12px}
.cta p{opacity:.85;margin-bottom:24px}
.cta .btn{background:#fff;color:var(--escura)}
.rodape{padding:32px 0 100px;color:var(--suave);font-size:.85rem;text-align:center}
.rodape a{color:var(--suave)}
.zap{position:fixed;right:20px;bottom:20px;width:58px;height:58px;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.25);z-index:20}
.zap svg{width:30px;height:30px;fill:#fff}
/* assistente IA */
.ia-btn{position:fixed;left:20px;bottom:20px;z-index:20;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--borda);border-radius:999px;padding:10px 18px 10px 10px;box-shadow:0 10px 24px rgba(0,0,0,.15);cursor:pointer;font:600 .92rem Inter,sans-serif;color:var(--escura)}
.ia-btn .dot{width:36px;height:36px;border-radius:50%;background:var(--cor);display:grid;place-items:center;color:#fff;font-size:1.1rem}
.ia{position:fixed;left:20px;bottom:88px;width:min(380px,calc(100vw - 40px));height:min(540px,calc(100vh - 120px));background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;z-index:30;border:1px solid var(--borda)}
.ia.aberto{display:flex}
.ia-top{background:var(--cor);color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}
.ia-top b{display:block}
.ia-top small{opacity:.85}
.ia-top button{background:none;border:0;color:#fff;font-size:1.4rem;cursor:pointer}
.ia-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#fafaf9}
.msg{max-width:85%;padding:10px 14px;border-radius:16px;font-size:.93rem;white-space:pre-wrap}
.msg.bot{background:#fff;border:1px solid var(--borda);align-self:flex-start;border-bottom-left-radius:4px}
.msg.eu{background:var(--cor);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
.sugs{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px;background:#fafaf9}
.sugs button{border:1px solid var(--cor);color:var(--cor);background:#fff;border-radius:999px;padding:6px 12px;font-size:.82rem;cursor:pointer}
.ia form{display:flex;border-top:1px solid var(--borda)}
.ia input{flex:1;border:0;padding:14px 16px;font:inherit;outline:none}
.ia form button{border:0;background:none;color:var(--cor);font-weight:600;padding:0 16px;cursor:pointer}
.ia-aviso{font-size:.72rem;color:var(--suave);text-align:center;padding:6px;background:#fafaf9}
@media (max-width:860px){
  nav{display:none}
  .hero .wrap,.sobre .wrap,.contato .wrap{grid-template-columns:1fr}
  .hero{padding-top:28px}
  .grid{grid-template-columns:1fr}
  section{padding:56px 0}
  .ia-btn span.txt{display:none}
  .ia-btn{padding:10px}
}
@media (min-width:861px) and (max-width:1000px){.grid{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
${previa ? `<div class="previa">✨ Prévia gratuita criada pela <b>${esc(agencia.nome)}</b> para ${esc(nome)}. Textos e serviços ilustrativos, ajustamos tudo para você.${contatoAgencia ? ` <a href="${contatoAgencia}" target="_blank" rel="noopener">Quero este site →</a>` : ''}</div>` : ''}
<header><div class="wrap">
  <a class="marca" href="#">${esc(nome)}</a>
  <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a>${reviews.length ? '<a href="#depoimentos">Depoimentos</a>' : ''}<a href="#contato">Contato</a></nav>
  <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar</a>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <div>
    ${d.nota ? `<span class="selo"><b>${estrelas}</b> ${String(d.nota).replace('.', ',')} no Google · ${d.avaliacoes} avaliações</span>` : ''}
    <h1>${esc(n.titulo(d.bairro))}</h1>
    <p>${esc(n.subtitulo)}</p>
    <div class="acoes">
      <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar pelo WhatsApp</a>
      <button class="btn sec" onclick="abrirIA()">Tirar dúvidas agora</button>
    </div>
  </div>
  <img src="${n.imagens.hero}" alt="Ambiente ${esc(da(nome))}" loading="eager">
</div></section>

<section id="servicos"><div class="wrap">
  <div class="titulo-sec"><h2>Como podemos cuidar de você</h2><p>Tratamentos realizados com planejamento individual e acompanhamento próximo.</p></div>
  <div class="grid">${n.servicos.map(([ic, t, p]) => `<div class="card"><div class="ic">${ic}</div><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

<section class="sobre" id="sobre"><div class="wrap">
  <img src="${n.imagens.sobre}" alt="Recepção ${esc(da(nome))}" loading="lazy">
  <div>
    <h2>Por que escolher ${esc(artigo(nome))} ${esc(nome)}</h2>
    <ul>${n.diferenciais.map(([t, p]) => `<li><b>${esc(t)}</b><span>${esc(p)}</span></li>`).join('')}
    ${d.avaliacoes ? `<li><b>${d.avaliacoes} avaliações no Google</b><span>Nota ${String(d.nota).replace('.', ',')} dada por quem já foi atendido.</span></li>` : ''}</ul>
  </div>
</div></section>

${reviews.length ? `<section id="depoimentos"><div class="wrap">
  <div class="titulo-sec"><h2>Quem já foi atendido recomenda</h2><p>Avaliações reais publicadas no Google.</p></div>
  <div class="grid">${reviews.map(r => `<blockquote class="card depo"><div class="est">${'★'.repeat(r.nota)}</div>${esc(r.texto.length > 260 ? r.texto.slice(0, 257).trimEnd() + '…' : r.texto)}<footer>${esc(r.autor)} <span>· Google</span></footer></blockquote>`).join('')}</div>
</div></section>` : ''}

<section class="contato" id="contato"><div class="wrap">
  <div>
    <h2>Visite a gente</h2>
    <p style="color:var(--suave);margin-top:10px">${esc(d.endereco)}</p>
    ${d.horarios?.length ? `<ul class="horarios">${d.horarios.map(h => { const [dia, ...r] = h.split(': '); return `<li><span>${esc(dia)}</span><span>${esc(r.join(': '))}</span></li>`; }).join('')}</ul>` : '<div style="height:20px"></div>'}
    <div class="acoes" style="margin-top:0"><a class="btn" href="${zap}" target="_blank" rel="noopener">Falar no WhatsApp</a>${d.telefone ? `<a class="btn sec" href="tel:${esc(d.telefone.replace(/\D/g, ''))}">Ligar ${esc(d.telefone)}</a>` : ''}</div>
  </div>
  <iframe src="${mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa"></iframe>
</div></section>

<section><div class="wrap"><div class="cta">
  <h2>Pronto para marcar seu horário?</h2>
  <p>Atendimento rápido pelo WhatsApp. Ou tire suas dúvidas agora com a nossa assistente virtual.</p>
  <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar agora</a>
</div></div></section>
</main>

<div class="rodape wrap">
  © ${new Date().getFullYear()} ${esc(nome)} · ${esc(d.bairro)}, Recife – PE${n.rodapeLegal ? ` · ${esc(n.rodapeLegal)}` : ''}<br>
  Fotos: ${esc(n.creditos)} (Unsplash) · Site e assistente IA por <b>${esc(agencia.nome)}</b>
</div>

${d.whatsapp ? `<a class="zap" href="${zap}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg></a>` : ''}

<button class="ia-btn" onclick="abrirIA()"><span class="dot">✦</span><span class="txt">Assistente IA · tire suas dúvidas</span></button>
<div class="ia" id="ia" role="dialog" aria-label="Assistente virtual">
  <div class="ia-top"><div><b>Assistente ${esc(da(nome))}</b><small>Responde na hora, 24h por dia</small></div><button onclick="fecharIA()" aria-label="Fechar">×</button></div>
  <div class="ia-msgs" id="msgs"><div class="msg bot">Olá! 👋 Sou a assistente virtual ${esc(da(nome))}. Posso ajudar com horários, endereço, serviços e agendamento. Como posso ajudar?</div></div>
  <div class="sugs" id="sugs">${n.sugestoesChat.map(s => `<button>${esc(s)}</button>`).join('')}</div>
  <form id="f"><input id="q" placeholder="Digite sua pergunta..." autocomplete="off" maxlength="400"><button>Enviar</button></form>
  <div class="ia-aviso">Assistente de IA${previa ? ` · demonstração ${esc(agencia.nome)}` : ''}</div>
</div>
<script>
const SLUG=${JSON.stringify(d.slug)}, hist=[];
const ia=document.getElementById('ia'), msgs=document.getElementById('msgs'), q=document.getElementById('q');
function abrirIA(){ia.classList.add('aberto');q.focus()}
function fecharIA(){ia.classList.remove('aberto')}
function add(t,c){const e=document.createElement('div');e.className='msg '+c;e.textContent=t;msgs.appendChild(e);msgs.scrollTop=msgs.scrollHeight;return e}
async function enviar(t){
  t=t.trim(); if(!t) return; document.getElementById('sugs').style.display='none';
  add(t,'eu'); hist.push({role:'user',content:t}); q.value='';
  const w=add('digitando…','bot');
  try{
    const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:SLUG,mensagens:hist.slice(-10)})});
    const j=await r.json(); w.textContent=j.resposta||'Desculpe, não consegui responder agora. Fale com a gente pelo WhatsApp!';
    hist.push({role:'assistant',content:w.textContent});
  }catch(e){w.textContent='Sem conexão no momento. Fale com a gente pelo WhatsApp!'}
}
document.getElementById('f').onsubmit=e=>{e.preventDefault();enviar(q.value)};
document.querySelectorAll('#sugs button').forEach(b=>b.onclick=()=>enviar(b.textContent));
</script>
</body>
</html>`;
}
