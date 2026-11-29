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
  return readLocalJson('amostra.json', dataDir);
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
