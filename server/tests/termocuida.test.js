import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { evaluateHeatAlert } from '../src/services/alertaService.js';
import { getEstacoes } from '../src/services/estacaoService.js';
import { loadOfflineEstacoes, loadOfflineMunicipiosRj, loadOfflinePopulacaoSample, loadOfflineTemperaturasNacionais } from '../src/services/fallbackService.js';
import { getMunicipiosByUf } from '../src/services/ibgeService.js';
import { calculateElderlyProportion, getPopulacaoIdosa, parseIbgeElderlyResponse } from '../src/services/populacaoService.js';
import { buildSevenDaySeries, summarizeAnnualHistory, getTemperaturasEstacao, getHistoricoAnualEstacao } from '../src/services/temperaturaService.js';
import { MemoryTtlCache } from '../src/utils/cache.js';
import { findNearestOperatingStation, haversineDistanceKm } from '../src/utils/geo.js';

test('1. Cálculo de população idosa soma corretamente as faixas de 60+ da amostra real do IBGE', async () => {
  const sample = await loadOfflinePopulacaoSample();
  const parsed = parseIbgeElderlyResponse(sample, 3304557);

  assert.equal(parsed.codigo_ibge, 3304557);
  assert.equal(parsed.ano_referencia, 2022);
  assert.equal(parsed.populacao_total, 6211223);
  assert.equal(parsed.populacao_60_mais, 1253171);
  assert.equal(parsed.faixas_etarias.length, 9);
});

test('2. Cálculo de proporção de idosos e proteção contra população total zero', () => {
  assert.equal(calculateElderlyProportion(1253171, 6211223), 20.18);
  assert.equal(calculateElderlyProportion(500, 0), 0);
});

test('3. Identificação da estação operante mais próxima via Haversine ignora estações em Pane', async () => {
  const estacoes = await loadOfflineEstacoes();
  const municipiosRj = await loadOfflineMunicipiosRj();
  const nilopolis = municipiosRj.find((m) => m.codigo_ibge === 3303203);

  assert.ok(nilopolis);
  const nearest = findNearestOperatingStation(nilopolis.latitude, nilopolis.longitude, estacoes);
  assert.ok(nearest);
  assert.equal(nearest.codigo_estacao, 'A621');
  assert.equal(nearest.situacao, 'Operante');
  assert.ok(nearest.distancia_km > 0 && nearest.distancia_km < 10);

  // Garante que uma estação mais próxima em Pane não é escolhida.
  const customStations = [
    { codigo_estacao: 'PANE1', nome: 'EM PANE', situacao: 'Pane', latitude: -22.8, longitude: -43.4 },
    { codigo_estacao: 'OP1', nome: 'OPERANTE', situacao: 'Operante', latitude: -22.9, longitude: -43.5 },
  ];
  const chosen = findNearestOperatingStation(-22.801, -43.401, customStations);
  assert.equal(chosen.codigo_estacao, 'OP1');
  assert.ok(haversineDistanceKm(-22.8, -43.4, -22.9, -43.5) > 10);
});

test('4. Regra de calor extremo durante três dias consecutivos', () => {
  const configValidada = { validado: true, limite_temperatura_c: 35, dias_consecutivos: 3 };

  const tresConsecutivos = [
    { data_referencia: '2026-11-21', temperatura_maxima: 35.5 },
    { data_referencia: '2026-11-22', temperatura_maxima: 36.1 },
    { data_referencia: '2026-11-23', temperatura_maxima: 37.0 },
    { data_referencia: '2026-11-24', temperatura_maxima: 30.0 },
  ];
  const resTresDias = evaluateHeatAlert(tresConsecutivos, configValidada);
  assert.equal(resTresDias.nivel, 'laranja');
  assert.equal(resTresDias.maior_sequencia_acima, 3);

  const intercalados = [
    { data_referencia: '2026-11-21', temperatura_maxima: 36.0 },
    { data_referencia: '2026-11-22', temperatura_maxima: 32.0 },
    { data_referencia: '2026-11-23', temperatura_maxima: 36.2 },
    { data_referencia: '2026-11-24', temperatura_maxima: 36.5 },
  ];
  const resIntercalado = evaluateHeatAlert(intercalados, configValidada);
  assert.equal(resIntercalado.nivel, 'normal');
  assert.equal(resIntercalado.maior_sequencia_acima, 2);

  const naoValidada = evaluateHeatAlert(tresConsecutivos, {
    validado: false,
    limite_temperatura_c: null,
    dias_consecutivos: 3,
  });
  assert.equal(naoValidada.nivel, 'indisponivel');
  assert.equal(naoValidada.validado, false);
});

test('5. Ausência de medições gera lacuna (null), nunca zero, e interrompe sequência consecutiva', () => {
  const rows = [
    { data_referencia: '2026-11-21', temperatura_maxima: 36.2, temperatura_minima: 24.0, umidade_media: 70, registros_validos: 24 },
    { data_referencia: '2026-11-22', temperatura_maxima: 36.5, temperatura_minima: 24.1, umidade_media: 72, registros_validos: 24 },
    // 2026-11-23 ausente
    { data_referencia: '2026-11-24', temperatura_maxima: 37.1, temperatura_minima: 24.5, umidade_media: 74, registros_validos: 24 },
  ];

  const serie = buildSevenDaySeries(rows, '2026-11-27', 7);
  const diaSemMedicao = serie.find((d) => d.data_referencia === '2026-11-23');
  assert.ok(diaSemMedicao);
  assert.equal(diaSemMedicao.temperatura_maxima, null);
  assert.equal(diaSemMedicao.sem_medicao, true);

  const alerta = evaluateHeatAlert(serie, { validado: true, limite_temperatura_c: 35, dias_consecutivos: 3 });
  assert.equal(alerta.maior_sequencia_acima, 2);
  assert.equal(alerta.nivel, 'indisponivel');
});

test('6. Falha das APIs aciona Plano B com aviso offline e sem substituir municípios sem dados', async () => {
  const failingFetch = async () => ({ ok: false, status: 204, empty: true, data: null, error: 'HTTP 204 No Content' });

  const estRes = await getEstacoes({
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
  });
  assert.equal(estRes.modo_offline, true);
  assert.equal(estRes.estacoes.length, 665);
  assert.match(estRes.aviso_offline, /Dados de .* \(modo offline\)\./);

  const munRjRes = await getMunicipiosByUf('RJ', {
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
  });
  assert.equal(munRjRes.ok, true);
  assert.equal(munRjRes.modo_offline, true);
  assert.equal(munRjRes.municipios.length, 92);

  // Município sem amostra local de temperatura (A606) não deve receber dados de A621.
  const tempSemDados = await getTemperaturasEstacao('A606', {
    buscarRecentes: async () => [],
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
    nationalSampleLoader: async () => [],
  });
  assert.equal(tempSemDados.disponivel, false);
  assert.equal(tempSemDados.modo_offline, true);
  assert.equal(tempSemDados.data_referencia, null);

  // Estação A621 possui amostra real em data/temperaturas_inmet.json.
  const tempA621 = await getTemperaturasEstacao('A621', {
      buscarRecentes: async () => [],
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
  });
  assert.equal(tempA621.disponivel, true);
  assert.equal(tempA621.modo_offline, true);
  assert.equal(tempA621.aviso_offline, 'Dados de 2026-11-27 (modo offline).');
  assert.equal(tempA621.serie_7_dias.length, 7);

  // População offline: RJ disponível, outro município indisponível sem substituição.
  const popRj = await getPopulacaoIdosa(3304557, {
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
  });
  assert.equal(popRj.disponivel, true);
  assert.equal(popRj.populacao_60_mais, 1253171);

  const popOutro = await getPopulacaoIdosa(9999999, {
    fetchFn: failingFetch,
    supabase: null,
    cache: new MemoryTtlCache(),
  });
  assert.equal(popOutro.disponivel, false);
});

test('7. Alteração do limite no arquivo config/alerta.json reflete imediatamente na avaliação', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'termocuida-alerta-'));
  const configPath = path.join(tempDir, 'alerta.json');
  const cache = new MemoryTtlCache();
  const failingFetch = async () => ({ ok: false, status: 204, empty: true, data: null, error: 'HTTP 204' });

  try {
    await fs.writeFile(
      configPath,
      JSON.stringify({ validado: false, limite_temperatura_c: null, dias_consecutivos: 3 }),
      'utf-8'
    );

    const antes = await getTemperaturasEstacao('A621', {
      buscarRecentes: async () => [],
      fetchFn: failingFetch,
      supabase: null,
      cache,
      alertaConfigPath: configPath,
      referenceDate: '2026-11-27',
    });
    assert.equal(antes.alerta.nivel, 'indisponivel');

    // Na amostra A621 (21..27/11/2026), as máximas são: 37.5, 34.9, 35.4, 37.8, 33.9, 27.3, 25.5.
    // Com limite 34.0 °C por 3 dias consecutivos, 21..25 (5 dias: 37.5, 34.9, 35.4, 37.8) >= 34.0 -> 4 dias consecutivos -> laranja!
    await fs.writeFile(
      configPath,
      JSON.stringify({ validado: true, limite_temperatura_c: 34.0, dias_consecutivos: 3 }),
      'utf-8'
    );

    const depois = await getTemperaturasEstacao('A621', {
      buscarRecentes: async () => [],
      fetchFn: failingFetch,
      supabase: null,
      cache,
      alertaConfigPath: configPath,
      referenceDate: '2026-11-27',
    });
    assert.equal(depois.alerta.validado, true);
    assert.equal(depois.alerta.nivel, 'laranja');
    assert.equal(depois.alerta.maior_sequencia_acima, 4);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});


test('8. Referência regional da demonstração fica restrita à estação A621 e a novembro', async () => {
  const config = { validado: true, limite_temperatura_c: 33.45, dias_consecutivos: 3, escopo: { codigo_estacao: 'A621', mes: 11 } };
  const serie = [37.5,34.9,35.4,37.8,33.9,27.3,25.5].map((temperatura_maxima,i)=>({data_referencia:'2026-11-'+(21+i),temperatura_maxima}));
  assert.equal(evaluateHeatAlert(serie, config, 'A621').maior_sequencia_acima, 5);
  assert.equal(evaluateHeatAlert(serie, config, 'A621').nivel, 'vermelho');
  assert.equal(evaluateHeatAlert(serie, config, 'A324').nivel, 'indisponivel');
  assert.equal(evaluateHeatAlert([], config, 'A621').nivel, 'indisponivel');
  assert.equal(evaluateHeatAlert([{data_referencia:'2026-12-01',temperatura_maxima:40}], config, 'A621').nivel, 'indisponivel');
});


test('9. Histórico anual consulta todas as páginas do banco, sem truncar acima de 1000 dias', async () => {
  // Dados sintéticos apenas para teste unitário; não são publicados como medições reais.
  const source = Array.from({length: 1100}, (_, i) => {
    const date = new Date(Date.UTC(2020, 0, i + 1)).toISOString().slice(0, 10);
    return {data_referencia:date, temperatura_maxima:30, fonte:'TESTE'};
  });
  const calls = [];
  const builder = {
    select() { return this; }, eq() { return this; }, order() { return this; },
    async range(start, end) { calls.push([start,end]); return {data:source.slice(start,end+1),error:null}; }
  };
  const result = await getHistoricoAnualEstacao('A999', {supabase:{from(){return builder;}}, nationalSampleLoader:async()=>[]});
  assert.deepEqual(calls, [[0,499],[500,999],[1000,1499]]);
  assert.equal(result.anos.reduce((sum, year) => sum + year.dias_registrados,0),1100);
  assert.equal(result.anos.find(y => y.ano === 2020).dias_no_ano,366);
  assert.equal(result.anos.find(y => y.ano === 2020).historico_incompleto,false);
});


test('10. Plano B nacional usa somente a estação solicitada e mantém a data histórica', async () => {
  const synthetic = [{codigo_estacao:'A324',data_referencia:'2026-09-30',temperatura_maxima:36,temperatura_minima:21,umidade_media:40,registros_validos:24,fonte:'TESTE',data_coleta:'2026-11-29'}];
  const options = {buscarRecentes:async()=>[],fetchFn:async()=>({ok:false,status:204}),supabase:null,cache:new MemoryTtlCache(),referenceDate:'2026-11-29',nationalSampleLoader:async()=>synthetic};
  const result = await getTemperaturasEstacao('A324',options);
  assert.equal(result.disponivel,true);
  assert.equal(result.codigo_estacao,'A324');
  assert.equal(result.data_referencia,'2026-09-30');
  assert.equal(result.serie_7_dias.length,7);
  assert.equal(result.serie_7_dias.filter(d=>!d.sem_medicao).length,1);
  assert.equal(result.alerta.nivel,'indisponivel');
  const other = await getTemperaturasEstacao('A999',options);
  assert.equal(other.disponivel,false);
});


test('11. Histórico sem registros retorna indisponível, sem exceção', async () => {
  const result = await getHistoricoAnualEstacao('A999',{supabase:null,nationalSampleLoader:async()=>[]});
  assert.equal(result.disponivel,false);
  assert.deepEqual(result.anos,[]);
});


test('12. Histórico combina arquivo nacional e banco sem duplicar datas', async () => {
  const rows = [{codigo_estacao:'A324',data_referencia:'2026-10-31',temperatura_maxima:35,fonte:'BANCO'}];
  const archive = [{codigo_estacao:'A324',data_referencia:'2026-10-30',temperatura_maxima:34,fonte:'TESTE'}, {codigo_estacao:'A324',data_referencia:'2026-10-31',temperatura_maxima:33,fonte:'TESTE'}];
  const builder={select(){return this},eq(){return this},order(){return this},async range(){return {data:rows,error:null}}};
  const result=await getHistoricoAnualEstacao('A324',{supabase:{from(){return builder}},nationalSampleLoader:async()=>archive});
  assert.equal(result.anos[0].dias_registrados,2);
  assert.equal(result.anos[0].data_inicial,'2026-10-30');
  assert.equal(result.data_referencia,'2026-10-31');
});

test('13. Leitor do acervo compacto preserva estação, data e lacunas', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'termocuida-acervo-'));
  try {
    await fs.writeFile(path.join(dir,'temperaturas_nacionais_inmet.json'),JSON.stringify({formato:'termocuida-diario-v1',fonte:'TESTE',data_coleta:'2026-11-29',estacoes:{A324:[['2026-10-30',37.2,24.4,42.7917,24],['2026-10-31',37.7,null,null,12]]}}));
    const rows=await loadOfflineTemperaturasNacionais('A324',dir);
    assert.equal(rows.length,2);
    assert.equal(rows[0].codigo_estacao,'A324');
    assert.equal(rows[1].temperatura_minima,null);
    assert.equal(rows[1].registros_validos,12);
    assert.deepEqual(await loadOfflineTemperaturasNacionais('A636',dir),[]);
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});

test('Limites mensais, virada de ano e interrupção por lacuna', () => {
  const normal = {mensais: Array(12).fill(28)};
  normal.mensais[11] = 25;
  const config = {validado:true, dias_consecutivos:3, acrescimo_normal_c:5, normal};
  const rows = [
    ['2025-12-30',31], ['2025-12-31',31], ['2026-01-01',34],
    ['2026-01-03',34], ['2026-01-04',33], ['2026-01-05',34],
  ].map(([data_referencia,temperatura_maxima]) => ({data_referencia,temperatura_maxima,registros_validos:24}));
  const [anoNovo,anoAnterior] = summarizeAnnualHistory(rows,config);
  assert.equal(anoAnterior.dias_calor_extremo,2);
  assert.equal(anoNovo.dias_calor_extremo,4);
  assert.equal(evaluateHeatAlert(rows,config).maior_sequencia_acima,3);
  assert.equal(evaluateHeatAlert(rows,{...config,acrescimo_normal_c:10}).nivel,'normal');
  normal.mensais[0] = null;
  assert.equal(evaluateHeatAlert(rows,config).nivel,'indisponivel');
});

test('Uma janela recente conserva os dias finais sem medição', async () => {
  const res = await getTemperaturasEstacao('A621',{forceOffline:true,supabase:null,referenceDate:'2026-11-29'});
  assert.equal(res.periodo_exibido.fim,'2026-11-29');
  assert.equal(res.data_referencia,'2026-11-27');
  assert.equal(res.serie_7_dias.at(-1).temperatura_maxima,null);
  assert.equal(res.alerta.limite_temperatura_c,31.8);
  assert.equal(res.alerta.nivel,'laranja');
});

test('Um dia com poucas horas não comprova uma máxima abaixo do limite', () => {
  const cfg = {validado:true,limite_temperatura_c:35,dias_consecutivos:3};
  const dias = [1,2,3].map(d => ({data_referencia:'2026-01-0'+d,temperatura_maxima:32,registros_validos:5}));
  assert.equal(evaluateHeatAlert(dias,cfg).nivel,'indisponivel');
  assert.equal(evaluateHeatAlert(dias.map(d=>({...d,temperatura_maxima:36})),cfg).nivel,'laranja');
});
