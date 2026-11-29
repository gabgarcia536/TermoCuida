import React from 'react';
import { BookOpen, CheckCircle2, ExternalLink } from 'lucide-react';

interface ReferenciaCientifica {
  titulo: string;
  instituicao: string;
  ano: string;
  descricao: string;
  link: string;
  tipo: string;
}

const REFERENCIAS_CIENTIFICAS: ReferenciaCientifica[] = [
  {
    titulo: 'Guia para a Elaboração de Planos de Contingência para Ondas de Calor e Saúde da População',
    instituicao: 'Ministério da Saúde do Brasil — Secretaria de Vigilância em Saúde e Ambiente (SVSA / DVSAT)',
    ano: '2024',
    descricao: 'Diretrizes oficiais brasileiras de resposta do SUS para proteção de grupos vulneráveis e vigilância ambiental em episódios de calor extremo.',
    link: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/o/ondas-de-calor',
    tipo: 'Diretriz Governamental / SUS',
  },
  {
    titulo: 'Heat and Health in the WHO European Region: updated guidance for action',
    instituicao: 'Organização Mundial da Saúde (OMS / WHO) & World Meteorological Organization (WMO)',
    ano: '2021',
    descricao: 'Guia global sobre impactos fisiopatológicos do estresse térmico na população idosa, sistemas de aviso precoce e protocolos de climatização.',
    link: 'https://www.who.int/publications/i/item/9789289055442',
    tipo: 'Diretriz Internacional (OMS/WMO)',
  },
  {
    titulo: 'Orientações Clínicas e Cuidados com Idosos em Períodos de Calor Extremo',
    instituicao: 'Sociedade Brasileira de Geriatria e Gerontologia (SBGG)',
    ano: '2023/2024',
    descricao: 'Recomendações geriátricas práticas sobre hipodipsia, ajuste de farmacoterapia crônica, vigilância de cuidadores e prevenção de insolação.',
    link: 'https://sbgg.org.br/',
    tipo: 'Sociedade Médica Especializada',
  },
  {
    titulo: 'Heat Stroke (Review Article)',
    instituicao: 'The New England Journal of Medicine (Bouchama, A. & Knochel, J. P.)',
    ano: 'NEJM, 346:1978-1988',
    descricao: 'Artigo seminal sobre fisiopatologia da insolação clássica versus por esforço, mecanismos de citotoxicidade térmica e manejo de resfriamento corporal.',
    link: 'https://doi.org/10.1056/NEJMra011089',
    tipo: 'Publicação Científica Indexada (NEJM)',
  },
  {
    titulo: 'Protocolos de Intervenção para o SAMU 192 — Atendimento Pré-Hospitalar Móvel',
    instituicao: 'Ministério da Saúde do Brasil — Portaria GM/MS nº 2.048/2002',
    ano: 'Edição Atualizada',
    descricao: 'Protocolo nacional de atendimento pré-hospitalar móvel para hipertermia maligna, insolação, síncope e choque em pacientes geriátricos.',
    link: 'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2002/prt2048_05_11_2002.html',
    tipo: 'Protocolo Clínico Regulamentado',
  },
  {
    titulo: 'Heat Stress in Older Adults: Prevention and Management Strategies',
    instituicao: 'Centers for Disease Control and Prevention (CDC / NIOSH)',
    ano: '2023',
    descricao: 'Evidências sobre declínio na resposta autonômica ao calor, riscos de hipertermia domiciliar em idosos isolados e estratégias de monitoramento comunitário.',
    link: 'https://www.cdc.gov/extreme-heat/prevention/older-adults.html',
    tipo: 'Agência de Saúde Pública (CDC)',
  },
];

export const BibliographicReferences: React.FC = () => (
  {/* Seção Estruturada de Referências Científicas e Normativas Oficiais */}
  <div className="dash-card">
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
      <BookOpen className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Base Bibliográfica e Referências Normativas Oficiais
      </h3>
    </div>
    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
      Referências e fontes de consulta utilizadas na seção de cuidados e prevenção do TermoCuida:
    </p>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {REFERENCIAS_CIENTIFICAS.map((ref, idx) => (
        <div
          key={idx}
          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
              <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {ref.tipo}
              </span>
              <span>{ref.ano}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug mt-1.5">
              {ref.titulo}
            </h4>
            <p className="text-xs text-teal-700 dark:text-emerald-400 font-medium mt-0.5">
              {ref.instituicao}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              {ref.descricao}
            </p>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800">
            <a
              href={ref.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-emerald-400 hover:underline"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Acessar fonte</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      ))}
    </div>
  </div>
);
