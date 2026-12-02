# CognitivaAI · Growth

Pipeline de prospecção e prévias de sites com assistente IA.

- `prospeccao/buscar.mjs`: busca negócios na Google Places API (New) e calcula o score (`config.json` define cidade, nichos e bairros).
- `prospeccao/para-notion.mjs`: converte os leads qualificados em linhas do CRM no Notion.
- `sites/gerar.mjs`: gera as prévias (`dist/<slug>/`) com as avaliações do Google.
- `worker/index.js` + `wrangler.jsonc`: Worker da Cloudflare que serve as prévias e o endpoint `/api/chat` (Gemini, ou Workers AI como fallback).

Chave do Google em `.env` (`GOOGLE_PLACES_KEY=...`), fora do Git.
