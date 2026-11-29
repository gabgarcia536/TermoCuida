import { Router } from 'express';
import { env } from '../config/env.js';
import { checkDatabaseHealth } from '../db/supabaseClient.js';
import { loadAlertaConfig } from '../services/alertaService.js';
import { loadSampleIndex } from '../services/fallbackService.js';
import { getEstados, getMunicipioComEstacao, getMunicipiosByUf } from '../services/ibgeService.js';
import { getPopulacaoIdosa } from '../services/populacaoService.js';
import { getHistoricoAnualEstacao, getTemperaturasEstacao } from '../services/temperaturaService.js';

// Preserva a ordem de distância mesmo quando as consultas das alternativas terminam fora de ordem.
export async function obterSerieMunicipal(local, forceOffline, override, consultar = getTemperaturasEstacao) {
  const manual = local.estacoes_proximas?.find(e => e.codigo_estacao === override);
  const estacao = manual || local.estacao;
  const consultarEstacao = async (e, offline = forceOffline) => ({
    estacao: e, temperaturas: await consultar(e.codigo_estacao, { forceOffline: offline }),
  });
  if (!estacao) return { estacao, temperaturas: {ok:true, disponivel:false, serie_7_dias:[], erro:'Sem estação associada.'} };
  const principal = await consultarEstacao(estacao);
  const temSemana = ({temperaturas: t}) => t.disponivel && t.data_referencia >= t.janela_solicitada?.inicio;
  if (manual || temSemana(principal)) return principal;
  const alternativas = (local.estacoes_proximas || []).filter(e =>
    e.codigo_estacao !== estacao.codigo_estacao && e.situacao?.toLowerCase() === 'operante');
  const resultados = await Promise.all(alternativas.map(e => consultarEstacao(e)));
  const recente = resultados.find(temSemana);
  if (recente) return recente;
  if (principal.temperaturas.disponivel) return principal;
  if (local.estacao_arquivo) return consultarEstacao(local.estacao_arquivo, true);
  return resultados.find(r => r.temperaturas.disponivel) || principal;
}

export function createApiRouter() {
  const router = Router();

  router.get('/health', async (_req, res) => {
    const [banco, alerta] = await Promise.all([
      checkDatabaseHealth(),
      loadAlertaConfig().catch(() => null),
    ]);
    res.json({
      ok: true,
      sistema: 'TermoCuida',
      banco,
      inmet_token_configurado: Boolean(env.inmetApiToken),
      alerta_config: alerta,
    });
  });

  router.get('/estados', async (req, res) => {
    const data = await getEstados({forceOffline:req.query.offline === '1'});
    res.json(data);
  });

  router.get('/municipios', async (req, res) => {
    const uf = req.query.uf || 'RJ';
    const forceOffline = req.query.offline === '1';
    const data = await getMunicipiosByUf(uf, { forceOffline });
    if (!data.ok) {
      return res.status(data.status || 400).json(data);
    }
    return res.json(data);
  });

  router.get('/municipios/:codigoIbge/estacao', async (req, res) => {
    const forceOffline = req.query.offline === '1';
    const data = await getMunicipioComEstacao(req.params.codigoIbge, { forceOffline });
    if (!data.ok) {
      return res.status(data.status || 400).json(data);
    }
    return res.json(data);
  });

  router.get('/municipios/:codigoIbge/temperaturas', async (req, res) => {
    const forceOffline = req.query.offline === '1';
    const estacaoRes = await getMunicipioComEstacao(req.params.codigoIbge, { forceOffline });
    if (!estacaoRes.ok) {
      return res.status(estacaoRes.status || 400).json(estacaoRes);
    }
    if (!estacaoRes.estacao) {
      return res.json({
        ok: true,
        disponivel: false,
        erro: 'Nenhuma estação operante com coordenadas válidas foi encontrada para este município.',
      });
    }
    const { temperaturas: tempRes, estacao } = await obterSerieMunicipal(estacaoRes,forceOffline);
    return res.json({
      ...tempRes,
      municipio: estacaoRes.municipio,
      estacao,
    });
  });

  router.get('/municipios/:codigoIbge/populacao', async (req, res) => {
    const forceOffline = req.query.offline === '1';
    const data = await getPopulacaoIdosa(req.params.codigoIbge, { forceOffline });
    if (!data.ok) {
      return res.status(data.status || 400).json(data);
    }
    return res.json(data);
  });

  router.get('/municipios/:codigoIbge/historico-anual', async (req, res) => {
    const forceOffline = req.query.offline === '1';
    const estacaoRes = await getMunicipioComEstacao(req.params.codigoIbge, { forceOffline });
    if (!estacaoRes.ok) {
      return res.status(estacaoRes.status || 400).json(estacaoRes);
    }
    if (!estacaoRes.estacao) {
      return res.json({ ok: true, disponivel: false, anos: [], erro: 'Estação não identificada.' });
    }
    const { estacao } = await obterSerieMunicipal(estacaoRes,forceOffline);
    const histRes = await getHistoricoAnualEstacao(estacao.codigo_estacao);
    return res.json({
      ...histRes,
      municipio: estacaoRes.municipio,
      estacao,
    });
  });

  router.get('/municipios/:codigoIbge/painel', async (req, res) => {
    const forceOffline = req.query.offline === '1';
    const estacaoOverride = req.query.estacao ? String(req.query.estacao).trim().toUpperCase() : null;
    const estacaoRes = await getMunicipioComEstacao(req.params.codigoIbge, { forceOffline });
    if (!estacaoRes.ok) {
      return res.status(estacaoRes.status || 400).json(estacaoRes);
    }

    const [{estacao:estacaoSelecionada, temperaturas}, populacao] = await Promise.all([
      obterSerieMunicipal(estacaoRes,forceOffline,estacaoOverride),
      getPopulacaoIdosa(req.params.codigoIbge, {forceOffline}),
    ]);
    const historicoAnual = estacaoSelecionada ? await getHistoricoAnualEstacao(estacaoSelecionada.codigo_estacao)
      : {ok:true, disponivel:false, anos:[]};

    return res.json({
      ok: true,
      municipio: estacaoRes.municipio,
      estacao: estacaoSelecionada,
      estacao_automatica: estacaoRes.estacao,
      estacoes_proximas: estacaoRes.estacoes_proximas || [],
      temperaturas,
      populacao,
      historico_anual: historicoAnual,
    });
  });

  router.get('/sobre', async (_req, res) => {
    const [alerta, amostras] = await Promise.all([
      loadAlertaConfig().catch(() => null),
      loadSampleIndex().catch(() => null),
    ]);
    res.json({
      ok: true,
      alerta_config: alerta,
      amostras,
      fontes_oficiais: [
        {
          nome: 'INMET — Estações Automáticas',
          url: 'https://apitempo.inmet.gov.br/estacoes/T',
          acesso: 'A — público (JSON)',
        },
        {
          nome: 'INMET — Medições por Estação e Período',
          url: 'https://apitempo.inmet.gov.br/token/estacao/{inicio}/{fim}/{codigo}/{token}',
          acesso: 'B — rota autenticada não validada; rota pública retornou 204',
        },
        {
          nome: 'INMET — Tabela de Dados das Estações (amostra exportada)',
          url: 'https://tempo.inmet.gov.br/TabelaEstacoes/',
          acesso: 'C — exportação manual de dados públicos',
        },
        {
          nome: 'INMET — observações horárias republicadas pela Agência Sertão',
          url: 'https://agenciasertao.com/tempo/',
          acesso: 'C — CSV público por estação, consultado quando a rota direta falha',
        },
        {
          nome: 'INMET — Acervo histórico anual das estações automáticas',
          url: 'https://portal.inmet.gov.br/dadoshistoricos/',
          acesso: 'C — arquivos públicos anuais; cobertura conforme acervo',
        },
        {
          nome: 'INMET — Normais climatológicas 1991–2020 (TMAX)',
          url: 'https://portal.inmet.gov.br/uploads/normais/Normal-Climatologica-TMAX.xlsx',
          acesso: 'C — planilha pública',
        },
        {
          nome: 'IBGE — API de Localidades',
          url: 'https://servicodados.ibge.gov.br/api/v1/localidades/estados',
          acesso: 'A — público (JSON)',
        },
        {
          nome: 'IBGE — API de Malhas Territoriais (Centroides Municipais)',
          url: 'https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{codigo}/metadados',
          acesso: 'A — público (JSON)',
        },
        {
          nome: 'IBGE — Censo Demográfico 2022 (Agregado 9514)',
          url: 'https://servicodados.ibge.gov.br/api/v3/agregados/9514/metadados',
          acesso: 'A — público (JSON)',
        },
      ],
    });
  });

  return router;
}
