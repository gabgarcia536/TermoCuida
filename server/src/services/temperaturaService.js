import { env } from '../config/env.js';
import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { evaluateHeatAlert, configParaEstacao, analisarSequencias } from './alertaService.js';
import { formatOfflineNotice, loadSemanaGuardada, loadOfflineTemperaturasSample, loadOfflineTemperaturasNacionais } from './fallbackService.js';

import { buscarCsvRecente, urlCsvRecente } from './observacoesRecentes.js';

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
  if (typeof value === 'string' && !value.trim()) return null;
  const num = Number(value);
  return Number.isFinite(num) && num !== -9999 ? num : null;
}

/**
 * Agrega medições horárias (da API do INMET ou da amostra exportada) em resumos diários UTC.
 */
export function aggregateHourlyInmetRecords(records, codigoEstacao, fonte, dataColeta = null) {
  const byDate = new Map();

  for (const row of records || []) {
    if (row.CD_ESTACAO && row.CD_ESTACAO !== codigoEstacao) continue;
    const date = row.data || row.DT_MEDICAO;
    if (!date) continue;

    const tmax = toFiniteNumber(row.temperatura_maxima_c ?? row.TEM_MAX);
    const tmin = toFiniteNumber(row.temperatura_minima_c ?? row.TEM_MIN);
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
        horasMaxima: new Set(),
        fonte,
        data_coleta: dataColeta,
      });
    }

    const bucket = byDate.get(date);
    if (tmax !== null) {
      const hora = row.hora_utc ?? row.HR_MEDICAO;
      if (hora != null) bucket.horasMaxima.add(String(hora).slice(0, 2));
      bucket.tmax = bucket.tmax === null ? tmax : Math.max(bucket.tmax, tmax);
    }
    if (tmin !== null) {
      bucket.tmin = bucket.tmin === null ? tmin : Math.min(bucket.tmin, tmin);
    }
    if (umid !== null) {
      bucket.umidSum += umid;
      bucket.umidCount += 1;
    }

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
      registros_validos: b.horasMaxima.size,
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
  buscarRecentes = buscarCsvRecente,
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
  const alertaConfig = await configParaEstacao(code, alertaConfigPath);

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

    let fonte = publicUrl;
    let horarios = apiRes.ok && Array.isArray(apiRes.data) ? apiRes.data : [];
    const resumir = () => aggregateHourlyInmetRecords(horarios, code, fonte, referenceDate)
      .filter(row => row.data_referencia >= inicio && row.data_referencia <= fim && row.temperatura_maxima !== null);
    let aggregated = resumir();
    if (!aggregated.length) {
      fonte = urlCsvRecente(code);
      horarios = await buscarRecentes(code);
      aggregated = resumir();
    }
    if (aggregated.length) {
        const coletadoEm = new Date().toISOString();
        for (const row of aggregated) {
          row.coletado_em = coletadoEm;
          row.data_coleta = coletadoEm.slice(0, 10);
        }
        const instancia = horarios.filter(r => (!r.CD_ESTACAO || r.CD_ESTACAO === code) && r.DT_MEDICAO >= inicio &&
          r.DT_MEDICAO <= fim && /^(?:[01]\d|2[0-3])00$/.test(r.HR_MEDICAO) && toFiniteNumber(r.TEM_INS) !== null)
          .sort((a,b) => (a.DT_MEDICAO+a.HR_MEDICAO).localeCompare(b.DT_MEDICAO+b.HR_MEDICAO)).at(-1);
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
          fonte, coletado_em: coletadoEm, data_coleta: coletadoEm.slice(0, 10),
          ultima_observacao: instancia ? {
            instante_utc: instancia.DT_MEDICAO + 'T' + String(instancia.HR_MEDICAO).slice(0,2) + ':00:00Z',
            temperatura_c: toFiniteNumber(instancia.TEM_INS), umidade_pct: toFiniteNumber(instancia.UMD_INS),
          } : null,
          data_referencia: aggregated.filter(row => row.temperatura_maxima !== null).at(-1).data_referencia,
          modo_offline: false,
          aviso_offline: null,
          detalhe_inmet_http: statusInmet,
        };
        cache.set(cacheKey, payload);
        return payload;
    }
  }

  // Une as fontes da mesma estação e conserva a observação mais completa por data.
  const locais = await nationalSampleLoader(code);
  const sample = await loadOfflineTemperaturasSample();
  const candidatos = [...locais, ...await loadSemanaGuardada(code)];
  if (sample?.estacao?.codigo === code) {
    candidatos.push(...aggregateHourlyInmetRecords(sample.registros, code, sample.url_fonte, sample.data_coleta));
  }
  if (supabase) {
    const { data } = await supabase.from('temperaturas').select('*')
      .eq('codigo_estacao', code).eq('is_teste', false).lte('data_referencia', fim)
      .order('data_referencia', { ascending: false }).limit(7);
    if (Array.isArray(data)) candidatos.push(...data);
  }
  const porData = new Map();
  for (const row of candidatos) {
    if (row.codigo_estacao !== code || row.data_referencia > fim || !Number.isFinite(row.temperatura_maxima)) continue;
    const anterior = porData.get(row.data_referencia);
    if (!anterior || row.registros_validos > anterior.registros_validos ||
        (row.registros_validos === anterior.registros_validos && (row.coletado_em ?? '') >= (anterior.coletado_em ?? ''))) {
      porData.set(row.data_referencia, row);
    }
  }
  const datas = [...porData.keys()].sort();
  if (datas.length) {
    const ultimaData = datas.at(-1);
    const fimExibido = ultimaData >= inicio ? fim : ultimaData;
    const serie = buildSevenDaySeries([...porData.values()], fimExibido);
    const payload = {
      ok: true, disponivel: true, codigo_estacao: code, janela_solicitada: { inicio, fim },
      periodo_exibido: { inicio: serie[0].data_referencia, fim: fimExibido },
      serie_7_dias: serie, alerta: evaluateHeatAlert(serie, alertaConfig, code),
      data_coleta: porData.get(ultimaData).data_coleta, coletado_em: porData.get(ultimaData).coletado_em ?? null,
      fonte: porData.get(ultimaData).fonte, data_referencia: ultimaData, modo_offline: true,
      aviso_offline: formatOfflineNotice(ultimaData), detalhe_inmet_http: statusInmet,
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
  const sortedRows = [...rows].sort((a,b) => a.data_referencia.localeCompare(b.data_referencia));
  const { episodios, avaliados } = analisarSequencias(sortedRows, alertaConfig, sortedRows[0]?.codigo_estacao);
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
      const diasAvaliados = daysWithTemp.filter(r => avaliados.has(r.data_referencia)).length;
      const diasEmEpisodio = daysWithTemp.filter(r => episodios.has(r.data_referencia)).length;

      return {
        ano,
        dias_registrados: daysWithTemp.length,
        dias_no_ano: totalDaysInYear,
        cobertura_percentual: coberturaPct,
        historico_incompleto: daysWithTemp.length < totalDaysInYear,
        data_inicial: sorted[0].data_referencia,
        data_final: sorted[sorted.length - 1].data_referencia,
        dias_avaliados: diasAvaliados,
        dias_calor_extremo: diasAvaliados ? diasEmEpisodio : null,
        limite_utilizado_c: alertaConfig.limite_temperatura_c ?? null,
      };
    });
}

export async function getHistoricoAnualEstacao(codigoEstacao, {
  supabase = getSupabaseClient(),
  alertaConfigPath = env.alertaConfigPath,
  nationalSampleLoader = loadOfflineTemperaturasNacionais,
} = {}) {
  const code = String(codigoEstacao || '').trim().toUpperCase();
  const alertaConfig = await configParaEstacao(code, alertaConfigPath);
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
      fonte = [...new Set(allRows.map(row => row.fonte).filter(Boolean))].join(' | ') || 'Banco de dados (tabela temperaturas)';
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

  const archiveRows = [...await nationalSampleLoader(code), ...await loadSemanaGuardada(code)].filter(row => row.codigo_estacao === code && Number.isFinite(row.temperatura_maxima));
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
    alerta_validado: anos.some(ano => ano.dias_avaliados > 0),
    fonte,
    data_referencia: latestRef,
    modo_offline: modoOffline,
    aviso_offline: modoOffline ? formatOfflineNotice(latestRef) : null,
  };
}
