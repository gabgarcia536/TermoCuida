import React from 'react';
import {
  Droplets,
  Wind,
  Pill,
  Activity,
  AlertTriangle,
  PhoneCall,
  ShieldAlert,
  BookOpen,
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
  { id: "hidratacao", titulo: "1. Beber água ao longo do dia", subtitulo: "Pessoas idosas podem sentir menos sede.", icon: <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400" />, corBorder: "border-l-sky-500", itens: ["Ofereça água regularmente, mesmo sem sede.","Respeite a quantidade de líquidos orientada pela equipe de saúde, principalmente se houver restrição hídrica.","Evite bebidas alcoólicas e excesso de cafeína."], notaCientifica: "Ministério da Saúde — Nota Técnica nº 38/2023 e Ondas de calor." },
  { id: "ambiente", titulo: "2. Manter o ambiente fresco", subtitulo: "Proteja a pessoa idosa do calor e do sol.", icon: <Wind className="w-5 h-5 text-teal-600 dark:text-emerald-400" />, corBorder: "border-l-teal-500", itens: ["Abra janelas quando o ar externo estiver mais fresco e use cortinas para bloquear o sol.","Prefira locais frescos e ventilados; não dependa apenas de ventiladores em calor intenso.","Use roupas leves e claras. Evite esforço e sol nos horários mais quentes.","Banhos frescos e panos úmidos podem ajudar no conforto."], notaCientifica: "Ministério da Saúde — Ondas de calor; OMS — 2021." },
  { id: "medicamentos", titulo: "3. Cuidar dos medicamentos", subtitulo: "Alguns medicamentos podem aumentar a sensibilidade ao calor.", icon: <Pill className="w-5 h-5 text-amber-600 dark:text-amber-400" />, corBorder: "border-l-amber-500", itens: ["Converse com a equipe de saúde sobre os medicamentos usados e os cuidados nos dias quentes.","Nunca suspenda ou altere doses por conta própria.","Armazene os medicamentos conforme a bula e a orientação do farmacêutico, longe de calor excessivo."], notaCientifica: "CDC — Heat and Medications; Ministério da Saúde — Insolação." },
  { id: "desidratacao", titulo: "4. Reconhecer sinais de desidratação", subtitulo: "Observe mudanças no bem-estar e na urina.", icon: <Activity className="w-5 h-5 text-orange-600 dark:text-orange-400" />, corBorder: "border-l-orange-500", itens: ["Boca seca, sede, urina escura ou em menor quantidade.","Tontura, dor de cabeça, fraqueza ou cãibras.","Se os sintomas persistirem ou piorarem, procure atendimento de saúde. Confusão ou desmaio exigem socorro imediato."], notaCientifica: "Ministério da Saúde — Nota Técnica nº 38/2023 e Ondas de calor." },
  { id: "insolacao", titulo: "5. Reconhecer sinais de insolação", subtitulo: "A insolação é uma emergência médica.", icon: <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />, corBorder: "border-l-rose-500", itens: ["Pele muito quente, com ou sem suor.","Confusão, desorientação, desmaio ou convulsões.","Temperatura corporal elevada, náuseas ou vômitos.","Não espere medir 40 °C ou a pessoa parar de suar para buscar socorro."], notaCientifica: "Ministério da Saúde — Insolação; Bouchama e Knochel (2002)." },
  { id: "conduta", titulo: "6. O que fazer em uma emergência", subtitulo: "Ligue para o SAMU 192 e siga as orientações do atendente.", icon: <PhoneCall className="w-5 h-5 text-purple-600 dark:text-purple-400" />, corBorder: "border-l-purple-500", itens: ["Em caso de suspeita de insolação, ligue imediatamente para o SAMU 192.","Leve a pessoa para um local fresco, retire o excesso de roupas e inicie o resfriamento com água fresca ou panos úmidos.","Não ofereça líquidos, alimentos ou medicamentos pela boca se a pessoa estiver confusa, sonolenta ou inconsciente.","Observe a respiração e siga as instruções do SAMU. Não deixe a pessoa sozinha."], notaCientifica: "Ministério da Saúde — Insolação; Nota Técnica nº 38/2023." },
];

export const PreventionGuide: React.FC<{ onOpenReferences: () => void }> = ({ onOpenReferences }) => {
  return (
    <div className="space-y-6">
      {/* Banner de Emergência em Destaque no Topo */}
      <div className="p-5 rounded-xl bg-red-800 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm flex-shrink-0">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-200">
              Atenção: emergência
            </span>
            <h3 className="text-xl font-black tracking-tight">
              Suspeita de insolação, confusão ou desmaio
            </h3>
            <p className="text-sm text-red-100 mt-0.5">
              Não espere medir a temperatura para pedir ajuda.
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
          <strong className="font-bold">Por que cuidar?</strong> O envelhecimento pode reduzir a sensação de sede e a capacidade de lidar com o calor. Estas orientações são informativas e não substituem a avaliação de profissionais de saúde.</div>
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

      <div className="dash-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-teal-600 dark:text-emerald-400 flex-shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300">Fonte: Ministério da Saúde, OMS e CDC. Revisão bibliográfica: 29/11/2026. Consulte as referências completas na aba 7.</p>
        </div>
        <button type="button" onClick={onOpenReferences} className="px-4 py-2 rounded-lg border border-teal-600 text-teal-700 dark:text-emerald-400 font-semibold text-sm hover:underline flex-shrink-0">Ver referências</button>
      </div>
    </div>
  );
};
