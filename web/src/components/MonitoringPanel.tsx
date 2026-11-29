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
  onOpenDemo: () => void;
  estacaoAutomatica: Estacao | null;
  carregando: boolean;
}

export const MonitoringPanel: React.FC<MonitoringPanelProps> = ({
  municipio,
  estacao,
  temperaturas,
  estacoesProximas,
  onSelectEstacaoProxima,
  onOpenDemo,
  estacaoAutomatica,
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
          Acesse a primeira aba de navegação para escolher uma localidade e consultar as medições disponíveis.
        </p>
      </div>
    );
  }

  const validMaxList = temperaturas.serie_7_dias
    .map((d) => d.temperatura_maxima)
    .filter((v): v is number => v !== null && Number.isFinite(v));
  const picoMax = validMaxList.length > 0 ? Math.max(...validMaxList) : null;

  const diasComMedicao = temperaturas.serie_7_dias.filter((d) => !d.sem_medicao).length;
  const totalDiasJanela = 7;
  const semMedicoes = !temperaturas.disponivel || diasComMedicao === 0;
  const alternativaA621 = estacoesProximas.find(e => e.codigo_estacao === 'A621' && e.codigo_estacao !== estacao?.codigo_estacao);
  const estacaoAlternativa = estacaoAutomatica && estacao && estacaoAutomatica.codigo_estacao !== estacao.codigo_estacao;
  const alertaComLimiteDefinido = Boolean(
    temperaturas.alerta.validado &&
    temperaturas.alerta.nivel !== 'indisponivel'
  );

  return (
    <div className="space-y-6">
      {temperaturas.ultima_observacao && (
        <div className="dash-card" role="status">
          <h3 className="text-lg font-bold">Última observação da estação {estacao?.codigo_estacao}</h3>
          <p>{temperaturas.ultima_observacao.temperatura_c.toLocaleString('pt-BR')} °C
            {temperaturas.ultima_observacao.umidade_pct != null && ' · Umidade de ' + temperaturas.ultima_observacao.umidade_pct + '%'}
            {' · ' + new Date(temperaturas.ultima_observacao.instante_utc).toLocaleString('pt-BR', {timeZone:'UTC'}) + ' UTC'}</p>
        </div>
      )}
      {estacao && estacao.situacao !== 'Operante' && (
        <p className="alert-callout offline">Estação {estacao.codigo_estacao} · situação no catálogo: {estacao.situacao}. A série abaixo mostra as medições disponíveis com suas datas.</p>
      )}
      {/* Alerta de Modo Offline / Plano B */}
      {temperaturas.aviso_offline && (
        <div className="alert-callout offline" role="status">
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Modo Offline (Plano B Ativo):</strong> {temperaturas.aviso_offline}
            <p>Coleta da última medição exibida · {temperaturas.coletado_em
              ? new Date(temperaturas.coletado_em).toLocaleString('pt-BR', {timeZone:'UTC'}) + ' UTC'
              : (temperaturas.data_coleta?.split('-').reverse().join('/') || 'Data não registrada') + ' · horário não registrado no acervo'}</p>
            {temperaturas.periodo_exibido && temperaturas.janela_solicitada && (
              <p>{temperaturas.periodo_exibido.fim < temperaturas.janela_solicitada.inicio
                ? 'Sem observações na semana solicitada. Exibindo a última semana do acervo'
                : 'Semana solicitada'} · {temperaturas.periodo_exibido.inicio.split('-').reverse().join('/')} a {temperaturas.periodo_exibido.fim.split('-').reverse().join('/')} (UTC).</p>
            )}
          </div>
        </div>
      )}

      {semMedicoes && (
        <div className="dash-card space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Consultar uma série meteorológica disponível</h2>
          <p className="text-sm text-slate-700 dark:text-slate-300">A estação selecionada não retornou medições. Você pode consultar outra estação próxima ou abrir o exemplo histórico de Nilópolis, sem atribuir dados de uma estação a outra.</p>
          <div className="flex flex-wrap gap-3">
            {alternativaA621 && <button type="button" onClick={() => onSelectEstacaoProxima('A621')} className="rounded-lg bg-teal-700 text-white px-4 py-3 font-semibold hover:bg-teal-800">Consultar Vila Militar (A621) — {alternativaA621.distancia_km.toFixed(1)} km</button>}
            <button type="button" onClick={onOpenDemo} className="rounded-lg border border-teal-600 text-teal-700 dark:text-emerald-400 px-4 py-3 font-semibold hover:underline">Abrir demonstração com dados reais de Nilópolis (21–27/11/2026)</button>
          </div>
        </div>
      )}
      {/* Indicador referente exclusivamente à estação e ao período exibidos */}
      {!semMedicoes && <AlertBanner alerta={temperaturas.alerta} />}

      <div className="dash-card text-sm text-slate-700 dark:text-slate-200"><strong>Cuidados em dias quentes:</strong> beba água regularmente, respeite restrições de líquidos, fique em local fresco, evite sol intenso e observe sinais como tontura, fraqueza e confusão. Em suspeita de insolação, ligue 192. Fonte: <a href="https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2023/nota-tecnica-conjunta-onda-calor.pdf/view" className="underline" target="_blank" rel="noreferrer">Ministério da Saúde (2023)</a>. Veja a aba Cuidados &amp; Prevenção.</div>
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
                {estacaoAlternativa ? 'Estação alternativa exibida:' : 'Estação vinculada:'} <strong>{estacao.codigo_estacao} ({estacao.nome} — {estacao.uf})</strong> a {estacao.distancia_km.toLocaleString('pt-BR', {maximumFractionDigits:1})} km
              </p>
            )}
            {estacaoAlternativa && <p className="text-xs mt-2 text-slate-600 dark:text-slate-300">A estação mais próxima é {estacaoAutomatica.codigo_estacao} ({estacaoAutomatica.uf}). As temperaturas exibidas pertencem exclusivamente à estação alternativa identificada acima. <button type="button" className="underline font-semibold" onClick={() => onSelectEstacaoProxima(estacaoAutomatica.codigo_estacao)}>Voltar à mais próxima</button>.</p>}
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
              {picoMax !== null ? (
                <>
                  {picoMax.toFixed(1)}
                  <span className="text-base font-semibold text-slate-500">°C</span>
                </>
              ) : (
                <span className="text-slate-400 font-bold">—</span>
              )}
            </div>
            <div className="metric-tile-detail">
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span>{picoMax !== null ? 'Maior temperatura absoluta' : 'Sem medições na janela'}</span>
            </div>
          </div>

          <div className="metric-tile accent-emerald">
            <p className="metric-tile-title">Dias com Medição</p>
            <div className="metric-tile-val text-emerald-600 dark:text-emerald-400">
              {diasComMedicao} de {totalDiasJanela} dias
            </div>
            <div className="metric-tile-detail">
              <Layers className="w-3.5 h-3.5 text-emerald-500" />
              <span>{diasComMedicao > 0 ? 'Sem zero artificial em lacunas' : 'Sem interpolação fictícia'}</span>
            </div>
          </div>

          <div className="metric-tile accent-amber">
            <p className="metric-tile-title">Maior sequência no período</p>
            <div className="metric-tile-val text-amber-600 dark:text-amber-400">
              {alertaComLimiteDefinido ? (
                <>
                  {temperaturas.alerta.maior_sequencia_acima}
                  <span className="text-sm font-semibold text-slate-500 ml-1">dias</span>
                </>
              ) : (
                <span className="text-base font-bold text-slate-600 dark:text-slate-300">Indisponível</span>
              )}
            </div>
            <div className="metric-tile-detail">
              <span>
                {alertaComLimiteDefinido
                  ? `Critério: ${temperaturas.alerta.dias_consecutivos_regra} dias seguidos`
                  : 'Medições ou referência insuficientes'}
              </span>
            </div>
          </div>

          <div className="metric-tile accent-blue">
            <p className="metric-tile-title">Janela Temporal (UTC)</p>
            <div className="metric-tile-val text-sm text-slate-800 dark:text-slate-100 font-mono mt-2 mb-1">
              {temperaturas.periodo_exibido
                ? `${temperaturas.periodo_exibido.inicio.slice(5)} a ${temperaturas.periodo_exibido.fim.slice(5)}`
                : 'Últimos 7 dias'}
            </div>
            <div className="metric-tile-detail">
              <Calendar className="w-3.5 h-3.5 text-sky-500" />
              <span>Período das medições exibidas</span>
            </div>
          </div>
        </div>

        {/* Conteúdo Central: Gráfico ou Aviso Estruturado de Ausência de Dados */}
        {semMedicoes ? (
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 my-6 text-slate-700 dark:text-slate-300">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 rounded-xl flex-shrink-0">
                <Thermometer className="w-6 h-6" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Medições Meteorológicas Indisponíveis para a Estação Vinculada
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Sem medições disponíveis
                  </span>
                </div>
                <p className="text-sm leading-relaxed">
                  A estação meteorológica selecionada é{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {estacao?.codigo_estacao || '—'} ({estacao?.nome || '—'})
                  </strong>
                  , a <strong>{estacao?.distancia_km.toFixed(1)} km</strong> do centroide de {municipio.nome} — {municipio.uf}. Não foram obtidas medições para esta consulta. Isso não significa que a estação não tenha registros no INMET.
                </p>
                <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/50 text-xs text-teal-950 dark:text-teal-200">
                  <strong className="font-bold">Postura Acadêmica e Integridade dos Dados:</strong> O TermoCuida não inventa temperaturas, não projeta estimativas e não substitui medições inexistentes por zero. A ausência de leituras no INMET é informada fielmente ao usuário.
                </div>

                {estacoesProximas && estacoesProximas.length > 1 && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Outras estações operantes identificadas por proximidade:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {estacoesProximas
                        .filter((e) => e.codigo_estacao !== estacao?.codigo_estacao)
                        .slice(0, 3)
                        .map((outraEstacao) => (
                          <button
                            key={outraEstacao.codigo_estacao}
                            type="button"
                            onClick={() => onSelectEstacaoProxima(outraEstacao.codigo_estacao)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-teal-600 hover:text-teal-700 dark:hover:text-emerald-400 transition-colors shadow-sm inline-flex items-center gap-1.5"
                          >
                            <Radio className="w-3 h-3 text-slate-400" />
                            <span>{outraEstacao.codigo_estacao} — {outraEstacao.nome}</span>
                            <span className="text-[10px] text-slate-400">({outraEstacao.distancia_km.toFixed(0)} km)</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>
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
            <strong>Data de referência das medições:</strong> {temperaturas.data_referencia || 'Sem medições'}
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
