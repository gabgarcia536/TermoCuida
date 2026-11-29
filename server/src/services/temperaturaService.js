import { env } from '../config/env.js';
import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { evaluateHeatAlert, loadAlertaConfig } from './alertaService.js';
import { formatOfflineNotice, loadOfflineTemperaturasSample, loadOfflineTemperaturasNacionais } from './fallbackService.js';

const temperaturasCache = new MemoryTtlCache(ONE_HOUR_MS);

/**
 * Gera uma lista de datas consecutivas (YYYY-MM-DD) em UTC terminando em endDateStr.
 */
export function buildDateRangeEndingAt(endDateStr, days = 7) {
  const [y, m, d] = endDateStr.split('-').map(Number);
  const endDate = new Date(Date.UTC(y, m - 1, d));
  const dates = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(endDate);
    dt.setUTCDate(endDate.getUTCDate() - i);
    dates.push(dt.toISOString().slice(0, 10));
  }
  return dates;
}

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Agrega medições horárias (da API do INMET ou da amostra exportada) em resumos diários UTC.
 */
export function aggregateHourlyInmetRecords(records, codigoEstacao, fonte, dataColeta = null) {
  const byDate = new Map();

  for (const row of records || []) {
    const date = row.data || row.DT_MEDICAO;
    if (!date) continue;

    const tmax = toFiniteNumber(row.temperatura_maxima_c ?? row.TEM_MAX ?? row.TEM_INS);
    const tmin = toFiniteNumber(row.temperatura_minima_c ?? row.TEM_MIN ?? row.TEM_INS);
    const umid = toFiniteNumber(row.umidade_instantanea_pct ?? row.UMD_INS);

    if (tmax === null && tmin === null && umid === null) {
      continue;
    }

    if (!byDate.has(date)) {
      byDate.set(date, {
        codigo_estacao: codigoEstacao,
        data_referencia: date,
        fuso_horario: 'UTC',
        tmax: null,
        tmin: null,
        umidSum: 0,
        umidCount: 0,
        registros_validos: 0,
        fonte,
        data_coleta: dataColeta,
      });
    }

    const bucket = byDate.get(date);
    if (tmax !== null) {
      bucket.tmax = bucket.tmax === null ? tmax : Math.max(bucket.tmax, tmax);
    }
    if (tmin !== null) {
      bucket.tmin = bucket.tmin === null ? tmin : Math.min(bucket.tmin, tmin);
    }
    if (umid !== null) {
      bucket.umidSum += umid;
      bucket.umidCount += 1;
    }
    bucket.registros_validos += 1;
  }

  return Array.from(byDate.values())
    .sort((a, b) => a.data_referencia.localeCompare(b.data_referencia))
    .map((b) => ({
      codigo_estacao: b.codigo_estacao,
      data_referencia: b.data_referencia,
      fuso_horario: b.fuso_horario,
      temperatura_maxima: b.tmax,
      temperatura_minima: b.tmin,
      umidade_media: b.umidCount > 0 ? Number((b.umidSum / b.umidCount).toFixed(4)) : null,
      registros_validos: b.registros_validos,
      fonte: b.fonte,
      data_coleta: b.data_coleta,
    }));
}

/**
 * Monta a série de 7 dias mantendo lacunas (null) para dias sem medições — nunca zero.
 */
export function buildSevenDaySeries(rows, endDateStr, days = 7) {
  const dates = buildDateRangeEndingAt(endDateStr, days);
  const byDate = new Map((rows || []).map((r) => [r.data_referencia, r]));

  return dates.map((date) => {
    const found = byDate.get(date);
    if (!found || found.temperatura_maxima === null || found.temperatura_maxima === undefined) {
      return {
        data_referencia: date,
        fuso_horario: 'UTC',
        temperatura_maxima: null,
        temperatura_minima: null,
        umidade_media: null,
        registros_validos: found?.registros_validos ?? 0,
        sem_medicao: true,
      };
    }

    return {
      data_referencia: date,
      fuso_horario: found.fuso_horario || 'UTC',
      temperatura_maxima: Number(found.temperatura_maxima),
      temperatura_minima: found.temperatura_minima !== null ? Number(found.temperatura_minima) : null,
      umidade_media: found.umidade_media !== null ? Number(found.umidade_media) : null,
      registros_validos: Number(found.registros_validos ?? 0),
      sem_medicao: false,
    };
  });
}

export function buildInmetStationUrl(codigoEstacao, inicio, fim, token = '') {
  if (token) {
    return `https://apitempo.inmet.gov.br/token/estacao/${inicio}/${fim}/${codigoEstacao}/${token}`;
  }
  return `https://apitempo.inmet.gov.br/estacao/${inicio}/${fim}/${codigoEstacao}`;
}

/**
 * Obtém temperaturas dos últimos 7 dias para uma estação (cache 1h -> INMET -> Supabase -> Plano B local).
 */
export async function getTemperaturasEstacao(codigoEstacao, {
  fetchFn = fetchJsonWithStatus,
  supabase = getSupabaseClient(),
  cache = temperaturasCache,
  inmetToken = env.inmetApiToken,
  referenceDate = new Date().toISOString().slice(0, 10),
  forceOffline = false,
  alertaConfigPath = env.alertaConfigPath,
  nationalSampleLoader = loadOfflineTemperaturasNacionais,
} = {}) {
  const code = String(codigoEstacao || '').trim().toUpperCase();
  if (!code) {
    return { ok: false, status: 400, erro: 'Código da estação não informado.' };
  }

  const dates = buildDateRangeEndingAt(referenceDate, 7);
  const inicio = dates[0];
  const fim = dates[dates.length - 1];
  const cacheKey = `temp:${code}:${inicio}:${fim}:${forceOffline ? 'offline' : 'live'}`;
  const alertaConfig = await loadAlertaConfig(alertaConfigPath);

  const cached = cache.get(cacheKey);
  if (cached) {
    // Recalcula o alerta dinamicamente caso config/alerta.json tenha sido alterado.
    return {
      ...cached,
      alerta: cached.disponivel ? evaluateHeatAlert(cached.serie_7_dias, alertaConfig, code) : evaluateHeatAlert([], alertaConfig, code),
    };
  }

  let statusInmet = null;

  if (!forceOffline) {
    const publicUrl = buildInmetStationUrl(code, inicio, fim, '');
    const targetUrl = buildInmetStationUrl(code, inicio, fim, inmetToken);
    const apiRes = await fetchFn(targetUrl);
    statusInmet = apiRes.status;

    if (apiRes.ok && Array.isArray(apiRes.data) && apiRes.data.length > 0) {
      const aggregated = aggregateHourlyInmetRecords(apiRes.data, code, publicUrl, referenceDate);
      if (aggregated.length > 0) {
        if (supabase) {
          await supabase.from('temperaturas').upsert(aggregated, { onConflict: 'codigo_estacao,data_referencia' });
        }

        const serie = buildSevenDaySeries(aggregated, fim, 7);
        const payload = {
          ok: true,
          disponivel: true,
          codigo_estacao: code,
          janela_solicitada: { inicio, fim },
          periodo_exibido: { inicio, fim },
          serie_7_dias: serie,
          alerta: evaluateHeatAlert(serie, alertaConfig, code),
          fonte: publicUrl,
          data_referencia: fim,
          modo_offline: false,
          aviso_offline: null,
          detalhe_inmet_http: statusInmet,
        };
        cache.set(cacheKey, payload);
        return payload;
      }
    }
  }

  // Plano B 1: banco Supabase (para a estação solicitada, sem substituir por outra).
  if (supabase) {
    const { data, error } = await supabase
      .from('temperaturas')
      .select('*')
      .eq('codigo_estacao', code)
      .eq('is_teste', false)
      .order('data_referencia', { ascending: false })
      .limit(7);

    if (!error && Array.isArray(data) && data.length > 0) {
      const ordered = [...data].sort((a, b) => a.data_referencia.localeCompare(b.data_referencia));
      const latestRef = ordered[ordered.length - 1].data_referencia;
      const serie = buildSevenDaySeries(ordered, latestRef, 7);
      const payload = {
        ok: true,
        disponivel: true,
        codigo_estacao: code,
        janela_solicitada: { inicio, fim },
        periodo_exibido: { inicio: serie[0].data_referencia, fim: latestRef },
        serie_7_dias: serie,
        alerta: evaluateHeatAlert(serie, alertaConfig, code),
        fonte: ordered[ordered.length - 1].fonte || 'Supabase (tabela temperaturas)',
        data_referencia: latestRef,
        modo_offline: true,
        aviso_offline: formatOfflineNotice(latestRef),
        detalhe_inmet_http: statusInmet,
      };
      cache.set(cacheKey, payload);
      return payload;
    }
  }

  // Plano B 2: amostra local (apenas estação A621).
  const sample = await loadOfflineTemperaturasSample();
  if (sample?.estacao?.codigo === code && Array.isArray(sample.registros) && sample.registros.length > 0) {
    const aggregated = aggregateHourlyInmetRecords(
      sample.registros,
      code,
      sample.url_fonte || 'https://tempo.inmet.gov.br/TabelaEstacoes/',
      sample.data_coleta
    );
    const latestRef = sample.periodo?.fim || aggregated[aggregated.length - 1].data_referencia;
    const serie = buildSevenDaySeries(aggregated, latestRef, 7);
    const payload = {
      ok: true,
      disponivel: true,
      codigo_estacao: code,
      janela_solicitada: { inicio, fim },
      periodo_exibido: { inicio: serie[0].data_referencia, fim: latestRef },
      serie_7_dias: serie,
      alerta: evaluateHeatAlert(serie, alertaConfig, code),
      fonte: sample.url_fonte || 'data/temperaturas_inmet.json',
      data_referencia: latestRef,
      modo_offline: true,
      aviso_offline: formatOfflineNotice(latestRef),
      detalhe_inmet_http: statusInmet,
    };
    cache.set(cacheKey, payload);
    return payload;
  }

  // Plano B nacional: registros históricos da estação solicitada, nunca de outra.
  const nationalRows = (await nationalSampleLoader(code)).filter(row => row.codigo_estacao === code && row.data_referencia <= fim && Number.isFinite(row.temperatura_maxima)).sort((a,b) => a.data_referencia.localeCompare(b.data_referencia));
  if (nationalRows.length > 0) {
    const latest = nationalRows[nationalRows.length - 1];
    const serie = buildSevenDaySeries(nationalRows, latest.data_referencia, 7);
    if (supabase) {
      // Não sobrescrever registros mais completos já presentes no banco.
      const { error } = await supabase.from('temperaturas').upsert(nationalRows.filter(row => row.data_referencia >= serie[0].data_referencia), { onConflict: 'codigo_estacao,data_referencia', ignoreDuplicates: true });
      if (error) console.warn('Não foi possível persistir a amostra histórica nacional:', error.code);
    }
    const payload = {
      ok: true, disponivel: true, codigo_estacao: code,
      janela_solicitada: { inicio, fim },
      periodo_exibido: { inicio: serie[0].data_referencia, fim: latest.data_referencia },
      serie_7_dias: serie, alerta: evaluateHeatAlert(serie, alertaConfig, code),
      fonte: latest.fonte, data_referencia: latest.data_referencia,
      modo_offline: true, aviso_offline: formatOfflineNotice(latest.data_referencia),
      detalhe_inmet_http: statusInmet,
    };
    cache.set(cacheKey, payload);
    return payload;
  }

  const unavailablePayload = {
    ok: true,
    disponivel: false,
    codigo_estacao: code,
    janela_solicitada: { inicio, fim },
    periodo_exibido: null,
    serie_7_dias: [],
    alerta: evaluateHeatAlert([], alertaConfig, code),
    erro: `Não há medições de temperatura disponíveis para a estação ${code} (INMET retornou HTTP ${statusInmet ?? 'indisponível'} e não há registros locais para esta estação).`,
    fonte: 'https://apitempo.inmet.gov.br/',
    data_referencia: null,
    modo_offline: true,
    aviso_offline: 'Sem medições disponíveis para a estação selecionada.',
    detalhe_inmet_http: statusInmet,
  };
  cache.set(cacheKey, unavailablePayload);
  return unavailablePayload;
}

/**
 * Resume o histórico anual de dias armazenados para uma estação (Tela 6 — desafio extra).
 */
export function summarizeAnnualHistory(rows, alertaConfig) {
  const byYear = new Map();
  const threshold = alertaConfig?.limite_temperatura_c;
  const isValidated = !alertaConfig?.escopo && Boolean(alertaConfig?.validado) && typeof threshold === 'number' && Number.isFinite(threshold);

  for (const row of rows || []) {
    if (!row?.data_referencia) continue;
    const year = Number(row.data_referencia.slice(0, 4));
    if (!byYear.has(year)) {
      byYear.set(year, []);
    }
    byYear.get(year).push(row);
  }

  return Array.from(byYear.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([ano, yearRows]) => {
      const sorted = [...yearRows].sort((a, b) => a.data_referencia.localeCompare(b.data_referencia));
      const daysWithTemp = sorted.filter((r) => r.temperatura_maxima !== null && r.temperatura_maxima !== undefined);
      const isLeapYear = (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
      const totalDaysInYear = isLeapYear ? 366 : 365;
      const coberturaPct = Number(((daysWithTemp.length / totalDaysInYear) * 100).toFixed(2));
      const diasAcimaLimite = isValidated
        ? daysWithTemp.filter((r) => Number(r.temperatura_maxima) > threshold).length
        : null;

      return {
        ano,
        dias_registrados: daysWithTemp.length,
        dias_no_ano: totalDaysInYear,
        cobertura_percentual: coberturaPct,
        historico_incompleto: daysWithTemp.length < totalDaysInYear,
        data_inicial: sorted[0].data_referencia,
        data_final: sorted[sorted.length - 1].data_referencia,
        dias_calor_extremo: diasAcimaLimite,
        limite_utilizado_c: isValidated ? threshold : null,
      };
    });
}

export async function getHistoricoAnualEstacao(codigoEstacao, {
  supabase = getSupabaseClient(),
  alertaConfigPath = env.alertaConfigPath,
  nationalSampleLoader = loadOfflineTemperaturasNacionais,
} = {}) {
  const code = String(codigoEstacao || '').trim().toUpperCase();
  const alertaConfig = await loadAlertaConfig(alertaConfigPath);
  let rows = [];
  let fonte = '';
  let modoOffline = false;

  if (supabase) {
    // O PostgREST limita o tamanho de cada resposta. Paginar evita truncar
    // silenciosamente séries históricas com mais de mil dias.
    const pageSize = 500;
    const allRows = [];
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase
        .from('temperaturas')
        .select('*')
        .eq('codigo_estacao', code)
        .eq('is_teste', false)
        .order('data_referencia', { ascending: true })
        .range(offset, offset + pageSize - 1);
      if (error || !Array.isArray(data)) {
        allRows.length = 0;
        break;
      }
      allRows.push(...data);
      if (data.length < pageSize) break;
    }
    if (allRows.length > 0) {
      rows = allRows;
      fonte = [...new Set(allRows.map(row => row.fonte).filter(Boolean))].join(' | ') || 'Supabase (tabela temperaturas)';
    }
  }

  {
    const sample = await loadOfflineTemperaturasSample();
    if (sample?.estacao?.codigo === code) {
      const localRows = aggregateHourlyInmetRecords(
        sample.registros,
        code,
        sample.url_fonte || 'data/temperaturas_inmet.json',
        sample.data_coleta
      );
      const existing = new Map(rows.map(row => [row.data_referencia,row]));
      for (const row of localRows) if (!existing.has(row.data_referencia) || existing.get(row.data_referencia).temperatura_maxima == null) existing.set(row.data_referencia,row);
      rows = [...existing.values()];
      fonte = 'data/temperaturas_inmet.json';
      modoOffline = true;
    }
  }

  const archiveRows = (await nationalSampleLoader(code)).filter(row => row.codigo_estacao === code && Number.isFinite(row.temperatura_maxima));
  if (archiveRows.length > 0) {
    const merged = new Map(rows.map(row => [row.data_referencia, row]));
    for (const row of archiveRows) if (!merged.has(row.data_referencia) || merged.get(row.data_referencia).temperatura_maxima == null) merged.set(row.data_referencia, row);
    rows = [...merged.values()];
    modoOffline = true;
  }
  rows.sort((a,b) => a.data_referencia.localeCompare(b.data_referencia));
  if (rows.length > 0) fonte = [...new Set(rows.map(row => row.fonte).filter(Boolean))].join(' | ') || fonte;

  if (rows.length === 0) {
    return {
      ok: true,
      disponivel: false,
      codigo_estacao: code,
      anos: [],
      erro: `Sem histórico armazenado para a estação ${code}.`,
      modo_offline: true,
      aviso_offline: 'Sem histórico de medições disponível para a estação selecionada.',
    };
  }

  const anos = summarizeAnnualHistory(rows, alertaConfig);
  const latestRef = rows[rows.length - 1].data_referencia;
  return {
    ok: true,
    disponivel: true,
    codigo_estacao: code,
    anos,
    alerta_validado: Boolean(!alertaConfig?.escopo && alertaConfig?.validado && typeof alertaConfig?.limite_temperatura_c === 'number'),
    fonte,
    data_referencia: latestRef,
    modo_offline: modoOffline,
    aviso_offline: modoOffline ? formatOfflineNotice(latestRef) : null,
  };
}
