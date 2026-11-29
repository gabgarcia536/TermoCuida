import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textClassName?: string;
}

export const TermoCuidaLogo: React.FC<LogoProps> = ({
  size = 40,
  className = '',
  showText = true,
  textClassName = '',
}) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="transition-transform duration-300 hover:scale-105"
      >
        <defs>
          <linearGradient id="shieldGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="heatGrad" x1="24" y1="12" x2="24" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id="softGlow" x="0" y="0" width="48" height="48" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Escudo Protetor (Vigilância e Saúde) */}
        <path
          d="M24 4L7 11V22C7 32.5 14.3 42.1 24 44.5C33.7 42.1 41 32.5 41 22V11L24 4Z"
          fill="url(#shieldGrad)"
          stroke="#10B981"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Onda Suave de Conforto Térmico */}
        <path
          d="M12 28C15 25 18 31 24 28C30 25 33 30 36 28"
          stroke="rgba(255, 255, 255, 0.25)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Termômetro Central Estilizado com Bulbo Cardioprotetor */}
        <rect x="22" y="13" width="4" height="15" rx="2" fill="white" />
        <circle cx="24" cy="31" r="5" fill="white" />

        {/* Mercúrio com Gradiente Térmico */}
        <rect x="23" y="16" width="2" height="12" rx="1" fill="url(#heatGrad)" />
        <circle cx="24" cy="31" r="3.5" fill="url(#heatGrad)" />

        {/* Raio Solar Suave / Cuidado no Topo */}
        <circle cx="24" cy="9.5" r="1.5" fill="#F59E0B" filter="url(#softGlow)" />
        <path d="M20.5 8L19.5 7M27.5 8L28.5 7" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" />
      </svg>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`text-xl font-extrabold tracking-tight text-slate-900 dark:text-white ${textClassName}`}>
              Termo<span className="text-teal-600 dark:text-emerald-400">Cuida</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300 border border-teal-200 dark:border-teal-700">
              Vigilância
            </span>
          </div>
          <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold tracking-wide">
            Calor Extremo & Saúde Idosa
          </span>
        </div>
      )}
    </div>
  );
};
