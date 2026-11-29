import assert from 'node:assert/strict';
import test from 'node:test';
import { getEstados, getMunicipiosByUf, getMunicipioComEstacao } from '../src/services/ibgeService.js';
import { getPopulacaoIdosa } from '../src/services/populacaoService.js';
import { getTemperaturasEstacao } from '../src/services/temperaturaService.js';
import { lerCsvRecente } from '../src/services/observacoesRecentes.js';

test('Cada UF, inclusive RR e DF, oferece município, temperatura e Censo sem acesso a serviços externos', async () => {
  const offline = {forceOffline:true,supabase:null,fetchFn:async () => { throw Error('Requisição externa inesperada'); }};
  const { estados } = await getEstados(offline);
  assert.equal(estados.length,27);
  let total = 0;
  for (const { sigla } of estados) {
    const { municipios } = await getMunicipiosByUf(sigla,offline);
    total += municipios.length;
    assert.ok(municipios.every(m => Number.isFinite(m.latitude) && Number.isFinite(m.longitude)),sigla);
    const codigo = municipios[0].codigo_ibge;
    const local = await getMunicipioComEstacao(codigo,offline);
    assert.equal(local.estacao_arquivo.uf,sigla);
    const serie = await getTemperaturasEstacao(local.estacao_arquivo.codigo_estacao,offline);
    assert.ok(serie.serie_7_dias.some(d=>Number.isFinite(d.temperatura_maxima)),sigla);
    assert.equal(serie.modo_offline,true);
    assert.ok((await getPopulacaoIdosa(codigo,offline)).disponivel,sigla);
  }
  assert.equal(total,5571);
});

test('O CSV secundário exige código, hora e observações numéricas da estação', () => {
  const csv = 'Codigo Estacao: A621\nData Medicao;Hora Medicao;TEMPERATURA MAXIMA NA HORA ANT.;TEMPERATURA MINIMA NA HORA ANT.;UMIDADE RELATIVA DO AR, HORARIA;TEMPERATURA DO AR - BULBO SECO, HORARIA\n2026-11-29;1400;33,5;31;null;32,1\n';
  assert.deepEqual(lerCsvRecente(csv,'A135'),[]);
  const [r] = lerCsvRecente(csv,'A621');
  assert.equal(r.TEM_MAX,33.5);
  assert.equal(r.TEM_INS,32.1);
  assert.equal(r.UMD_INS,null);
});
