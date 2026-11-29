import type { AlertaCalor } from '../types/api';

interface AlertBannerProps {
  alerta: AlertaCalor;
}

function AlertIcon({ nivel }: { nivel: AlertaCalor['nivel'] }) {
  if (nivel === 'vermelho') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.2" />
        <path d="M12 7v6M12 16.5h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (nivel === 'laranja' || nivel === 'amarelo') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3L2.5 20h19L12 3z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M12 10v4.5M12 17.5h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (nivel === 'normal') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.1" />
        <path d="M8 12.5l2.5 2.5L16.5 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.1" />
      <path d="M12 10.5v6M12 7.5h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function AlertBanner({ alerta }: AlertBannerProps) {
  const bannerClass = `banner banner-${alerta.nivel}`;
  return (
    <div className={bannerClass} role="status" aria-live="polite">
      <div style={{ flexShrink: 0, marginTop: '2px' }}>
        <AlertIcon nivel={alerta.nivel} />
      </div>
      <div>
        <strong>{alerta.titulo}</strong>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.93rem' }}>{alerta.descricao}</p>
      </div>
    </div>
  );
}
