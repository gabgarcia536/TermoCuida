import React from 'react';
import {
  History,
  AlertTriangle,
  HelpCircle,
  Calendar,
  Flame,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import type { Estacao, HistoricoAnualResponse, Municipio } from '../types/api';

interface AnnualHistoryProps {
  municipio: Municipio | null;
  estacao: Estacao | null;
  historico: HistoricoAnualResponse | null;
  carregando: boolean;
}

export const AnnualHistory: React.FC<AnnualHistoryProps> = ({
  municipio,
  estacao,
  historico,
  carregando,
}) => {
  if (carregando) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-28 skeleton rounded-xl" />
        <div className="h-64 skeleton rounded-xl" />
      </div>
    );
  }

  if (!municipio || !historico) {
    return (
      <div className="dash-card text-center py-12 text-slate-400">
        <History className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
          Nenhuma Estação Selecionada
        </h3>
        <p className="text-sm max-w-md mx-auto mt-1">
          Selecione uma localidade na primeira aba para carregar o histórico meteorológico anual gravado no banco de dados.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {historico.aviso_offline && (
        <div className="alert-callout offline" role="status">
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Modo Offline:</strong> {historico.aviso_offline}
          </div>
        </div>
      )}

      <div className="dash-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-teal-600 dark:text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
                Série Histórica Anual (Desafio Extra)
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {municipio.nome} — {municipio.uf}
            </h2>
            {estacao && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Estação Monitorada: <strong>{estacao.codigo_estacao} — {estacao.nome}</strong>
              </p>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Armazenamento Persistente
          </div>
        </div>

        {!historico.disponivel || historico.anos.length === 0 ? (
          <div className="alert-callout indisponivel" role="status">
            <div>
              <strong className="font-bold">Sem Histórico de Longo Prazo Armazenado</strong>
              <p className="text-sm mt-1">
                {historico.erro || 'Não há registros diários consolidados no banco de dados para a estação selecionada.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Aviso Obrigatório de Histórico Incompleto */}
            {historico.anos.some((a) => a.historico_incompleto) && (
              <div className="alert-callout amarelo" role="note">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-600" />
                <div className="text-sm">
                  <strong className="font-bold">Cobertura Temporal Parcial (Aviso Obrigatório):</strong>
                  <p className="mt-0.5 leading-relaxed">
                    O total conta os dias de sequências confirmadas no limite mensal ou acima dele. A contagem é mínima quando há lacunas. Os anos incompletos não são extrapolados e os dias ausentes não são considerados dias sem calor extremo.
                  </p>
                </div>
              </div>
            )}

            {!historico.alerta_validado && (
              <div className="alert-callout indisponivel" role="note">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-slate-500" />
                <div className="text-sm">
                  <strong className="font-bold">Contagem de Dias de Calor Extremo Bloqueada:</strong> Faltam dias com máxima e referência mensal suficientes para avaliar esta série. Consulte a metodologia em <code>config/alerta.json</code>.
                </div>
              </div>
            )}

            {/* Tabela de Séries Anuais com Barras Visuais de Cobertura */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="p-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Resumo Consolidado por Ano Civil
                </span>
                <span className="text-xs text-slate-500 font-medium">Cobertura auditada</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" aria-label="Histórico de dias de calor por ano">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Ano</th>
                      <th className="px-4 py-3">Dias Registrados</th>
                      <th className="px-4 py-3">Cobertura Temporal</th>
                      <th className="px-4 py-3">Período Disponível</th>
                      <th className="px-4 py-3">Dias de Calor Extremo</th>
                      <th className="px-4 py-3">Status dos Dados</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60">
                    {historico.anos.map((item) => (
                      <tr key={item.ano} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white font-mono text-base">
                          {item.ano}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200 font-mono">
                          {item.dias_registrados} / {item.dias_no_ano} dias
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-24 bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                              <div
                                className="bg-teal-600 dark:bg-emerald-500 h-full rounded-full"
                                style={{ width: `${Math.max(2, item.cobertura_percentual)}%` }}
                              />
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                              {item.cobertura_percentual.toFixed(2).replace('.', ',')}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">
                          {item.data_inicial} a {item.data_final}
                        </td>
                        <td className="px-4 py-3">
                          {item.dias_calor_extremo !== null ? (
                            <span className="inline-flex items-center gap-1 font-bold text-red-600 dark:text-red-400">
                              <Flame className="w-4 h-4" />
                              {item.dias_calor_extremo} em episódios observados · {item.dias_avaliados} dias avaliáveis
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Sem dias avaliáveis
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {item.historico_incompleto ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              <AlertTriangle className="w-3 h-3" /> Incompleto
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" /> Ano Completo
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div>
            <strong>Fonte da Série:</strong> {historico.fonte || 'Sem série disponível'} |{' '}
            <strong>Última Referência:</strong> {historico.data_referencia || 'Sem medições'}
          </div>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Metodologia: dias calendários UTC consolidados
          </span>
        </div>
      </div>
    </div>
  );
};
