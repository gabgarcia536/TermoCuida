import React from 'react';
import {
  FileText,
  Database,
  Sliders,
  LifeBuoy,
  Server,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { BibliographicReferences } from './BibliographicReferences';
import type { SobreResponse } from '../types/api';

interface AboutDataProps {
  sobre: SobreResponse | null;
  carregando: boolean;
}

export const AboutData: React.FC<AboutDataProps> = ({ sobre, carregando }) => {
  if (carregando) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-32 skeleton rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-44 skeleton rounded-xl" />
          <div className="h-44 skeleton rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="dash-card">
        <div className="card-header-flex pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
                Transparência & Metodologia
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              Sobre os Dados e Referências
            </h2>
            <p className="card-subtitle">
              Fontes oficiais, metodologia, Plano B, limitações e referências bibliográficas
            </p>
          </div>
        </div>

        {/* Seção 1: Fontes Oficiais Governamentais */}
        <div className="space-y-4 my-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-teal-600 dark:text-emerald-400" />
            Fontes de Dados Oficiais Integradas
          </h3>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm" aria-label="Tabela de fontes governamentais integradas">
                <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Órgão / Serviço</th>
                    <th className="px-4 py-3">Endpoint / URL Oficial</th>
                    <th className="px-4 py-3">Modo de Acesso</th>
                    <th className="px-4 py-3">Finalidade no TermoCuida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60 text-xs">
                  {(sobre?.fontes_oficiais || []).map((f) => (
                    <tr key={f.nome} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-bold text-slate-800 dark:text-white">
                        {f.nome}
                      </td>
                      <td className="px-4 py-3 font-mono text-teal-700 dark:text-emerald-400 break-all">
                        {f.url}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {f.acesso}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {f.nome.includes('Estações Automáticas') ? 'Catálogo de estações e situação operacional' : f.nome.includes('Normais') ? 'Normais de máxima mensal por estação convencional' : f.nome.includes('INMET')
                          ? 'Medições meteorológicas por estação e período'
                          : f.nome.includes('Malhas')
                          ? 'Centroides de latitude/longitude para georreferenciamento'
                          : f.nome.includes('Localidades') ? 'Lista de estados e municípios' : 'Censo 2022: soma de faixas de 60+ anos'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Seção 2: Grid com Detalhes Metodológicos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-teal-800 dark:text-emerald-400 flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              1. Metodologia de Georreferenciamento (Haversine)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              O sistema usa o centroide municipal do IBGE ou, em Boa Esperança do Norte, o ponto publicado pela prefeitura. A distância de Haversine é calculada entre o município e as estações de todo o Brasil. A estação mais próxima pode ficar em outro estado. O painel prioriza a estação operante mais próxima. Sem leituras na semana, procura as próximas estações operantes listadas. Quando precisa do histórico estadual, o painel identifica a estação da UF com histórico que foi usada e mostra a distância e as datas.
            </p>
            <div className="p-2.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-400">
              d = 2 · R · atan2(√a, √(1-a)), com R = 6.371 km
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-teal-800 dark:text-emerald-400 flex items-center gap-2">
              <Database className="w-4 h-4" />
              2. Regra de Alerta Configurável (config/alerta.json)
            </h4>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
              <p>
                Status atual no servidor: <strong>{sobre?.alerta_config?.validado ? 'Configurado para demonstração acadêmica' : 'Indisponível (Em Validação Acadêmica)'}</strong>.
              </p>
              <p>
                Parâmetros: <strong>{sobre?.alerta_config?.dias_consecutivos ?? 3} dias consecutivos</strong> com temperatura máxima igual ou superior a <strong>uma normal mensal acrescida de {sobre?.alerta_config?.acrescimo_normal_c ?? '—'} °C</strong>.
              </p>
              <p className="text-slate-500 italic">
                {sobre?.alerta_config?.observacao ||
                  'O INMET adota formalmente o critério de onda de calor com anomalia diária de pelo menos 5°C acima da média climatológica mensal por dias seguidos. Enquanto a regra acadêmica não tiver limiar absoluto oficial homologado, o sistema reporta Alerta Indisponível sem falsos positivos.'}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-teal-800 dark:text-emerald-400 flex items-center gap-2">
              <LifeBuoy className="w-4 h-4" />
              3. Funcionamento do Plano B (Modo Offline)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Caso uma API governamental apresente indisponibilidade temporária, bloqueio ou retorno vazio (como o endpoint <code>/estacao/...</code> do INMET que retorna HTTP 204 sem token), o backend aciona automaticamente a camada de contingência:
            </p>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pl-4 list-disc">
              <li>Tenta ler o CSV horário das observações do INMET republicado pela Agência Sertão e verifica o código da estação e as datas.</li>
              <li>Na falta de leituras recentes, consulta os dados históricos gravados no banco PostgreSQL (Supabase).</li>
              <li>Para a série de temperaturas, combina os registros do banco com as amostras reais na pasta <code>data/</code>.</li>
              <li>Exibe o banner explícito <code>"Dados de [data] (modo offline)."</code>.</li>
              <li><strong>Jamais substitui</strong> municípios sem dados locais por dados de outro município.</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-teal-800 dark:text-emerald-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              4. Limitações Técnicas Reconhecidas
            </h4>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 pl-4 list-disc leading-relaxed">
              <li>
                <strong>Acesso ao INMET:</strong> O catálogo de estações respondeu sem chave. A rota pública de medições retornou HTTP 204 nos testes; a rota autenticada não foi validada com uma chave ativa em <code>INMET_API_TOKEN</code> (sem token, a rota pública retorna HTTP 204).
              </li>
              <li>
                <strong>Cobertura nacional:</strong> Os 26 estados e o Distrito Federal têm séries guardadas. O acervo principal cobre parte de 2026. Em Roraima, o arquivo da A135 (Boa Vista) contém observações de 2024. Consulte as datas exibidas para cada estação.
              </li>
              <li>
                <strong>Natureza Demográfica:</strong> Os dados do Censo 2022 representam população residente potencialmente exposta, e não prontuário médico ou internações hospitalares ativas.
              </li>
            </ul>
          </div>
        </div>

        {/* Seção 3: Catálogo de Amostras Locais (data/amostra.json) */}
        {sobre?.amostras && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Amostras Reais Indexadas no Plano B (data/amostra.json):
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sobre.amostras.arquivos.map((arq) => (
                <div key={arq.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="font-bold font-mono text-teal-700 dark:text-emerald-400 block truncate">
                    {arq.arquivo}
                  </span>
                  <span className="text-slate-500 block mt-0.5 truncate">{arq.fonte}</span>
                  <span className="text-[10px] text-slate-400 block mt-1">Coleta: {arq.data_coleta}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">Fontes: INMET, IBGE e referências de saúde abaixo. Revisão da documentação: 29/11/2026. As datas de coleta das amostras constam acima.</p>
      <BibliographicReferences />
    </div>
  );
};
