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

export function MonitoringPanel({
  municipio,
  estacao,
  temperaturas,
  estacoesProximas,
  onSelectEstacaoProxima,
  carregando,
}: MonitoringPanelProps) {
  if (carregando) {
    return (
      <section className="card" aria-busy="true">
        <p>Carregando painel de monitoramento...</p>
      </section>
    );
  }

  if (!municipio || !temperaturas) {
    return (
      <section className="card">
        <h2 className="card-title">2. Painel de monitoramento</h2>
        <p className="muted">Selecione um município na aba anterior para acompanhar as temperaturas.</p>
      </section>
    );
  }

  const validMaxList = temperaturas.serie_7_dias
    .map((d) => d.temperatura_maxima)
    .filter((v): v is number => v !== null && Number.isFinite(v));
  const picoMax = validMaxList.length > 0 ? Math.max(...validMaxList) : null;

  return (
    <section aria-labelledby="titulo-tela-2">
      {temperaturas.aviso_offline && (
        <div className="banner banner-offline" role="status">
          <strong>Modo offline (Plano B):</strong>
          <span>{temperaturas.aviso_offline}</span>
        </div>
      )}

      <div className="card">
        <h2 id="titulo-tela-2" className="card-title">
          2. Painel de monitoramento — {municipio.nome} ({municipio.uf})
        </h2>
        {estacao && (
          <p className="muted" style={{ marginTop: 0 }}>
            Estação monitorada: <strong>{estacao.codigo_estacao} — {estacao.nome}</strong> ({estacao.distancia_km.toFixed(2)} km do centroide municipal)
          </p>
        )}

        <AlertBanner alerta={temperaturas.alerta} />

        {!temperaturas.disponivel ? (
          <div className="banner banner-neutral" role="status">
            <div>
              <strong>Medições meteorológicas indisponíveis para esta estação</strong>
              <p style={{ margin: '0.25rem 0 0' }}>{temperaturas.erro}</p>
              {estacoesProximas.some((e) => e.codigo_estacao === 'A621') && estacao?.codigo_estacao !== 'A621' && (
                <div style={{ marginTop: '0.6rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onSelectEstacaoProxima('A621')}
                  >
                    Consultar estação A621 (Vila Militar — amostra local disponível)
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid-3" style={{ marginBottom: '1rem' }}>
              <div className="metric-box">
                <p className="metric-label">Maior máxima no período</p>
                <p className="metric-value">{picoMax !== null ? `${picoMax.toFixed(1)} °C` : '—'}</p>
              </div>
              <div className="metric-box">
                <p className="metric-label">Período exibido (7 dias)</p>
                <p className="metric-value" style={{ fontSize: '1.1rem' }}>
                  {temperaturas.periodo_exibido
                    ? `${temperaturas.periodo_exibido.inicio} a ${temperaturas.periodo_exibido.fim}`
                    : '—'}
                </p>
              </div>
              <div className="metric-box">
                <p className="metric-label">Dias com medição válida</p>
                <p className="metric-value">
                  {temperaturas.serie_7_dias.filter((d) => !d.sem_medicao).length} / {temperaturas.serie_7_dias.length}
                </p>
              </div>
            </div>

            <TemperatureChart
              serie={temperaturas.serie_7_dias}
              limiteC={temperaturas.alerta.limite_temperatura_c}
            />
          </>
        )}

        <div className="source-footer">
          <strong>Fonte:</strong> {temperaturas.fonte || 'INMET'} |{' '}
          <strong>Data de referência:</strong> {temperaturas.data_referencia || '2026-11-28'}
        </div>
      </div>
    </section>
  );
}
