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

export function ElderlyPopulation({ municipio, populacao, carregando }: ElderlyPopulationProps) {
  if (carregando) {
    return (
      <section className="card" aria-busy="true">
        <p>Carregando dados populacionais do IBGE...</p>
      </section>
    );
  }

  if (!municipio || !populacao) {
    return (
      <section className="card">
        <h2 className="card-title">3. População idosa potencialmente exposta</h2>
        <p className="muted">Selecione um município para consultar o Censo Demográfico 2022.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-tela-3">
      {populacao.aviso_offline && (
        <div className="banner banner-offline" role="status">
          <strong>Modo offline:</strong>
          <span>{populacao.aviso_offline}</span>
        </div>
      )}

      <div className="card">
        <h2 id="titulo-tela-3" className="card-title">
          3. População idosa — {municipio.nome} ({municipio.uf})
        </h2>

        <div className="banner banner-neutral" role="note">
          <div>
            <strong>Nota metodológica importante:</strong>
            <p style={{ margin: '0.2rem 0 0' }}>
              {populacao.aviso_metodologico ||
                'Esses números representam população residente potencialmente exposta (Censo Demográfico 2022) e não casos clínicos confirmados.'}
            </p>
          </div>
        </div>

        {!populacao.disponivel ? (
          <div className="banner banner-amarelo" role="status">
            <span>{populacao.erro || 'Indicadores populacionais indisponíveis para este município no momento.'}</span>
          </div>
        ) : (
          <>
            <div className="grid-3" style={{ marginBottom: '1rem' }}>
              <div className="metric-box">
                <p className="metric-label">População total (Censo {populacao.ano_referencia})</p>
                <p className="metric-value">{formatInt(populacao.populacao_total)}</p>
              </div>
              <div className="metric-box">
                <p className="metric-label">População com 60 anos ou mais</p>
                <p className="metric-value">{formatInt(populacao.populacao_60_mais)}</p>
              </div>
              <div className="metric-box">
                <p className="metric-label">Proporção de idosos</p>
                <p className="metric-value">
                  {populacao.proporcao_idosos !== undefined ? `${populacao.proporcao_idosos.toFixed(2).replace('.', ',')}%` : '—'}
                </p>
              </div>
            </div>

            {populacao.faixas_etarias && populacao.faixas_etarias.length > 0 && (
              <div className="table-scroll">
                <h3 style={{ fontSize: '1rem', color: 'var(--teal-900)', marginBottom: '0.5rem' }}>
                  Distribuição por faixa etária (60 anos ou mais)
                </h3>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Faixa etária</th>
                      <th scope="col">População residente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {populacao.faixas_etarias.map((f) => (
                      <tr key={f.codigo}>
                        <td>{f.faixa}</td>
                        <td>{formatInt(f.populacao)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="source-footer">
          <strong>Fonte:</strong> {populacao.fonte || 'IBGE Censo 2022 (Agregado 9514)'} |{' '}
          <strong>Ano censitário:</strong> {populacao.ano_referencia} |{' '}
          <strong>Data de coleta/referência:</strong> {populacao.data_referencia || '2026-11-28'}
        </div>
      </div>
    </section>
  );
}
