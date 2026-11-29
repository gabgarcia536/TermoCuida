import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const jsonFileCache = new Map();

async function readLocalJson(filename, dataDir = env.dataDir) {
  const fullPath = path.join(dataDir, filename);
  if (jsonFileCache.has(fullPath)) {
    return jsonFileCache.get(fullPath);
  }
  const raw = await fs.readFile(fullPath, 'utf-8');
  const parsed = JSON.parse(raw);
  jsonFileCache.set(fullPath, parsed);
  return parsed;
}

/**
 * Formata o aviso obrigatório de modo offline exibido sempre que o Plano B é acionado.
 */
export function formatOfflineNotice(dataReferencia) {
  const ref = dataReferencia || '2026-11-28';
  return `Dados de ${ref} (modo offline).`;
}

export async function loadSampleIndex(dataDir = env.dataDir) {
  const index = await readLocalJson('amostra.json', dataDir);
  try {
    const archive = await readLocalJson('temperaturas_nacionais_inmet.json', dataDir);
    const stations = Object.values(archive.estacoes || {}).filter(Array.isArray);
    if (!stations.length) return index;
    return {...index, arquivos: [...index.arquivos, {
      id: 'temperaturas_nacionais_inmet', arquivo: 'temperaturas_nacionais_inmet.json', fonte: 'INMET — acervo anual',
      url: archive.fonte, data_coleta: archive.data_coleta, registros: stations.reduce((sum, rows) => sum + rows.length, 0),
      escopo: stations.length + ' estações com medições; período do arquivo: ' + (archive.periodo_acervo?.inicio ?? 'não informado') + ' a ' + (archive.periodo_acervo?.fim ?? 'não informado'),
    }]};
  } catch (error) { if (error.code === 'ENOENT') return index; throw error; }
}

export async function loadOfflineEstacoes(dataDir = env.dataDir) {
  const raw = await readLocalJson('estacoes_inmet.json', dataDir);
  return raw.map((item) => ({
    codigo_estacao: item.CD_ESTACAO,
    nome: item.DC_NOME,
    uf: item.SG_ESTADO,
    latitude: item.VL_LATITUDE != null ? Number(item.VL_LATITUDE) : null,
    longitude: item.VL_LONGITUDE != null ? Number(item.VL_LONGITUDE) : null,
    situacao: item.CD_SITUACAO || null,
    entidade: item.SG_ENTIDADE || null,
    tipo: item.TP_ESTACAO || null,
    fonte: 'https://apitempo.inmet.gov.br/estacoes/T',
    data_coleta: '2026-11-28',
  }));
}

export async function loadSemanaGuardada(code, dataDir = env.dataDir) {
  const base = await readLocalJson('semana_capitais_inmet.json', dataDir);
  return base.estacoes[code] || [];
}

export async function loadBrasilIbge() {
  return readLocalJson('brasil_ibge.json');
}

export async function loadMunicipiosBrasil(uf) {
  const base = await loadBrasilIbge();
  return (base.municipios[uf] || []).map(([codigo_ibge, nome, latitude, longitude]) => ({
    codigo_ibge, nome, latitude, longitude, uf,
    fonte: 'IBGE Localidades e Malhas (amostra nacional)',
    data_coleta: base.data_coleta,
  }));
}

export async function loadOfflineMunicipiosRj(dataDir = env.dataDir) {
  const [municipiosRaw, malhasRaw] = await Promise.all([
    readLocalJson('municipios_ibge.json', dataDir),
    readLocalJson('malhas_rj_ibge.json', dataDir).catch(() => []),
  ]);

  const coordById = new Map(
    malhasRaw
      .filter((m) => m?.centroide?.latitude != null && m?.centroide?.longitude != null)
      .map((m) => [Number(m.id), { latitude: Number(m.centroide.latitude), longitude: Number(m.centroide.longitude) }])
  );

  return municipiosRaw.map((m) => {
    const coords = coordById.get(Number(m.id)) || { latitude: null, longitude: null };
    return {
      codigo_ibge: Number(m.id),
      nome: m.nome,
      uf: 'RJ',
      latitude: coords.latitude,
      longitude: coords.longitude,
      fonte: 'https://servicodados.ibge.gov.br/api/v1/localidades/estados/33/municipios',
      data_coleta: '2026-11-28',
    };
  });
}

export async function loadOfflinePopulacaoSample(dataDir = env.dataDir) {
  return readLocalJson('populacao_idosa_ibge.json', dataDir);
}

export async function loadOfflineTemperaturasSample(dataDir = env.dataDir) {
  return readLocalJson('temperaturas_inmet.json', dataDir);
}

/** Acervo nacional opcional, gerado a partir dos CSVs oficiais do INMET. */
export async function loadOfflineTemperaturasNacionais(codigoEstacao, dataDir = env.dataDir) {
  if (codigoEstacao === 'A135') {
    const rr = await readLocalJson('amostra_boa_vista.json', dataDir);
    const catalogo = await readLocalJson('amostra.json', dataDir);
    const coleta = catalogo.arquivos.find(a => a.id === 'boa_vista_rr');
    return rr.registros.map(row => ({...row, codigo_estacao:rr.codigo_estacao, fonte:rr.fonte,
      data_coleta:coleta?.data_coleta ?? rr.data_coleta, coletado_em:coleta?.coletado_em ?? null, is_teste:false}));
  }
  let archive;
  try { archive = await readLocalJson('temperaturas_nacionais_inmet.json', dataDir); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  const code = String(codigoEstacao || '').toUpperCase();
  if (!/^[A-Z]\d{3}$/.test(code) || !Array.isArray(archive.estacoes?.[code])) return [];
  const records = archive.estacoes[code].map(row => Array.isArray(row) && archive.formato === 'termocuida-diario-v1' ? ({
    data_referencia: row[0], temperatura_maxima: row[1], temperatura_minima: row[2],
    umidade_media: row[3], registros_validos: row[4], fuso_horario: 'UTC',
  }) : row);
  return records.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.data_referencia) && typeof row.temperatura_maxima === 'number' && Number.isFinite(row.temperatura_maxima)).map(row => ({
    ...row, codigo_estacao: code, fonte: archive.fonte, data_coleta: archive.data_coleta, is_teste: false,
  }));
}

export async function codigosComHistorico() {
  const archive = await readLocalJson('temperaturas_nacionais_inmet.json');
  return new Set([...Object.keys(archive.estacoes), 'A135', 'A621']);
}
