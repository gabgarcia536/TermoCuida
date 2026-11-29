import type { RegistroTemperaturaDiaria } from '../types/api';

interface TemperatureChartProps {
  serie: RegistroTemperaturaDiaria[];
  limiteC: number | null;
}

function formatDateBr(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function TemperatureChart({ serie, limiteC }: TemperatureChartProps) {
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

  const minScale = allTemps.length > 0 ? Math.floor(Math.min(...allTemps) - 2) : 15;
  const maxScale = allTemps.length > 0 ? Math.ceil(Math.max(...allTemps) + 2) : 42;
  const span = Math.max(1, maxScale - minScale);

  const width = 680;
  const height = 240;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xFor = (idx: number) =>
    serie.length <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (serie.length - 1)) * plotW;
  const yFor = (val: number) => padTop + ((maxScale - val) / span) * plotH;

  // Constrói segmentos contínuos sem ligar pontos separados por lacunas de medição.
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
        : `${formatDateBr(d.data_referencia)}: máxima ${d.temperatura_maxima.toFixed(1)} °C`
    )
    .join('; ');

  return (
    <div>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', minWidth: '480px', height: 'auto', display: 'block' }}
          role="img"
          aria-label={`Gráfico de temperaturas dos últimos sete dias: ${summaryText}`}
        >
          {/* Linhas de grade horizontais */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const temp = minScale + t * span;
            const y = yFor(temp);
            return (
              <g key={t}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                <text x={padLeft - 8} y={y + 4} fontSize="11" textAnchor="end" fill="#475569">
                  {temp.toFixed(0)}°
                </text>
              </g>
            );
          })}

          {/* Linha de limite se configurada e validada */}
          {typeof limiteC === 'number' && (
            <g>
              <line
                x1={padLeft}
                y1={yFor(limiteC)}
                x2={width - padRight}
                y2={yFor(limiteC)}
                stroke="#dc2626"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
              <text x={width - padRight} y={yFor(limiteC) - 6} fontSize="11" textAnchor="end" fill="#991b1b" fontWeight="700">
                Limite configurado: {limiteC} °C
              </text>
            </g>
          )}

          {/* Série mínima */}
          {minSegments.map((pts, idx) => (
            <polyline key={`min-${idx}`} fill="none" stroke="#1b6ca8" strokeWidth="2.2" points={pts} />
          ))}

          {/* Série máxima */}
          {maxSegments.map((pts, idx) => (
            <polyline key={`max-${idx}`} fill="none" stroke="#c2410c" strokeWidth="2.8" points={pts} />
          ))}

          {/* Pontos e rótulos do eixo X */}
          {serie.map((day, idx) => {
            const x = xFor(idx);
            const label = day.data_referencia.slice(5).split('-').reverse().join('/');
            return (
              <g key={day.data_referencia}>
                <text x={x} y={height - 10} fontSize="11" textAnchor="middle" fill="#334155">
                  {label}
                </text>
                {day.sem_medicao || day.temperatura_maxima === null ? (
                  <text x={x} y={padTop + plotH / 2} fontSize="10" textAnchor="middle" fill="#64748b">
                    Sem dado
                  </text>
                ) : (
                  <>
                    <circle cx={x} cy={yFor(day.temperatura_maxima)} r="4.5" fill="#c2410c" />
                    <text x={x} y={yFor(day.temperatura_maxima) - 9} fontSize="11" fontWeight="700" textAnchor="middle" fill="#7c2d12">
                      {day.temperatura_maxima.toFixed(1)}°
                    </text>
                    {day.temperatura_minima !== null && (
                      <circle cx={x} cy={yFor(day.temperatura_minima)} r="3.5" fill="#1b6ca8" />
                    )}
                  </>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Alternativa completa em texto (tabela acessível) */}
      <div className="table-scroll" style={{ marginTop: '0.85rem' }}>
        <table className="data-table" aria-label="Tabela detalhada das temperaturas dos últimos sete dias">
          <thead>
            <tr>
              <th scope="col">Data (UTC)</th>
              <th scope="col">Máxima (°C)</th>
              <th scope="col">Mínima (°C)</th>
              <th scope="col">Umidade média (%)</th>
              <th scope="col">Registros válidos</th>
            </tr>
          </thead>
          <tbody>
            {serie.map((day) => (
              <tr key={day.data_referencia}>
                <td>{formatDateBr(day.data_referencia)}</td>
                <td>{day.temperatura_maxima !== null ? `${day.temperatura_maxima.toFixed(1)} °C` : 'Sem medição (lacuna)'}</td>
                <td>{day.temperatura_minima !== null ? `${day.temperatura_minima.toFixed(1)} °C` : '—'}</td>
                <td>{day.umidade_media !== null ? `${day.umidade_media.toFixed(1)}%` : '—'}</td>
                <td>{day.registros_validos} / 24</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
