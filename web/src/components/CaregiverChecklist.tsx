import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Calendar,
  CheckCircle2,
  Clock,
  Heart
} from 'lucide-react';

const STORAGE_KEY = 'termocuida_checklist_v1';

interface ItemChecklist {
  id: string;
  categoria: string;
  titulo: string;
  descricao: string;
}

const ITENS_DIARIOS: ItemChecklist[] = [
  {
    id: 'agua_manha',
    categoria: 'Hidratação',
    titulo: 'Oferta hídrica da manhã (8h às 12h)',
    descricao: 'Oferecer água regularmente, mesmo sem sede, respeitando a orientação individual da equipe de saúde.',
  },
  {
    id: 'ventilacao',
    categoria: 'Ambiente',
    titulo: 'Controle de ventilação e sombra',
    descricao: 'Ventilar quando o ar externo estiver mais fresco e fechar cortinas nas janelas onde bate sol.',
  },
  {
    id: 'vestuario',
    categoria: 'Conforto',
    titulo: 'Vestuário leve e transpirável',
    descricao: 'Verificar se o idoso está com roupas de algodão largas, leves e de cores claras.',
  },
  {
    id: 'evitar_sol',
    categoria: 'Proteção Solar',
    titulo: 'Evitar exposição ao sol nos horários mais quentes',
    descricao: 'Suspender passeios ou permanência ao ar livre nos horários de pico solar e radiação ultravioleta.',
  },
  {
    id: 'agua_tarde',
    categoria: 'Hidratação',
    titulo: 'Oferta hídrica da tarde (13h às 18h)',
    descricao: 'Oferecer água regularmente à tarde, respeitando eventuais restrições de líquidos.',
  },
  {
    id: 'sinais_alerta',
    categoria: 'Vigilância Clínica',
    titulo: 'Inspeção de sinais de desidratação',
    descricao: 'Checar coloração da urina, ressecamento labial, tontura e estado de consciência.',
  },
  {
    id: 'medicamentos',
    categoria: 'Segurança',
    titulo: 'Armazenamento seguro de medicamentos',
    descricao: 'Conferir se os medicamentos estão armazenados conforme a bula e a orientação do farmacêutico.',
  },
];

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const CaregiverChecklist: React.FC = () => {
  const [hoje, setHoje] = useState(getTodayKey);
  const [marcados, setMarcados] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as { data?: string; itens?: Record<string, boolean> };
      if (parsed.data === hoje && parsed.itens) {
        return parsed.itens;
      }
    } catch {
      // Ignora erro de leitura local
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: hoje, itens: marcados }));
    } catch {
      // Ignora erro caso armazenamento esteja bloqueado
    }
  }, [hoje, marcados]);

  useEffect(() => {
    const verificarDia = () => {
      const atual = getTodayKey();
      if (atual !== hoje) { setMarcados({}); setHoje(atual); }
    };
    const timer = window.setInterval(verificarDia, 30000);
    window.addEventListener('focus', verificarDia);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', verificarDia); };
  }, [hoje]);

  const totalConcluidos = ITENS_DIARIOS.filter((item) => Boolean(marcados[item.id])).length;
  const percentual = Math.round((totalConcluidos / ITENS_DIARIOS.length) * 100);

  const toggleItem = (id: string) => {
    setMarcados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const limparDia = () => {
    if (window.confirm('Deseja realmente desmarcar todas as tarefas do checklist de hoje?')) {
      setMarcados({});
    }
  };

  return (
    <div className="space-y-6">
      {/* Aviso de Privacidade Rigoroso */}
      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-emerald-950 dark:text-emerald-200 leading-relaxed">
          <strong className="font-bold">Armazenamento local:</strong> Os itens marcados ficam gravados exclusivamente na memória deste navegador ({hoje}). Nenhuma informação sobre o cuidador ou o paciente é transmitida para a rede ou para o servidor.
        </div>
      </div>

      <div className="dash-card">
        {/* Cabeçalho do Checklist com Barra de Progresso Interativa */}
        <div className="pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-teal-600 dark:text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-400">
                  Modo Cuidador & ILPIs
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                Rotina Diária Preventiva para Dias Quentes
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5" /> Data do Acompanhamento: <strong>{hoje}</strong>
              </p>
            </div>

            <button
              type="button"
              className="btn-ghost text-xs self-start sm:self-auto"
              onClick={limparDia}
              title="Reinicia as marcações do dia atual"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar Checklist
            </button>
          </div>

          {/* Barra de Progresso com Indicador Percentual */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-bold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                Progresso do Cuidado Hoje
              </span>
              <span className="text-teal-700 dark:text-emerald-400 font-mono text-base">
                {totalConcluidos} de {ITENS_DIARIOS.length} concluídos ({percentual}%)
              </span>
            </div>

            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  percentual === 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                    : 'bg-teal-600 dark:bg-emerald-500'
                }`}
                style={{ width: `${percentual}%` }}
              />
            </div>

            {percentual === 100 && (
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-bounce">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Excelente trabalho! Todos os cuidados preventivos de calor foram executados hoje.
              </div>
            )}
          </div>
        </div>

        {/* Lista de Tarefas com Design Interativo Moderno */}
        <div className="pt-6 space-y-3">
          {ITENS_DIARIOS.map((item) => {
            const checked = Boolean(marcados[item.id]);
            return (
              <label
                key={item.id}
                className={`p-4 rounded-xl border flex items-start gap-4 cursor-pointer transition-all ${
                  checked
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-emerald-300 dark:border-emerald-800/80 shadow-sm opacity-90'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-700 shadow-sm'
                }`}
              >
                <div className="pt-0.5">
                  <input
                    type="checkbox"
                    className="w-5 h-5 accent-teal-600 rounded cursor-pointer"
                    checked={checked}
                    onChange={() => toggleItem(item.id)}
                  />
                </div>

                <div className="flex-1 select-none">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {item.categoria}
                    </span>
                    {checked && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> Concluído
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-base font-bold mt-1 ${
                      checked
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {item.titulo}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {item.descricao}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-slate-300">Fonte: <a className="underline" href="https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2023/nota-tecnica-conjunta-onda-calor.pdf/view" target="_blank" rel="noreferrer">Ministério da Saúde — Nota Técnica nº 38/2023</a>. Revisão: 29/11/2026. Checklist não substitui avaliação de saúde.</p>
        <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-2 items-center justify-between">
          <span>Armazenado no navegador (localStorage)</span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Reinicia automaticamente a cada novo dia
          </span>
        </div>
      </div>
    </div>
  );
};
