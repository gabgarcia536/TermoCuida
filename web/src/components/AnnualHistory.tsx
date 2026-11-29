import type { Estacao, HistoricoAnualResponse, Municipio } from '../types/api';

interface AnnualHistoryProps {
  municipio: Municipio | null;
  estacao: Estacao | null;
  historico: HistoricoAnualResponse | null;
  carregando: boolean;
}

export function AnnualHistory({ municipio, estacao, historico, carregando }: AnnualHistoryProps) {
  if (carregando) {
    return (
      <section className="card" aria-busy="true">
        <p>Carregando histórico anual armazenado...</p>
      </section>
    );
  }

  if (!municipio || !historico) {
    return (
      <section className="card">
        <h2 className="card-title">6. Histórico anual (desafio extra)</h2>
        <p className="muted">Selecione um município para consultar o histórico armazenado da estação associada.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-tela-6">
      {historico.aviso_offline && (
        <div className="banner banner-offline" role="status">
          <strong>Modo offline:</strong>
          <span>{historico.aviso_offline}</span>
        </div>
      )}

      <div className="card">
        <h2 id="titulo-tela-6" className="card-title">
          6. Histórico anual — {municipio.nome} ({municipio.uf})
        </h2>
        {estacao && (
          <p className="muted" style={{ marginTop: 0 }}>
            Estação consultada: <strong>{estacao.codigo_estacao} — {estacao.nome}</strong>
          </p>
        )}

        {!historico.disponivel || historico.anos.length === 0 ? (
          <div className="banner banner-neutral" role="status">
            <span>{historico.erro || 'Nenhum registro histórico armazenado para esta estação.'}</span>
          </div>
        ) : (
          <>
            {historico.anos.some((a) => a.historico_incompleto) && (
              <div className="banner banner-amarelo" role="status">
                <div>
                  <strong>Histórico anual incompleto:</strong>
                  <p style={{ margin: '0.2rem 0 0' }}>
                    Os dados armazenados cobrem apenas parte do ano civil. A contagem abaixo reflete exclusivamente os dias efetivamente registrados.
                  </p>
                </div>
              </div>
            )}

            {!historico.alerta_validado && (
              <div className="banner banner-neutral" role="note">
                <span>
                  A contagem de dias de calor extremo está marcada como indisponível enquanto o limite em <code>config/alerta.json</code> não for validado.
                </span>
              </div>
            )}

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Ano</th>
                    <th scope="col">Dias registrados</th>
                    <th scope="col">Cobertura temporal</th>
                    <th scope="col">Período coberto</th>
                    <th scope="col">Dias de calor extremo</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.anos.map((item) => (
                    <tr key={item.ano}>
                      <td><strong>{item.ano}</strong></td>
                      <td>{item.dias_registrados} / {item.dias_no_ano}</td>
                      <td>
                        {item.cobertura_percentual.toFixed(2).replace('.', ',')}%{' '}
                        {item.historico_incompleto ? '(incompleto)' : '(completo)'}
                      </td>
                      <td>{item.data_inicial} a {item.data_final}</td>
                      <td>
                        {item.dias_calor_extremo !== null
                          ? `${item.dias_calor_extremo} dia(s) (> ${item.limite_utilizado_c} °C)`
                          : 'Indisponível (limite não validado)'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="source-footer">
          <strong>Fonte:</strong> {historico.fonte || 'Banco PostgreSQL/Supabase e amostra INMET'} |{' '}
          <strong>Última data armazenada:</strong> {historico.data_referencia || '2026-11-28'}
        </div>
      </div>
    </section>
  );
}
