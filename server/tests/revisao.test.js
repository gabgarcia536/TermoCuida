import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateHeatAlert } from '../src/services/alertaService.js';
import { obterSerieMunicipal } from '../src/routes/api.js';

test('Limite inclusivo, laranja no terceiro dia e vermelho no quinto', () => {
  const config = {validado:true, limite_temperatura_c:30, dias_consecutivos:3, dias_vermelho:5};
  for (const [n, nivel] of [[1,'normal'], [2,'normal'], [3,'laranja'], [4,'laranja'], [5,'vermelho']]) {
    const serie = Array.from({length:7}, (_, i) => ({
      data_referencia:'2026-11-2' + i, temperatura_maxima:i < n ? 30 : 29, registros_validos:24,
    }));
    assert.equal(evaluateHeatAlert(serie, config).nivel, nivel);
  }
});

test('Seleciona a primeira alternativa com observação na semana e respeita a escolha manual', async () => {
  const estacoes = ['A001','A002','A003'].map(codigo_estacao => ({codigo_estacao, situacao:'Operante'}));
  const local = {estacao:estacoes[0], estacoes_proximas:estacoes, estacao_arquivo:estacoes[0]};
  const consultar = async codigo => ({
    disponivel:true, data_referencia:codigo === 'A001' ? '2024-12-31' : '2026-11-27',
    janela_solicitada:{inicio:'2026-11-23', fim:'2026-11-29'},
  });
  assert.equal((await obterSerieMunicipal(local,false,null,consultar)).estacao.codigo_estacao, 'A002');
  assert.equal((await obterSerieMunicipal(local,false,'A001',consultar)).estacao.codigo_estacao, 'A001');
  const antigo = async () => consultar('A001');
  assert.equal((await obterSerieMunicipal(local,false,null,antigo)).estacao.codigo_estacao, 'A001');
});
