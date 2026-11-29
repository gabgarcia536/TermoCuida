import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { findNearestOperatingStations } from '../utils/geo.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { getEstacoes } from './estacaoService.js';
import { formatOfflineNotice, loadOfflineMunicipiosRj } from './fallbackService.js';

export const IBGE_ESTADOS_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados';
const ibgeCache = new MemoryTtlCache(ONE_HOUR_MS);

const FALLBACK_ESTADOS = [
  { id: 33, sigla: 'RJ', nome: 'Rio de Janeiro', regiao: { id: 3, sigla: 'SE', nome: 'Sudeste' } },
];

/**
 * Lista os estados brasileiros pela API de Localidades do IBGE (com fallback RJ offline).
 */
export async function getEstados({ fetchFn = fetchJsonWithStatus, cache = ibgeCache } = {}) {
  const cached = cache.get('estados');
  if (cached) return cached;

  const res = await fetchFn(IBGE_ESTADOS_URL);
  if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
    const sorted = [...res.data].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const payload = {
      estados: sorted,
      fonte: IBGE_ESTADOS_URL,
      data_referencia: new Date().toISOString().slice(0, 10),
      modo_offline: false,
      aviso_offline: null,
    };
    cache.set('estados', payload);
    return payload;
  }

  return {
    estados: FALLBACK_ESTADOS,
    fonte: 'data/municipios_ibge.json',
    data_referencia: '2026-11-28',
    modo_offline: true,
    aviso_offline: formatOfflineNotice('2026-11-28'),
  };
}

async function resolveUfInfo(ufParam, fetchFn) {
  const clean = String(ufParam || '33').trim().toUpperCase();
  const { estados } = await getEstados({ fetchFn });
  const found = estados.find((e) => String(e.id) === clean || e.sigla.toUpperCase() === clean);
  if (found) return found;
  if (clean === '33' || clean === 'RJ') return FALLBACK_ESTADOS[0];
  return null;
}

/**
 * Lista municípios de uma UF com centroides oficiais da API de Malhas do IBGE.
 */
export async function getMunicipiosByUf(ufParam, {
  fetchFn = fetchJsonWithStatus,
  supabase = getSupabaseClient(),
  cache = ibgeCache,
  forceOffline = false,
} = {}) {
  const ufInfo = await resolveUfInfo(ufParam, fetchFn);
  if (!ufInfo) {
    return { ok: false, status: 404, erro: `UF "${ufParam}" não encontrada.` };
  }

  const cacheKey = `municipios:${ufInfo.id}:${forceOffline ? 'offline' : 'live'}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const today = new Date().toISOString().slice(0, 10);
  const localidadesUrl = `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${ufInfo.id}/municipios`;
  const malhasUrl = `https://servicodados.ibge.gov.br/api/v3/malhas/estados/${ufInfo.id}/metadados?intrarregiao=municipio`;

  if (!forceOffline) {
    const [locRes, malhaRes] = await Promise.all([fetchFn(localidadesUrl), fetchFn(malhasUrl)]);
    if (locRes.ok && Array.isArray(locRes.data) && locRes.data.length > 0) {
      const coordMap = new Map();
      if (malhaRes.ok && Array.isArray(malhaRes.data)) {
        for (const item of malhaRes.data) {
          if (item?.centroide?.latitude != null && item?.centroide?.longitude != null) {
            coordMap.set(Number(item.id), {
              latitude: Number(item.centroide.latitude),
              longitude: Number(item.centroide.longitude),
            });
          }
        }
      }

      const municipios = locRes.data
        .map((m) => {
          const coords = coordMap.get(Number(m.id)) || { latitude: null, longitude: null };
          return {
            codigo_ibge: Number(m.id),
            nome: m.nome,
            uf: ufInfo.sigla,
            latitude: coords.latitude,
            longitude: coords.longitude,
            fonte: localidadesUrl,
            data_coleta: today,
          };
        })
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

      if (supabase) {
        // Insere apenas municípios novos sem sobrescrever codigo_estacao existente.
        await supabase.from('municipios').upsert(municipios, { onConflict: 'codigo_ibge' });
      }

      const payload = {
        ok: true,
        uf: ufInfo,
        municipios,
        fonte: malhaRes.ok ? `${localidadesUrl} + ${malhasUrl}` : localidadesUrl,
        data_referencia: today,
        modo_offline: false,
        aviso_offline: null,
      };
      cache.set(cacheKey, payload);
      return payload;
    }
  }

  // Plano B 1: banco Supabase.
  if (supabase) {
    const { data, error } = await supabase
      .from('municipios')
      .select('*')
      .eq('uf', ufInfo.sigla)
      .order('nome');
    if (!error && Array.isArray(data) && data.length > 0) {
      // Se o banco estiver com coordenadas nulas para RJ, completa a partir de malhas_rj_ibge.json sem descartar o banco.
      const rjFallback = ufInfo.id === 33 ? await loadOfflineMunicipiosRj() : [];
      const fallbackCoordMap = new Map(rjFallback.map((m) => [m.codigo_ibge, m]));
      const merged = data.map((row) => {
        const fb = fallbackCoordMap.get(row.codigo_ibge);
        return {
          ...row,
          latitude: row.latitude ?? fb?.latitude ?? null,
          longitude: row.longitude ?? fb?.longitude ?? null,
        };
      });
      const latestDate = data.reduce((acc, r) => (r.data_coleta && r.data_coleta > acc ? r.data_coleta : acc), '2026-11-28');
      return {
        ok: true,
        uf: ufInfo,
        municipios: merged,
        fonte: 'Supabase (tabela municipios)',
        data_referencia: latestDate,
        modo_offline: true,
        aviso_offline: formatOfflineNotice(latestDate),
      };
    }
  }

  // Plano B 2: amostra local do RJ.
  if (ufInfo.id === 33) {
    const offlineRj = (await loadOfflineMunicipiosRj()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    return {
      ok: true,
      uf: ufInfo,
      municipios: offlineRj,
      fonte: 'data/municipios_ibge.json + data/malhas_rj_ibge.json',
      data_referencia: '2026-11-28',
      modo_offline: true,
      aviso_offline: formatOfflineNotice('2026-11-28'),
    };
  }

  return {
    ok: false,
    status: 503,
    erro: `Não há dados offline disponíveis para os municípios de ${ufInfo.sigla}. Tente novamente quando a API do IBGE estiver acessível.`,
    modo_offline: true,
    aviso_offline: formatOfflineNotice('2026-11-28'),
  };
}

/**
 * Busca um município pelo código IBGE e identifica a estação meteorológica operante mais próxima.
 */
export async function getMunicipioComEstacao(codigoIbge, {
  fetchFn = fetchJsonWithStatus,
  supabase = getSupabaseClient(),
  forceOffline = false,
} = {}) {
  const codigo = Number(codigoIbge);
  if (!Number.isInteger(codigo) || codigo <= 0) {
    return { ok: false, status: 400, erro: 'Código IBGE do município inválido.' };
  }

  const estacoesPromise = getEstacoes({ fetchFn, supabase, forceOffline });
  let municipio = null;
  let municipioFonte = '';
  let municipioDataRef = new Date().toISOString().slice(0, 10);
  let municipioOffline = false;

  if (!forceOffline) {
    const locUrl = `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${codigo}`;
    const malhaUrl = `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${codigo}/metadados`;
    const [locRes, malhaRes] = await Promise.all([fetchFn(locUrl), fetchFn(malhaUrl)]);

    if (locRes.ok && locRes.data?.id) {
      const ufSigla = locRes.data?.microrregiao?.mesorregiao?.UF?.sigla || locRes.data?.['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;
      const centroide = Array.isArray(malhaRes.data) ? malhaRes.data[0]?.centroide : null;
      municipio = {
        codigo_ibge: Number(locRes.data.id),
        nome: locRes.data.nome,
        uf: ufSigla,
        latitude: centroide?.latitude != null ? Number(centroide.latitude) : null,
        longitude: centroide?.longitude != null ? Number(centroide.longitude) : null,
        fonte: locUrl,
        data_coleta: municipioDataRef,
      };
      municipioFonte = malhaRes.ok ? `${locUrl} + ${malhaUrl}` : locUrl;
    }
  }

  if (!municipio && supabase) {
    const { data, error } = await supabase
      .from('municipios')
      .select('*')
      .eq('codigo_ibge', codigo)
      .maybeSingle();
    if (!error && data) {
      municipio = data;
      municipioFonte = 'Supabase (tabela municipios)';
      municipioDataRef = data.data_coleta || '2026-11-28';
      municipioOffline = true;
    }
  }

  if (!municipio || municipio.latitude == null || municipio.longitude == null) {
    const offlineRj = await loadOfflineMunicipiosRj();
    const localMatch = offlineRj.find((m) => m.codigo_ibge === codigo);
    if (localMatch) {
      municipio = { ...(municipio || {}), ...localMatch };
      municipioFonte = 'data/municipios_ibge.json + data/malhas_rj_ibge.json';
      municipioDataRef = '2026-11-28';
      municipioOffline = true;
    }
  }

  if (!municipio) {
    return { ok: false, status: 404, erro: `Município ${codigo} não encontrado.` };
  }

  const estacoesRes = await estacoesPromise;
  const estacoesProximas = findNearestOperatingStations(
    municipio.latitude,
    municipio.longitude,
    estacoesRes.estacoes,
    3
  );
  const nearest = estacoesProximas[0] || null;

  if (supabase && nearest) {
    await supabase.from('municipios').upsert(
      {
        codigo_ibge: municipio.codigo_ibge,
        nome: municipio.nome,
        uf: municipio.uf,
        latitude: municipio.latitude,
        longitude: municipio.longitude,
        codigo_estacao: nearest.codigo_estacao,
        fonte: municipio.fonte || municipioFonte,
        data_coleta: municipioDataRef,
      },
      { onConflict: 'codigo_ibge' }
    );
  }

  const modoOffline = municipioOffline || estacoesRes.modo_offline;
  const dataRef = municipioOffline ? municipioDataRef : estacoesRes.data_referencia;

  return {
    ok: true,
    municipio: {
      ...municipio,
      codigo_estacao: nearest?.codigo_estacao ?? municipio.codigo_estacao ?? null,
    },
    estacao: nearest,
    estacoes_proximas: estacoesProximas,
    fonte: {
      municipio: municipioFonte,
      estacoes: estacoesRes.fonte,
    },
    data_referencia: dataRef,
    modo_offline: modoOffline,
    aviso_offline: modoOffline ? formatOfflineNotice(dataRef) : null,
  };
}
