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
// Nome para exibir: sem parênteses, sem " ," e sem CAIXA ALTA ("ROBERTA SAMPAIO" -> "Roberta Sampaio")
const MINUSC = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em']);
export function nomeExibir(nome) {
  let n = nomeCurto(nome).replace(/\s*\([^)]*\)/g, '').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim();
  if (n === n.toUpperCase() && /[A-Z]{4}/.test(n)) n = n.toLowerCase().split(' ').map((w, i) => i && MINUSC.has(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
  return n;
}
const iniciais = n => n.replace(/^(dr|dra)\.?\s+/i, '').split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const nota = n => Number(n).toFixed(1).replace('.', ',');

// Ajusta a largura das fotos do Unsplash; fotos do cliente passam intactas
const tam = (u, w) => /images\.unsplash\.com/.test(u) ? u.replace(/w=\d+/, 'w=' + w) : u;
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const G = '<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.4-.2-2H12v3.9h6c-.1 1-.8 2.5-2.3 3.5l3.5 2.7c2.1-1.9 3.4-4.8 3.4-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-.9.6-2.2 1.1-3.8 1.1-2.9 0-5.4-1.9-6.3-4.6l-3.6 2.8C3.9 20.5 7.6 23 12 23z"/><path fill="#FBBC05" d="M5.7 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.5.4-2.1L2.1 7.1C1.4 8.6 1 10.2 1 12s.4 3.4 1.1 4.9z"/><path fill="#EA4335" d="M12 5.3c2.1 0 3.5.9 4.3 1.7l3.1-3C17.5 2.1 15 1 12 1 7.6 1 3.9 3.5 2.1 7.1l3.6 2.8C6.6 7.2 9.1 5.3 12 5.3z"/></svg>';
const ZAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';
const estrelas = k => '★'.repeat(Math.round(k));
const corta = (t, max) => t.length > max ? t.slice(0, max - 3).trimEnd() + '…' : t;

export function renderSite(d, agencia, { previa = true } = {}) {
  const n = NICHOS[d.nicho] || NICHOS.Odontologia;
  const h = hash(d.slug || d.nome);
  const pal = n.paletas[h % n.paletas.length];
  // Versão final: usa fotos, logo, serviços e CRO enviados pelo cliente
  const fotosProprias = (d.fotos || []).length > 0;
  const stock = n.imagens[(h >>> 3) % n.imagens.length];
  // Prévia: fotos reais da clínica no Google Maps (escolhidas à mão em data/fotos-google.json), servidas pelo Worker
  const g = !fotosProprias && d.google && d.slug ? d.google : null;
  const gUrl = i => `https://cognitiva.dev.br/foto/${d.slug}/${i}`;
  const gResto = g ? g.galeria.filter(i => i !== g.hero) : [];
  const [imgHero, imgSobre, imgDet] = fotosProprias
    ? [d.fotos[0], d.fotos[1] || d.fotos[0], d.fotos[2] || stock[2]]
    : g ? [g.hero != null ? gUrl(g.hero) : stock[0], gResto[0] != null ? gUrl(gResto[0]) : stock[1], gResto[1] != null ? gUrl(gResto[1]) : stock[2]]
    : stock;
  const galeria = g ? gResto.slice(2, 8) : [];
  const fotosServ = Object.values(n.fotosServicos);
  const icPadrao = d.nicho === 'Odontologia' ? 'dente' : 'folha';
  const servicos = ((d.servicos || []).length
    ? d.servicos.slice(0, 9).map((t, i) => { const m = n.servicos.find(([, tt]) => tt.toLowerCase().split(' ')[0] === String(t).toLowerCase().split(' ')[0]); return [m ? m[0] : icPadrao, String(t), m ? m[2] : '', (m && n.fotosServicos[m[1]]) || fotosServ[i % fotosServ.length]]; })
    : n.servicos.map(([i, t, p], k) => [i, t, p, n.fotosServicos[t] || fotosServ[k % fotosServ.length]]));
  const legal = d.cro ? `Responsável técnico: ${d.cro}` : n.rodapeLegal;
  const nome = nomeExibir(d.nome);
  const marcaHtml = d.logo ? `<img class="logo-img" src="${d.logo}" alt="${esc(nome)}">` : `<div class="mono">${esc(iniciais(nome))}</div>`;
  const zap = d.whatsapp ? wa(d.whatsapp, `Olá! Vim pelo site ${da(nome)} e gostaria de agendar um horário.`) : '#contato';
  const mapa = `https://www.google.com/maps?q=${encodeURIComponent(d.nome + ', ' + d.endereco)}&output=embed`;
  const rotas = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.nome + ', ' + d.endereco)}`;
  const reviews = (d.reviews || []).filter(r => r.texto && r.texto.length > 40 && r.nota >= 4).slice(0, 4);
  const contatoAgencia = agencia.whatsapp ? wa(agencia.whatsapp, `Oi ${agencia.contato}! Vi a prévia do site ${da(nome)} e quero saber mais.`) : '';
  const horarios = (d.horarios || []).map(x => { const [dia, ...r] = x.split(': '); return [dia, r.join(': ')]; });
  const temNota = !!d.nota && d.avaliacoes > 0;
  const tel = d.telefone ? d.telefone.replace(/\D/g, '') : '';
  const pergunta = n.sugestoesChat[0];

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(nome)} · ${esc(d.bairro)}, Recife</title>
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(nome)} · ${esc(d.bairro)}, Recife">
<meta property="og:description" content="${temNota ? `Nota ${nota(d.nota)} no Google com ${d.avaliacoes} avaliações. ` : ''}${esc(n.subtitulo)}">
<meta property="og:image" content="${previa && d.slug ? `https://cognitiva.dev.br/${d.slug}/og.jpg` : tam(imgHero, 1200).replace('fit=crop', 'fit=crop&h=630')}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='${pal.escura}'/><text x='32' y='42' font-family='Arial,sans-serif' font-size='26' font-weight='700' fill='${pal.ouro}' text-anchor='middle'>${iniciais(nome)}</text></svg>`)}">
<meta name="description" content="${esc(n.subtitulo)} ${esc(d.bairro)}, Recife.">
<meta name="theme-color" content="${pal.escura}">
${previa ? '<meta name="robots" content="noindex, nofollow">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="preload" as="image" href="${tam(imgHero, 2000)}" fetchpriority="high">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': d.nicho === 'Odontologia' ? 'Dentist' : 'BeautySalon',
    name: nome, address: d.endereco, telephone: d.telefone,
    aggregateRating: temNota ? { '@type': 'AggregateRating', ratingValue: d.nota, reviewCount: d.avaliacoes } : undefined,
  }).replace(/</g, '\\u003c')}</script>
<style>
:root{--cor:${pal.cor};--clara:${pal.clara};--escura:${pal.escura};--ouro:${pal.ouro};--fundo:#faf8f5;--texto:#1d1a17;--suave:#625c56;--borda:#ebe5de;--raio:26px;--sombra:0 2px 4px rgba(20,16,12,.04),0 24px 48px -20px rgba(20,16,12,.22);--serif:'Plus Jakarta Sans',system-ui,sans-serif;--sans:'Plus Jakarta Sans',system-ui,sans-serif}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:var(--sans);color:var(--texto);background:var(--fundo);line-height:1.65;font-size:16px;overflow-x:hidden}
h1,h2,h3{font-family:var(--serif);line-height:1.08;color:var(--escura);font-weight:700;letter-spacing:-.035em}
a{color:inherit}
img{display:block;max-width:100%;height:auto}
.ico{width:22px;height:22px;flex:none}
.g{width:16px;height:16px;flex:none}
.wrap{max-width:1200px;margin:0 auto;padding:0 24px}
/* barra de prévia */
.previa{background:#0d0b09;color:#d6d3d1;font-size:.8rem;padding:9px 16px;display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;text-align:center;position:relative;z-index:60}
.previa b{color:#fff}
.previa a{background:var(--ouro);color:#1c1917;text-decoration:none;font-weight:700;padding:4px 12px;border-radius:99px;white-space:nowrap}
/* cabeçalho: transparente sobre a foto, sólido ao rolar */
header{position:sticky;top:0;z-index:50;height:78px;margin-bottom:-78px;transition:background .35s,box-shadow .35s,height .35s}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:100%;gap:16px}
header.sol{background:rgba(250,248,245,.9);backdrop-filter:saturate(1.5) blur(14px);-webkit-backdrop-filter:saturate(1.5) blur(14px);box-shadow:0 1px 0 var(--borda)}
.marca{display:flex;align-items:center;gap:11px;text-decoration:none;min-width:0}
.logo-img{height:42px;width:auto;max-width:150px;object-fit:contain}
.mono{width:42px;height:42px;border-radius:13px;background:var(--ouro);color:var(--escura);display:grid;place-items:center;font:600 1rem var(--serif);flex:none}
.marca span{font:700 1.15rem var(--serif);letter-spacing:-.02em;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .35s}
header.sol .marca span{color:var(--escura)}
header.sol .mono{background:var(--escura);color:var(--ouro)}
nav{display:flex;gap:30px}
nav a{text-decoration:none;color:rgba(255,255,255,.82);font-size:.93rem;font-weight:600;transition:color .2s;position:relative}
nav a:after{content:"";position:absolute;left:0;right:100%;bottom:-6px;height:2px;background:var(--ouro);transition:right .25s}
nav a:hover{color:#fff}nav a:hover:after{right:0}
header.sol nav a{color:var(--suave)}header.sol nav a:hover{color:var(--escura)}
/* botões */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;background:var(--cor);color:#fff;text-decoration:none;padding:16px 28px;border-radius:99px;font:700 1rem var(--sans);border:0;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s;box-shadow:0 14px 30px -12px ${rgba(pal.cor, .75)};white-space:nowrap}
.btn:hover{transform:translateY(-2px);box-shadow:0 20px 36px -12px ${rgba(pal.cor, .85)}}
.btn .ico{width:19px;height:19px;transition:transform .2s}
.btn:hover .ico.s{transform:translateX(3px)}
.btn.ouro{background:var(--ouro);color:var(--escura);box-shadow:0 14px 30px -12px ${rgba(pal.ouro, .7)}}
.btn.vidro{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:none}
.btn.vidro:hover{background:rgba(255,255,255,.18)}
.btn.sec{background:#fff;color:var(--escura);border:1px solid var(--borda);box-shadow:none}
.btn.sec:hover{border-color:var(--escura)}
.btn.peq{padding:11px 20px;font-size:.9rem}
header .btn.peq{background:var(--ouro);color:var(--escura);box-shadow:none}
header.sol .btn.peq{background:var(--escura);color:#fff}
/* hero */
.hero{position:relative;min-height:min(calc(100svh - 40px),900px);display:flex;align-items:flex-end;color:#fff;overflow:hidden;background:var(--escura);isolation:isolate}
.hero .bg{position:absolute;inset:0;z-index:-2}
.hero .bg img{width:100%;height:100%;object-fit:cover;animation:kb 22s ease-out both}
@keyframes kb{from{transform:scale(1.14)}to{transform:scale(1)}}
.hero:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(95deg,${rgba(pal.escura, .94)} 0%,${rgba(pal.escura, .78)} 38%,${rgba(pal.escura, .2)} 75%,${rgba(pal.escura, .05)} 100%),linear-gradient(0deg,${rgba(pal.escura, .85)} 0%,transparent 45%)}
.hero .wrap{width:100%;padding-top:120px;padding-bottom:56px}
.hero .txt{max-width:700px}
.pill{display:inline-flex;align-items:center;gap:9px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:7px 15px 7px 9px;border-radius:99px;font-size:.82rem;font-weight:600;letter-spacing:.02em}
.pill i{width:8px;height:8px;border-radius:50%;background:var(--ouro);box-shadow:0 0 0 4px ${rgba(pal.ouro, .25)}}
.hero h1{color:#fff;font-size:clamp(2.2rem,5.4vw,4.3rem);margin:20px 0 18px;line-height:1.04}
.hero h1 em{font-style:normal;color:var(--ouro)}
.hero .sub{font-size:clamp(1.05rem,1.6vw,1.22rem);color:rgba(255,255,255,.82);max-width:44ch}
.acoes{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.prova{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.vid{display:flex;align-items:center;gap:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:20px;padding:13px 18px;color:#fff;text-decoration:none}
.vid strong{font:700 2rem/1 var(--serif)}
.vid .est{color:#fbbf24;letter-spacing:2px;font-size:.92rem;line-height:1.1}
.vid small{display:flex;align-items:center;gap:6px;font-size:.78rem;color:rgba(255,255,255,.78)}
.vid .ico{color:var(--ouro)}
.vid b{display:block;font-size:.95rem}
.vid.aberto b{color:#86efac}
.rolar{position:absolute;right:28px;bottom:28px;writing-mode:vertical-rl;font-size:.72rem;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.6);display:flex;align-items:center;gap:12px}
.rolar:after{content:"";width:1px;height:56px;background:linear-gradient(var(--ouro),transparent);animation:des 2.2s ease-in-out infinite}
@keyframes des{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.hero .ent{opacity:0;transform:translateY(22px);animation:ent .9s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes ent{to{opacity:1;transform:none}}
/* faixa corrida */
.corrida{background:var(--escura);color:var(--ouro);overflow:hidden;border-top:1px solid rgba(255,255,255,.08);padding:20px 0}
.corrida .trilho{display:flex;gap:42px;width:max-content;animation:corre 40s linear infinite;font:600 1.25rem var(--serif);letter-spacing:-.01em;white-space:nowrap}
.corrida span{display:flex;align-items:center;gap:42px}
.corrida span:after{content:"✦";font-style:normal;font-size:.85rem;color:rgba(255,255,255,.35)}
@keyframes corre{to{transform:translateX(-50%)}}
/* seções */
section{padding:110px 0}
.eyebrow{display:inline-flex;align-items:center;gap:10px;color:var(--cor);font-weight:700;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase}
.eyebrow:before{content:"";width:28px;height:1.5px;background:currentColor}
.cab{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-bottom:52px}
.cab h2,.titulo h2{font-size:clamp(2.1rem,4.4vw,3.4rem);margin-top:14px}
.cab h2 em,.titulo h2 em,.sobre h2 em,.cta h2 em,.ia-sec h2 em{font-style:normal;color:var(--cor)}
.cab p{color:var(--suave);max-width:38ch}
/* serviços com foto */
.servs{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.sv{position:relative;border-radius:var(--raio);overflow:hidden;background:#fff;border:1px solid var(--borda);transition:transform .35s,box-shadow .35s;display:flex;flex-direction:column}
.sv:hover{transform:translateY(-6px);box-shadow:var(--sombra)}
.sv .ft{position:relative;aspect-ratio:4/3;overflow:hidden;background:var(--clara)}
.sv .ft img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.sv:hover .ft img{transform:scale(1.07)}
.sv .ft:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,${rgba(pal.escura, .55)})}
.sv .num{position:absolute;left:18px;top:16px;z-index:1;font:700 .95rem var(--serif);color:#fff;background:rgba(0,0,0,.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.3);border-radius:99px;padding:3px 11px}
.sv .ib{position:absolute;right:18px;bottom:-24px;z-index:2;width:52px;height:52px;border-radius:16px;background:var(--escura);color:var(--ouro);display:grid;place-items:center;box-shadow:0 10px 24px -8px rgba(0,0,0,.4)}
.sv .cp{padding:26px 24px 24px}
.sv h3{font-size:1.42rem;margin-bottom:8px}
.sv p{color:var(--suave);font-size:.95rem}
.sv .mais{display:inline-flex;align-items:center;gap:6px;margin-top:14px;color:var(--cor);font-weight:700;font-size:.88rem;text-decoration:none}
.sv .mais .ico{width:16px;height:16px;transition:transform .2s}
.sv:hover .mais .ico{transform:translateX(4px)}
.arraste{display:none}
/* sobre */
.espaco .topo-sec{max-width:720px;margin-bottom:34px}.espaco h2{font-size:clamp(1.9rem,3.6vw,2.8rem);margin-top:12px}
.grade-esp{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.grade-esp img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:18px;display:block;background:var(--clara)}
.espaco h2 em{font-style:normal;color:var(--cor)}
.fonte-esp{font-size:.78rem;color:var(--suave);margin-top:14px}
@media(max-width:760px){.grade-esp{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -18px;padding:0 18px}.grade-esp img{flex:0 0 78%;scroll-snap-align:center;grid-column:auto!important}}
.sobre{background:linear-gradient(180deg,var(--fundo),var(--clara) 60%,var(--fundo))}
.sobre .wrap{display:grid;grid-template-columns:1fr 1.05fr;gap:80px;align-items:center}
.cola{position:relative;padding:0 0 70px 0}
.cola .a{width:86%;aspect-ratio:4/5;object-fit:cover;border-radius:28px 140px 28px 28px;box-shadow:var(--sombra)}
.cola .b{position:absolute;right:0;bottom:0;width:52%;aspect-ratio:1;object-fit:cover;border-radius:28px;border:8px solid var(--fundo);box-shadow:var(--sombra)}
.selo-nota{position:absolute;left:-18px;top:38px;background:#fff;border-radius:22px;padding:16px 20px;box-shadow:var(--sombra);display:flex;gap:14px;align-items:center;animation:flut 6s ease-in-out infinite}
.selo-nota strong{font:700 2.3rem/1 var(--serif);color:var(--escura)}
.selo-nota .est{color:#f59e0b;letter-spacing:2px;font-size:.88rem}
.selo-nota small{display:flex;align-items:center;gap:6px;color:var(--suave);font-size:.78rem}
@keyframes flut{50%{transform:translateY(-10px)}}
.sobre h2{font-size:clamp(2rem,4vw,3.1rem);margin:14px 0 18px}
.sobre .intro{color:var(--suave);font-size:1.06rem;margin-bottom:30px}
.difs{display:grid;gap:14px}
.dif{display:flex;gap:16px;align-items:flex-start;background:rgba(255,255,255,.7);border:1px solid var(--borda);border-radius:20px;padding:18px 20px;transition:background .2s,transform .2s}
.dif:hover{background:#fff;transform:translateX(4px)}
.dif .ck{width:40px;height:40px;border-radius:12px;background:var(--escura);color:var(--ouro);display:grid;place-items:center;flex:none}
.dif .ck .ico{width:18px;height:18px;stroke-width:2.4}
.dif b{display:block;color:var(--escura);font-size:1.02rem}
.dif span{color:var(--suave);font-size:.93rem}
.nums{display:flex;gap:36px;margin-top:34px;padding-top:28px;border-top:1px solid var(--borda);flex-wrap:wrap}
.nums b{display:block;font:700 2.4rem/1 var(--serif);color:var(--escura)}
.nums span{font-size:.84rem;color:var(--suave)}
/* passos */
.titulo{text-align:center;max-width:720px;margin:0 auto 60px}
.titulo .eyebrow{justify-content:center}
.titulo p{color:var(--suave);margin-top:14px;font-size:1.05rem}
.passos{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;position:relative}
.passos:before{content:"";position:absolute;top:34px;left:16%;right:16%;height:1px;background:repeating-linear-gradient(90deg,var(--ouro) 0 8px,transparent 8px 16px)}
.passo{text-align:center;position:relative;padding:0 10px}
.passo .n{width:68px;height:68px;margin:0 auto 22px;border-radius:50%;background:var(--escura);color:var(--ouro);display:grid;place-items:center;font:700 1.6rem var(--serif);box-shadow:0 0 0 8px var(--fundo),0 0 0 9px var(--borda)}
.passo h3{font-size:1.4rem;margin-bottom:8px}
.passo p{color:var(--suave);font-size:.96rem;max-width:30ch;margin:0 auto}
/* depoimentos */
.depos{background:var(--escura);color:#fff;position:relative;overflow:hidden}
.depos:before{content:"";position:absolute;width:620px;height:620px;border-radius:50%;background:radial-gradient(closest-side,${rgba(pal.cor, .55)},transparent);left:-200px;top:-200px}
.depos .wrap{position:relative;display:grid;grid-template-columns:.8fr 1.2fr;gap:64px;align-items:start}
.depos .eyebrow{color:var(--ouro)}
.depos h2{color:#fff;font-size:clamp(2rem,4vw,3.1rem);margin:14px 0 26px}
.depos h2 em{color:var(--ouro);font-style:normal}
.resumo{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:26px;padding:28px}
.resumo .grande{font:700 5rem/1 var(--serif);color:#fff}
.resumo .est{color:#fbbf24;font-size:1.3rem;letter-spacing:3px;margin:8px 0 6px}
.resumo small{display:flex;align-items:center;gap:8px;color:rgba(255,255,255,.7);font-size:.88rem}
.resumo .btn{margin-top:22px;width:100%}
.cards-dep{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.dep{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:24px;padding:26px;display:flex;flex-direction:column;gap:14px;transition:background .25s,transform .25s}
.dep:hover{background:rgba(255,255,255,.09);transform:translateY(-4px)}
.dep.maior{grid-column:1/-1;background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.03))}
.dep .aspa{font:700 4rem/.6 var(--serif);color:var(--ouro);height:26px}
.dep p{color:rgba(255,255,255,.88);font-size:.98rem}
.dep.maior p{font:500 clamp(1.08rem,1.8vw,1.28rem)/1.55 var(--serif);color:#fff;letter-spacing:-.01em}
.dep .quem{display:flex;align-items:center;gap:12px;margin-top:auto}
.av{width:42px;height:42px;border-radius:50%;background:var(--ouro);color:var(--escura);display:grid;place-items:center;font-weight:700;font-size:.9rem;flex:none}
.dep .quem b{display:block;font-size:.94rem}
.dep .quem small{display:flex;align-items:center;gap:6px;color:rgba(255,255,255,.6);font-size:.8rem}
.dep .est{color:#fbbf24;letter-spacing:2px;font-size:.88rem}
/* assistente IA */
.ia-sec .wrap{display:grid;grid-template-columns:1.05fr .95fr;gap:70px;align-items:center}
.ia-sec h2{font-size:clamp(2rem,4vw,3.1rem);margin:14px 0 16px}
.ia-sec p.l{color:var(--suave);font-size:1.06rem;margin-bottom:24px}
.itens{list-style:none;padding:0;display:grid;gap:10px;margin-bottom:30px}
.itens li{display:flex;gap:10px;align-items:center;color:var(--texto);font-weight:500}
.itens .ico{width:20px;height:20px;color:var(--cor);stroke-width:2.4}
.palco{position:relative;display:grid;place-items:center;padding:30px 0}
.palco:before{content:"";position:absolute;width:440px;height:440px;border-radius:50%;background:radial-gradient(closest-side,${rgba(pal.cor, .32)},transparent)}
.cel{position:relative;width:300px;height:600px;background:#0c0a09;border-radius:48px;padding:12px;box-shadow:0 50px 80px -30px rgba(0,0,0,.45),inset 0 0 0 2px #2a2623}
.cel:before{content:"";position:absolute;top:22px;left:50%;transform:translateX(-50%);width:96px;height:26px;border-radius:99px;background:#0c0a09;z-index:3}
.tela{height:100%;border-radius:38px;overflow:hidden;background:#f4f1ec;display:flex;flex-direction:column}
.tela .tp{background:var(--escura);color:#fff;padding:52px 18px 14px;display:flex;gap:10px;align-items:center}
.tela .tp .dot{width:36px;height:36px;border-radius:50%;background:var(--ouro);color:var(--escura);display:grid;place-items:center}
.tela .tp .dot .ico{width:18px;height:18px}
.tela .tp b{display:block;font-size:.9rem;line-height:1.2}
.tela .tp small{font-size:.72rem;opacity:.75;display:flex;align-items:center;gap:5px}
.tela .tp small:before{content:"";width:6px;height:6px;border-radius:50%;background:#4ade80}
.conv{flex:1;padding:16px 12px;display:flex;flex-direction:column;gap:8px;justify-content:flex-end;overflow:hidden}
.bl{max-width:84%;padding:9px 13px;border-radius:16px;font-size:.84rem;line-height:1.4;opacity:0;transform:translateY(8px) scale(.96);transition:opacity .35s,transform .35s;display:none}
.bl.on{display:block}.bl.vis{opacity:1;transform:none}
.bl.eu{align-self:flex-end;background:var(--cor);color:#fff;border-bottom-right-radius:4px}
.bl.ela{align-self:flex-start;background:#fff;color:var(--texto);border-bottom-left-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.bl.dig{padding:12px 14px}
.bl.dig i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#a8a29e;margin:0 2px;animation:pul 1s infinite}
.bl.dig i:nth-child(2){animation-delay:.15s}.bl.dig i:nth-child(3){animation-delay:.3s}
@keyframes pul{50%{transform:translateY(-4px);opacity:.5}}
.tela .inp{margin:0 12px 16px;background:#fff;border-radius:99px;padding:11px 16px;font-size:.8rem;color:#a8a29e}
/* contato */
.contato .wrap{padding:0;width:calc(100% - 48px);max-width:1152px;display:grid;grid-template-columns:.95fr 1.05fr;gap:0;border-radius:32px;overflow:hidden;box-shadow:var(--sombra);background:var(--escura)}
.ct{padding:52px 48px;color:#fff}
.ct .eyebrow{color:var(--ouro)}
.ct h2{color:#fff;font-size:clamp(2rem,3.6vw,2.8rem);margin:14px 0 18px}
.end{display:flex;gap:12px;color:rgba(255,255,255,.82);margin-bottom:24px}
.end .ico{color:var(--ouro);margin-top:3px}
.horarios{list-style:none;padding:0;margin:0 0 28px;border-top:1px solid rgba(255,255,255,.12)}
.horarios li{display:flex;justify-content:space-between;gap:12px;padding:10px 4px;font-size:.92rem;border-bottom:1px solid rgba(255,255,255,.12);text-transform:capitalize;color:rgba(255,255,255,.75)}
.horarios li.hoje{color:#fff;font-weight:700}
.horarios li.hoje span:first-child:after{content:"hoje";margin-left:8px;font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;background:var(--ouro);color:var(--escura);padding:2px 7px;border-radius:99px;vertical-align:2px}
.ct .acoes{margin-top:0}
.ct .btn.sec{background:transparent;color:#fff;border-color:rgba(255,255,255,.3)}
.ct .btn.sec:hover{border-color:#fff}
.mapa{position:relative;min-height:460px;background:var(--clara)}
.mapa iframe{position:absolute;inset:0;width:100%;height:100%;border:0;filter:saturate(.85)}
.mapa .rota{position:absolute;left:20px;bottom:20px}
/* chamada final */
.cta{position:relative;color:#fff;text-align:center;padding:150px 0;overflow:hidden;isolation:isolate}
.cta img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.cta:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,${rgba(pal.escura, .78)},${rgba(pal.escura, .9)})}
.cta h2{color:#fff;font-size:clamp(2.3rem,5.4vw,4.4rem);max-width:16ch;margin:16px auto 18px}
.cta h2 em{color:var(--ouro)}
.cta p{color:rgba(255,255,255,.82);font-size:1.1rem;max-width:46ch;margin:0 auto 34px}
.cta .eyebrow{color:var(--ouro)}
.cta .acoes{justify-content:center}
/* rodapé */
.rodape{background:#0d0b09;color:rgba(255,255,255,.62);padding:72px 0 36px;font-size:.92rem}
.rodape .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px;margin-bottom:44px}
.rodape .marca span{color:#fff}
.rodape .marca{margin-bottom:16px}
.rodape h4{font:700 .74rem var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--ouro);margin-bottom:12px}
.rodape p{line-height:1.75}
.rodape a{text-decoration:none;color:#fff}
.rodape a:hover{color:var(--ouro)}
.rodape .legal{border-top:1px solid rgba(255,255,255,.1);padding-top:24px;font-size:.8rem;text-align:center}
.rodape .legal b{color:#fff}
/* flutuantes e chat */
.flutua{position:fixed;right:22px;bottom:22px;z-index:30;display:flex;flex-direction:column;gap:12px;align-items:flex-end;opacity:0;transform:translateY(20px);pointer-events:none;transition:opacity .35s,transform .35s}
.flutua.on{opacity:1;transform:none;pointer-events:auto}
.zap{width:58px;height:58px;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 12px 28px rgba(0,0,0,.25);transition:transform .2s}
.zap:hover{transform:scale(1.06)}
.zap svg{width:30px;height:30px;fill:#fff}
.ia-btn{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--borda);border-radius:99px;padding:8px 18px 8px 8px;box-shadow:0 12px 28px rgba(0,0,0,.16);cursor:pointer;font:700 .88rem var(--sans);color:var(--escura)}
.ia-btn .dot{width:36px;height:36px;border-radius:50%;background:var(--escura);display:grid;place-items:center;color:var(--ouro)}
.ia-btn .dot .ico{width:18px;height:18px}
.barra{display:none}
.ia{position:fixed;right:22px;bottom:96px;width:min(390px,calc(100vw - 24px));height:min(580px,calc(100dvh - 130px));background:#fff;border-radius:26px;box-shadow:0 30px 80px rgba(0,0,0,.32);display:none;flex-direction:column;overflow:hidden;z-index:60;border:1px solid var(--borda)}
.ia.aberto{display:flex;animation:abre .3s cubic-bezier(.2,.7,.2,1)}
@keyframes abre{from{opacity:0;transform:translateY(16px) scale(.97)}}
.ia-top{background:var(--escura);color:#fff;padding:15px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px}
.ia-top .quem{display:flex;align-items:center;gap:10px}
.ia-top .dot{width:38px;height:38px;border-radius:50%;background:var(--ouro);color:var(--escura);display:grid;place-items:center}
.ia-top .dot .ico{width:18px;height:18px}
.ia-top b{display:block;font-size:.95rem}
.ia-top small{opacity:.8;font-size:.78rem;display:flex;align-items:center;gap:6px}
.ia-top small:before{content:"";width:7px;height:7px;border-radius:50%;background:#4ade80}
.ia-top button{background:none;border:0;color:#fff;font-size:1.6rem;cursor:pointer;line-height:1}
.ia-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f6f3ee}
.msg{max-width:86%;padding:10px 14px;border-radius:16px;font-size:.93rem;white-space:pre-wrap;line-height:1.45}
.msg.bot{background:#fff;border:1px solid var(--borda);align-self:flex-start;border-bottom-left-radius:4px}
.msg.eu{background:var(--cor);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
.sugs{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px;background:#f6f3ee}
.sugs button{border:1px solid var(--cor);color:var(--cor);background:#fff;border-radius:99px;padding:7px 12px;font:600 .8rem var(--sans);cursor:pointer}
.ia form{display:flex;border-top:1px solid var(--borda);background:#fff}
.ia input{flex:1;border:0;padding:15px 16px;font:inherit;outline:none;min-width:0}
.ia form button{border:0;background:none;color:var(--cor);font-weight:700;padding:0 16px;cursor:pointer}
.ia-aviso{font-size:.72rem;color:var(--suave);text-align:center;padding:6px;background:#fff}
/* revelar ao rolar */
.rev{opacity:0;transform:translateY(28px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}
.rev.on{opacity:1;transform:none}
.rev.d1{transition-delay:.1s}.rev.d2{transition-delay:.2s}.rev.d3{transition-delay:.3s}
@media (prefers-reduced-motion:reduce){.rev,.hero .ent{opacity:1;transform:none;transition:none;animation:none}.hero .bg img,.corrida .trilho,.selo-nota{animation:none}html{scroll-behavior:auto}}
@media (max-width:1020px){
  .servs{grid-template-columns:repeat(2,1fr)}
  .sobre .wrap,.ia-sec .wrap,.depos .wrap{grid-template-columns:1fr;gap:52px}
  .cola{max-width:560px}
}
@media (max-width:760px){
  nav{display:none}
  header{height:66px;margin-bottom:-66px}
  .marca span{font-size:1.08rem}
  .mono{width:38px;height:38px}
  .wrap{padding:0 18px}
  .hero{min-height:calc(100svh - 34px)}
  .hero:before{background:linear-gradient(0deg,${rgba(pal.escura, .97)} 0%,${rgba(pal.escura, .82)} 45%,${rgba(pal.escura, .35)} 75%,${rgba(pal.escura, .5)} 100%)}
  .hero .wrap{padding-top:96px;padding-bottom:30px}
  .hero .txt{display:flex;flex-direction:column;align-items:flex-start}
  .hero h1{margin:16px 0 12px}
  .hero .sub{font-size:1rem}
  .acoes .btn{flex:1 1 100%;padding:15px 20px}
  .hero .acoes{order:3;width:100%;margin-top:18px;gap:10px}
  .prova{order:2;margin-top:20px;gap:8px;width:100%}
  .vid{flex:1 1 0;min-width:0;padding:10px 12px;gap:10px;border-radius:16px}
  .vid strong{font-size:1.6rem}.vid .est{font-size:.78rem;letter-spacing:1px}.vid small{font-size:.7rem}.vid b{font-size:.86rem}
  .rolar{display:none}
  .corrida{padding:16px 0}.corrida .trilho{font-size:1.2rem}
  section{padding:76px 0}
  .cab{flex-direction:column;align-items:flex-start;gap:14px;margin-bottom:32px}
  .servs{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:14px;margin:0 -18px;padding:4px 18px 18px;scrollbar-width:none}
  .servs::-webkit-scrollbar{display:none}
  .sv{flex:0 0 80%;scroll-snap-align:center}
  .sv:hover{transform:none}
  .arraste{display:flex;align-items:center;gap:8px;color:var(--suave);font-size:.82rem;margin-top:4px}
  .arraste .ico{width:16px;height:16px;color:var(--cor)}
  .sobre .wrap{gap:36px}
  .cola{padding-bottom:50px}
  .cola .a{width:88%;border-radius:22px 90px 22px 22px}
  .selo-nota{left:auto;right:4px;top:18px;padding:12px 14px}
  .selo-nota strong{font-size:1.8rem}
  .nums{gap:24px}.nums b{font-size:2rem}
  .passos{grid-template-columns:1fr;gap:34px}
  .passos:before{top:34px;bottom:34px;left:50%;right:auto;width:1px;height:auto;background:repeating-linear-gradient(180deg,var(--ouro) 0 8px,transparent 8px 16px);display:none}
  .cards-dep{grid-template-columns:1fr}
  .resumo .grande{font-size:4rem}
  .cel{width:270px;height:540px}
  .contato .wrap{grid-template-columns:1fr;border-radius:26px;width:calc(100% - 36px)}
  .ct{padding:36px 24px}
  .mapa{min-height:320px}
  .cta{padding:100px 0}
  .flutua{display:none}
  .barra{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:30;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:rgba(250,248,245,.95);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid var(--borda);transform:translateY(110%);transition:transform .35s}
  .barra.on{transform:none}
  .barra .btn{flex:1;padding:13px 10px;font-size:.95rem}
  .barra .btn.sec .ico{color:var(--cor)}
  .rodape{padding-bottom:110px}
  .rodape .cols{grid-template-columns:1fr;gap:26px}
  .ia{right:12px;left:12px;width:auto;bottom:84px;height:calc(100dvh - 110px)}
}
</style>
</head>
<body>
${previa ? `<div class="previa"><span>✨ Prévia criada pela <b>${esc(agencia.nome)}</b> para ${esc(nome)}</span>${contatoAgencia ? `<a href="${contatoAgencia}" target="_blank" rel="noopener">Quero este site</a>` : ''}</div>` : ''}
<header id="topo"><div class="wrap">
  <a class="marca" href="#">${marcaHtml}<span>${esc(nome)}</span></a>
  <nav><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a>${reviews.length ? '<a href="#depoimentos">Depoimentos</a>' : ''}<a href="#contato">Contato</a></nav>
  <a class="btn peq" href="${zap}" target="_blank" rel="noopener">Agendar</a>
</div></header>

<main>
<section class="hero">
  <div class="bg"><img src="${tam(imgHero, 2000)}" alt="Ambiente ${esc(da(nome))}" fetchpriority="high" width="2000" height="1333"></div>
  <div class="wrap"><div class="txt">
    <span class="pill ent" style="animation-delay:.1s"><i></i>${esc(n.selo)} · ${esc(d.bairro)}, Recife</span>
    <h1 class="ent" style="animation-delay:.22s">${n.titulo(esc(d.bairro))}</h1>
    <p class="sub ent" style="animation-delay:.36s">${esc(n.subtitulo)}</p>
    <div class="acoes ent" style="animation-delay:.5s">
      <a class="btn ouro" href="${zap}" target="_blank" rel="noopener">Agendar pelo WhatsApp ${ic('seta', 'ico s')}</a>
      <button class="btn vidro" onclick="abrirIA()">${ic('brilho')} Tirar dúvidas agora</button>
    </div>
    <div class="prova ent" style="animation-delay:.66s">
      ${temNota ? `<a class="vid" href="${reviews.length ? '#depoimentos' : '#contato'}"><strong>${nota(d.nota)}</strong><div><div class="est">${estrelas(d.nota)}</div><small>${G} ${d.avaliacoes} avaliações no Google</small></div></a>` : ''}
      ${horarios.length ? `<div class="vid" id="status">${ic('relogio')}<div><b>Ver horários</b><small>${esc(d.bairro)}, Recife</small></div></div>` : ''}
    </div>
  </div></div>
  <span class="rolar">Role</span>
</section>

<div class="corrida" aria-hidden="true"><div class="trilho">${[0, 1].map(() => `<span>${servicos.map(s => `<span>${esc(s[1])}</span>`).join('')}</span>`).join('')}</div></div>

<section id="servicos"><div class="wrap">
  <div class="cab rev"><div><span class="eyebrow">Serviços</span><h2>Como podemos <em>cuidar</em> de você</h2></div><p>Atendimento com planejamento individual e acompanhamento próximo, do primeiro contato ao resultado.</p></div>
  <div class="servs">${servicos.map(([i, t, p, img], k) => `<article class="sv rev d${k % 3}"><div class="ft"><img src="${tam(img, 800)}" alt="${esc(t)}" loading="lazy" width="800" height="600"><span class="num">0${k + 1}</span><span class="ib">${ic(i)}</span></div><div class="cp"><h3>${esc(t)}</h3>${p ? `<p>${esc(p)}</p>` : ''}<a class="mais" href="${zap}" target="_blank" rel="noopener">Agendar avaliação ${ic('seta')}</a></div></article>`).join('')}</div>
  <div class="arraste">${ic('seta')} Arraste para ver todos</div>
</div></section>

<section class="sobre" id="sobre"><div class="wrap">
  <div class="cola rev">
    <img class="a" src="${tam(imgSobre, 1100)}" alt="Atendimento ${esc(da(nome))}" loading="lazy" width="1100" height="1375">
    <img class="b" src="${tam(imgDet, 700)}" alt="" loading="lazy" width="700" height="700">
    ${temNota ? `<div class="selo-nota"><strong>${nota(d.nota)}</strong><div><div class="est">${estrelas(d.nota)}</div><small>${G} Google</small></div></div>` : ''}
  </div>
  <div class="rev d1">
    <span class="eyebrow">Sobre nós</span>
    <h2>Por que escolher ${esc(artigo(nome))} <em>${esc(nome)}</em></h2>
    <p class="intro">${esc(n.subtitulo)} Aqui você é atendido com calma, clareza e atenção a cada detalhe.</p>
    <div class="difs">${n.diferenciais.map(([t, p]) => `<div class="dif"><span class="ck">${ic('check')}</span><div><b>${esc(t)}</b><span>${esc(p)}</span></div></div>`).join('')}</div>
    <div class="nums">
      ${temNota ? `<div><b>${nota(d.nota)}</b><span>nota no Google</span></div><div><b data-conta="${d.avaliacoes}">${d.avaliacoes}</b><span>avaliações</span></div>` : ''}
      <div><b>24h</b><span>assistente online</span></div>
    </div>
  </div>
</div></section>

${galeria.length >= 2 ? `<section class="espaco" id="espaco"><div class="wrap">
  <div class="topo-sec rev"><span class="eyebrow">Nosso espaço</span><h2>Conheça ${esc(artigo(nome))} <em>${esc(nome)}</em> por dentro</h2></div>
  <div class="grade-esp rev d1" style="grid-template-columns:repeat(${galeria.length === 4 ? 2 : Math.min(galeria.length, 3)},1fr)">${galeria.map(i => `<img src="${gUrl(i)}" alt="Espaço ${esc(da(nome))}" loading="lazy" width="800" height="600">`).join('')}</div>
  <p class="fonte-esp">Fotos do perfil ${esc(da(nome))} no Google Maps${g.autores.length ? ` · ${esc(g.autores.slice(0, 4).join(', '))}` : ''}</p>
</div></section>` : ''}
<section class="passos-sec"><div class="wrap">
  <div class="titulo rev"><span class="eyebrow">Primeira visita</span><h2>Simples do <em>começo</em> ao fim</h2><p>Em três passos você sai com tudo esclarecido e um plano feito para você.</p></div>
  <div class="passos">${n.passos.map(([t, p], i) => `<div class="passo rev d${i}"><div class="n">0${i + 1}</div><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

${reviews.length ? `<section class="depos" id="depoimentos"><div class="wrap">
  <div class="rev">
    <span class="eyebrow">Depoimentos</span>
    <h2>Quem conhece, <em>recomenda</em></h2>
    ${temNota ? `<div class="resumo"><div class="grande">${nota(d.nota)}</div><div class="est">${estrelas(d.nota)}</div><small>${G} Baseado em ${d.avaliacoes} avaliações reais no Google</small><a class="btn ouro" href="${zap}" target="_blank" rel="noopener">Quero agendar também ${ic('seta', 'ico s')}</a></div>` : ''}
  </div>
  <div class="cards-dep">${(() => { const ord = [...reviews].sort((a, b) => b.texto.length - a.texto.length); return ord.map((r, i) => `<figure class="dep rev d${i % 3}${i === 0 && ord.length !== 2 ? ' maior' : ''}"><span class="aspa">“</span><p>${esc(corta(r.texto, i === 0 ? 320 : 220))}</p><figcaption class="quem"><span class="av">${esc(iniciais(r.autor) || '★')}</span><div><b>${esc(r.autor)}</b><small><span class="est">${estrelas(r.nota)}</span> · ${G} Google</small></div></figcaption></figure>`).join(''); })()}</div>
</div></section>` : ''}

<section class="ia-sec"><div class="wrap">
  <div class="rev">
    <span class="eyebrow">Atendimento 24h</span>
    <h2>Dúvidas? Respondemos <em>na hora</em>, a qualquer hora</h2>
    <p class="l">Nossa assistente virtual conversa com você de dia, de noite e no fim de semana, e te ajuda a agendar pelo WhatsApp.</p>
    <ul class="itens"><li>${ic('check')} Horários e endereço</li><li>${ic('check')} Informações sobre os serviços</li><li>${ic('check')} Agendamento direto pelo WhatsApp</li></ul>
    <button class="btn" onclick="abrirIA()">${ic('brilho')} Conversar com a assistente</button>
  </div>
  <div class="palco rev d1" aria-hidden="true"><div class="cel"><div class="tela">
    <div class="tp"><span class="dot">${ic('brilho')}</span><div><b>Assistente ${esc(da(nome))}</b><small>online agora</small></div></div>
    <div class="conv" id="conv">
      <div class="bl eu">${esc(pergunta)}</div>
      <div class="bl ela dig"><i></i><i></i><i></i></div>
      <div class="bl ela">Claro! Te passo isso agora mesmo e, se quiser, já te ajudo a agendar. 😊</div>
      <div class="bl eu">Quero agendar!</div>
      <div class="bl ela dig"><i></i><i></i><i></i></div>
      <div class="bl ela">Perfeito! Te levo para o WhatsApp da equipe com a mensagem pronta. É só enviar 👇</div>
    </div>
    <div class="inp">Digite sua pergunta…</div>
  </div></div></div>
</div></section>

<section class="contato" id="contato" style="padding-top:0"><div class="wrap rev">
  <div class="ct">
    <span class="eyebrow">Contato</span>
    <h2>Venha nos visitar</h2>
    <p class="end">${ic('pin')} <span>${esc(d.endereco)}</span></p>
    ${horarios.length ? `<ul class="horarios" id="horarios">${horarios.map(([dia, hr], i) => `<li data-i="${i}"><span>${esc(dia)}</span><span>${esc(hr)}</span></li>`).join('')}</ul>` : ''}
    <div class="acoes"><a class="btn ouro" href="${zap}" target="_blank" rel="noopener">Falar no WhatsApp ${ic('seta', 'ico s')}</a>${tel ? `<a class="btn sec" href="tel:${esc(tel)}">${ic('fone')} ${esc(d.telefone)}</a>` : ''}</div>
  </div>
  <div class="mapa"><iframe src="${mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Mapa de localização"></iframe><a class="btn sec peq rota" href="${rotas}" target="_blank" rel="noopener">${ic('pin')} Como chegar</a></div>
</div></section>

<section class="cta">
  <img src="${tam(n.fotoCta, 1800)}" alt="" loading="lazy" width="1800" height="1200">
  <div class="wrap rev">
    <span class="eyebrow">Agende agora</span>
    <h2>Seu próximo passo começa com <em>uma mensagem</em></h2>
    <p>Atendimento rápido pelo WhatsApp, ou tire suas dúvidas agora mesmo com a nossa assistente virtual.</p>
    <div class="acoes"><a class="btn ouro" href="${zap}" target="_blank" rel="noopener">Agendar pelo WhatsApp ${ic('seta', 'ico s')}</a><button class="btn vidro" onclick="abrirIA()">${ic('brilho')} Tirar dúvidas</button></div>
  </div>
</section>
</main>

<footer class="rodape"><div class="wrap">
  <div class="cols">
    <div><a class="marca" href="#">${marcaHtml}<span>${esc(nome)}</span></a><p>${esc(n.subtitulo)}</p></div>
    <div><h4>Endereço</h4><p>${esc(d.endereco)}</p></div>
    <div><h4>Contato</h4><p>${d.whatsapp ? `<a href="${zap}" target="_blank" rel="noopener">WhatsApp</a><br>` : ''}${tel ? `<a href="tel:${esc(tel)}">${esc(d.telefone)}</a>` : ''}</p></div>
  </div>
  <div class="legal">© ${new Date().getFullYear()} ${esc(nome)}${legal ? ` · ${esc(legal)}` : ''} · ${fotosProprias ? 'Fotos dos serviços ilustrativas' : g ? 'Fotos da clínica: Google Maps · Fotos dos serviços ilustrativas' : 'Fotos ilustrativas'}: Unsplash · Site e assistente IA por <b>${esc(agencia.nome)}</b></div>
</div></footer>

<div class="flutua" id="flutua">
  <button class="ia-btn" onclick="abrirIA()"><span class="dot">${ic('brilho')}</span>Assistente IA · tire suas dúvidas</button>
  ${d.whatsapp ? `<a class="zap" href="${zap}" target="_blank" rel="noopener" aria-label="WhatsApp">${ZAP}</a>` : ''}
</div>
<div class="barra" id="barra">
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
// Cabeçalho sólido e botões flutuantes depois do topo
(function(){
  var hd=document.getElementById('topo'), fl=document.getElementById('flutua'), br=document.getElementById('barra');
  function f(){var y=window.scrollY;hd.classList.toggle('sol',y>40);var m=y>window.innerHeight*.6;fl.classList.toggle('on',m);br.classList.toggle('on',m)}
  window.addEventListener('scroll',f,{passive:true});f();
})();
// Destaca o dia de hoje e mostra se está aberto agora (horário de Recife)
(function(){
  var lis=document.querySelectorAll('#horarios li'); if(!lis.length) return;
  var agora=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Recife'}));
  var i=(agora.getDay()+6)%7, li=lis[i]; if(!li) return; li.classList.add('hoje');
  var txt=li.children[1].textContent, st=document.getElementById('status'); if(!st) return;
  var b=st.querySelector('b'), sm=st.querySelector('small');
  var m=txt.match(/(\\d{1,2}):(\\d{2})\\s*[–-]\\s*(\\d{1,2}):(\\d{2})/), min=agora.getHours()*60+agora.getMinutes();
  if(m){var a=+m[1]*60+ +m[2], f=+m[3]*60+ +m[4];
    if(min>=a&&min<f){b.textContent='Aberto agora';sm.textContent='Hoje até '+m[3]+':'+m[4];st.classList.add('aberto')}
    else{b.textContent='Hoje: '+txt;sm.textContent='Agende pelo WhatsApp'}
  } else {b.textContent='Hoje: '+txt;sm.textContent='Agende pelo WhatsApp'}
})();
// Conversa animada no celular de demonstração
(function(){
  var c=document.getElementById('conv'); if(!c) return; var bs=c.children, red=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function mostra(el){el.classList.add('on');requestAnimationFrame(function(){requestAnimationFrame(function(){el.classList.add('vis')})})}
  function esconde(el){el.classList.remove('on','vis')}
  if(red){[0,2,3,5].forEach(function(i){bs[i].classList.add('on','vis')});return}
  var passos=[[0,900],[1,1200],[-1,0],[2,1800],[3,1000],[4,1200],[-4,0],[5,4200]], k=0, ini=false;
  function roda(){
    if(k>=passos.length){for(var j=0;j<bs.length;j++)esconde(bs[j]);k=0;setTimeout(roda,700);return}
    var p=passos[k++]; if(p[0]<0){esconde(bs[-p[0]]);roda();return} mostra(bs[p[0]]); setTimeout(roda,p[1]);
  }
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting&&!ini){ini=true;roda()}},{threshold:.3}); io.observe(c);
})();
// Animação suave ao rolar + contador
(function(){
  var els=document.querySelectorAll('.rev');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);
    e.target.querySelectorAll('[data-conta]').forEach(function(n){var alvo=+n.dataset.conta,t0=null;function p(t){t0=t0||t;var x=Math.min(1,(t-t0)/1400);n.textContent=Math.round(alvo*(1-Math.pow(1-x,3)));if(x<1)requestAnimationFrame(p)}requestAnimationFrame(p)})
  }})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();
</script>
</body>
</html>`;
}
