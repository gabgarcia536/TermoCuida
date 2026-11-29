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
    "titulo": "Nota Técnica nº 38/2023-CACRIAD/COPID/CGACI/DGCI/SAPS/MS",
    "instituicao": "Ministério da Saúde",
    "ano": "2023",
    "descricao": "Atenção à saúde da criança e da pessoa idosa no período de ondas de calor.",
    "link": "https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2023/nota-tecnica-conjunta-onda-calor.pdf/view",
    "tipo": "Nota técnica"
  },
  {
    "titulo": "Ondas de calor",
    "instituicao": "Ministério da Saúde",
    "ano": "s.d.",
    "descricao": "Prevenção de agravos relacionados ao calor.",
    "link": "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/o/ondas-de-calor",
    "tipo": "Saúde pública"
  },
  {
    "titulo": "Insolação",
    "instituicao": "Ministério da Saúde",
    "ano": "s.d.",
    "descricao": "Sinais de alerta, prevenção e necessidade de atendimento imediato.",
    "link": "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/i/insolacao",
    "tipo": "Saúde pública"
  },
  {
    "titulo": "Heat and health in the WHO European Region: updated evidence for effective prevention",
    "instituicao": "OMS — Escritório Regional para a Europa",
    "ano": "2021",
    "descricao": "Evidências para prevenção dos efeitos do calor sobre a saúde.",
    "link": "https://www.who.int/europe/publications/i/item/9789289055406",
    "tipo": "Publicação técnica"
  },
  {
    "titulo": "Heat and Older Adults (Aged 65+)",
    "instituicao": "Centers for Disease Control and Prevention (CDC)",
    "ano": "2024",
    "descricao": "Orientações para idosos e cuidadores; o recorte de 65+ da fonte não altera a definição brasileira de 60+ usada no painel.",
    "link": "https://www.cdc.gov/extreme-heat/risk-factors/extreme-heat-and-older-adults-aged-65.html",
    "tipo": "Saúde pública"
  },
  {
    "titulo": "Heat and Medications – Guidance for Clinicians",
    "instituicao": "Centers for Disease Control and Prevention (CDC)",
    "ano": "2025",
    "descricao": "Interações entre medicamentos e calor; ajustes devem ser individualizados por profissionais.",
    "link": "https://www.cdc.gov/heat-health/hcp/clinical-guidance/heat-and-medications-guidance-for-clinicians.html",
    "tipo": "Orientação clínica"
  },
  {
    "titulo": "Heat stroke",
    "instituicao": "Bouchama, A.; Knochel, J. P. — N Engl J Med, 346(25), 1978–1988",
    "ano": "2002",
    "descricao": "Artigo de revisão. DOI: 10.1056/NEJMra011089; PMID: 12075060.",
    "link": "https://pubmed.ncbi.nlm.nih.gov/12075060/",
    "tipo": "Artigo científico"
  }
];

export const BibliographicReferences: React.FC = () => (
  <div className="dash-card">
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
      <BookOpen className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Base bibliográfica e fontes de saúde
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
              aria-label={`Acessar fonte: ${ref.titulo} (nova aba)`}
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
