import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { findNearestOperatingStations, rankStations } from '../utils/geo.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { getEstacoes } from './estacaoService.js';
import { formatOfflineNotice, loadBrasilIbge, loadMunicipiosBrasil, codigosComHistorico } from './fallbackService.js';

export const IBGE_ESTADOS_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados';
const ibgeCache = new MemoryTtlCache(ONE_HOUR_MS);

export async function getEstados({ fetchFn = fetchJsonWithStatus, cache = ibgeCache, forceOffline = false } = {}) {
  const cached = !forceOffline && cache.get('estados');
  if (cached) return cached;

  const res = forceOffline ? {ok:false} : await fetchFn(IBGE_ESTADOS_URL);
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

  const base = await loadBrasilIbge();
  return {
    estados: base.estados,
    fonte: 'IBGE Localidades (amostra nacional)',
    data_referencia: base.data_coleta,
    modo_offline: true,
    aviso_offline: formatOfflineNotice(base.data_coleta),
  };
}

async function resolveUfInfo(ufParam) {
  const clean = String(ufParam || '33').trim().toUpperCase();
  const { estados } = await loadBrasilIbge();
  const found = estados.find((e) => String(e.id) === clean || e.sigla.toUpperCase() === clean);
  if (found) return found;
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
  const ufInfo = await resolveUfInfo(ufParam);
  if (!ufInfo) {
    return { ok: false, status: 404, erro: `UF "${ufParam}" não encontrada.` };
  }

  const cacheKey = `municipios:${ufInfo.id}:${forceOffline ? 'offline' : 'live'}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const offline = await loadMunicipiosBrasil(ufInfo.sigla);
  const porCodigo = new Map(offline.map(m => [m.codigo_ibge,m]));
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
          const coords = coordMap.get(Number(m.id)) || porCodigo.get(Number(m.id)) || { latitude: null, longitude: null };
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

  // O snapshot cobre toda a UF, inclusive quando o banco contém só municípios já consultados.
  if (supabase) {
    const { data } = await supabase.from('municipios').select('*').eq('uf', ufInfo.sigla).eq('is_teste', false);
    for (const row of data || []) {
      const local = porCodigo.get(row.codigo_ibge);
      if (!local || (local.latitude == null && row.latitude != null)) porCodigo.set(row.codigo_ibge, row);
    }
  }
  const dataRef = (await loadBrasilIbge()).data_coleta;
  return {
    ok: true, uf: ufInfo, municipios: [...porCodigo.values()].sort((a,b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    fonte: 'IBGE Localidades e Malhas (amostra nacional)', data_referencia: dataRef,
    modo_offline: true, aviso_offline: formatOfflineNotice(dataRef),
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
      municipioFonte = 'Banco de dados (tabela municipios)';
      municipioDataRef = data.data_coleta || '2026-11-28';
      municipioOffline = true;
    }
  }

  if (!municipio || municipio.latitude == null || municipio.longitude == null) {
    const uf = await resolveUfInfo(String(codigo).slice(0, 2));
    const locais = await loadMunicipiosBrasil(uf?.sigla);
    const localMatch = locais.find((m) => m.codigo_ibge === codigo);
    if (localMatch) {
      municipio = { ...(municipio || {}), ...localMatch };
      municipioFonte = localMatch.fonte;
      municipioDataRef = localMatch.data_coleta;
      municipioOffline = true;
    }
  }

  if (!municipio) {
    return { ok: false, status: 404, erro: `Município ${codigo} não encontrado.` };
  }

  const estacoesRes = await estacoesPromise;
  const estacoesUf = estacoesRes.estacoes.filter(e => e.uf === municipio.uf);
  const proximas = findNearestOperatingStations(municipio.latitude, municipio.longitude, estacoesRes.estacoes, 3);
  const comHistorico = await codigosComHistorico();
  const [arquivo] = rankStations(municipio.latitude, municipio.longitude,
    estacoesUf.filter(e => comHistorico.has(e.codigo_estacao)), 1);
  const nearest = proximas[0] || arquivo || null;
  const estacoesProximas = [...proximas];
  if (arquivo && !proximas.some(e => e.codigo_estacao === arquivo.codigo_estacao)) estacoesProximas.push(arquivo);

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
    estacao_arquivo: arquivo,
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
