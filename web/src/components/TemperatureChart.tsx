import React from 'react';
import type { RegistroTemperaturaDiaria } from '../types/api';

interface TemperatureChartProps {
  serie: RegistroTemperaturaDiaria[];
  limiteC: number | null;
}

function formatDateBr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length < 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({ serie, limiteC }) => {
  const validMaxValues = serie
    .map((d) => d.temperatura_maxima)
    .filter((v): v is number => v !== null && Number.isFinite(v));

  const validMinValues = serie
    .map((d) => d.temperatura_minima)
    .filter((v): v is number => v !== null && Number.isFinite(v));

  const allTemps = [...validMaxValues, ...validMinValues];
  if (typeof limiteC === 'number') {
    allTemps.push(limiteC);
  }

  const minScale = allTemps.length > 0 ? Math.floor(Math.min(...allTemps) - 3) : 15;
  const maxScale = allTemps.length > 0 ? Math.ceil(Math.max(...allTemps) + 4) : 42;
  const span = Math.max(1, maxScale - minScale);

  // Dimensões do Gráfico SVG Moderno com padding suficiente para evitar qualquer sobreposição
  const width = 740;
  const height = 280;
  const padLeft = 65; // espaço seguro para rótulos do eixo Y
  const padRight = 35;
  const padTop = 32;
  const padBottom = 48;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xFor = (idx: number) =>
    serie.length <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (serie.length - 1)) * plotW;
  const yFor = (val: number) => padTop + ((maxScale - val) / span) * plotH;

  // Segmentos de linhas sem ligar pontos separados por dias sem medição
  const buildSegments = (pick: (d: RegistroTemperaturaDiaria) => number | null) => {
    const segments: string[] = [];
    let current: string[] = [];
    serie.forEach((day, idx) => {
      const val = pick(day);
      if (val === null) {
        if (current.length >= 2) segments.push(current.join(' '));
        current = [];
      } else {
        current.push(`${xFor(idx).toFixed(1)},${yFor(val).toFixed(1)}`);
      }
    });
    if (current.length >= 2) segments.push(current.join(' '));
    return segments;
  };

  const maxSegments = buildSegments((d) => d.temperatura_maxima);
  const minSegments = buildSegments((d) => d.temperatura_minima);

  const summaryText = serie
    .map((d) =>
      d.sem_medicao || d.temperatura_maxima === null
        ? `${formatDateBr(d.data_referencia)}: sem medição`
        : `${formatDateBr(d.data_referencia)}: máx ${d.temperatura_maxima.toFixed(1)} °C, mín ${d.temperatura_minima?.toFixed(1) ?? '—'} °C`
    )
    .join('; ');

  return (
    <div className="space-y-4">
      {/* Área do Gráfico Vetorial */}
      <div className="relative w-full overflow-x-auto bg-slate-50/50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '580px', height: 'auto', display: 'block' }}
          role="img"
          aria-label={`Gráfico de curvas de temperatura nos sete dias exibidos: ${summaryText}`}
        >
          <defs>
            <linearGradient id="maxLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="minLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <filter id="pointShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Linhas de Grade Horizontais */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const temp = minScale + t * span;
            const y = yFor(temp);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  className="text-slate-200 dark:text-slate-800"
                />
                <text
                  x={padLeft - 12}
                  y={y + 4}
                  fontSize="12"
                  textAnchor="end"
                  fill="currentColor"
                  className="text-slate-400 dark:text-slate-500 font-mono font-medium"
                >
                  {temp.toFixed(0)}°C
                </text>
              </g>
            );
          })}

          {/* Limite de Calor Se Validado */}
          {typeof limiteC === 'number' && (
            <g>
              <line
                x1={padLeft}
                y1={yFor(limiteC)}
                x2={width - padRight}
                y2={yFor(limiteC)}
                stroke="#DC2626"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <rect
                x={width - padRight - 180}
                y={yFor(limiteC) - 20}
                width="180"
                height="18"
                rx="4"
                fill="#DC2626"
              />
              <text
                x={width - padRight - 6}
                y={yFor(limiteC) - 7}
                fontSize="11"
                textAnchor="end"
                fill="#FFFFFF"
                fontWeight="700"
              >
                Limiar acadêmico: {limiteC.toLocaleString('pt-BR')}°C
              </text>
            </g>
          )}

          {/* Polylines de Mínima */}
          {minSegments.map((pts, idx) => (
            <polyline
              key={`min-${idx}`}
              fill="none"
              stroke="url(#minLineGrad)"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pts}
            />
          ))}

          {/* Polylines de Máxima */}
          {maxSegments.map((pts, idx) => (
            <polyline
              key={`max-${idx}`}
              fill="none"
              stroke="url(#maxLineGrad)"
              strokeWidth="3.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={pts}
            />
          ))}

          {/* Pontos, Rótulos e Eixo X com Espaçamento Seguro */}
          {serie.map((day, idx) => {
            const x = xFor(idx);
            const dateLabel = day.data_referencia.slice(5).split('-').reverse().join('/');
            const isLacuna = day.sem_medicao || day.temperatura_maxima === null;

            return (
              <g key={day.data_referencia}>
                {/* Rótulo da data no eixo X */}
                <text
                  x={x}
                  y={height - 18}
                  fontSize="12"
                  fontWeight="600"
                  textAnchor="middle"
                  fill="currentColor"
                  className="text-slate-600 dark:text-slate-400 font-sans"
                >
                  {dateLabel}
                </text>

                {isLacuna ? (
                  <g>
                    <rect
                      x={x - 30}
                      y={padTop + plotH / 2 - 12}
                      width="60"
                      height="24"
                      rx="6"
                      fill="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                    />
                    <text
                      x={x}
                      y={padTop + plotH / 2 + 4}
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                      fill="currentColor"
                      className="text-slate-500 dark:text-slate-400"
                    >
                      Lacuna
                    </text>
                  </g>
                ) : (
                  <>
                    {/* Ponto e Rótulo de Máxima (com offset para nunca colidir) */}
                    <circle
                      cx={x}
                      cy={yFor(day.temperatura_maxima!)}
                      r="5.5"
                      fill="#EA580C"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      filter="url(#pointShadow)"
                    />
                    <rect
                      x={x - 22}
                      y={yFor(day.temperatura_maxima!) - 24}
                      width="44"
                      height="17"
                      rx="4"
                      fill="#EA580C"
                    />
                    <text
                      x={x}
                      y={yFor(day.temperatura_maxima!) - 12}
                      fontSize="11"
                      fontWeight="800"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="monospace"
                    >
                      {day.temperatura_maxima!.toFixed(1)}°
                    </text>

                    {/* Ponto e Rótulo de Mínima */}
                    {day.temperatura_minima !== null && (
                      <>
                        <circle
                          cx={x}
                          cy={yFor(day.temperatura_minima)}
                          r="4.5"
                          fill="#0284C7"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                        <text
                          x={x}
                          y={yFor(day.temperatura_minima) + 16}
                          fontSize="10"
                          fontWeight="700"
                          textAnchor="middle"
                          fill="currentColor"
                          className="text-sky-700 dark:text-sky-300 font-mono"
                        >
                          {day.temperatura_minima.toFixed(1)}°
                        </text>
                      </>
                    )}
                  </>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legenda Visual Abaixo do Gráfico */}
        <div className="flex items-center justify-center gap-6 pt-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-orange-600 shadow-sm"></span>
            <span>Temperatura Máxima Diária</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-sky-600 shadow-sm"></span>
            <span>Temperatura Mínima Diária</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-1.5 border-b-2 border-dashed border-red-500"></span>
            <span>Referência acadêmica</span>
          </div>
        </div>
      </div>

      {/* Tabela Acessível e Completa */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Detalhamento Diário Oficial (Horário UTC)
          </span>
          <span className="text-xs text-slate-500 font-medium">Janela de 7 dias contínuos</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" aria-label="Tabela detalhada das temperaturas nos sete dias exibidos">
            <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Temp. Máxima</th>
                <th className="px-4 py-3">Temp. Mínima</th>
                <th className="px-4 py-3">Umidade Média</th>
                <th className="px-4 py-3">Medições Válidas</th>
                <th className="px-4 py-3">Condição</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60">
              {serie.map((day) => {
                const isLacuna = day.sem_medicao || day.temperatura_maxima === null;
                return (
                  <tr key={day.data_referencia} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-white font-mono">
                      {formatDateBr(day.data_referencia)}
                    </td>
                    <td className="px-4 py-3 font-bold text-orange-600 dark:text-orange-400">
                      {!isLacuna ? `${day.temperatura_maxima!.toFixed(1)} °C` : <span className="text-slate-400 italic">Sem medição</span>}
                    </td>
                    <td className="px-4 py-3 font-medium text-sky-600 dark:text-sky-400">
                      {day.temperatura_minima !== null ? `${day.temperatura_minima.toFixed(1)} °C` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {day.umidade_media !== null ? `${day.umidade_media.toFixed(1)}%` : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {day.registros_validos} / 24 leituras
                    </td>
                    <td className="px-4 py-3">
                      {!isLacuna ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          {day.registros_validos < 24 ? 'Parcial' : '24 leituras'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Lacuna Técnica
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
