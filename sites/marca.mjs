// Identidade visual da CognitivaIA (baseada no site oficial: branco, preto e vinho; Source Serif + Manrope + JetBrains Mono).
import { readFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
export const ag = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
export const SOCIOS = [
  { nome: 'João Guilherme Miranda', zap: '5581984359787', fone: '(81) 98435-9787' },
  { nome: 'Sócio', zap: '558199699667', fone: '(81) 9969-9667' },
];
export const zap = (t, num = SOCIOS[0].zap) => `https://wa.me/${num}?text=${encodeURIComponent(t)}`;

// Logo: quadrado com "C" serifado e o detalhe vinho no canto (como no site oficial)
export const LOGO = (tam = 36, escuro = false) => `<span class="logo-mark" style="width:${tam}px;height:${tam}px;font-size:${Math.round(tam * .5)}px;${escuro ? 'border-color:#fff;color:#fff' : ''}">C<i></i></span>`;
export const FAVICON = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect x='4' y='4' width='52' height='52' rx='3' fill='white' stroke='#171717' stroke-width='4'/><text x='30' y='44' font-family='Georgia,serif' font-size='34' fill='#171717' text-anchor='middle'>C</text><rect x='48' y='48' width='14' height='14' rx='2' fill='#881337'/></svg>`)}`;

const IC = {
  codigo: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  fluxo: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/>',
  agente: '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
  dados: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  seta: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  zap: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
};
export const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

export const FONTES = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;1,8..60,400&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">`;

export const CSS_BASE = `
:root{--preto:#171717;--texto:#262626;--suave:#525252;--fraco:#737373;--linha:#e5e5e5;--fundo:#fff;--off:#fafafa;--vinho:#881337;--vinho-esc:#6b0f2b;--vinho-cl:#a8264a}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth}
body{font-family:Manrope,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6;-webkit-font-smoothing:antialiased;font-size:16px}
h1,h2,h3{font-family:"Source Serif 4",Georgia,serif;font-weight:500;line-height:1.05;letter-spacing:-.02em;color:var(--preto)}
em{font-style:italic;color:var(--vinho)}
a{color:inherit}
.ic{width:20px;height:20px;flex:none}.mini{width:15px;height:15px;flex:none}
.wrap{max-width:1240px;margin:0 auto;padding:0 28px}
.eyebrow{font:500 .7rem "JetBrains Mono",ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--vinho);display:inline-flex;align-items:center;gap:12px}
.eyebrow:before{content:"";width:28px;height:1px;background:currentColor}
.logo-mark{position:relative;display:inline-grid;place-items:center;border:1.5px solid var(--preto);border-radius:2px;font-family:"Source Serif 4",serif;color:var(--preto);line-height:1;flex:none}
.logo-mark i{position:absolute;right:-4px;bottom:-4px;width:9px;height:9px;background:var(--vinho);border-radius:1px}
header{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--linha)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:76px;gap:20px}
.logo{display:flex;align-items:center;gap:12px;text-decoration:none;font:500 1.45rem "Source Serif 4",serif;color:var(--preto);letter-spacing:-.02em}
nav{display:flex;gap:34px}nav a{color:var(--suave);text-decoration:none;font-size:.9rem}nav a:hover{color:var(--preto)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--vinho);color:#fff;text-decoration:none;padding:15px 26px;border-radius:2px;font-weight:600;font-size:.92rem;border:1px solid var(--vinho);transition:background .15s;cursor:pointer}
.btn:hover{background:var(--vinho-esc)}
.btn.contorno{background:transparent;color:var(--preto);border-color:var(--preto)}.btn.contorno:hover{background:var(--preto);color:#fff}
.btn.branco{background:#fff;color:var(--vinho);border-color:#fff}.btn.branco:hover{background:#f5f5f5}
.btn.linha-branca{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}.btn.linha-branca:hover{border-color:#fff}
.btn.peq{padding:11px 18px;font-size:.84rem}
section{padding:110px 0}
.rule{border-color:var(--linha)}
.tit{display:grid;grid-template-columns:7fr 4fr;gap:40px;align-items:end;margin-bottom:64px}
.tit h2{font-size:clamp(2.3rem,4.6vw,3.7rem);margin-top:22px}
.tit p{color:var(--suave);font-size:1rem}
.vinho-sec{background:var(--vinho);color:#fff;position:relative;overflow:hidden}
.vinho-sec:before{content:"";position:absolute;inset:0;opacity:.14;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")}
.vinho-sec>*{position:relative}
.vinho-sec h2,.vinho-sec h3{color:#fff}.vinho-sec .eyebrow{color:rgba(255,255,255,.75)}.vinho-sec em{color:#ffd9e3}
footer{border-top:1px solid var(--linha);padding:64px 0 32px;font-size:.92rem;color:var(--suave)}
footer .cols{display:grid;grid-template-columns:5fr 2fr 2fr 3fr;gap:32px;margin-bottom:48px}
footer h4{font:500 .68rem "JetBrains Mono",monospace;letter-spacing:.2em;text-transform:uppercase;color:var(--fraco);margin-bottom:14px}
footer a{display:block;text-decoration:none;color:var(--texto);margin-bottom:8px}footer a:hover{color:var(--vinho)}
footer .base{border-top:1px solid var(--linha);padding-top:22px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font:500 .7rem "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--fraco)}
.rev{opacity:0;transform:translateY(14px);transition:opacity .8s ease,transform .8s ease}.rev.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rev{opacity:1;transform:none}}
@media (max-width:900px){nav{display:none}section{padding:72px 0}.tit{grid-template-columns:1fr;gap:16px;margin-bottom:40px}footer .cols{grid-template-columns:1fr 1fr}.wrap{padding:0 20px}.logo{font-size:1.25rem}}
`;

export const header = () => `<header><div class="wrap">
  <a class="logo" href="/">${LOGO(34)}CognitivaIA</a>
  <nav><a href="/#solucoes">Soluções</a><a href="/#metodo">Método</a><a href="/clinicas/">Clínicas</a><a href="/#contato">Contato</a></nav>
  <a class="btn peq" href="/#contato">Agendar diagnóstico</a>
</div></header>`;

export const footer = () => `<footer><div class="wrap">
  <div class="cols">
    <div><a class="logo" href="/" style="margin-bottom:18px">${LOGO(30)}CognitivaIA</a><p style="max-width:36ch">Engenharia de IA aplicada à eficiência corporativa. Não vendemos mágica; entregamos sistemas que sua equipe consegue operar.</p></div>
    <div><h4>Soluções</h4><a href="/#solucoes">Automação de processos</a><a href="/#solucoes">Documentos complexos</a><a href="/#solucoes">Agentes autônomos</a><a href="/clinicas/">Linha Clínicas</a></div>
    <div><h4>Empresa</h4><a href="/#metodo">Método</a><a href="/#contato">Contato</a></div>
    <div><h4>Contato</h4>${SOCIOS.map(s => `<a href="${zap('Olá! Vim pelo site da CognitivaIA.', s.zap)}" target="_blank" rel="noopener">WhatsApp ${s.fone}</a>`).join('')}<a href="/#contato">Recife · PE</a></div>
  </div>
  <div class="base"><span>© ${new Date().getFullYear()} CognitivaIA</span><span>Recife · Pernambuco</span></div>
</div></footer>`;

export const REVEAL_JS = `<script>(function(){var els=document.querySelectorAll('.rev');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.1});els.forEach(function(e){io.observe(e)})})();</script>`;
