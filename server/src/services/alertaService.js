import fs from 'node:fs/promises';
import { env } from '../config/env.js';
import { loadOfflineEstacoes } from './fallbackService.js';
import { haversineDistanceKm } from '../utils/geo.js';
import path from 'node:path';

export async function loadAlertaConfig(configPath = env.alertaConfigPath) {
  return JSON.parse(await fs.readFile(configPath, 'utf8'));
}

let referencias;
async function mapearReferencias() {
  const [estacoes, arquivo] = await Promise.all([
    loadOfflineEstacoes(),
    fs.readFile(path.join(env.dataDir, 'normais_tmax_1991_2020.json'), 'utf8'),
  ]);
  const normais = JSON.parse(arquivo).estacoes;
  const mapa = new Map();
  for (const estacao of estacoes) {
    if (!Number.isFinite(estacao.latitude) || !Number.isFinite(estacao.longitude)) continue;
    let proxima = null;
    let menor = Infinity;
    for (const normal of normais) {
      const km = haversineDistanceKm(estacao.latitude, estacao.longitude, normal.latitude, normal.longitude);
      if (km < menor) {
        menor = km;
        proxima = normal;
      }
    }
    if (proxima) mapa.set(estacao.codigo_estacao, { ...proxima, distancia_km: Number(menor.toFixed(1)) });
  }
  return mapa;
}

export async function configParaEstacao(code, configPath) {
  const config = await loadAlertaConfig(configPath);
  if (!Number.isFinite(config.acrescimo_normal_c)) return config;
  referencias ??= mapearReferencias().catch(error => { referencias = null; throw error; });
  return { ...config, normal: (await referencias).get(code) };
}

export function limiteDoDia(data, config, code) {
  if (!config?.validado) return null;
  const mes = Number(data?.slice(5, 7));
  if (Number.isFinite(config.acrescimo_normal_c)) {
    const normal = config.normal?.mensais[mes - 1];
    return Number.isFinite(normal) ? Number((normal + config.acrescimo_normal_c).toFixed(2)) : null;
  }
  if (config.escopo && (config.escopo.codigo_estacao !== code || config.escopo.mes !== mes)) return null;
  return Number.isFinite(config.limite_temperatura_c) ? config.limite_temperatura_c : null;
}

// Ordenar antes da análise permite reconhecer episódios que atravessam meses e anos.
export function analisarSequencias(serie, config, code) {
  const diasNecessarios = config.dias_consecutivos;
  const episodios = new Set();
  const avaliados = new Set();
  const limites = new Set();
  let sequencia = [];
  let anterior = null;
  let maior = 0;
  let acima = 0;
  for (const dia of serie) {
    const data = dia.data_referencia;
    const instante = Date.parse(data + 'T00:00:00Z');
    if (instante - anterior !== 86400000) sequencia = [];
    anterior = instante;
    const limite = limiteDoDia(data, config, code);
    if (limite !== null) limites.add(limite);
    const maxima = dia.temperatura_maxima;
    const valido = limite !== null && Number.isFinite(maxima);
    // Uma observação acima confirma o excesso; um dia parcial abaixo não exclui um pico.
    if (valido && (maxima > limite || dia.registros_validos == null || dia.registros_validos >= 24)) avaliados.add(data);
    if (valido && maxima > limite) {
      sequencia.push(data);
      acima++;
      maior = Math.max(maior, sequencia.length);
      if (sequencia.length === diasNecessarios) for (const d of sequencia) episodios.add(d);
      if (sequencia.length > diasNecessarios) episodios.add(data);
    } else {
      sequencia = [];
    }
  }
  return { episodios, avaliados, limites, maior, acima };
}

export function evaluateHeatAlert(dailySeries, config, code = null) {
  const { episodios, avaliados, limites, maior, acima } = analisarSequencias(dailySeries, config, code);
  const dias = config.dias_consecutivos;
  let nivel, titulo, descricao;
  if (episodios.size) {
    nivel = 'vermelho'; titulo = 'Sequência de calor no período';
    descricao = 'A máxima ultrapassou a referência mensal por ' + maior + ' dias consecutivos na semana exibida.';
  } else if (!dailySeries.length || avaliados.size < dailySeries.length) {
    nivel = 'indisponivel'; titulo = 'Dados insuficientes para classificar o período';
    descricao = 'Há dias sem máxima completa ou sem referência mensal aplicável.';
  } else if (maior === dias - 1 && maior > 0) {
    nivel = 'laranja'; titulo = 'Atenção ao calor persistente';
    descricao = maior + ' dias consecutivos acima da referência no período.';
  } else if (acima) {
    nivel = 'amarelo'; titulo = 'Pico de temperatura no período';
    descricao = acima + ' dia(s) acima da referência mensal.';
  } else {
    nivel = 'normal'; titulo = 'Sem sequência de calor no período';
    descricao = 'As máximas observadas ficaram dentro da referência configurada.';
  }
  return {
    validado: limites.size > 0, nivel, titulo, descricao,
    limite_temperatura_c: limites.size === 1 ? [...limites][0] : null,
    referencia_local: Number.isFinite(config.normal?.distancia_km) ? config.normal.nome + ' (' + config.normal.codigo + ', ' + config.normal.uf + '), a ' + config.normal.distancia_km.toLocaleString('pt-BR') + ' km da estação de medição' : null,
    limites_mensais: Object.fromEntries(dailySeries.map(d => [d.data_referencia.slice(0,7), limiteDoDia(d.data_referencia, config, code)])),
    dias_consecutivos_regra: dias, maior_sequencia_acima: maior,
    dias_acima_limite: acima, referencia_inmet: config.referencia_inmet,
  };
}
