// Identidade visual da CognitivaAI: sóbria, técnica, um único tom de destaque.
import { readFileSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
export const ag = JSON.parse(readFileSync(ROOT + 'agencia.json', 'utf8'));
export const EMPRESA = { razao: 'Cognitiva AI Ltda', cnpj: '67.263.239/0001-25', cidade: 'Igarassu', uf: 'PE' };
export const SOCIOS = [
  { nome: 'João Guilherme Miranda', zap: '5581984359787', fone: '(81) 98435-9787' },
  { nome: 'Sócio', zap: '558199699667', fone: '(81) 9969-9667' },
];
export const zap = (t, num = SOCIOS[0].zap) => `https://wa.me/${num}?text=${encodeURIComponent(t)}`;

// Marca: quadrado grafite com três nós conectados (rede/inteligência)
export const LOGO_SVG = (s = 32) => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="currentColor"/><path d="M10 21.5 16 10.5l6 11" fill="none" stroke="var(--logo-fg,#fff)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="M10 21.5h12" stroke="var(--logo-fg,#fff)" stroke-width="1.8" stroke-linecap="round" opacity=".55"/><circle cx="16" cy="10.5" r="2.6" fill="#4c7dff"/><circle cx="10" cy="21.5" r="2.6" fill="var(--logo-fg,#fff)"/><circle cx="22" cy="21.5" r="2.6" fill="var(--logo-fg,#fff)"/></svg>`;
export const FAVICON = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='#0e1116'/><path d='M10 21.5 16 10.5l6 11M10 21.5h12' fill='none' stroke='#fff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' opacity='.55'/><circle cx='16' cy='10.5' r='2.6' fill='#4c7dff'/><circle cx='10' cy='21.5' r='2.6' fill='#fff'/><circle cx='22' cy='21.5' r='2.6' fill='#fff'/></svg>`)}`;

const IC = {
  codigo: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  fluxo: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/>',
  agente: '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  dados: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  tela: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  alvo: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  ciclo: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  camadas: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  seta: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  balao: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  cruz: '<path d="M11 2v20M2 11h20" transform="rotate(0 12 12)"/>',
  saude: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  loja: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2.7 2.7 0 0 1-2-1 2.7 2.7 0 0 1-2 1 2 2 0 0 1-2-2z"/>',
  predio: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  fabrica: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
};
export const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

export const FONTES = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">`;

// Base visual compartilhada
export const CSS_BASE = `
:root{--ink:#0e1116;--ink2:#1a1f29;--texto:#14171c;--suave:#5b616b;--fundo:#f7f7f5;--card:#fff;--borda:#e6e6e2;--azul:#2f5bff;--azul2:#4c7dff;--azulc:#eef2ff;--sombra:0 1px 2px rgba(14,17,22,.04),0 12px 32px -16px rgba(14,17,22,.18)}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth}
body{font-family:Inter,system-ui,sans-serif;color:var(--texto);background:var(--fundo);line-height:1.6;-webkit-font-smoothing:antialiased;font-size:16px}
h1,h2,h3{font-family:"Inter Tight",Inter,sans-serif;line-height:1.08;letter-spacing:-.025em;font-weight:600;color:var(--ink)}
a{color:inherit}
.ic{width:22px;height:22px;flex:none}.mini{width:16px;height:16px;flex:none}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
.mono{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:.76rem;letter-spacing:.06em;text-transform:uppercase;color:var(--azul)}
header{position:sticky;top:0;z-index:30;background:rgba(14,17,22,.82);backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid rgba(255,255,255,.08)}
header.claro{background:rgba(247,247,245,.85);border-bottom-color:var(--borda)}
header .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:20px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;font:600 1.12rem "Inter Tight",sans-serif;letter-spacing:-.01em}
.logo svg{color:#fff;--logo-fg:#0e1116}
.logo span b{color:var(--azul2);font-weight:600}
header.claro .logo{color:var(--ink)}header.claro .logo svg{color:var(--ink);--logo-fg:#fff}
nav{display:flex;gap:30px}nav a{color:#a8aeb8;text-decoration:none;font-size:.93rem;font-weight:500}nav a:hover{color:#fff}
header.claro nav a{color:var(--suave)}header.claro nav a:hover{color:var(--ink)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--azul);color:#fff;text-decoration:none;padding:14px 24px;border-radius:10px;font-weight:600;font-size:.97rem;transition:background .15s,transform .15s;border:0;cursor:pointer}
.btn:hover{background:#2049e8}
.btn.contorno{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.22)}.btn.contorno:hover{background:rgba(255,255,255,.06)}
.btn.contorno.esc{color:var(--ink);border-color:var(--borda)}.btn.contorno.esc:hover{background:#fff}
.btn.peq{padding:9px 16px;font-size:.88rem}
.escuro{background:var(--ink);color:#c9ced6}
.escuro h1,.escuro h2,.escuro h3{color:#fff}
.grade{background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:56px 56px}
section{padding:100px 0}
.tit{max-width:720px;margin-bottom:52px}
.tit.centro{margin-left:auto;margin-right:auto;text-align:center}
.tit h2{font-size:clamp(2rem,4vw,3rem);margin:14px 0 14px}
.tit p{color:var(--suave);font-size:1.08rem}
.escuro .tit p{color:#a8aeb8}
footer{background:var(--ink);color:#8b919b;padding:56px 0 40px;font-size:.9rem}
footer .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:32px;margin-bottom:36px}
footer h4{font:500 .74rem "JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:#c9ced6;margin-bottom:12px}
footer a{color:#c9ced6;text-decoration:none;display:block;margin-bottom:6px}footer a:hover{color:#fff}
footer .base{border-top:1px solid rgba(255,255,255,.08);padding-top:22px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rev{opacity:0;transform:translateY(16px);transition:opacity .7s ease,transform .7s ease}.rev.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rev{opacity:1;transform:none}}
@media (max-width:900px){nav{display:none}section{padding:68px 0}footer .cols{grid-template-columns:1fr}.wrap{padding:0 18px}}
`;

export const header = (claro = false) => `<header class="${claro ? 'claro' : ''}"><div class="wrap">
  <a class="logo" href="/">${LOGO_SVG(30)}<span>Cognitiva<b>AI</b></span></a>
  <nav><a href="/#solucoes">Soluções</a><a href="/#como">Como trabalhamos</a><a href="/#publicos">Para quem</a><a href="/#contato">Contato</a></nav>
  <a class="btn peq" href="${zap('Olá, João! Vim pelo site da CognitivaAI e gostaria de conversar sobre um projeto.')}" target="_blank" rel="noopener">Fale conosco</a>
</div></header>`;

export const footer = () => `<footer><div class="wrap">
  <div class="cols">
    <div><a class="logo" href="/" style="margin-bottom:14px">${LOGO_SVG(28)}<span>Cognitiva<b>AI</b></span></a><p>Software e inteligência artificial para empresas e organizações públicas. Recife, Pernambuco.</p></div>
    <div><h4>Soluções</h4><a href="/#solucoes">Software sob medida</a><a href="/#solucoes">Automação com IA</a><a href="/#solucoes">Agentes de IA</a><a href="/#publicos">Setor público</a></div>
    <div><h4>Contato</h4><a href="${zap('Olá! Vim pelo site da CognitivaAI.')}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[0].fone}</a><a href="${zap('Olá! Vim pelo site da CognitivaAI.', SOCIOS[1].zap)}" target="_blank" rel="noopener">WhatsApp ${SOCIOS[1].fone}</a><a href="/#contato">Recife, PE</a></div>
  </div>
  <div class="base"><span>© ${new Date().getFullYear()} Cognitiva AI Ltda · CNPJ 67.263.239/0001-25</span><span>Feito em Pernambuco</span></div>
</div></footer>`;

export const REVEAL_JS = `<script>(function(){var els=document.querySelectorAll('.rev');if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('on')});return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{threshold:.1});els.forEach(function(e){io.observe(e)})})();</script>`;
