// Prospecção via Google Places API (New): encontra negócios sem site e calcula um score de qualificação.
// Uso: node prospeccao/buscar.mjs [config.json]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const ROOT = new URL('..', import.meta.url).pathname;
const env = Object.fromEntries(
  (existsSync(ROOT + '.env') ? readFileSync(ROOT + '.env', 'utf8') : '')
    .split('\n').filter(Boolean).map(l => l.split(/=(.*)/s).slice(0, 2))
);
const KEY = process.env.GOOGLE_PLACES_KEY || env.GOOGLE_PLACES_KEY;
if (!KEY) throw new Error('Defina GOOGLE_PLACES_KEY no .env');

const config = JSON.parse(readFileSync(process.argv[2] || new URL('./config.json', import.meta.url), 'utf8'));

const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.addressComponents',
  'places.nationalPhoneNumber', 'places.internationalPhoneNumber', 'places.websiteUri',
  'places.rating', 'places.userRatingCount', 'places.googleMapsUri', 'places.businessStatus',
  'places.primaryTypeDisplayName', 'places.regularOpeningHours.weekdayDescriptions',
  'places.photos', 'places.location', 'nextPageToken',
].join(',');

const SOCIAL = /(instagram\.com|facebook\.com|linktr\.ee|wa\.me|whatsapp\.com|api\.whatsapp|beacons\.ai|bio\.link|linkbio|taplink|doctoralia|boaconsulta)/i;

async function searchText(textQuery, pageToken) {
  const body = { textQuery, languageCode: 'pt-BR', regionCode: 'BR', pageSize: 20 };
  if (pageToken) body.pageToken = pageToken;
  for (let tentativa = 1; ; tentativa++) {
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY, 'X-Goog-FieldMask': FIELDS },
      body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    const txt = await res.text();
    if ((res.status >= 500 || res.status === 429) && tentativa < 5) {
      await new Promise(r => setTimeout(r, 2000 * 2 ** (tentativa - 1)));
      continue;
    }
    if (pageToken) { console.error(`aviso: paginação falhou (${res.status}) em "${textQuery}"`); return {}; }
    throw new Error(`Places ${res.status}: ${txt}`);
  }
}

// Celular BR: DDD + 9 + 8 dígitos (provável WhatsApp)
function phoneInfo(p) {
  const digits = (p.internationalPhoneNumber || p.nationalPhoneNumber || '').replace(/\D/g, '');
  const n = digits.startsWith('55') ? digits.slice(2) : digits;
  const mobile = n.length === 11 && n[2] === '9';
  return { e164: n ? '55' + n : '', mobile };
}

function bairro(p) {
  const c = (p.addressComponents || []).find(a => a.types?.includes('sublocality_level_1') || a.types?.includes('sublocality'));
  return c?.longText || '';
}

function score(p, siteKind, ph) {
  let s = 0;
  s += siteKind === 'nenhum' ? 40 : siteKind === 'rede social' ? 35 : 0;
  const r = p.userRatingCount || 0;
  s += r >= 100 ? 20 : r >= 50 ? 15 : r >= 20 ? 10 : 0;
  const g = p.rating || 0;
  s += g >= 4.7 ? 15 : g >= 4.4 ? 10 : g >= 4.0 ? 5 : 0;
  s += (p.photos?.length || 0) >= 5 ? 10 : 0;
  s += ph.mobile ? 15 : ph.e164 ? 5 : 0;
  return s;
}

const seen = new Map();
let calls = 0;
for (const nicho of config.nichos) {
  for (const termo of nicho.termos) {
    for (const b of config.bairros) {
      const q = `${termo} em ${b}, ${config.cidade}`;
      let token, page = 0;
      do {
        const data = await searchText(q, token);
        calls++;
        for (const p of data.places || []) {
          if (seen.has(p.id)) continue;
          if (!(p.formattedAddress || '').includes(config.cidade.split(',')[0])) continue;
          if (p.businessStatus && p.businessStatus !== 'OPERATIONAL') continue;
          const site = p.websiteUri || '';
          const siteKind = !site ? 'nenhum' : SOCIAL.test(site) ? 'rede social' : 'site';
          const ph = phoneInfo(p);
          seen.set(p.id, {
            id: p.id,
            nome: p.displayName?.text,
            nicho: nicho.nome,
            bairro: bairro(p) || b,
            endereco: p.formattedAddress,
            telefone: p.nationalPhoneNumber || '',
            whatsapp: ph.mobile ? ph.e164 : '',
            celular: ph.mobile,
            site, siteKind,
            nota: p.rating || null,
            avaliacoes: p.userRatingCount || 0,
            fotos: p.photos?.length || 0,
            maps: p.googleMapsUri,
            tipo: p.primaryTypeDisplayName?.text || '',
            horarios: p.regularOpeningHours?.weekdayDescriptions || [],
            lat: p.location?.latitude, lng: p.location?.longitude,
            score: score(p, siteKind, ph),
          });
        }
        token = data.nextPageToken;
        page++;
        if (token) await new Promise(r => setTimeout(r, 1500));
      } while (token && page < config.maxPaginas);
    }
  }
}

const todos = [...seen.values()].sort((a, b) => b.score - a.score);
const qualificados = todos.filter(l => l.siteKind !== 'site' && l.score >= config.scoreMinimo);
mkdirSync(ROOT + 'data', { recursive: true });
const stamp = new Date().toISOString().slice(0, 10);
writeFileSync(`${ROOT}data/leads-${stamp}.json`, JSON.stringify({ todos, qualificados }, null, 2));
console.log(JSON.stringify({
  chamadasApi: calls,
  encontrados: todos.length,
  comSite: todos.filter(l => l.siteKind === 'site').length,
  semSite: todos.filter(l => l.siteKind === 'nenhum').length,
  soRedeSocial: todos.filter(l => l.siteKind === 'rede social').length,
  qualificados: qualificados.length,
  qualificadosComCelular: qualificados.filter(l => l.celular).length,
  arquivo: `data/leads-${stamp}.json`,
}, null, 2));
