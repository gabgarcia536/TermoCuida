import { useEffect, useState } from 'react';

const STORAGE_KEY = 'termocuida_checklist_v1';

interface ChecklistItem {
  id: string;
  texto: string;
}

const ITENS_DIARIOS: ChecklistItem[] = [
  { id: 'agua_manha', texto: 'Oferecer copos de água regularmente durante a manhã (respeitando eventual restrição médica).' },
  { id: 'janelas_ventilacao', texto: 'Abrir janelas nos horários frescos e fechar cortinas durante o sol forte.' },
  { id: 'roupas_leves', texto: 'Garantir roupas leves, claras e folgadas (preferencialmente de algodão).' },
  { id: 'evitar_sol', texto: 'Evitar exposição direta ao sol e caminhadas entre 10h e 16h.' },
  { id: 'agua_tarde', texto: 'Reforçar hidratação no período da tarde (água, água de coco ou frutas ricas em água).' },
  { id: 'sinais_alerta', texto: 'Observar sinais de desidratação ou insolação (confusão, tontura, boca seca, urina escura).' },
  { id: 'medicamentos', texto: 'Conferir se os medicamentos de uso contínuo estão em local fresco e ventilado.' },
];

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CaregiverChecklist() {
  const hoje = getTodayKey();
  const [marcados, setMarcados] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as { data?: string; itens?: Record<string, boolean> };
      if (parsed.data === hoje && parsed.itens) {
        return parsed.itens;
      }
    } catch {
      // Ignora erro de leitura no armazenamento local.
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: hoje, itens: marcados }));
    } catch {
      // Ignora erro caso localStorage esteja bloqueado.
    }
  }, [hoje, marcados]);

  const totalConcluidos = ITENS_DIARIOS.filter((item) => Boolean(marcados[item.id])).length;

  const toggleItem = (id: string) => {
    setMarcados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const limparDia = () => {
    setMarcados({});
  };

  return (
    <section aria-labelledby="titulo-tela-5">
      <div className="card">
        <h2 id="titulo-tela-5" className="card-title">
          5. Modo cuidador — Checklist diário
        </h2>

        <div className="banner banner-normal" role="note">
          <div>
            <strong>Privacidade garantida (armazenamento exclusivamente local):</strong>
            <p style={{ margin: '0.2rem 0 0' }}>
              As marcações ficam salvas apenas no navegador deste aparelho ({hoje}). Nenhum dado do cuidador ou da pessoa idosa é enviado ao servidor.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <p style={{ margin: 0, fontWeight: 600 }}>
            Progresso de hoje: {totalConcluidos} de {ITENS_DIARIOS.length} cuidados verificados
          </p>
          <button type="button" className="btn btn-secondary" onClick={limparDia}>
            Reiniciar checklist de hoje
          </button>
        </div>

        <div>
          {ITENS_DIARIOS.map((item) => {
            const checked = Boolean(marcados[item.id]);
            return (
              <label key={item.id} className="checklist-item">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(item.id)}
                />
                <span style={{ textDecoration: checked ? 'line-through' : 'none', color: checked ? 'var(--text-muted)' : 'var(--text-main)' }}>
                  {item.texto}
                </span>
              </label>
            );
          })}
        </div>

        <div className="source-footer">
          <strong>Base das orientações:</strong> Ministério da Saúde (cuidados preventivos para pessoas idosas) |{' '}
          <strong>Armazenamento:</strong> Local no dispositivo (<code>localStorage</code>) | <strong>Data local:</strong> {hoje}
        </div>
      </div>
    </section>
  );
}
