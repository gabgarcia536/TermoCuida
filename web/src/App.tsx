import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Thermometer,
  Users,
  HeartHandshake,
  CheckSquare,
  History,
  FileText,
  Menu,
  X,
  Moon,
  Sun,
  Type,
  PhoneCall,
  ShieldCheck
} from 'lucide-react';

import { TermoCuidaLogo } from './components/TermoCuidaLogo';
import { MunicipalitySelector } from './components/MunicipalitySelector';
import { MonitoringPanel } from './components/MonitoringPanel';
import { ElderlyPopulation } from './components/ElderlyPopulation';
import { PreventionGuide } from './components/PreventionGuide';
import { CaregiverChecklist } from './components/CaregiverChecklist';
import { AnnualHistory } from './components/AnnualHistory';
import { AboutData } from './components/AboutData';

import { getEstados, getMunicipios, getPainelMunicipio, getSobreDados } from './services/apiClient';
import type { Estado, Municipio, PainelResponse, SobreResponse } from './types/api';

type AbaId = 'municipio' | 'painel' | 'idosos' | 'cuidados' | 'cuidador' | 'historico' | 'sobre';

interface NavItemDef {
  id: AbaId;
  label: string;
  badge?: string;
  icon: React.ReactNode;
}

const NAVEGACAO: NavItemDef[] = [
  { id: 'municipio', label: '1. Município', icon: <MapPin className="w-5 h-5 icon" /> },
  { id: 'painel', label: '2. Monitoramento', icon: <Thermometer className="w-5 h-5 icon" /> },
  { id: 'idosos', label: '3. População Idosa', icon: <Users className="w-5 h-5 icon" /> },
  { id: 'cuidados', label: '4. Cuidados & Prevenção', icon: <HeartHandshake className="w-5 h-5 icon" /> },
  { id: 'cuidador', label: '5. Modo Cuidador', icon: <CheckSquare className="w-5 h-5 icon" />, badge: 'Local' },
  { id: 'historico', label: '6. Histórico Anual', icon: <History className="w-5 h-5 icon" /> },
  { id: 'sobre', label: '7. Sobre os Dados e Referências', icon: <FileText className="w-5 h-5 icon" /> },
];

export const App: React.FC = () => {
  const [abaAtiva, setAbaAtiva] = useState<AbaId>('municipio');
  const [sidebarAberta, setSidebarAberta] = useState(false);
  const [sidebarRecolhida] = useState(false);

  // Estados de Acessibilidade e Tema
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('termocuida_theme') === 'dark';
  });
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');

  // Estados de Dados
  const [estados, setEstados] = useState<Estado[]>([]);
  const [ufSelecionada, setUfSelecionada] = useState('RJ');
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [fonteLista, setFonteLista] = useState('IBGE Localidades');
  const [dataRefLista, setDataRefLista] = useState('2026-11-28');
  const [avisoOfflineLista, setAvisoOfflineLista] = useState<string | null>(null);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [erroLista, setErroLista] = useState<string | null>(null);

  const [codigoSelecionado, setCodigoSelecionado] = useState<number>(3303203);
  const [estacaoOverride, setEstacaoOverride] = useState<string | undefined>(undefined);
  const [painel, setPainel] = useState<PainelResponse | null>(null);
  const [carregandoPainel, setCarregandoPainel] = useState(false);
  const [erroPainel, setErroPainel] = useState<string | null>(null);

  const [sobre, setSobre] = useState<SobreResponse | null>(null);
  const [carregandoSobre, setCarregandoSobre] = useState(false);
  const [erroSobre, setErroSobre] = useState(false);

  // Controle de Modo Escuro no DOM
  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark');
      localStorage.setItem('termocuida_theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('termocuida_theme', 'light');
    }
  }, [isDark]);

  // Controle de Escala de Fonte no DOM
  useEffect(() => {
    document.documentElement.classList.remove('font-large', 'font-xlarge');
    if (fontScale === 'large') document.documentElement.classList.add('font-large');
    if (fontScale === 'xlarge') document.documentElement.classList.add('font-xlarge');
  }, [fontScale]);

  // Carrega Estados e Dados Gerais Sobre
  useEffect(() => {
    let ativo = true;
    getEstados()
      .then((res) => {
        if (ativo && res.estados.length > 0) {
          setEstados(res.estados);
        }
      })
      .catch(() => {
        if (ativo) setErroLista('Não foi possível consultar os estados. Recarregue a página para tentar novamente.');
      });

    setCarregandoSobre(true);
    getSobreDados()
      .then((res) => {
        if (ativo) setSobre(res);
      })
      .catch(() => { if (ativo) setErroSobre(true); })
      .finally(() => {
        if (ativo) setCarregandoSobre(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  // Carrega Municípios quando a UF altera
  useEffect(() => {
    let ativo = true;
    setCarregandoLista(true);
    setErroLista(null);

    getMunicipios(ufSelecionada)
      .then((res) => {
        if (!ativo) return;
        if (!res.ok) {
          setErroLista(res.erro || 'Falha ao buscar municípios.');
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

  // Carrega Painel Consolidado do Município Selecionado
  useEffect(() => {
    if (!codigoSelecionado) return;
    let ativo = true;
    setCarregandoPainel(true);
    setErroPainel(null);
    setPainel(null);

    getPainelMunicipio(codigoSelecionado, estacaoOverride)
      .then((res) => {
        if (ativo) setPainel(res);
      })
      .catch((err: Error) => {
        if (ativo) setErroPainel(err.message || 'Falha ao carregar indicadores do município.');
      })
      .finally(() => {
        if (ativo) setCarregandoPainel(false);
      });

    return () => {
      ativo = false;
    };
  }, [codigoSelecionado, estacaoOverride]);

  useEffect(() => {
    if (!sidebarAberta) return;
    const fechar = (event: KeyboardEvent) => { if (event.key === 'Escape') setSidebarAberta(false); };
    window.addEventListener('keydown', fechar);
    return () => window.removeEventListener('keydown', fechar);
  }, [sidebarAberta]);

  const handleSelectMunicipio = (codigoIbge: number) => {
    setCodigoSelecionado(codigoIbge);
    setEstacaoOverride(undefined);
  };

  const alternarFonte = () => {
    setFontScale((prev) => {
      if (prev === 'normal') return 'large';
      if (prev === 'large') return 'xlarge';
      return 'normal';
    });
  };

  return (
    <div className="app-layout">
      {/* Skip Link Acessível WCAG */}
      <a href="#conteudo-principal" className="skip-link">
        Pular para o conteúdo principal
      </a>

      {/* Drawer Overlay para Telas Menores */}
      <div
        className={`mobile-overlay ${sidebarAberta ? 'active' : ''}`}
        onClick={() => setSidebarAberta(false)}
        aria-hidden="true"
      />

      {/* Sidebar de Navegação Moderna */}
      <aside
        className={`sidebar ${sidebarRecolhida ? 'collapsed' : ''} ${sidebarAberta ? 'mobile-open' : ''}`}
        aria-label="Navegação Principal do Sistema"
      >
        <div className="sidebar-header">
          {!sidebarRecolhida ? (
            <TermoCuidaLogo size={36} textClassName="text-white" />
          ) : (
            <TermoCuidaLogo size={36} showText={false} />
          )}
          <button
            type="button"
            className="min-[901px]:hidden text-slate-400 hover:text-white p-1"
            onClick={() => setSidebarAberta(false)}
            aria-label="Fechar menu lateral"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav id="menu-principal" className="sidebar-nav" aria-label="Seções do TermoCuida">
          {NAVEGACAO.map((item) => {
            const ativo = abaAtiva === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={ativo ? "page" : undefined}
                className={`nav-item ${ativo ? 'active' : ''}`}
                onClick={() => {
                  setAbaAtiva(item.id);
                  setSidebarAberta(false);
                }}
                title={item.label}
              >
                {item.icon}
                {!sidebarRecolhida && <span>{item.label}</span>}
                {!sidebarRecolhida && item.badge && (
                  <span className="nav-badge bg-teal-500/20 text-teal-300 border border-teal-500/40">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Rodapé da Sidebar */}
        <div className="sidebar-footer">
          {!sidebarRecolhida && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-slate-300">Vigilância em Saúde</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Dados oficiais INMET & IBGE Censo 2022
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Área Central de Conteúdo */}
      <div className="content-area">
        {/* Header Superior Fixo e Sofisticado */}
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="action-btn min-[901px]:hidden"
              onClick={() => setSidebarAberta(true)}
              aria-label="Abrir menu de navegação" aria-expanded={sidebarAberta} aria-controls="menu-principal"
            >
              <Menu className="w-5 h-5" />
            </button>

            {painel?.municipio && (
              <div className="current-status-chip">
                <span className="pulse-dot" />
                <span className="truncate max-w-[220px] sm:max-w-none">
                  {painel.municipio.nome} ({painel.municipio.uf})
                  {painel.estacao ? ` • Estação ${painel.estacao.codigo_estacao}` : ''}
                </span>
              </div>
            )}
          </div>

          <div className="header-right">
            {/* Botão de Ampliação de Texto (Acessibilidade) */}
            <button
              type="button"
              className="action-btn"
              onClick={alternarFonte}
              title={`Tamanho da fonte: ${fontScale} (Clique para ampliar/reduzir)`}
              aria-label="Ajustar tamanho da fonte para leitura confortável"
            >
              <Type className="w-4 h-4" />
            </button>

            {/* Alternância de Modo Claro / Escuro */}
            <button
              type="button"
              className="action-btn"
              onClick={() => setIsDark((prev) => !prev)}
              title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Painel Central das Telas */}
        <main id="conteudo-principal" className="dashboard-main" tabIndex={-1}>
          {erroPainel && (
            <div className="alert-callout vermelho" role="alert">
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
              estacaoAutomatica={painel?.estacao_automatica ?? null}
              onOpenDemo={() => { setUfSelecionada('RJ'); setCodigoSelecionado(3303203); setEstacaoOverride(undefined); }}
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

          {abaAtiva === 'cuidados' && <PreventionGuide onOpenReferences={() => { setAbaAtiva('sobre'); setSidebarAberta(false); }} />}

          {abaAtiva === 'cuidador' && <CaregiverChecklist />}

          {abaAtiva === 'historico' && (
            <AnnualHistory
              municipio={painel?.municipio ?? null}
              estacao={painel?.estacao ?? null}
              historico={painel?.historico_anual ?? null}
              carregando={carregandoPainel}
            />
          )}

          {abaAtiva === 'sobre' && <>{erroSobre && <p role="alert" className="alert-callout indisponivel">Não foi possível carregar os metadados do servidor. As referências de saúde continuam disponíveis abaixo.</p>}<AboutData sobre={sobre} carregando={carregandoSobre} /></>}
        </main>
      </div>

      {/* Rodapé Fixo Obrigatório: Emergência SAMU 192 */}
      <footer className="samu-footer" role="contentinfo">
        <span>Informativo. Não substitui atendimento de saúde.</span>
        <span className="samu-badge">
          <PhoneCall className="w-3.5 h-3.5" /> Emergência: SAMU 192
        </span>
      </footer>
    </div>
  );
};

export default App;
