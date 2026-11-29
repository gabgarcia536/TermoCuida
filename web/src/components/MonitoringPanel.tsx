import React from 'react';
import {
  Thermometer,
  Calendar,
  Layers,
  HelpCircle,
  Clock,
  ExternalLink,
  Flame,
  Radio
} from 'lucide-react';
import type { Estacao, Municipio, TemperaturasResponse } from '../types/api';
import { AlertBanner } from './AlertBanner';
import { TemperatureChart } from './TemperatureChart';

interface MonitoringPanelProps {
  municipio: Municipio | null;
  estacao: Estacao | null;
  temperaturas: TemperaturasResponse | null;
  estacoesProximas: Estacao[];
  onSelectEstacaoProxima: (codigo: string) => void;
  carregando: boolean;
}

export const MonitoringPanel: React.FC<MonitoringPanelProps> = ({
  municipio,
  estacao,
  temperaturas,
  estacoesProximas,
  onSelectEstacaoProxima,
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
        <div className="h-72 skeleton rounded-xl" />
      </div>
    );
  }

  if (!municipio || !temperaturas) {
    return (
      <div className="dash-card text-center py-12 text-slate-400">
        <Thermometer className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
          Nenhum Município Selecionado
        </h3>
        <p className="text-sm max-w-md mx-auto mt-1">
          Acesse a primeira aba de navegação para escolher uma localidade e carregar os dados de temperatura em tempo real.
        </p>
      </div>
    );
  }

  const validMaxList = temperaturas.serie_7_dias
    .map((d) => d.temperatura_maxima)
    .filter((v): v is number => v !== null && Number.isFinite(v));
  const picoMax = validMaxList.length > 0 ? Math.max(...validMaxList) : null;

  return (
    <div className="space-y-6">
      {/* Alerta de Modo Offline / Plano B */}
      {temperaturas.aviso_offline && (
        <div className="alert-callout offline" role="status">
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Modo Offline (Plano B Ativo):</strong> {temperaturas.aviso_offline}
          </div>
        </div>
      )}

      {/* Banner Principal de Risco Térmico */}
      <AlertBanner alerta={temperaturas.alerta} />

      {/* Identificação e Métricas Principais */}
      <div className="dash-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
                Painel Meteorológico Dinâmico
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              {municipio.nome} — {municipio.uf}
            </h2>
            {estacao && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-400" />
                Estação Vinculada: <strong>{estacao.codigo_estacao} ({estacao.nome})</strong> a {estacao.distancia_km.toFixed(1)} km
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 dark:bg-slate-900/60 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 self-start md:self-auto">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Cache de 1h ativo no servidor</span>
          </div>
        </div>

        {/* Tiles Métricos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="metric-tile accent-rose">
            <p className="metric-tile-title">Pico Máximo no Período</p>
            <div className="metric-tile-val text-red-600 dark:text-red-400 flex items-baseline gap-1">
              {picoMax !== null ? `${picoMax.toFixed(1)}` : '—'}
              <span className="text-base font-semibold text-slate-500">°C</span>
            </div>
            <div className="metric-tile-detail">
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span>Maior temperatura absoluta</span>
            </div>
          </div>

          <div className="metric-tile accent-emerald">
            <p className="metric-tile-title">Dias com Medição</p>
            <div className="metric-tile-val text-emerald-600 dark:text-emerald-400">
              {temperaturas.serie_7_dias.filter((d) => !d.sem_medicao).length} de {temperaturas.serie_7_dias.length || 7} dias
            </div>
            <div className="metric-tile-detail">
              <Layers className="w-3.5 h-3.5 text-emerald-500" />
              <span>Sem zero artificial em lacunas</span>
            </div>
          </div>

          <div className="metric-tile accent-amber">
            <p className="metric-tile-title">Sequência Atual &gt; Limiar</p>
            <div className="metric-tile-val text-amber-600 dark:text-amber-400">
              {temperaturas.alerta.validado && temperaturas.alerta.limite_temperatura_c !== null ? (
                <>
                  {temperaturas.alerta.maior_sequencia_acima}
                  <span className="text-sm font-semibold text-slate-500 ml-1">dias</span>
                </>
              ) : (
                <span className="text-lg font-bold">Indisponível</span>
              )}
            </div>
            <div className="metric-tile-detail">
              <span>
                {temperaturas.alerta.validado && temperaturas.alerta.limite_temperatura_c !== null
                  ? `Critério: ${temperaturas.alerta.dias_consecutivos_regra} dias seguidos`
                  : 'Regra em validação científica'}
              </span>
            </div>
          </div>

          <div className="metric-tile accent-blue">
            <p className="metric-tile-title">Janela Temporal (UTC)</p>
            <div className="metric-tile-val text-sm text-slate-800 dark:text-slate-100 font-mono mt-2 mb-1">
              {temperaturas.periodo_exibido
                ? `${temperaturas.periodo_exibido.inicio.slice(5)} a ${temperaturas.periodo_exibido.fim.slice(5)}`
                : '7 dias'}
            </div>
            <div className="metric-tile-detail">
              <Calendar className="w-3.5 h-3.5 text-sky-500" />
              <span>Últimos 7 dias calendários</span>
            </div>
          </div>
        </div>

        {/* Conteúdo Central: Gráfico ou Aviso de Indisponibilidade */}
        {!temperaturas.disponivel ? (
          <div className="alert-callout indisponivel my-6" role="status">
            <div>
              <strong className="text-base font-bold">Medições Indisponíveis para a Estação Atual</strong>
              <p className="text-sm mt-1">{temperaturas.erro}</p>
              {estacoesProximas.some((e) => e.codigo_estacao === 'A621') && estacao?.codigo_estacao !== 'A621' && (
                <div className="mt-4">
                  <button
                    type="button"
                    className="btn-primary-gradient text-xs"
                    onClick={() => onSelectEstacaoProxima('A621')}
                  >
                    Alternar para Estação A621 (Vila Militar — Amostra Local Presente)
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <TemperatureChart
              serie={temperaturas.serie_7_dias}
              limiteC={temperaturas.alerta.limite_temperatura_c}
            />
          </div>
        )}

        {/* Rodapé do Card com Fonte Oficial e Metadados */}
        <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div>
            <strong>Fonte Oficial:</strong> {temperaturas.fonte || 'INMET — Tabela de Dados'} |{' '}
            <strong>Data da Leitura:</strong> {temperaturas.data_referencia || '2026-11-28'}
          </div>
          <a
            href="https://tempo.inmet.gov.br/TabelaEstacoes/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-teal-600 dark:text-emerald-400 hover:underline font-semibold"
          >
            Portal INMET Tempo <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
