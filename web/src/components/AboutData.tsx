import type { SobreResponse } from '../types/api';

interface AboutDataProps {
  sobre: SobreResponse | null;
  carregando: boolean;
}

export function AboutData({ sobre, carregando }: AboutDataProps) {
  if (carregando) {
    return (
      <section className="card" aria-busy="true">
        <p>Carregando informações técnicas...</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="titulo-tela-7">
      <div className="card">
        <h2 id="titulo-tela-7" className="card-title">
          7. Sobre os dados, metodologia e limitações
        </h2>

        <h3 style={{ fontSize: '1.05rem', color: 'var(--teal-900)' }}>Fontes oficiais utilizadas</h3>
        <div className="table-scroll" style={{ marginBottom: '1rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Fonte</th>
                <th scope="col">Endpoint / URL</th>
                <th scope="col">Nível de acesso</th>
              </tr>
            </thead>
            <tbody>
              {(sobre?.fontes_oficiais || []).map((f) => (
                <tr key={f.nome}>
                  <td>{f.nome}</td>
                  <td><code>{f.url}</code></td>
                  <td>{f.acesso}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid-2">
          <article className="metric-box">
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.02rem', color: 'var(--teal-900)' }}>
              Metodologia de cálculo
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.92rem' }}>
              <li>
                <strong>Estação mais próxima:</strong> distância geodésica via fórmula de <strong>Haversine</strong> entre o centroide oficial do município (IBGE Malhas v3) e as estações com situação <code>Operante</code> no INMET.
              </li>
              <li>
                <strong>População idosa exposta:</strong> soma das 9 faixas etárias de 60 anos ou mais no agregado 9514 do Censo 2022.
              </li>
              <li>
                <strong>Proporção de idosos:</strong> <code>(população 60+ / população total) × 100</code>.
              </li>
            </ul>
          </article>

          <article className="metric-box">
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.02rem', color: 'var(--teal-900)' }}>
              Regra de alerta (config/alerta.json)
            </h3>
            <p style={{ margin: '0 0 0.4rem', fontSize: '0.92rem' }}>
              Status atual: <strong>{sobre?.alerta_config?.validado ? 'Validado' : 'Não validado (alerta indisponível)'}</strong> |{' '}
              Dias consecutivos: <strong>{sobre?.alerta_config?.dias_consecutivos ?? 3}</strong> |{' '}
              Limite: <strong>{sobre?.alerta_config?.limite_temperatura_c ?? 'Indefinido'}</strong>
            </p>
            <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--text-muted)' }}>
              {sobre?.alerta_config?.observacao ||
                'Critério acadêmico configurável em arquivo externo. O INMET define onda de calor por anomalia >= 5 °C acima da média climatológica.'}
            </p>
          </article>

          <article className="metric-box">
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.02rem', color: 'var(--teal-900)' }}>
              Funcionamento do Plano B (modo offline)
            </h3>
            <p style={{ margin: 0, fontSize: '0.92rem' }}>
              Quando uma API externa falha ou retorna vazio (como o endpoint REST de medições do INMET retornando HTTP 204 sem token), o servidor consulta o banco PostgreSQL/Supabase e as amostras reais indexadas em <code>data/amostra.json</code>, exibindo o aviso de modo offline com a data real de referência e sem substituir municípios sem dados por outro município.
            </p>
          </article>

          <article className="metric-box">
            <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.02rem', color: 'var(--teal-900)' }}>
              Limitações conhecidas
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.92rem' }}>
              <li>A rota pública do INMET por estação/período retorna HTTP 204 sem <code>INMET_API_TOKEN</code> no servidor.</li>
              <li>A amostra meteorológica local cobre apenas a estação <code>A621</code> (21/11/2026 a 27/11/2026).</li>
              <li>Os dados censitários representam população residente potencialmente exposta, não casos clínicos.</li>
            </ul>
          </article>
        </div>

        <div className="source-footer">
          <strong>Referência das amostras locais:</strong> {sobre?.amostras?.data_referencia_geral || '2026-11-28'} |{' '}
          <strong>Arquivos indexados:</strong> {sobre?.amostras?.arquivos.length ?? 6}
        </div>
      </div>
    </section>
  );
}
