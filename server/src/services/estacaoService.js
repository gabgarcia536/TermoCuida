import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { formatOfflineNotice, loadOfflineEstacoes } from './fallbackService.js';

export const INMET_ESTACOES_URL = 'https://apitempo.inmet.gov.br/estacoes/T';
const estacoesCache = new MemoryTtlCache(ONE_HOUR_MS);

function normalizeInmetStation(raw, dataColeta) {
  return {
    codigo_estacao: raw.CD_ESTACAO,
    nome: raw.DC_NOME,
    uf: raw.SG_ESTADO,
    latitude: raw.VL_LATITUDE != null ? Number(raw.VL_LATITUDE) : null,
    longitude: raw.VL_LONGITUDE != null ? Number(raw.VL_LONGITUDE) : null,
    situacao: raw.CD_SITUACAO || null,
    entidade: raw.SG_ENTIDADE || null,
    tipo: raw.TP_ESTACAO || null,
    fonte: INMET_ESTACOES_URL,
    data_coleta: dataColeta,
  };
}

/**
 * Obtém a lista de estações meteorológicas do INMET (cache 1h -> API oficial -> Supabase -> Plano B local).
 */
export async function getEstacoes({
  fetchFn = fetchJsonWithStatus,
  supabase = getSupabaseClient(),
  cache = estacoesCache,
  forceOffline = false,
} = {}) {
  const cacheKey = forceOffline ? 'estacoes:offline' : 'estacoes:live';
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const today = new Date().toISOString().slice(0, 10);

  if (!forceOffline) {
    const apiRes = await fetchFn(INMET_ESTACOES_URL);
    if (apiRes.ok && Array.isArray(apiRes.data) && apiRes.data.length > 0) {
      const normalized = apiRes.data.map((item) => normalizeInmetStation(item, today));

      if (supabase) {
        // Atualiza metadados de estações sem apagar registros existentes.
        await supabase.from('estacoes').upsert(normalized, { onConflict: 'codigo_estacao' });
      }

      const payload = {
        estacoes: normalized,
        fonte: INMET_ESTACOES_URL,
        data_referencia: today,
        modo_offline: false,
        aviso_offline: null,
      };
      cache.set(cacheKey, payload);
      return payload;
    }
  }

  // Plano B 1: consultar estações já persistidas no Supabase.
  if (supabase) {
    const { data, error } = await supabase.from('estacoes').select('*');
    if (!error && Array.isArray(data) && data.length > 0) {
      const latestDate = data.reduce((acc, r) => (r.data_coleta && r.data_coleta > acc ? r.data_coleta : acc), '2026-11-28');
      const payload = {
        estacoes: data,
        fonte: 'Banco de dados (tabela estacoes)',
        data_referencia: latestDate,
        modo_offline: true,
        aviso_offline: formatOfflineNotice(latestDate),
      };
      cache.set(cacheKey, payload);
      return payload;
    }
  }

  // Plano B 2: amostra real em data/estacoes_inmet.json.
  const offline = await loadOfflineEstacoes();
  const payload = {
    estacoes: offline,
    fonte: 'data/estacoes_inmet.json',
    data_referencia: '2026-11-28',
    modo_offline: true,
    aviso_offline: formatOfflineNotice('2026-11-28'),
  };
  cache.set(cacheKey, payload);
  return payload;
}
