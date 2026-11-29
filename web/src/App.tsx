import { useEffect, useState } from 'react';
import { AboutData } from './components/AboutData';
import { AnnualHistory } from './components/AnnualHistory';
import { CaregiverChecklist } from './components/CaregiverChecklist';
import { ElderlyPopulation } from './components/ElderlyPopulation';
import { MonitoringPanel } from './components/MonitoringPanel';
import { MunicipalitySelector } from './components/MunicipalitySelector';
import { PreventionGuide } from './components/PreventionGuide';
import { getEstados, getMunicipios, getPainelMunicipio, getSobreDados } from './services/apiClient';
import type { Estado, Municipio, PainelResponse, SobreResponse } from './types/api';

type AbaId = 'municipio' | 'painel' | 'idosos' | 'cuidados' | 'cuidador' | 'historico' | 'sobre';

const ABAS: Array<{ id: AbaId; label: string }> = [
  { id: 'municipio', label: '1. Município' },
  { id: 'painel', label: '2. Monitoramento' },
  { id: 'idosos', label: '3. População idosa' },
  { id: 'cuidados', label: '4. Cuidados' },
  { id: 'cuidador', label: '5. Modo cuidador' },
  { id: 'historico', label: '6. Histórico anual' },
  { id: 'sobre', label: '7. Sobre os dados' },
];

export function App() {
  const [abaAtiva, setAbaAtiva] = useState<AbaId>('municipio');
  const [estados, setEstados] = useState<Estado[]>([]);
  const [ufSelecionada, setUfSelecionada] = useState('RJ');
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [fonteLista, setFonteLista] = useState('IBGE Localidades');
  const [dataRefLista, setDataRefLista] = useState('2026-11-28');
  const [avisoOfflineLista, setAvisoOfflineLista] = useState<string | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [erroLista, setErroLista] = useState<string | null>(null);

  const [codigoSelecionado, setCodigoSelecionado] = useState<number>(3304557);
  const [estacaoOverride, setEstacaoOverride] = useState<string | undefined>(undefined);
  const [painel, setPainel] = useState<PainelResponse | null>(null);
  const [carregandoPainel, setCarregandoPainel] = useState(false);
  const [erroPainel, setErroPainel] = useState<string | null>(null);

  const [sobre, setSobre] = useState<SobreResponse | null>(null);
  const [carregandoSobre, setCarregandoSobre] = useState(false);

  useEffect(() => {
    let ativo = true;
    getEstados()
      .then((res) => {
        if (ativo && res.estados.length > 0) {
          setEstados(res.estados);
        }
      })
      .catch(() => {
        if (ativo) {
          setEstados([{ id: 33, sigla: 'RJ', nome: 'Rio de Janeiro' }]);
        }
      });

    setCarregandoSobre(true);
    getSobreDados()
      .then((res) => {
        if (ativo) setSobre(res);
      })
      .catch(() => undefined)
      .finally(() => {
        if (ativo) setCarregandoSobre(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    setCarregandoLista(true);
    setErroLista(null);

    getMunicipios(ufSelecionada)
      .then((res) => {
        if (!ativo) return;
        if (!res.ok) {
          setErroLista(res.erro || 'Não foi possível carregar os municípios desta UF.');
          setMunicipios([]);
          return;
        }
        setMunicipios(res.municipios);
        setFonteLista(res.fonte);
        setDataRefLista(res.data_referencia);
        setAvisoOfflineLista(res.aviso_offline);

        if (res.municipios.length > 0) {
          const jaExiste = res.municipios.some((m) => m.codigo_ibge === codigoSelecionado);
          if (!jaExiste) {
            setCodigoSelecionado(res.municipios[0].codigo_ibge);
            setEstacaoOverride(undefined);
          }
        }
      })
      .catch((err: Error) => {
        if (ativo) {
          setErroLista(err.message || 'Erro ao carregar municípios.');
          setMunicipios([]);
        }
      })
      .finally(() => {
        if (ativo) setCarregandoLista(false);
      });

    return () => {
      ativo = false;
    };
  }, [ufSelecionada]);

  useEffect(() => {
    if (!codigoSelecionado) return;
    let ativo = true;
    setCarregandoPainel(true);
    setErroPainel(null);

    getPainelMunicipio(codigoSelecionado, estacaoOverride)
      .then((res) => {
        if (ativo) setPainel(res);
      })
      .catch((err: Error) => {
        if (ativo) setErroPainel(err.message || 'Falha ao consultar dados do município.');
      })
      .finally(() => {
        if (ativo) setCarregandoPainel(false);
      });

    return () => {
      ativo = false;
    };
  }, [codigoSelecionado, estacaoOverride]);

  const handleSelectMunicipio = (codigoIbge: number) => {
    setCodigoSelecionado(codigoIbge);
    setEstacaoOverride(undefined);
  };

  return (
    <>
      <a href="#conteudo-principal" className="skip-link">
        Ir para o conteúdo principal
      </a>

      <header className="app-header">
        <div className="header-inner">
          <div className="brand-row">
            <div>
              <h1 className="brand-title">TermoCuida</h1>
              <p className="brand-subtitle">
                Vigilância de calor extremo e estimativa da população idosa exposta (INMET + IBGE)
              </p>
            </div>
            {painel?.municipio && (
              <div className="active-place-pill" aria-label="Município ativo">
                {painel.municipio.nome} ({painel.municipio.uf})
                {painel.estacao ? ` • Estação ${painel.estacao.codigo_estacao}` : ''}
              </div>
            )}
          </div>

          <nav aria-label="Telas do sistema">
            <div className="nav-tabs" role="tablist">
              {ABAS.map((aba) => (
                <button
                  key={aba.id}
                  type="button"
                  role="tab"
                  aria-selected={abaAtiva === aba.id}
                  className="nav-tab"
                  onClick={() => setAbaAtiva(aba.id)}
                >
                  {aba.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main id="conteudo-principal" className="main-container">
        {erroPainel && (
          <div className="banner banner-vermelho" role="alert">
            <span>{erroPainel}</span>
          </div>
        )}

        {abaAtiva === 'municipio' && (
          <MunicipalitySelector
            estados={estados}
            ufSelecionada={ufSelecionada}
            onChangeUf={setUfSelecionada}
            municipios={municipios}
            municipioAtual={painel?.municipio ?? null}
            estacaoAtual={painel?.estacao ?? null}
            estacaoAutomatica={painel?.estacao_automatica ?? null}
            estacoesProximas={painel?.estacoes_proximas ?? []}
            onSelectMunicipio={handleSelectMunicipio}
            onSelectEstacaoProxima={(cod) => setEstacaoOverride(cod)}
            carregandoLista={carregandoLista}
            erroLista={erroLista}
            fonteLista={fonteLista}
            dataReferenciaLista={dataRefLista}
            avisoOfflineLista={avisoOfflineLista}
          />
        )}

        {abaAtiva === 'painel' && (
          <MonitoringPanel
            municipio={painel?.municipio ?? null}
            estacao={painel?.estacao ?? null}
            temperaturas={painel?.temperaturas ?? null}
            estacoesProximas={painel?.estacoes_proximas ?? []}
            onSelectEstacaoProxima={(cod) => setEstacaoOverride(cod)}
            carregando={carregandoPainel}
          />
        )}

        {abaAtiva === 'idosos' && (
          <ElderlyPopulation
            municipio={painel?.municipio ?? null}
            populacao={painel?.populacao ?? null}
            carregando={carregandoPainel}
          />
        )}

        {abaAtiva === 'cuidados' && <PreventionGuide />}

        {abaAtiva === 'cuidador' && <CaregiverChecklist />}

        {abaAtiva === 'historico' && (
          <AnnualHistory
            municipio={painel?.municipio ?? null}
            estacao={painel?.estacao ?? null}
            historico={painel?.historico_anual ?? null}
            carregando={carregandoPainel}
          />
        )}

        {abaAtiva === 'sobre' && <AboutData sobre={sobre} carregando={carregandoSobre} />}
      </main>

      <footer className="fixed-emergency-footer">
        Informativo. Não substitui atendimento de saúde. Emergência: SAMU 192.
      </footer>
    </>
  );
}
export default App;
