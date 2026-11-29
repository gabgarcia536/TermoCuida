import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { AlertaCalor } from '../types/api';

interface AlertBannerProps {
  alerta: AlertaCalor;
  className?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ alerta, className = '' }) => {
  const getIcon = () => {
    switch (alerta.nivel) {
      case 'vermelho':
        return <AlertOctagon className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />;
      case 'laranja':
        return <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400 flex-shrink-0" />;
      case 'amarelo':
        return <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />;
      case 'normal':
        return <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />;
      case 'indisponivel':
      default:
        return <Info className="w-6 h-6 text-slate-500 dark:text-slate-400 flex-shrink-0" />;
    }
  };

  const getStyleClass = () => {
    switch (alerta.nivel) {
      case 'vermelho':
        return 'alert-callout vermelho';
      case 'laranja':
        return 'alert-callout laranja';
      case 'amarelo':
        return 'alert-callout amarelo';
      case 'normal':
        return 'alert-callout normal';
      case 'indisponivel':
      default:
        return 'alert-callout indisponivel';
    }
  };

  return (
    <div className={`${getStyleClass()} ${className}`} role="status" aria-live="polite">
      <div className="mt-0.5">{getIcon()}</div>
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold tracking-tight text-base">{alerta.titulo}</span>
          <span className="text-xs uppercase font-extrabold px-2.5 py-0.5 rounded-full border border-current opacity-90">
            {alerta.nivel === 'indisponivel' ? 'SEM CLASSIFICAÇÃO' : 'INDICADOR ACADÊMICO'}
          </span>
        </div>
        <p className="mt-1 text-sm leading-relaxed opacity-95">{alerta.descricao}</p>
        {alerta.referencia_local && (
          <p className="mt-2 text-sm">Referência climatológica aproximada (1991–2020) · {alerta.referencia_local}.</p>
        )}
        {alerta.validado && (
          <p className="mt-1 text-sm">
            Limite por mês · {Object.entries(alerta.limites_mensais ?? {}).map(([mes, valor]) =>
              mes.split('-').reverse().join('/') + ' — ' + (valor == null ? 'indisponível' : valor.toLocaleString('pt-BR') + ' °C')
            ).join(' · ')}. Laranja a partir de {alerta.dias_consecutivos_regra} dias e vermelho a partir de {alerta.dias_vermelho} dias consecutivos no limite ou acima dele.
          </p>
        )}
        <p className="mt-1 text-xs">Classificação acadêmica das observações do período. Avisos oficiais são emitidos pelo INMET.</p>
      </div>
    </div>
  );
};
