import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  Radio,
  CheckCircle2,
  Navigation,
  ExternalLink,
  ShieldAlert,
  HelpCircle,
  Building2,
  Activity
} from 'lucide-react';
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

export const MunicipalitySelector: React.FC<MunicipalitySelectorProps> = ({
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
}) => {
  const [busca, setBusca] = useState('');

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return municipios;
    return municipios.filter((m) => m.nome.toLowerCase().includes(termo));
  }, [busca, municipios]);

  return (
    <div className="space-y-6">
      {/* Banner de Boas-Vindas Institucional */}
      <div className="dash-card bg-gradient-to-r from-teal-900 to-slate-900 text-white border-teal-700/50 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-800/80 border border-teal-600/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" /> Vigilância em Saúde Climática
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Monitoramento de Calor Extremo & População Idosa
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Integração oficial de dados meteorológicos do <strong>INMET</strong> e demográficos do <strong>IBGE (Censo 2022)</strong> para estimativa de risco climático e orientações preventivas para cuidadores e instituições.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl border border-slate-700/60">
            <Activity className="w-8 h-8 text-emerald-400 flex-shrink-0 animate-pulse" />
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Status do Sistema</p>
              <p className="text-sm font-semibold text-emerald-400">Operando com Amostras & APIs Oficiais</p>
            </div>
          </div>
        </div>
      </div>

      {avisoOfflineLista && (
        <div className="alert-callout offline" role="status">
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Modo Offline Ativo:</strong> {avisoOfflineLista}
          </div>
        </div>
      )}

      {/* Grid Principal: Seletor e Estação Vinculada */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Painel Esquerdo: Seleção do Município */}
        <div className="lg:col-span-5 dash-card flex flex-col justify-between">
          <div>
            <div className="card-header-flex">
              <div>
                <h3 className="card-title-lg">
                  <MapPin className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
                  1. Localidade de Vigilância
                </h3>
                <p className="card-subtitle">Filtre por estado e busque a cidade desejada</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="select-uf" className="input-label">
                  Unidade Federativa (UF)
                </label>
                <select
                  id="select-uf"
                  className="modern-select"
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

              <div>
                <label htmlFor="input-busca-municipio" className="input-label">
                  Buscar Município
                </label>
                <div className="relative">
                  <input
                    id="input-busca-municipio"
                    type="search"
                    className="modern-input pl-10"
                    placeholder="Digite o nome da cidade..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {carregandoLista && (
                <div className="space-y-2 py-4">
                  <div className="h-8 skeleton" />
                  <div className="h-8 skeleton" />
                  <div className="h-8 skeleton" />
                </div>
              )}

              {erroLista && (
                <div className="alert-callout vermelho" role="alert">
                  <span>{erroLista}</span>
                </div>
              )}

              {!carregandoLista && !erroLista && (
                <div>
                  <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">
                    <span>{filtrados.length} municípios encontrados</span>
                    {busca && <span>Filtrado por: "{busca}"</span>}
                  </div>

                  <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900 shadow-inner">
                    {filtrados.map((m) => {
                      const ativo = municipioAtual?.codigo_ibge === m.codigo_ibge;
                      return (
                        <button
                          key={m.codigo_ibge}
                          type="button"
                          className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between transition-colors ${
                            ativo
                              ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-emerald-300 font-bold border-l-4 border-teal-600 dark:border-emerald-400'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                          onClick={() => onSelectMunicipio(m.codigo_ibge)}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Building2 className={`w-4 h-4 ${ativo ? 'text-teal-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                            {m.nome}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 ml-2">
                            IBGE {m.codigo_ibge}
                          </span>
                        </button>
                      );
                    })}
                    {filtrados.length === 0 && (
                      <div className="p-4 text-center text-sm text-slate-500">
                        Nenhum município localizado com o termo digitado.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>Fonte: {fonteLista}</span>
            <span>Ref: {dataReferenciaLista}</span>
          </div>
        </div>

        {/* Painel Direito: Georreferenciamento e Estação Meteorológica */}
        <div className="lg:col-span-7 dash-card flex flex-col justify-between">
          <div>
            <div className="card-header-flex">
              <div>
                <h3 className="card-title-lg">
                  <Radio className="w-5 h-5 text-teal-600 dark:text-emerald-400 animate-pulse" />
                  Estação Meteorológica (INMET)
                </h3>
                <p className="card-subtitle">
                  Estações mais próximas e alternativa do acervo estadual
                </p>
              </div>
            </div>

            {!municipioAtual || !estacaoAtual ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Navigation className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 animate-bounce" />
                <p>Selecione um município para identificar a estação meteorológica oficial mais próxima.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Destaque do Município e Coordenadas */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">{municipioAtual.codigo_ibge === 5101837 ? 'Ponto municipal (Prefeitura)' : 'Centroide municipal (IBGE)'}</span>
                      <h4 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        {municipioAtual.nome} — {municipioAtual.uf}
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </h4>
                    </div>
                    <div className="text-right text-xs font-mono text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700">
                      Lat: {municipioAtual.latitude?.toFixed(4) ?? 'N/D'} | Long: {municipioAtual.longitude?.toFixed(4) ?? 'N/D'}
                    </div>
                  </div>
                </div>

                {/* Estação Selecionada em Destaque */}
                <div className="p-5 rounded-xl border-2 border-teal-500/30 bg-teal-50/50 dark:bg-teal-950/20 relative overflow-hidden">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 mb-2">
                        <Navigation className="w-3 h-3" />
                        {estacaoAutomatica?.codigo_estacao === estacaoAtual.codigo_estacao
                          ? 'Estação de referência'
                          : 'Estação alternativa'}
                      </div>
                      <h4 className="text-xl font-extrabold text-teal-950 dark:text-emerald-300 tracking-tight">
                        {estacaoAtual.codigo_estacao} — {estacaoAtual.nome} ({estacaoAtual.uf})
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                        Rede: <strong>{estacaoAtual.entidade || 'INMET'}</strong> • Tipo: <strong>{estacaoAtual.tipo || 'Automática'}</strong>
                      </p>
                    </div>

                    <div className="text-right bg-white dark:bg-slate-900 px-4 py-3 rounded-lg shadow-sm border border-teal-200 dark:border-teal-800">
                      <div className="text-xs text-slate-400 uppercase font-bold">Distância Geodésica</div>
                      <div className="text-2xl font-black text-teal-700 dark:text-emerald-400">
                        {estacaoAtual.distancia_km.toFixed(1)} <span className="text-sm font-semibold">km</span>
                      </div>
                      <div className="text-[11px] text-slate-700 dark:text-slate-200 font-bold mt-0.5 flex items-center justify-end gap-1">
                        <span aria-hidden="true" className={estacaoAtual.situacao === 'Operante' ? 'w-2 h-2 rounded-full bg-emerald-500' : 'w-2 h-2 rounded-full bg-amber-500'} />
                        {estacaoAtual.situacao || 'Situação não informada'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Alternância Entre Estações Vizinhas */}
                {estacoesProximas.length > 1 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Estações disponíveis
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {estacoesProximas.map((st) => {
                        const selecionada = st.codigo_estacao === estacaoAtual.codigo_estacao;
                        return (
                          <button
                            key={st.codigo_estacao}
                            type="button"
                            className={`p-3 rounded-lg text-left text-xs flex items-center justify-between border transition-all ${
                              selecionada
                                ? 'bg-teal-700 text-white border-teal-800 font-bold shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-500'
                            }`}
                            onClick={() => onSelectEstacaoProxima(st.codigo_estacao)}
                          >
                            <span className="truncate mr-2">
                              {st.codigo_estacao} — {st.nome} ({st.uf})
                            </span>
                            <span className="font-mono flex-shrink-0">
                              {st.distancia_km.toFixed(1)} km
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>Cálculo: Fórmula de Haversine (raio terrestre = 6.371 km)</span>
            <a
              href="https://tempo.inmet.gov.br/TabelaEstacoes/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-teal-600 dark:text-emerald-400 hover:underline"
            >
              Catálogo INMET <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
