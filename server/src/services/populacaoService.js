import { getSupabaseClient } from '../db/supabaseClient.js';
import { MemoryTtlCache, ONE_HOUR_MS } from '../utils/cache.js';
import { fetchJsonWithStatus } from '../utils/httpClient.js';
import { formatOfflineNotice, loadOfflinePopulacaoSample, loadBrasilIbge } from './fallbackService.js';

export const TOTAL_AGE_CATEGORY_ID = '100362';
export const ELDERLY_AGE_CATEGORY_IDS = [
  '93095', // 60 a 64 anos
  '93096', // 65 a 69 anos
  '93097', // 70 a 74 anos
  '93098', // 75 a 79 anos
  '49108', // 80 a 84 anos
  '49109', // 85 a 89 anos
  '60040', // 90 a 94 anos
  '60041', // 95 a 99 anos
  '6653',  // 100 anos ou mais
];

const populacaoCache = new MemoryTtlCache(ONE_HOUR_MS);

export function buildIbgePopulacaoUrl(codigoIbge) {
  const categorias = [TOTAL_AGE_CATEGORY_ID, ...ELDERLY_AGE_CATEGORY_IDS].join(',');
  return `https://servicodados.ibge.gov.br/api/v3/agregados/9514/periodos/2022/variaveis/93?localidades=N6%5B${codigoIbge}%5D&classificacao=2%5B6794%5D%7C287%5B${categorias}%5D%7C286%5B113635%5D`;
}

/**
 * Calcula a proporção percentual de pessoas com 60 anos ou mais.
 */
export function calculateElderlyProportion(populacao60Mais, populacaoTotal) {
  if (!Number.isFinite(populacaoTotal) || populacaoTotal <= 0) {
    return 0;
  }
  return Number(((populacao60Mais / populacaoTotal) * 100).toFixed(2));
}

/**
 * Processa o JSON do agregado 9514 (Censo 2022) somando as faixas etárias de 60 anos ou mais.
 */
export function parseIbgeElderlyResponse(rawJson, expectedCodigoIbge = null) {
  const resultados = Array.isArray(rawJson) ? rawJson[0]?.resultados : null;
  if (!Array.isArray(resultados) || resultados.length === 0) {
    throw new Error('Estrutura de resultados do IBGE (agregado 9514) vazia ou inválida.');
  }

  let populacaoTotal = null;
  let populacao60Mais = 0;
  const faixasEtarias = [];
  let municipioNome = null;
  let codigoIbgeEncontrado = expectedCodigoIbge ? Number(expectedCodigoIbge) : null;

  for (const item of resultados) {
    const idadeClass = item?.classificacoes?.find((c) => String(c.id) === '287');
    const categoriaObj = idadeClass?.categoria || {};
    const catId = Object.keys(categoriaObj)[0];
    const catNome = categoriaObj[catId];
    const serie = item?.series?.[0];
    const rawVal = serie?.serie?.['2022'];
    const valor = rawVal !== undefined && rawVal !== null && rawVal !== '-' && rawVal !== '...' ? Number(rawVal) : 0;

    if (!municipioNome && serie?.localidade?.nome) {
      municipioNome = serie.localidade.nome;
    }
    if (!codigoIbgeEncontrado && serie?.localidade?.id) {
      codigoIbgeEncontrado = Number(serie.localidade.id);
    }

    if (catId === TOTAL_AGE_CATEGORY_ID) {
      populacaoTotal = valor;
    } else if (ELDERLY_AGE_CATEGORY_IDS.includes(catId)) {
      populacao60Mais += valor;
      faixasEtarias.push({ codigo: catId, faixa: catNome, populacao: valor });
    }
  }

  if (populacaoTotal === null || !Number.isFinite(populacaoTotal) || populacaoTotal <= 0) {
    throw new Error('População total não encontrada na resposta do Censo 2022.');
  }

  return {
    codigo_ibge: codigoIbgeEncontrado,
    municipio_nome: municipioNome,
    ano_referencia: 2022,
    populacao_total: populacaoTotal,
    populacao_60_mais: populacao60Mais,
    proporcao_idosos: calculateElderlyProportion(populacao60Mais, populacaoTotal),
    faixas_etarias: faixasEtarias,
  };
}

/**
 * Obtém os indicadores da população idosa (Censo 2022) para qualquer município brasileiro.
 */
export async function getPopulacaoIdosa(codigoIbge, {
  fetchFn = fetchJsonWithStatus,
  supabase = getSupabaseClient(),
  cache = populacaoCache,
  forceOffline = false,
} = {}) {
  const codigo = Number(codigoIbge);
  if (!Number.isInteger(codigo) || codigo <= 0) {
    return { ok: false, status: 400, erro: 'Código IBGE inválido.' };
  }

  const cacheKey = `pop:${codigo}:${forceOffline ? 'offline' : 'live'}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const url = buildIbgePopulacaoUrl(codigo);
  const today = new Date().toISOString().slice(0, 10);

  if (!forceOffline) {
    const apiRes = await fetchFn(url);
    if (apiRes.ok && Array.isArray(apiRes.data)) {
      try {
        const parsed = parseIbgeElderlyResponse(apiRes.data, codigo);
        if (supabase) {
          await supabase.from('populacao_idosa').upsert(
            {
              codigo_ibge: codigo,
              ano_referencia: 2022,
              populacao_total: parsed.populacao_total,
              populacao_60_mais: parsed.populacao_60_mais,
              fonte: url,
              data_coleta: today,
            },
            { onConflict: 'codigo_ibge,ano_referencia' }
          );
        }

        const payload = {
          ok: true,
          disponivel: true,
          ...parsed,
          fonte: url,
          data_referencia: today,
          modo_offline: false,
          aviso_offline: null,
          aviso_metodologico: 'Os números representam população residente potencialmente exposta (Censo Demográfico 2022), e não casos clínicos confirmados.',
        };
        cache.set(cacheKey, payload);
        return payload;
      } catch {
        // Segue para Plano B caso a resposta venha incompleta.
      }
    }
  }

  // Plano B 1: banco Supabase.
  if (supabase) {
    const { data, error } = await supabase
      .from('populacao_idosa')
      .select('*')
      .eq('codigo_ibge', codigo)
      .eq('ano_referencia', 2022)
      .maybeSingle();
    if (!error && data) {
      const dataRef = data.data_coleta || '2026-11-28';
      return {
        ok: true,
        disponivel: true,
        codigo_ibge: data.codigo_ibge,
        ano_referencia: data.ano_referencia,
        populacao_total: Number(data.populacao_total),
        populacao_60_mais: Number(data.populacao_60_mais),
        proporcao_idosos: calculateElderlyProportion(Number(data.populacao_60_mais), Number(data.populacao_total)),
        faixas_etarias: [],
        fonte: data.fonte || 'Banco de dados (tabela populacao_idosa)',
        data_referencia: dataRef,
        modo_offline: true,
        aviso_offline: formatOfflineNotice(dataRef),
        aviso_metodologico: 'Os números representam população residente potencialmente exposta (Censo Demográfico 2022), e não casos clínicos confirmados.',
      };
    }
  }

  // Plano B 2: amostra local do Rio de Janeiro (3304557). Não substitui outros municípios.
  if (codigo === 3304557) {
    const sample = await loadOfflinePopulacaoSample();
    const parsed = parseIbgeElderlyResponse(sample, 3304557);
    return {
      ok: true,
      disponivel: true,
      ...parsed,
      fonte: 'data/populacao_idosa_ibge.json',
      data_referencia: '2026-11-28',
      modo_offline: true,
      aviso_offline: formatOfflineNotice('2026-11-28'),
      aviso_metodologico: 'Os números representam população residente potencialmente exposta (Censo Demográfico 2022), e não casos clínicos confirmados.',
    };
  }

  const base = await loadBrasilIbge();
  const uf = base.estados.find(e => e.id === Number(String(codigo).slice(0, 2)));
  const row = base.municipios[uf?.sigla]?.find(r => r[0] === codigo);
  if (row && Number.isFinite(row[4]) && Number.isFinite(row[5])) {
    return {
      ok: true, disponivel: true, codigo_ibge: codigo, municipio_nome: row[1], ano_referencia: 2022,
      populacao_total: row[4], populacao_60_mais: row[5], proporcao_idosos: calculateElderlyProportion(row[5],row[4]),
      faixas_etarias: [], fonte: url, data_referencia: base.data_coleta,
      modo_offline: true, aviso_offline: formatOfflineNotice(base.data_coleta),
    };
  }

  return {
    ok: true,
    disponivel: false,
    codigo_ibge: codigo,
    ano_referencia: 2022,
    erro: 'O Censo 2022 não possui uma linha municipal disponível para este código.',
    fonte: url,
    data_referencia: '2026-11-28',
    modo_offline: true,
    aviso_offline: formatOfflineNotice('2026-11-28'),
  };
}
