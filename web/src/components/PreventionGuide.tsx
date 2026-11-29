import React from 'react';
import {
  Droplets,
  Wind,
  Pill,
  Activity,
  AlertTriangle,
  PhoneCall,
  ShieldAlert,
  ExternalLink,
  BookOpen,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface CardPrevencao {
  id: string;
  titulo: string;
  subtitulo: string;
  icon: React.ReactNode;
  corBorder: string;
  itens: string[];
  notaCientifica?: string;
}

const TOPICOS: CardPrevencao[] = [
  {
    id: 'hidratacao',
    titulo: '1. Hidratação Ativa e Fisiologia da Sede (Hipodipsia Senil)',
    subtitulo: 'A percepção hipotalâmica de sede diminui expressivamente no envelhecimento.',
    icon: <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
    corBorder: 'border-l-sky-500',
    itens: [
      'Oferecer água ativamente em pequenas porções (100 a 150 ml) a cada 60-90 minutos, mesmo sem queixa subjetiva de sede.',
      'Complementar com água de coco, frutas aquosas (melancia, melão, laranja) e caldos leves, auxiliando na reposição hidroeletrolítica.',
      'Evitar bebidas alcoólicas, energéticos e excesso de cafeína, pois possuem ação diurética que potencializa a perda volêmica renal.',
      'Atenção médica para restrição hídrica: Em idosos com insuficiência cardíaca descompensada ou doença renal crônica avançada, respeitar rigorosamente o volume máximo diário prescrito pelo médico assistente.',
    ],
    notaCientifica: 'Mecanismo: Diminuição da sensibilidade dos osmorreceptores do hipotálamo somada ao declínio da capacidade de concentração urinária renal pela senescência.',
  },
  {
    id: 'ambiente',
    titulo: '2. Climatização, Ventilação e Convecção Ambiental',
    subtitulo: 'Manter a circulação de ar sem recircular calor excessivo nos cômodos.',
    icon: <Wind className="w-5 h-5 text-teal-600 dark:text-emerald-400" />,
    corBorder: 'border-l-teal-500',
    itens: [
      'Promover ventilação cruzada abrindo janelas e portas no início da manhã e ao anoitecer, quando as temperaturas externas são mais amenas.',
      'Bloquear a incidência solar direta com persianas, toldos ou cortinas claras durante os períodos de insolação máxima.',
      'Uso seguro de ventiladores: Quando a temperatura ambiente ultrapassa 35°C, o ventilador apenas recircula ar quente seco e pode acelerar a desidratação (a não ser que associado à aspersão de névoa d’água ou toalhas úmidas no ambiente).',
      'Aplicar toalhas umedecidas em água fresca na fronte, nuca e pulsos ou realizar banhos mornos/frescos (evitar banho com água gelada repentina, para não deflagrar vasoconstrição periférica paradoxal).',
    ],
    notaCientifica: 'Mecanismo: Idosos possuem menor débito cardíaco e menor vasodilatação periférica reflexa para perda de calor por irradiação e convecção.',
  },
  {
    id: 'medicamentos',
    titulo: '3. Interações Farmacológicas e Fármacos de Risco no Calor',
    subtitulo: 'Medicamentos comuns de uso contínuo afetam diretamente a termorregulação.',
    icon: <Pill className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    corBorder: 'border-l-amber-500',
    itens: [
      'Diuréticos (furosemida, hidroclorotiazida, indapamida): Aumentam substancialmente o risco de desidratação grave, choque hipovolêmico e hiponatremia/hipocalemia.',
      'Anti-hipertensivos, betabloqueadores e vasodilatadores: Bloqueiam a resposta compensatória cardiovascular, favorecendo quedas de pressão arterial e síncopes (desmaios) por ortostase.',
      'Anticolinérgicos e neurolépticos/antipsicóticos: Inibem a secreção das glândulas sudoríparas (anidrose farmacológica) e alteram os centros termorreguladores hipotalâmicos.',
      'Armazenamento farmacológico: Proteger os frascos e caixas de medicamentos do calor excessivo (temperaturas acima de 30°C podem degradar princípios ativos como insulina e certos antibióticos). Nunca alterar doses sem orientação médica.',
    ],
    notaCientifica: 'Mecanismo: Fármacos de uso contínuo afetam os três eixos da dissipação térmica: sudorese, vasodilatação reflexa e homeostase de volume vascular.',
  },
  {
    id: 'desidratacao',
    titulo: '4. Sinais Precoces de Estresse Térmico e Exaustão',
    subtitulo: 'Identificar a descompensação sistêmica antes da evolução para falência multiorgânica.',
    icon: <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
    corBorder: 'border-l-orange-500',
    itens: [
      'Mucosas e boca ressecadas, lábios fissurados, redução de lágrimas e olhos encovados.',
      'Oligúria e concentração: Volume de urina muito reduzido, com aspecto denso e coloração âmbar escura de odor forte.',
      'Instabilidade postural e fraqueza: Tontura súbita ao ficar em pé, fraqueza motora incomum, queixas de câimbras e marcha instável com risco elevado de quedas.',
      'Pele com turgor reduzido (embora o sinal da prega cutânea no idoso deva ser avaliado com cautela no esterno ou fronte devido à perda natural de elastina senil).',
    ],
    notaCientifica: 'Mecanismo: Depleção rápida de fluido extracelular reduz a pré-carga cardíaca e a perfusão cerebral em artérias já enrijecidas.',
  },
  {
    id: 'insolacao',
    titulo: '5. Insolação (Heatstroke) — Emergência Médica Crítica',
    subtitulo: 'Falha dos mecanismos termorreguladores centrais com risco iminente de colapso vital.',
    icon: <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    corBorder: 'border-l-rose-500',
    itens: [
      'Hipertermia severa: Elevação descontrolada da temperatura interna (a pele se torna excessivamente quente ao toque).',
      'Pele quente: Pode se apresentar SECA ou com SUOR PROFUSO. A presença de sudorese NÃO descarta de forma alguma o diagnóstico de insolação!',
      'Encefalopatia e alteração do SNC: Confusão mental, desorientação têmporo-espacial, fala empastada/arrastada, sonolência profunda, delírio, agitação psicomotora, convulsões ou coma.',
      'Náuseas severas, vômitos, taquicardia marcante (coração acelerado), hipotensão grave e taquipneia (respiração ofegante rápida).',
    ],
    notaCientifica: 'Alerta Clínico Crucial: NUNCA aguarde uma leitura de termômetro de 40°C ou a parada total de suor para acionar socorro. A disfunção neurológica é o sinal cardeal precoce no idoso.',
  },
  {
    id: 'conduta',
    titulo: '6. Primeiros Socorros Imediatos e Acionamento do SAMU 192',
    subtitulo: 'Conduta sistematizada enquanto a equipe pré-hospitalar móvel está em trânsito.',
    icon: <PhoneCall className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    corBorder: 'border-l-purple-500',
    itens: [
      'Acionamento Imediato: Ligue para o SAMU 192 (ou dirija-se à UPA/Pronto-Socorro mais próximo) imediatamente ao notar alteração de consciência, sonolência anormal ou febre pós-calor.',
      'Resfriamento Físico: Mova a pessoa para ambiente fresco, à sombra ou climatizado. Desaperte ou retire roupas pesadas. Aplique compressas umedecidas em água fresca na cabeça, pescoço, axilas e virilhas (áreas de grandes vasos).',
      'Posicionamento de Segurança: Se houver vômito ou rebaixamento sensorial, posicione a pessoa em decúbito lateral para evitar aspiração pulmonar de secreções.',
      'Contraindicação Absoluta: NUNCA ofereça líquidos, alimentos ou medicamentos por via oral para pacientes sonolentos, torporosos ou desacordados (risco letal de broncoaspiração mecânica).',
    ],
    notaCientifica: 'Conformidade Técnica: Diretrizes de Suporte Básico de Vida da Portaria GM/MS nº 2.048/2002 e Protocolos de Intervenção para o SAMU 192.',
  },
];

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

export const PreventionGuide: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Banner de Emergência em Destaque no Topo */}
      <div className="p-5 rounded-xl bg-red-600 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm flex-shrink-0">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-200">
              Protocolo de Emergência Clínica Pré-Hospitalar
            </span>
            <h3 className="text-xl font-black tracking-tight">
              Sinais de Insolação, Confusão Mental ou Síncope
            </h3>
            <p className="text-sm text-red-100 mt-0.5">
              Não aguarde confirmação de termômetro. Acione imediatamente o serviço móvel de urgência.
            </p>
          </div>
        </div>

        <a
          href="tel:192"
          className="px-6 py-3 bg-white text-red-700 hover:bg-red-50 font-black text-lg rounded-xl shadow-lg inline-flex items-center gap-2 transition-transform hover:scale-105 flex-shrink-0"
        >
          <PhoneCall className="w-5 h-5" />
          LIGAR SAMU 192
        </a>
      </div>

      {/* Nota Metodológica de Fisiologia Geriátrica */}
      <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 flex items-start gap-3.5">
        <BookOpen className="w-5 h-5 text-teal-700 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-teal-950 dark:text-teal-200 leading-relaxed">
          <strong className="font-bold">Fundamentação em Fisiologia Geriátrica:</strong> As orientações abaixo consideram a vulnerabilidade termorreguladora natural do envelhecimento: redução da sensibilidade do centro da sede (hipodipsia), menor densidade funcional de glândulas sudoríparas écrinas, decréscimo do débito cardíaco com diminuição da vasodilatação cutânea reflexa e interferência de medicamentos de uso contínuo.
        </div>
      </div>

      {/* Grid com os 6 Módulos de Orientações Preventivas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TOPICOS.map((t) => (
          <div
            key={t.id}
            className={`dash-card border-l-4 ${t.corBorder} flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {t.icon}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    {t.titulo}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.subtitulo}
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {t.itens.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-emerald-400 mt-2 flex-shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {t.notaCientifica && (
              <div className="pt-3.5 mt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-teal-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="leading-snug">{t.notaCientifica}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Seção Estruturada de Referências Científicas e Normativas Oficiais */}
      <div className="dash-card">
        <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <BookOpen className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Base Bibliográfica e Referências Normativas Oficiais
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
          As condutas e protocolos preventivos do TermoCuida são sustentados exclusivamente em fontes de saúde pública, sociedades médicas especializadas e publicações científicas revisadas por pares:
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
                  <span>Acessar Documento Oficial</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
