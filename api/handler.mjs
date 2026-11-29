import { createApp } from '../server/src/index.js';

const app = createApp();

// Vercel encaminha as rotas /api/* para esta função Node.
// Reconstrói o caminho original para o Router Express, preservando os filtros.
export default function handler(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  const route = url.searchParams.get('__tc_path');
  if (route !== null) {
    url.searchParams.delete('__tc_path');
    req.url = '/api/' + route.replace(/^\/+/, '') + url.search;
  }
  res.setHeader('Cache-Control', 'no-store');
  return app(req, res);
}
