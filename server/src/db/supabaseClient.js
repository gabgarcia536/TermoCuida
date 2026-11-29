import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

let cachedClient = null;
let bancoLocal = null;

export function usarBancoLocal(cliente) {
  bancoLocal = cliente;
}

/**
 * Indica se as credenciais do Supabase estão configuradas exclusivamente no servidor.
 */
export function isSupabaseConfigured() {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}

/**
 * Retorna a instância singleton do cliente Supabase com service_role (ou null se não configurado).
 */
export function getSupabaseClient() {
  if (bancoLocal) return bancoLocal;
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      global: {
        fetch: (input, init = {}) => fetch(input, { ...init, signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(6000)]) : AbortSignal.timeout(6000) }),
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}

/**
 * Verifica conectividade básica com o banco sem modificar ou expor dados sensíveis.
 */
export async function checkDatabaseHealth() {
  const client = getSupabaseClient();
  if (!client) {
    return {
      conectado: false,
      configurado: false,
      mensagem: 'Variáveis SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY não configuradas no servidor; operando com APIs oficiais e Plano B local.',
    };
  }

  try {
    const { count, error } = await client
      .from('estacoes')
      .select('codigo_estacao', { count: 'exact', head: true });

    if (error) {
      return {
        conectado: false,
        configurado: true,
        mensagem: `Falha ao consultar Supabase: ${error.message}`,
      };
    }

    return {
      conectado: true,
      configurado: true,
      estacoes_no_banco: count ?? 0,
      mensagem: bancoLocal ? 'Conexão com SQLite local ativa.' : 'Conexão com PostgreSQL/Supabase ativa via service_role.',
    };
  } catch (err) {
    return {
      conectado: false,
      configurado: true,
      mensagem: `Erro de rede ao acessar Supabase: ${err.message}`,
    };
  }
}
