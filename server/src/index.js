import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { createApiRouter } from './routes/api.js';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api', createApiRouter());

  // Em produção local, serve a build do front-end se existir em web/dist.
  const webDist = path.join(env.projectRoot, 'web', 'dist');
  if (fs.existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      return res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  return app;
}

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`TermoCuida API ativa em http://localhost:${env.port}`);
  });
}
