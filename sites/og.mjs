// Gera a imagem de compartilhamento (og.jpg, 1200x630) de cada prévia: o site da clínica num notebook e num celular.
// É o cartão que aparece no WhatsApp quando o link é enviado. Uso: node sites/og.mjs [slug...]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const ROOT = new URL('..', import.meta.url).pathname;
const manifesto = JSON.parse(readFileSync(ROOT + 'dist/manifesto.json', 'utf8'));
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(manifesto);
const b = await chromium.launch();
const limpar = p => p.addStyleTag({ content: '.previa,.flutua,.barra,#chat,.chat,.chat-btn{display:none!important}*{animation-duration:0s!important;transition:none!important}' });
async function foto(url, opt) {
  const c = await b.newContext(opt); const p = await c.newPage();
  await p.goto(url, { waitUntil: 'networkidle' }); await limpar(p); await p.waitForTimeout(700);
  const buf = await p.screenshot({ type: 'jpeg', quality: 88 }); await c.close(); return buf.toString('base64');
}
for (const slug of slugs) {
  const arq = `${ROOT}dist/${slug}/index.html`;
  if (!existsSync(arq)) continue;
  const html = readFileSync(arq, 'utf8');
  const cor = (html.match(/--cor:\s*(#[0-9a-f]{6})/i) || [])[1] || '#0f766e';
  const escura = (html.match(/--escura:\s*(#[0-9a-f]{6})/i) || [])[1] || '#0b1a1a';
  const desk = await foto('file://' + arq, { viewport: { width: 1366, height: 854 } });
  const mob = await foto('file://' + arq, { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  const c = await b.newContext({ viewport: { width: 1200, height: 630 } }); const p = await c.newPage();
  await p.setContent(`<html><body style="margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%, ${cor} 0%, ${escura} 70%);font-family:sans-serif">
  <div style="position:absolute;left:150px;top:46px;width:820px;">
    <div style="background:#111;border-radius:22px 22px 0 0;padding:14px 14px 0;box-shadow:0 30px 80px rgba(0,0,0,.45)">
      <img src="data:image/jpeg;base64,${desk}" style="display:block;width:100%;border-radius:8px 8px 0 0"></div>
    <div style="height:22px;background:linear-gradient(#d9dbe0,#a9adb5);border-radius:0 0 26px 26px;margin:0 -60px"></div>
  </div>
  <div style="position:absolute;left:850px;top:150px;width:220px;height:460px;background:#0c0c0e;border-radius:40px;padding:10px;box-shadow:0 30px 70px rgba(0,0,0,.55);box-sizing:border-box">
    <img src="data:image/jpeg;base64,${mob}" style="display:block;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:31px"></div>
  </body></html>`);
  writeFileSync(`${ROOT}dist/${slug}/og.jpg`, await p.screenshot({ type: 'jpeg', quality: 82 }));
  await c.close(); console.log('✓ og', slug);
}
await b.close();
