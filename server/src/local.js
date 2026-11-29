import path from 'node:path';
import { env } from './config/env.js';
import { abrirSQLite } from './db/sqliteLocal.js';
import { usarBancoLocal } from './db/supabaseClient.js';
import { createApp } from './index.js';

const arquivo = process.env.TERMOCUIDA_SQLITE || path.join(env.projectRoot, 'termocuida.sqlite');
usarBancoLocal(abrirSQLite(arquivo));
createApp().listen(env.port, () => console.log('TermoCuida com SQLite em http://localhost:' + env.port));
