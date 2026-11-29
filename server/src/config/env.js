import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');
const moduleRoot = path.resolve(serverRoot, '..');
const projectRoot = fs.existsSync(path.join(moduleRoot, 'data', 'amostra.json')) ? moduleRoot : process.cwd();

// Carrega .env da raiz do projeto ou da pasta server, sem expor credenciais no cliente.
dotenv.config({ path: path.join(projectRoot, '.env') });
dotenv.config({ path: path.join(serverRoot, '.env') });

export const env = {
  port: Number(process.env.PORT) || 3001,
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  inmetApiToken: (process.env.INMET_API_TOKEN || '').trim(),
  projectRoot,
  dataDir: path.join(projectRoot, 'data'),
  configDir: path.join(projectRoot, 'config'),
  alertaConfigPath: path.join(projectRoot, 'config', 'alerta.json'),
};
