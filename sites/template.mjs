// Template de site para clínicas (página única + assistente IA embutido).
import { NICHOS, ICONES } from './nichos.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wa = (num, txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
const ic = (nome, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ''}</svg>`;
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Artigo de gênero para o nome do negócio ("o Buddha Spa", "a Toque Dental")
export function artigo(nome) {
  return /^(spa|studio|est[uú]dio|espa[cç]o|n[uú]cleo|centro|consult[oó]rio|buddha|dr\.?\s|instituto|sal[aã]o|ateli[eê])/i.test(nome) ? 'o' : 'a';
}
export const da = nome => (artigo(nome) === 'o' ? 'do ' : 'da ') + nome;

export function nomeCurto(nome) {
  // "Dr. Rodrigo Jucá | Precision Odontologia" -> "Dr. Rodrigo Jucá"; remove sufixos de SEO do Google Maps
  return nome.split(/\s[|•–]\s|\s-\s/)[0].trim();
}
const iniciais = n => n.replace(/^(dr|dra)\.?\s+/i, '').split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const nota = n => Number(n).toFixed(1).replace('.', ',');

export function renderSite(d, agencia, { previa = true } = {}) {
  const n = NICHOS[d.nicho] || NICHOS.Odontologia;
  const h = hash(d.slug || d.nome);
  const pal = n.paletas[h % n.paletas.length];
  // Versão final: usa fotos, logo, serviços e CRO enviados pelo cliente
  const fotosProprias = (d.fotos || []).length > 0;
  const [imgHero, imgSobre] = fotosProprias ? [d.fotos[0], d.fotos[1] || d.fotos[0]] : n.imagens[(h >>> 3) % n.imagens.length];
  const icPadrao = d.nicho === 'Odontologia' ? 'dente' : 'folha';
  const servicos = (d.servicos || []).length
    ? d.servicos.slice(0, 9).map(t => { const m = n.servicos.find(([, tt]) => tt.toLowerCase().split(' ')[0] === String(t).toLowerCase().split(' ')[0]); return [m ? m[0] : icPadrao, t, m ? m[2] : '']; })
    : n.servicos;
  const legal = d.cro ? `Responsável técnico: ${d.cro}` : n.rodapeLegal;
  const nome = nomeCurto(d.nome);
  const marcaHtml = d.logo ? `<img class="logo-img" src="${d.logo}" alt="${esc(nome)}">` : `<div class="mono">${esc(iniciais(nome))}</div>`;
  const zap = d.whatsapp ? wa(d.whatsapp, `Olá! Vim pelo site ${da(nome)} e gostaria de agendar um horário.`) : '#contato';
  const mapa = `https://www.google.com/maps?q=${encodeURIComponent(d.nome + ', ' + d.endereco)}&output=embed`;
  const reviews = (d.reviews || []).filter(r => r.texto && r.texto.length > 40 && r.nota >= 4).slice(0, 3);
  const contatoAgencia = agencia.whatsapp ? wa(agencia.whatsapp, `Oi ${agencia.contato}! Vi a prévia do site ${da(nome)} e quero saber mais.`) : '';
  const destaque = reviews.length > 1 ? [...reviews].sort((a, b) => b.texto.length - a.texto.length)[0] : null;
  const horarios = (d.horarios || []).map(x => { const [dia, ...r] = x.split(': '); return [dia, r.join(': ')]; });

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(nome)} · ${esc(d.bairro)}, Recife</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(nome)} · ${esc(d.bairro)}, Recife">
<meta property="og:description" content="${d.nota ? `Nota ${nota(d.nota)} no Google com ${d.avaliacoes} avaliações. ` : ''}${esc(n.subtitulo)}">
<meta property="og:image" content="${imgHero.replace('w=1400', 'w=1200&h=630')}">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='${pal.escura}'/><text x='32' y='42' font-family='Georgia,serif' font-size='28' font-weight='600' fill='white' text-anchor='middle'>${iniciais(nome)}</text></svg>`)}">
<meta name="description" content="${esc(n.subtitulo)} ${esc(d.bairro)}, Recife.">
<meta name="theme-color" content="${pal.cor}">
${previa ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': d.nicho === 'Odontologia' ? 'Dentist' : 'BeautySalon',
    name: nome, address: d.endereco, telephone: d.telefone,
    aggregateRating: d.nota ? { '@type': 'AggregateRating', ratingValue: d.nota, reviewCount: d.avaliacoes } : undefined,
  }).replace(/</g, '\\u003c')}</script>
<style>
:root{--cor:${pal.cor};--clara:${pal.clara};--escura:${pal.escura};--fundo:#fbfaf8;--texto:#1c1917;--suave:#5c5752;--borda:#ebe7e2;--card:#fff;--raio:22px;--sombra:0 1px 2px rgba(28,25,23,.04),0 12px 32px -12px rgba(28,25,23,.12)}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:Inter,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6;font-size:16px}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.12;color:var(--escura);font-weight:600;letter-spacing:-.01em}
a{color:inherit}
img{display:block;max-width:100%;height:auto}
.ico{width:22px;height:22px;flex:none}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.previa{background:#1c1917;color:#e7e5e4;font-size:.8rem;padding:9px 16px;display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;text-align:center}
.previa b{color:#fff}
.previa a{background:#fde68a;color:#1c1917;text-decoration:none;font-weight:600;padding:3px 10px;border-radius:99px;white-space:nowrap}
header{position:sticky;top:0;z-index:20;background:rgba(251,250,248,.88);backdrop-filter:saturate(1.4) blur(10px);-webkit-backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid var(--borda)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:66px;gap:12px}
.marca{display:flex;align-items:center;gap:10px;text-decoration:none;min-width:0}
.logo-img{height:40px;width:auto;max-width:140px;object-fit:contain}
.mono{width:38px;height:38px;border-radius:12px;background:var(--escura);color:#fff;display:grid;place-items:center;font:600 .95rem Fraunces,serif;flex:none}
.marca span{font:600 1.12rem Fraunces,serif;color:var(--escura);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
nav{display:flex;gap:26px}
nav a{text-decoration:none;color:var(--suave);font-size:.94rem;font-weight:500}
nav a:hover{color:var(--cor)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--cor);color:#fff;text-decoration:none;padding:14px 24px;border-radius:14px;font:600 1rem Inter,sans-serif;border:0;cursor:pointer;transition:transform .15s,box-shadow .15s,filter .15s;box-shadow:0 8px 20px -8px var(--cor)}
.btn:hover{transform:translateY(-1px);filter:brightness(1.06)}
.btn.sec{background:#fff;color:var(--escura);border:1.5px solid var(--borda);box-shadow:none}
.btn.sec:hover{border-color:var(--cor)}
.btn.peq{padding:10px 18px;font-size:.92rem;border-radius:12px}
.hero{position:relative;padding:44px 0 56px;overflow:hidden}
.hero:before{content:"";position:absolute;inset:-30% -10% auto 40%;height:520px;background:radial-gradient(closest-side,var(--clara),transparent);opacity:.9;z-index:-1}
.hero .wrap{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
.selo{display:inline-flex;align-items:center;gap:8px;color:var(--cor);font-weight:600;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase}
.selo:before{content:"";width:22px;height:2px;background:var(--cor);border-radius:2px}
.hero h1{font-size:clamp(2.2rem,5vw,3.7rem);margin:14px 0 18px}
.hero h1 em{font-style:italic;font-weight:500;color:var(--cor)}
.hero p.sub{color:var(--suave);font-size:1.13rem;max-width:36ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}
.chip{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid var(--borda);border-radius:99px;padding:7px 13px;font-size:.86rem;color:var(--suave)}
.chip .ico{width:16px;height:16px;color:var(--cor)}
.chip.aberto b{color:#15803d}
.foto{position:relative}
.foto img{width:100%;aspect-ratio:4/4.3;object-fit:cover;border-radius:30px;box-shadow:var(--sombra)}
.foto:after{content:"";position:absolute;inset:auto -14px -14px auto;width:60%;height:60%;border-radius:30px;background:var(--clara);z-index:-1}
.nota{position:absolute;left:-18px;bottom:28px;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-radius:18px;padding:14px 18px;box-shadow:var(--sombra);display:flex;align-items:center;gap:12px}
.nota strong{font:600 1.9rem Fraunces,serif;color:var(--escura);line-height:1}
.nota .est{color:#d97706;letter-spacing:1px;font-size:.95rem}
.nota small{display:block;color:var(--suave);font-size:.78rem}
section{padding:84px 0}
.titulo-sec{max-width:640px;margin:0 auto 44px;text-align:center}
.titulo-sec .selo{justify-content:center}
.titulo-sec h2{font-size:clamp(1.8rem,3.4vw,2.5rem);margin:12px 0 10px}
.titulo-sec p{color:var(--suave)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card{background:var(--card);border:1px solid var(--borda);border-radius:var(--raio);padding:26px;transition:transform .2s,box-shadow .2s,border-color .2s}
.card:hover{transform:translateY(-3px);box-shadow:var(--sombra);border-color:transparent}
.serv .ib{width:50px;height:50px;border-radius:15px;background:var(--clara);color:var(--cor);display:grid;place-items:center;margin-bottom:16px}
.serv h3{font-size:1.18rem;margin-bottom:6px}
.serv p{color:var(--suave);font-size:.95rem}
.sobre{background:linear-gradient(180deg,var(--clara),var(--fundo))}
.sobre .wrap{display:grid;grid-template-columns:1fr 1.1fr;gap:56px;align-items:center}
.sobre img{width:100%;border-radius:28px;aspect-ratio:4/3.2;object-fit:cover;box-shadow:var(--sombra)}
.sobre h2{font-size:clamp(1.8rem,3.2vw,2.4rem);margin:12px 0 22px}
.lista{list-style:none;padding:0;display:grid;gap:18px}
.lista li{display:flex;gap:14px}
.lista .ck{width:30px;height:30px;border-radius:50%;background:var(--cor);color:#fff;display:grid;place-items:center;flex:none}
.lista .ck .ico{width:16px;height:16px;stroke-width:2.6}
.lista b{display:block;color:var(--escura)}
.lista span{color:var(--suave);font-size:.95rem}
.depo{display:flex;flex-direction:column;gap:14px}
.depo .topo{display:flex;align-items:center;gap:12px}
.av{width:42px;height:42px;border-radius:50%;background:var(--clara);color:var(--escura);display:grid;place-items:center;font-weight:600}
.depo .topo b{display:block;font-size:.95rem}
.depo .topo small{color:var(--suave);font-size:.8rem;display:flex;align-items:center;gap:5px}
.depo .est{color:#d97706;letter-spacing:2px}
.depo p{color:#3f3a36;font-size:.96rem}
.g{width:14px;height:14px}
.ia-sec .wrap{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;background:var(--escura);color:#fff;border-radius:32px;padding:56px;position:relative;overflow:hidden}
.ia-sec .wrap:before{content:"";position:absolute;right:-120px;top:-120px;width:360px;height:360px;border-radius:50%;background:var(--cor);opacity:.35;filter:blur(40px)}
.ia-sec h2{color:#fff;font-size:clamp(1.7rem,3vw,2.3rem);margin:12px 0 14px}
.ia-sec .selo{color:#fde68a}.ia-sec .selo:before{background:#fde68a}
.ia-sec p{opacity:.85;margin-bottom:26px}
.ia-sec .btn{background:#fff;color:var(--escura);box-shadow:none}
.mock{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:10px;position:relative}
.mock .b{max-width:85%;padding:10px 14px;border-radius:16px;font-size:.92rem;line-height:1.45}
.mock .eu{align-self:flex-end;background:#fff;color:var(--escura);border-bottom-right-radius:4px}
.mock .ela{align-self:flex-start;background:rgba(255,255,255,.14);border-bottom-left-radius:4px}
.contato .wrap{display:grid;grid-template-columns:1fr 1.15fr;gap:40px;align-items:stretch}
.contato h2{font-size:clamp(1.8rem,3.2vw,2.4rem);margin:12px 0 10px}
.end{display:flex;gap:10px;color:var(--suave);margin:14px 0 20px}
.end .ico{color:var(--cor);margin-top:2px}
.horarios{list-style:none;padding:0;margin:0 0 26px;background:#fff;border:1px solid var(--borda);border-radius:18px;overflow:hidden}
.horarios li{display:flex;justify-content:space-between;padding:11px 16px;font-size:.94rem;border-bottom:1px solid var(--borda);text-transform:capitalize}
.horarios li:last-child{border-bottom:0}
.horarios li.hoje{background:var(--clara);font-weight:600;color:var(--escura)}
.mapa{border-radius:24px;overflow:hidden;min-height:340px;border:1px solid var(--borda);background:var(--clara)}
.mapa iframe{width:100%;height:100%;min-height:340px;border:0;display:block}
.cta{background:var(--cor);color:#fff;text-align:center;border-radius:32px;padding:60px 24px;position:relative;overflow:hidden}
.cta h2{color:#fff;font-size:clamp(1.7rem,3.2vw,2.4rem);margin-bottom:12px}
.cta p{opacity:.9;margin-bottom:26px}
.cta .btn{background:#fff;color:var(--escura);box-shadow:none}
.rodape{background:#fff;border-top:1px solid var(--borda);padding:48px 0 36px;color:var(--suave);font-size:.92rem}
.rodape .cols{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:32px;margin-bottom:28px}
.rodape h4{font:600 .78rem Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--escura);margin-bottom:8px}
.rodape p{line-height:1.7}.rodape .marca{margin-bottom:12px}
.rodape a{text-decoration:none;color:var(--cor);font-weight:500}
.rodape .legal{border-top:1px solid var(--borda);padding-top:20px;font-size:.8rem;text-align:center}
.faixa{border-block:1px solid var(--borda);background:#fff}
.faixa .wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));text-align:center}
.faixa .wrap>div{padding:22px 10px;border-left:1px solid var(--borda)}
.faixa .wrap>div:first-child{border-left:0}
.faixa b{display:block;font:600 1.45rem Fraunces,serif;color:var(--escura);line-height:1.2}
.faixa span{font-size:.82rem;color:var(--suave)}
.passos{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;counter-reset:p}
.passo{position:relative;background:#fff;border:1px solid var(--borda);border-radius:var(--raio);padding:28px 26px 26px;overflow:hidden}
.passo .num{font:italic 600 3rem Fraunces,serif;color:var(--clara);position:absolute;right:18px;top:6px;line-height:1}
.passo h3{font-size:1.2rem;margin:4px 0 8px;position:relative}
.passo p{color:var(--suave);font-size:.95rem;position:relative}
.passos-sec{padding-top:0}
.destaque{margin:0 auto 26px;max-width:860px;text-align:center;position:relative;padding:8px 20px 10px}
.destaque .aspas{font:600 5rem/1 Fraunces,serif;color:var(--cor);opacity:.35;display:block;height:46px}
.destaque blockquote{font:italic 500 clamp(1.15rem,2.4vw,1.5rem)/1.5 Fraunces,serif;color:var(--escura)}
.destaque figcaption{margin-top:14px;color:var(--suave);font-size:.9rem}
.destaque figcaption span{color:#d97706;letter-spacing:1px}
.serv{position:relative;overflow:hidden}
.serv:before{content:"";position:absolute;left:0;top:0;right:0;height:3px;background:linear-gradient(90deg,var(--cor),transparent);opacity:0;transition:opacity .2s}
.serv:hover:before{opacity:1}
.flutua{position:fixed;right:22px;bottom:22px;z-index:30;display:flex;flex-direction:column;gap:12px;align-items:flex-end}
.zap{width:58px;height:58px;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.22)}
.zap svg{width:30px;height:30px;fill:#fff}
.ia-btn{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--borda);border-radius:99px;padding:8px 18px 8px 8px;box-shadow:0 10px 24px rgba(0,0,0,.14);cursor:pointer;font:600 .9rem Inter,sans-serif;color:var(--escura)}
.ia-btn .dot{width:36px;height:36px;border-radius:50%;background:var(--cor);display:grid;place-items:center;color:#fff}
.ia-btn .dot .ico{width:18px;height:18px}
.barra{display:none}
.ia{position:fixed;right:22px;bottom:96px;width:min(390px,calc(100vw - 24px));height:min(560px,calc(100dvh - 130px));background:#fff;border-radius:24px;box-shadow:0 30px 70px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;z-index:40;border:1px solid var(--borda)}
.ia.aberto{display:flex}
.ia-top{background:var(--escura);color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.ia-top .quem{display:flex;align-items:center;gap:10px}
.ia-top .dot{width:36px;height:36px;border-radius:50%;background:var(--cor);display:grid;place-items:center}
.ia-top .dot .ico{width:18px;height:18px}
.ia-top b{display:block;font-size:.95rem}
.ia-top small{opacity:.8;font-size:.78rem;display:flex;align-items:center;gap:6px}
.ia-top small:before{content:"";width:7px;height:7px;border-radius:50%;background:#4ade80}
.ia-top button{background:none;border:0;color:#fff;font-size:1.5rem;cursor:pointer;line-height:1}
.ia-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f7f5f2}
.msg{max-width:86%;padding:10px 14px;border-radius:16px;font-size:.93rem;white-space:pre-wrap;line-height:1.45}
.msg.bot{background:#fff;border:1px solid var(--borda);align-self:flex-start;border-bottom-left-radius:4px}
.msg.eu{background:var(--cor);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
.sugs{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px;background:#f7f5f2}
.sugs button{border:1px solid var(--cor);color:var(--cor);background:#fff;border-radius:99px;padding:7px 12px;font-size:.82rem;cursor:pointer}
.ia form{display:flex;border-top:1px solid var(--borda);background:#fff}
.ia input{flex:1;border:0;padding:15px 16px;font:inherit;outline:none;min-width:0}
.ia form button{border:0;background:none;color:var(--cor);font-weight:600;padding:0 16px;cursor:pointer}
.ia-aviso{font-size:.72rem;color:var(--suave);text-align:center;padding:6px;background:#fff}
.rev{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease}
.rev.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rev{opacity:1;transform:none;transition:none}html{scroll-behavior:auto}}
@media (max-width:900px){
  nav{display:none}
  .hero{padding:20px 0 44px}
  .hero .wrap,.sobre .wrap,.contato .wrap,.ia-sec .wrap{grid-template-columns:1fr;gap:32px}
  .hero .foto{order:-1}
  .foto img{aspect-ratio:4/3;border-radius:24px}
  .foto:after{display:none}
  .nota{left:12px;bottom:-22px;padding:10px 14px}
  .nota strong{font-size:1.5rem}
  .hero h1{margin-top:22px}
  .acoes .btn{flex:1 1 100%}
  .grid{grid-template-columns:1fr;gap:12px}
  .serv{display:grid;grid-template-columns:auto 1fr;column-gap:16px;padding:20px}
  .serv .ib{margin:0;grid-row:span 2}
  section{padding:60px 0}
  .ia-sec .wrap{padding:36px 24px;border-radius:26px}
  .cta{border-radius:26px;padding:44px 22px}
  .flutua{display:none}
  .barra{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:30;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);backdrop-filter:blur(10px);border-top:1px solid var(--borda)}
  .barra .btn{flex:1;padding:13px 10px;font-size:.95rem}
  .barra .btn.sec .ico{color:var(--cor)}
  .rodape{padding-bottom:110px}
  .rodape .cols{grid-template-columns:1fr;gap:20px}
  .faixa .wrap{grid-template-columns:repeat(2,1fr)}
  .faixa .wrap>div:nth-child(3){border-left:0}
  .faixa .wrap>div:nth-child(n+3){border-top:1px solid var(--borda)}
  .passos{grid-template-columns:1fr;gap:12px}
  .ia{right:12px;left:12px;width:auto;bottom:84px;height:calc(100dvh - 110px)}
}
@media (min-width:901px) and (max-width:1060px){.grid{grid-template-columns:repeat(2,1fr)}}
</style>
</head>
<body>
${previa ? `<div class="previa"><span>✨ Prévia criada pela <b>${esc(agencia.nome)}</b> para ${esc(nome)}</span>${contatoAgencia ? `<a href="${contatoAgencia}" target="_blank" rel="noopener">Quero este site</a>` : ''}</div>` : ''}
<header><div class="wrap">
  <a class="marca" href="#">${marcaHtml}<span>${esc(nome)}</span></a>
  <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a>${reviews.length ? '<a href="#depoimentos">Depoimentos</a>' : ''}<a href="#contato">Contato</a></nav>
  <a class="btn peq" href="${zap}" target="_blank" rel="noopener">Agendar</a>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <div>
    <span class="selo">${esc(n.selo)} · ${esc(d.bairro)}</span>
    <h1>${n.titulo(esc(d.bairro))}</h1>
    <p class="sub">${esc(n.subtitulo)}</p>
    <div class="acoes">
      <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar pelo WhatsApp ${ic('seta')}</a>
      <button class="btn sec" onclick="abrirIA()">${ic('brilho')} Tirar dúvidas agora</button>
    </div>
    <div class="chips">
      <span class="chip">${ic('pin')} ${esc(d.bairro)}, Recife</span>
      ${horarios.length ? `<span class="chip" id="status">${ic('relogio')} Ver horários</span>` : ''}
    </div>
  </div>
  <div class="foto">
    <img src="${imgHero}" alt="Ambiente ${esc(da(nome))}" loading="eager" fetchpriority="high" width="1400" height="1500">
    ${d.nota ? `<div class="nota"><strong>${nota(d.nota)}</strong><div><span class="est">★★★★★</span><small>${d.avaliacoes} avaliações no Google</small></div></div>` : ''}
  </div>
</div></section>

<div class="faixa"><div class="wrap">
  ${d.nota ? `<div><b>${nota(d.nota)} ★</b><span>nota no Google</span></div><div><b>${d.avaliacoes}</b><span>avaliações</span></div>` : ''}
  <div><b>24h</b><span>tire dúvidas com a assistente</span></div>
  <div><b>${esc(d.bairro)}</b><span>Recife, PE</span></div>
</div></div>

<section id="servicos"><div class="wrap">
  <div class="titulo-sec rev"><span class="selo">Serviços</span><h2>Como podemos cuidar de você</h2><p>Atendimento com planejamento individual e acompanhamento próximo.</p></div>
  <div class="grid">${servicos.map(([i, t, p]) => `<div class="card serv rev"><div class="ib">${ic(i)}</div><h3>${esc(t)}</h3>${p ? `<p>${esc(p)}</p>` : ''}</div>`).join('')}</div>
</div></section>

<section class="sobre" id="sobre"><div class="wrap">
  <img class="rev" src="${imgSobre}" alt="Espaço ${esc(da(nome))}" loading="lazy" width="1400" height="1120">
  <div class="rev">
    <span class="selo">Por que nós</span>
    <h2>Por que escolher ${esc(artigo(nome))} ${esc(nome)}</h2>
    <ul class="lista">${n.diferenciais.map(([t, p]) => `<li><span class="ck">${ic('check')}</span><div><b>${esc(t)}</b><span>${esc(p)}</span></div></li>`).join('')}
    ${d.avaliacoes ? `<li><span class="ck">${ic('check')}</span><div><b>${d.avaliacoes} avaliações no Google</b><span>Nota ${nota(d.nota)} dada por quem já foi atendido.</span></div></li>` : ''}</ul>
  </div>
</div></section>

<section class="passos-sec"><div class="wrap">
  <div class="titulo-sec rev"><span class="selo">Primeira visita</span><h2>Como funciona o seu primeiro atendimento</h2></div>
  <div class="passos">${n.passos.map(([t, p], i) => `<div class="passo rev"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

${reviews.length ? `<section id="depoimentos"><div class="wrap">
  <div class="titulo-sec rev"><span class="selo">Depoimentos</span><h2>Quem já foi atendido recomenda</h2><p>Avaliações reais publicadas no Google.</p></div>
  ${(() => { const r = destaque; if (!r) return ''; return `<figure class="destaque rev"><span class="aspas">“</span><blockquote>${esc(r.texto.length > 320 ? r.texto.slice(0, 317).trimEnd() + '…' : r.texto)}</blockquote><figcaption>${esc(r.autor)} · <span>${'★'.repeat(r.nota)}</span> no Google</figcaption></figure>`; })()}
  <div class="grid">${reviews.filter(r => r !== destaque).map(r => `<div class="card depo rev"><div class="topo"><div class="av">${esc(iniciais(r.autor) || '★')}</div><div><b>${esc(r.autor)}</b><small><svg class="g" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.4-.2-2H12v3.9h6c-.1 1-.8 2.5-2.3 3.5l3.5 2.7c2.1-1.9 3.4-4.8 3.4-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-.9.6-2.2 1.1-3.8 1.1-2.9 0-5.4-1.9-6.3-4.6l-3.6 2.8C3.9 20.5 7.6 23 12 23z"/><path fill="#FBBC05" d="M5.7 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.5.4-2.1L2.1 7.1C1.4 8.6 1 10.2 1 12s.4 3.4 1.1 4.9z"/><path fill="#EA4335" d="M12 5.3c2.1 0 3.5.9 4.3 1.7l3.1-3C17.5 2.1 15 1 12 1 7.6 1 3.9 3.5 2.1 7.1l3.6 2.8C6.6 7.2 9.1 5.3 12 5.3z"/></svg> Google</small></div></div><div class="est">${'★'.repeat(r.nota)}</div><p>${esc(r.texto.length > 240 ? r.texto.slice(0, 237).trimEnd() + '…' : r.texto)}</p></div>`).join('')}</div>
</div></section>` : ''}

<section class="ia-sec"><div class="wrap rev">
  <div>
    <span class="selo">Atendimento 24h</span>
    <h2>Tire suas dúvidas agora, a qualquer hora</h2>
    <p>Nossa assistente virtual responde na hora sobre horários, endereço e serviços, e te ajuda a agendar pelo WhatsApp.</p>
    <button class="btn" onclick="abrirIA()">${ic('brilho')} Conversar com a assistente</button>
  </div>
  <div class="mock" aria-hidden="true">
    <div class="b eu">${esc(n.sugestoesChat[0])}</div>
    <div class="b ela">Claro! Te passo os horários e já posso te ajudar a agendar pelo WhatsApp. Quer marcar? 😊</div>
    <div class="b eu">Quero sim!</div>
  </div>
</div></section>

<section class="contato" id="contato"><div class="wrap">
  <div class="rev">
    <span class="selo">Contato</span>
    <h2>Visite a gente</h2>
    <p class="end">${ic('pin')} <span>${esc(d.endereco)}</span></p>
    ${horarios.length ? `<ul class="horarios" id="horarios">${horarios.map(([dia, hr], i) => `<li data-i="${i}"><span>${esc(dia)}</span><span>${esc(hr)}</span></li>`).join('')}</ul>` : ''}
    <div class="acoes" style="margin-top:0"><a class="btn" href="${zap}" target="_blank" rel="noopener">Falar no WhatsApp</a>${d.telefone ? `<a class="btn sec" href="tel:${esc(d.telefone.replace(/\D/g, ''))}">${ic('fone')} ${esc(d.telefone)}</a>` : ''}</div>
  </div>
  <div class="mapa rev"><iframe src="${mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa de localização"></iframe></div>
</div></section>

<section style="padding-top:0"><div class="wrap"><div class="cta rev">
  <h2>Pronto para marcar seu horário?</h2>
  <p>Atendimento rápido pelo WhatsApp, ou tire suas dúvidas agora com a assistente virtual.</p>
  <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar agora ${ic('seta')}</a>
</div></div></section>
</main>

<footer class="rodape"><div class="wrap">
  <div class="cols">
    <div><a class="marca" href="#">${marcaHtml}<span>${esc(nome)}</span></a><p>${esc(n.subtitulo)}</p></div>
    <div><h4>Endereço</h4><p>${esc(d.endereco)}</p></div>
    <div><h4>Contato</h4><p>${d.whatsapp ? `<a href="${zap}" target="_blank" rel="noopener">WhatsApp</a><br>` : ''}${d.telefone ? `<a href="tel:${esc(d.telefone.replace(/\D/g, ''))}">${esc(d.telefone)}</a>` : ''}</p></div>
  </div>
  <div class="legal">© ${new Date().getFullYear()} ${esc(nome)}${legal ? ` · ${esc(legal)}` : ''}${fotosProprias ? '' : ' · Fotos ilustrativas: Unsplash'} · Site e assistente IA por <b>${esc(agencia.nome)}</b></div>
</div></footer>

<div class="flutua">
  <button class="ia-btn" onclick="abrirIA()"><span class="dot">${ic('brilho')}</span>Assistente IA · tire suas dúvidas</button>
  ${d.whatsapp ? `<a class="zap" href="${zap}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg></a>` : ''}
</div>
<div class="barra">
  <button class="btn sec" onclick="abrirIA()">${ic('brilho')} Dúvidas</button>
  <a class="btn" href="${zap}" target="_blank" rel="noopener">Agendar</a>
</div>

<div class="ia" id="ia" role="dialog" aria-label="Assistente virtual">
  <div class="ia-top"><div class="quem"><span class="dot">${ic('brilho')}</span><div><b>Assistente ${esc(da(nome))}</b><small>Online agora · responde na hora</small></div></div><button onclick="fecharIA()" aria-label="Fechar">×</button></div>
  <div class="ia-msgs" id="msgs"><div class="msg bot">Olá! 👋 Sou a assistente virtual ${esc(da(nome))}. Posso ajudar com horários, endereço, serviços e agendamento. Como posso ajudar?</div></div>
  <div class="sugs" id="sugs">${n.sugestoesChat.map(s => `<button>${esc(s)}</button>`).join('')}</div>
  <form id="f"><input id="q" placeholder="Digite sua pergunta..." autocomplete="off" maxlength="400"><button>Enviar</button></form>
  <div class="ia-aviso">Assistente com inteligência artificial${previa ? ` · demonstração ${esc(agencia.nome)}` : ''}</div>
</div>
<script>
var SLUG=${JSON.stringify(d.slug)}, hist=[];
var ia=document.getElementById('ia'), msgs=document.getElementById('msgs'), q=document.getElementById('q');
function abrirIA(){ia.classList.add('aberto');setTimeout(function(){q.focus()},50)}
function fecharIA(){ia.classList.remove('aberto')}
function add(t,c){var e=document.createElement('div');e.className='msg '+c;e.textContent=t;msgs.appendChild(e);msgs.scrollTop=msgs.scrollHeight;return e}
function enviar(t){
  t=t.trim(); if(!t) return; document.getElementById('sugs').style.display='none';
  add(t,'eu'); hist.push({role:'user',content:t}); q.value='';
  var w=add('digitando…','bot');
  fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:SLUG,mensagens:hist.slice(-10)})})
    .then(function(r){return r.json()}).then(function(j){w.textContent=j.resposta||'Desculpe, não consegui responder agora. Fale com a gente pelo WhatsApp!';hist.push({role:'assistant',content:w.textContent});msgs.scrollTop=msgs.scrollHeight})
    .catch(function(){w.textContent='Sem conexão no momento. Fale com a gente pelo WhatsApp!'});
}
document.getElementById('f').onsubmit=function(e){e.preventDefault();enviar(q.value)};
document.querySelectorAll('#sugs button').forEach(function(b){b.onclick=function(){enviar(b.textContent)}});
// Destaca o dia de hoje e mostra se está aberto agora (horário de Recife)
(function(){
  var lis=document.querySelectorAll('#horarios li'); if(!lis.length) return;
  var agora=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Recife'}));
  var i=(agora.getDay()+6)%7, li=lis[i]; if(!li) return; li.classList.add('hoje');
  var txt=li.children[1].textContent, st=document.getElementById('status'); if(!st) return;
  var m=txt.match(/(\\d{1,2}):(\\d{2})\\s*[–-]\\s*(\\d{1,2}):(\\d{2})/), min=agora.getHours()*60+agora.getMinutes();
  if(m){var a=+m[1]*60+ +m[2], f=+m[3]*60+ +m[4];
    st.innerHTML=st.querySelector('svg').outerHTML+(min>=a&&min<f?' <b>Aberto agora</b> · até '+m[3]+':'+m[4]:' Hoje: '+txt);
    if(min>=a&&min<f) st.classList.add('aberto');
  } else st.innerHTML=st.querySelector('svg').outerHTML+' Hoje: '+txt;
})();
// Animação suave ao rolar
(function(){
  var els=document.querySelectorAll('.rev');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();
</script>
</body>
</html>`;
}
