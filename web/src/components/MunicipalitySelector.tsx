import { useMemo, useState } from 'react';
import type { Estacao, Estado, Municipio } from '../types/api';

interface MunicipalitySelectorProps {
  estados: Estado[];
  ufSelecionada: string;
  onChangeUf: (uf: string) => void;
  municipios: Municipio[];
  municipioAtual: Municipio | null;
  estacaoAtual: Estacao | null;
  estacaoAutomatica: Estacao | null;
  estacoesProximas: Estacao[];
  onSelectMunicipio: (codigoIbge: number) => void;
  onSelectEstacaoProxima: (codigoEstacao: string) => void;
  carregandoLista: boolean;
  erroLista: string | null;
  fonteLista: string;
  dataReferenciaLista: string;
  avisoOfflineLista: string | null;
}

export function MunicipalitySelector({
  estados,
  ufSelecionada,
  onChangeUf,
  municipios,
  municipioAtual,
  estacaoAtual,
  estacaoAutomatica,
  estacoesProximas,
  onSelectMunicipio,
  onSelectEstacaoProxima,
  carregandoLista,
  erroLista,
  fonteLista,
  dataReferenciaLista,
  avisoOfflineLista,
}: MunicipalitySelectorProps) {
  const [busca, setBusca] = useState('');

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return municipios;
    return municipios.filter((m) => m.nome.toLowerCase().includes(termo));
  }, [busca, municipios]);

  return (
    <section aria-labelledby="titulo-tela-1">
      {avisoOfflineLista && (
        <div className="banner banner-offline" role="status">
          <strong>Modo offline:</strong>
          <span>{avisoOfflineLista}</span>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h2 id="titulo-tela-1" className="card-title">
            1. Escolha do município
          </h2>
          <p className="muted">
            Selecione o estado e pesquise o município para identificar automaticamente a estação meteorológica operante mais próxima.
          </p>

          <div className="field-group">
            <label htmlFor="select-uf" className="field-label">
              Estado (UF)
            </label>
            <select
              id="select-uf"
              className="field-select"
              value={ufSelecionada}
              onChange={(e) => {
                setBusca('');
                onChangeUf(e.target.value);
              }}
            >
              {estados.map((uf) => (
                <option key={uf.id} value={uf.sigla}>
                  {uf.nome} ({uf.sigla})
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="input-busca-municipio" className="field-label">
              Buscar município por nome
            </label>
            <input
              id="input-busca-municipio"
              type="search"
              className="field-input"
              placeholder="Ex.: Rio de Janeiro, Nilópolis, Cabo Frio..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          {carregandoLista && <p aria-busy="true">Carregando municípios...</p>}
          {erroLista && (
            <div className="banner banner-vermelho" role="alert">
              <span>{erroLista}</span>
            </div>
          )}

          {!carregandoLista && !erroLista && (
            <>
              <p className="muted" style={{ marginBottom: '0.35rem' }}>
                Exibindo {filtrados.length} de {municipios.length} municípios:
              </p>
              <ul className="municipio-list" aria-label="Lista de municípios">
                {filtrados.map((m) => {
                  const selecionado = municipioAtual?.codigo_ibge === m.codigo_ibge;
                  return (
                    <li key={m.codigo_ibge}>
                      <button
                        type="button"
                        className="municipio-item-btn"
                        aria-pressed={selecionado}
                        onClick={() => onSelectMunicipio(m.codigo_ibge)}
                      >
                        <span>
                          {m.nome} ({m.uf})
                        </span>
                        <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>IBGE {m.codigo_ibge}</span>
                      </button>
                    </li>
                  );
                })}
                {filtrados.length === 0 && (
                  <li style={{ padding: '0.75rem' }} className="muted">
                    Nenhum município encontrado para "{busca}".
                  </li>
                )}
              </ul>
            </>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Estação meteorológica associada</h3>
          {!municipioAtual || !estacaoAtual ? (
            <p className="muted">Selecione um município para visualizar a estação operante mais próxima.</p>
          ) : (
            <div>
              <div className="metric-box" style={{ marginBottom: '0.85rem' }}>
                <p className="metric-label">Município selecionado</p>
                <p className="metric-value" style={{ fontSize: '1.25rem' }}>
                  {municipioAtual.nome} — {municipioAtual.uf}
                </p>
                <p className="muted" style={{ margin: '0.25rem 0 0' }}>
                  Código IBGE: {municipioAtual.codigo_ibge} | Centroide:{' '}
                  {municipioAtual.latitude != null && municipioAtual.longitude != null
                    ? `${municipioAtual.latitude.toFixed(4)}, ${municipioAtual.longitude.toFixed(4)}`
                    : 'Indisponível'}
                </p>
              </div>

              <div className="metric-box">
                <p className="metric-label">
                  {estacaoAutomatica?.codigo_estacao === estacaoAtual.codigo_estacao
                    ? 'Estação operante mais próxima (Haversine)'
                    : 'Estação selecionada para consulta'}
                </p>
                <p className="metric-value" style={{ fontSize: '1.2rem' }}>
                  {estacaoAtual.codigo_estacao} — {estacaoAtual.nome}
                </p>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.93rem' }}>
                  <strong>Distância:</strong> {estacaoAtual.distancia_km.toFixed(2)} km |{' '}
                  <strong>Situação:</strong> {estacaoAtual.situacao || '—'} |{' '}
                  <strong>Entidade:</strong> {estacaoAtual.entidade || 'INMET'}
                </p>
              </div>

              {estacoesProximas.length > 1 && (
                <div style={{ marginTop: '0.9rem' }}>
                  <p className="field-label" style={{ marginBottom: '0.25rem' }}>
                    Outras estações operantes próximas (alternar se desejar):
                  </p>
                  <div className="station-option-row">
                    {estacoesProximas.map((st) => (
                      <button
                        key={st.codigo_estacao}
                        type="button"
                        className={`btn ${st.codigo_estacao === estacaoAtual.codigo_estacao ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => onSelectEstacaoProxima(st.codigo_estacao)}
                      >
                        {st.codigo_estacao} ({st.distancia_km.toFixed(1)} km)
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="source-footer">
        <strong>Fonte:</strong> {fonteLista} | <strong>Data de referência:</strong> {dataReferenciaLista}
      </div>
    </section>
  );
}
