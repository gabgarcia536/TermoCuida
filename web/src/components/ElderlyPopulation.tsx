import React from 'react';
import {
  Users,
  HeartHandshake,
  PieChart as PieIcon,
  HelpCircle,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import type { Municipio, PopulacaoResponse } from '../types/api';

interface ElderlyPopulationProps {
  municipio: Municipio | null;
  populacao: PopulacaoResponse | null;
  carregando: boolean;
}

function formatInt(n?: number): string {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString('pt-BR');
}

export const ElderlyPopulation: React.FC<ElderlyPopulationProps> = ({
  municipio,
  populacao,
  carregando,
}) => {
  if (carregando) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-28 skeleton rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-24 skeleton rounded-xl" />
          <div className="h-24 skeleton rounded-xl" />
          <div className="h-24 skeleton rounded-xl" />
        </div>
        <div className="h-64 skeleton rounded-xl" />
      </div>
    );
  }

  if (!municipio || !populacao) {
    return (
      <div className="dash-card text-center py-12 text-slate-400">
        <Users className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
          Nenhum Município Selecionado
        </h3>
        <p className="text-sm max-w-md mx-auto mt-1">
          Selecione uma localidade na primeira aba para carregar os indicadores do Censo Demográfico 2022.
        </p>
      </div>
    );
  }

  // Identifica a maior faixa etária para cálculo percentual de barra proporcional
  const maxFaixaValor = populacao.faixas_etarias && populacao.faixas_etarias.length > 0
    ? Math.max(...populacao.faixas_etarias.map((f) => f.populacao))
    : 1;

  return (
    <div className="space-y-6">
      {populacao.aviso_offline && (
        <div className="alert-callout offline" role="status">
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Modo Offline:</strong> {populacao.aviso_offline}
          </div>
        </div>
      )}

      {/* Nota Metodológica Obrigatória do Trabalho Acadêmico */}
      <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-teal-950 dark:text-teal-200 leading-relaxed">
          <strong className="font-bold">Princípio de Vigilância Demográfica:</strong>{' '}
          {populacao.aviso_metodologico ||
            'Esses números representam população residente potencialmente exposta ao estresse térmico segundo o Censo Demográfico 2022 (IBGE), e não casos clínicos confirmados.'}
        </div>
      </div>

      <div className="dash-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Indicadores Demográficos Censulários
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {municipio.nome} — {municipio.uf}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Identificador Municipal: Código IBGE <strong>{populacao.codigo_ibge}</strong>
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Ano de Referência: Censo {populacao.ano_referencia}
          </div>
        </div>

        {!populacao.disponivel ? (
          <div className="alert-callout amarelo" role="status">
            <span>{populacao.erro || 'Indicadores populacionais indisponíveis para este município no momento.'}</span>
          </div>
        ) : (
          <>
            {/* Cards de Métricas Principais */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="metric-tile accent-blue">
                <p className="metric-tile-title">População Total do Município</p>
                <div className="metric-tile-val text-slate-900 dark:text-white">
                  {formatInt(populacao.populacao_total)}
                </div>
                <div className="metric-tile-detail">
                  <Users className="w-4 h-4 text-sky-500" />
                  <span>Total de residentes censitários</span>
                </div>
              </div>

              <div className="metric-tile accent-emerald">
                <p className="metric-tile-title">População Idosa (60+ Anos)</p>
                <div className="metric-tile-val text-emerald-600 dark:text-emerald-400">
                  {formatInt(populacao.populacao_60_mais)}
                </div>
                <div className="metric-tile-detail">
                  <HeartHandshake className="w-4 h-4 text-emerald-500" />
                  <span>Potencialmente exposta a calor</span>
                </div>
              </div>

              <div className="metric-tile accent-amber">
                <p className="metric-tile-title">Proporção no Município</p>
                <div className="metric-tile-val text-amber-600 dark:text-amber-400">
                  {populacao.proporcao_idosos !== undefined
                    ? `${populacao.proporcao_idosos.toFixed(2).replace('.', ',')}%`
                    : '—'}
                </div>
                <div className="metric-tile-detail">
                  <PieIcon className="w-4 h-4 text-amber-500" />
                  <span>Fórmula: (Pop. 60+ / Total) × 100</span>
                </div>
              </div>
            </div>

            {/* Gráfico Donut (Rosca) e Distribuição Demográfica */}
            {populacao.populacao_total && populacao.populacao_60_mais && (
              <div className="mb-6 p-5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                  {/* SVG Donut Chart */}
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative w-36 h-36 flex-shrink-0">
                      {(() => {
                        const r = 52;
                        const circ = 2 * Math.PI * r;
                        const pct = Math.min(100, Math.max(0, populacao.proporcao_idosos || 0));
                        const offset = circ - (pct / 100) * circ;
                        return (
                          <svg
                            className="w-full h-full transform -rotate-90"
                            viewBox="0 0 130 130"
                            aria-label={`Gráfico de rosca: ${pct.toFixed(1)}% idosos e ${(100 - pct).toFixed(1)}% abaixo de 60 anos`}
                          >
                            {/* Fundo / Menores de 60 anos */}
                            <circle
                              cx="65"
                              cy="65"
                              r={r}
                              fill="transparent"
                              stroke="currentColor"
                              strokeWidth="16"
                              className="text-sky-200 dark:text-sky-900/50"
                            />
                            {/* Segmento 60+ anos */}
                            <circle
                              cx="65"
                              cy="65"
                              r={r}
                              fill="transparent"
                              stroke="currentColor"
                              strokeWidth="16"
                              strokeDasharray={circ}
                              strokeDashoffset={offset}
                              strokeLinecap="round"
                              className="text-emerald-500 dark:text-emerald-400 transition-all duration-700 ease-out"
                            />
                          </svg>
                        );
                      })()}
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-xl font-black text-slate-900 dark:text-white leading-none">
                          {populacao.proporcao_idosos?.toFixed(1)}%
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-1">
                          60+ Anos
                        </span>
                      </div>
                    </div>

                    {/* Detalhamento Numérico ao lado do Donut */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          Idosos (60+ anos):
                        </span>
                        <strong className="font-bold text-slate-900 dark:text-white font-mono">
                          {formatInt(populacao.populacao_60_mais)}
                        </strong>
                        <span className="text-xs text-slate-400">
                          ({populacao.proporcao_idosos?.toFixed(2)}%)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-full bg-sky-300 dark:bg-sky-700 flex-shrink-0" />
                        <span className="text-slate-700 dark:text-slate-300 font-medium">
                          Menos de 60 anos:
                        </span>
                        <strong className="font-bold text-slate-900 dark:text-white font-mono">
                          {formatInt(populacao.populacao_total - populacao.populacao_60_mais)}
                        </strong>
                        <span className="text-xs text-slate-400">
                          ({(100 - (populacao.proporcao_idosos || 0)).toFixed(2)}%)
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                        <span>Total de Habitantes:</span>
                        <strong className="font-semibold text-slate-700 dark:text-slate-300 font-mono">
                          {formatInt(populacao.populacao_total)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Informação contextual sobre envelhecimento populacional */}
                  <div className="lg:max-w-xs p-3.5 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 leading-relaxed shadow-sm">
                    <div className="font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-1.5">
                      <PieIcon className="w-4 h-4 text-teal-600 dark:text-emerald-400" />
                      Índice de Envelhecimento Censitário
                    </div>
                    {populacao.proporcao_idosos && populacao.proporcao_idosos > 15 ? (
                      <p>
                        Este município apresenta proporção de idosos acima da média histórica nacional, exigindo atenção prioritária para protocolos comunitários de vigilância em calor extremo.
                      </p>
                    ) : (
                      <p>
                        Os dados do Censo 2022 mostram a distribuição da população que demanda medidas preventivas ativas em episódios de temperaturas anômalas.
                      </p>
                    )}
                  </div>
                </div>

                {/* Barra Segmentada de Proporção Complementar */}
                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    <span>Composição Etária Global no Território</span>
                    <span>{populacao.proporcao_idosos?.toFixed(1)}% são pessoas idosas (60+ anos)</span>
                  </div>
                  <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex shadow-inner">
                    <div
                      className="h-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(0, populacao.proporcao_idosos || 0))}%` }}
                      title={`População 60+: ${populacao.proporcao_idosos?.toFixed(2)}%`}
                    />
                    <div
                      className="h-full bg-sky-400 dark:bg-sky-600 opacity-60"
                      style={{ width: `${100 - Math.min(100, Math.max(0, populacao.proporcao_idosos || 0))}%` }}
                      title="População abaixo de 60 anos"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Distribuição por Faixa Etária com Gráfico de Barras Proporcionais */}
            {populacao.faixas_etarias && populacao.faixas_etarias.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-teal-600 dark:text-emerald-400" />
                  Estratificação Censitária das Faixas Etárias de 60+ Anos
                </h3>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <table className="w-full text-left text-sm" aria-label="Estratificação de idosos por faixas de idade">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3 w-40">Faixa Etária</th>
                        <th className="px-4 py-3 w-32">População</th>
                        <th className="px-4 py-3">Distribuição Relativa no Segmento</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60">
                      {populacao.faixas_etarias.map((f) => {
                        const pctRelativa = populacao.populacao_60_mais
                          ? ((f.populacao / populacao.populacao_60_mais) * 100).toFixed(1)
                          : '0';
                        const barraPct = maxFaixaValor > 0 ? (f.populacao / maxFaixaValor) * 100 : 0;

                        return (
                          <tr key={f.codigo} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                              {f.faixa}
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-teal-700 dark:text-emerald-400">
                              {formatInt(f.populacao)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden max-w-xs">
                                  <div
                                    className="bg-teal-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-300"
                                    style={{ width: `${barraPct}%` }}
                                  />
                                </div>
                                <span className="text-xs font-semibold text-slate-500 w-12 text-right">
                                  {pctRelativa}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div>
            <strong>Fonte Oficial:</strong> IBGE — Censo Demográfico 2022 (Agregado 9514 / Variável 93) |{' '}
            <strong>Data Coleta:</strong> {populacao.data_referencia || '2026-11-28'}
          </div>
          <a
            href="https://sidra.ibge.gov.br/tabela/9514"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-teal-600 dark:text-emerald-400 hover:underline font-semibold"
          >
            Tabela SIDRA 9514 <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
