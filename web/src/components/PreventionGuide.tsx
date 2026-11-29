import React from 'react';
import {
  Droplets,
  Wind,
  SunDim,
  Activity,
  AlertTriangle,
  PhoneCall,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';

interface CardPrevencao {
  id: string;
  titulo: string;
  subtitulo: string;
  icon: React.ReactNode;
  corBorder: string;
  itens: string[];
}

const TOPICOS: CardPrevencao[] = [
  {
    id: 'hidratacao',
    titulo: '1. Hidratação Ativa e Regular',
    subtitulo: 'A percepção fisiológica de sede diminui sensivelmente no envelhecimento.',
    icon: <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
    corBorder: 'border-l-sky-500',
    itens: [
      'Oferecer água fresca ativamente em pequenas porções ao longo de todo o dia, mesmo sem queixa de sede.',
      'Complementar com água de coco e sucos de frutas naturais com baixo teor de açúcar.',
      'Evitar café em excesso, refrigerantes e bebidas alcoólicas, que intensificam a desidratação renal.',
      'Atenção médica obrigatória: em idosos com insuficiência cardíaca ou renal, respeitar estritamente o limite hídrico prescrito pelo médico.',
    ],
  },
  {
    id: 'ambiente',
    titulo: '2. Ventilação e Climatização dos Ambientes',
    subtitulo: 'Evitar o acúmulo de ar quente parado em quartos e áreas de convivência.',
    icon: <Wind className="w-5 h-5 text-teal-600 dark:text-emerald-400" />,
    corBorder: 'border-l-teal-500',
    itens: [
      'Abrir janelas no início da manhã e no fim da tarde para circulação cruzada de ar fresco.',
      'Bloquear janelas com cortinas ou persianas nos horários de incidência solar direta.',
      'Usar ventiladores sem direcionar o fluxo de ar contínuo diretamente para o rosto ou corpo do idoso.',
      'Aliviar a sensação térmica com toalhas úmidas no pescoço ou banhos mornos/frescos.',
    ],
  },
  {
    id: 'exposicao',
    titulo: '3. Exposição ao Sol e Vestimenta Apropriada',
    subtitulo: 'A radiação térmica direta satura rapidamente a capacidade de transpiração do idoso.',
    icon: <SunDim className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    corBorder: 'border-l-amber-500',
    itens: [
      'Evitar saídas e caminhadas sob sol aberto entre 10h e 16h (horário de radiação ultravioleta e pico térmico).',
      'Vestir roupas folgadas, de tecidos naturais respiráveis (como 100% algodão) e de cores claras.',
      'Utilizar chapéus de aba larga, óculos de sol com proteção UV e protetor solar corporal.',
      'Proteger caixas de medicamentos: não guardá-los em locais aquecidos pela luz do sol.',
    ],
  },
  {
    id: 'desidratacao',
    titulo: '4. Sinais Clínicos de Desidratação',
    subtitulo: 'Identificar precocemente o déficit de líquidos antes do agravamento sistêmico.',
    icon: <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
    corBorder: 'border-l-orange-500',
    itens: [
      'Boca ressecada, saliva espessa, lábios rachados e olhos fundos com pouca lágrima.',
      'Redução drástica do volume urinário ou urina em tom âmbar escuro com odor forte.',
      'Tontura súbita ao levantar (hipotensão postural), fraqueza muscular, câimbras e letargia.',
      'Pele com perda de elasticidade (sinal da prega cutânea demorando a retornar).',
    ],
  },
  {
    id: 'insolacao',
    titulo: '5. Sinais de Alerta e Insolação (Emergência Médica)',
    subtitulo: 'Falha dos mecanismos termorreguladores com risco de colapso circulatório e neurológico.',
    icon: <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    corBorder: 'border-l-rose-500',
    itens: [
      'Elevação acentuada da temperatura corporal (sensação de febre alta ou calor intenso na pele).',
      'Pele quente e avermelhada, que pode estar SECA ou com SUOR PROFUSO (a presença de suor NÃO descarta insolação).',
      'Alteração do estado mental: confusão mental, desorientação, fala arrastada, sonolência excessiva, delírio ou síncope (desmaio).',
      'Náuseas intensas, vômitos, tontura grave, dor de cabeça latejante, fraqueza extrema e respiração rápida.',
    ],
  },
  {
    id: 'conduta',
    titulo: '6. Quando Acionar o Atendimento de Urgência',
    subtitulo: 'Critérios imediatos de encaminhamento e medidas de primeiros socorros.',
    icon: <PhoneCall className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    corBorder: 'border-l-purple-500',
    itens: [
      'Ao constatar confusão mental, desmaio, convulsão ou mal-estar grave em dias quentes: acione IMEDIATAMENTE o SAMU 192 ou busque a UPA mais próxima.',
      'NÃO espere o termômetro atingir 40°C nem aguarde a cessação do suor para procurar ajuda médica de urgência.',
      'Enquanto o socorro se desloca: mova o idoso para local fresco/sombreado, afrouxe roupas e aplique panos umedecidos frescos no corpo.',
      'NUNCA force a ingestão de líquidos em idosos sonolentos, confusos ou desmaiados (risco crítico de broncoaspiração fatal).',
    ],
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
              Protocolo de Urgência Clínica
            </span>
            <h3 className="text-xl font-black tracking-tight">
              Sinais de Insolação ou Rebaixamento de Consciência
            </h3>
            <p className="text-sm text-red-100 mt-0.5">
              Não hesite. Acione imediatamente o socorro especializado móvel.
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

            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Orientação Validada</span>
              <span className="font-semibold text-teal-700 dark:text-emerald-400">Ministério da Saúde</span>
            </div>
          </div>
        ))}
      </div>

      {/* Rodapé Institucional */}
      <div className="dash-card py-4 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
        <div>
          <strong>Fontes Oficiais:</strong> Ministério da Saúde (Vigilância em Saúde & Cuidados à Pessoa Idosa no Calor Extremo)
        </div>
        <a
          href="https://www.gov.br/saude/pt-br"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-teal-600 dark:text-emerald-400 hover:underline font-semibold"
        >
          Portal gov.br/saude <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
