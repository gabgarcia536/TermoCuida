const TOPICOS_PREVENCAO = [
  {
    titulo: 'Hidratação ativa',
    itens: [
      'Oferecer água regularmente ao longo do dia, mesmo sem o idoso relatar sede (a percepção de sede diminui com o envelhecimento).',
      'Priorizar água filtrada, água de coco e sucos naturais sem excesso de açúcar.',
      'Evitar bebidas alcoólicas, muito açucaradas ou com excesso de cafeína.',
      'Atenção especial a idosos com restrição hídrica médica (ex.: insuficiência cardíaca ou renal): seguir orientação da equipe de saúde.',
    ],
  },
  {
    titulo: 'Ambientes ventilados e frescos',
    itens: [
      'Abrir janelas no início da manhã e à noite para renovar o ar e fechar cortinas ou persianas quando houver incidência solar direta.',
      'Manter ventiladores ou climatização em áreas de convivência, evitando correntes de ar frio excessivas.',
      'Refrescar o corpo com panos úmidos ou banhos mornos/frescos nos horários mais quentes.',
    ],
  },
  {
    titulo: 'Exposição ao calor e vestuário',
    itens: [
      'Evitar exposição direta ao sol e atividades ao ar livre entre 10h e 16h.',
      'Utilizar roupas leves, largas, de cores claras e tecidos respiráveis (como algodão), além de chapéu e protetor solar quando sair.',
      'Armazenar medicamentos conforme a bula, protegidos do calor excessivo.',
    ],
  },
  {
    titulo: 'Sinais de desidratação',
    itens: [
      'Boca, língua e olhos muito secos; pele ressecada e sem elasticidade.',
      'Redução importante da quantidade de urina ou urina muito escura e com odor forte.',
      'Fraqueza, tontura ao levantar, câimbras e cansaço incomum.',
    ],
  },
  {
    titulo: 'Sinais de insolação (emergência)',
    itens: [
      'Temperatura corporal muito elevada, pele quente, avermelhada e seca (falha na transpiração) ou suor excessivo seguido de queda abrupta.',
      'Confusão mental, agitação, fala arrastada, sonolência excessiva, desmaio ou convulsão.',
      'Náuseas, vômitos, dor de cabeça intensa e respiração acelerada.',
    ],
  },
  {
    titulo: 'Quando procurar atendimento',
    itens: [
      'Ao notar piora rápida, confusão mental, desmaio, vômitos persistentes ou suspeita de insolação, acionar imediatamente o SAMU 192 ou levar à UPA/pronto-socorro.',
      'Em sinais leves de desidratação ou alteração de pressão arterial e glicemia em dias quentes, procurar a UBS de referência para avaliação.',
      'Em instituições de longa permanência (ILPIs), reforçar a observação de residentes acamados ou com demência.',
    ],
  },
];

export function PreventionGuide() {
  return (
    <section aria-labelledby="titulo-tela-4">
      <div className="card">
        <h2 id="titulo-tela-4" className="card-title">
          4. Cuidados e prevenção no calor extremo
        </h2>
        <p className="muted">
          Orientações destinadas a cuidadores, familiares e equipes de ILPIs para proteger pessoas idosas durante episódios de calor intenso.
        </p>

        <div className="grid-2">
          {TOPICOS_PREVENCAO.map((topico) => (
            <article key={topico.titulo} className="metric-box">
              <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.05rem', color: 'var(--teal-900)' }}>
                {topico.titulo}
              </h3>
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {topico.itens.map((item) => (
                  <li key={item} style={{ marginBottom: '0.35rem', fontSize: '0.92rem' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="banner banner-vermelho" role="alert" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <div>
            <strong>Emergência médica:</strong>
            <p style={{ margin: '0.2rem 0 0' }}>
              Sinais de insolação ou rebaixamento de consciência exigem atendimento imediato. Ligue para o <strong>SAMU 192</strong>.
            </p>
          </div>
        </div>

        <div className="source-footer">
          <strong>Fontes oficiais consultadas:</strong> Ministério da Saúde do Brasil (Saúde da Pessoa Idosa / Ondas de Calor —{' '}
          <a href="https://www.gov.br/saude/pt-br" target="_blank" rel="noreferrer">
            gov.br/saude
          </a>
          ) | <strong>Data de verificação:</strong> 2026-11-28
        </div>
      </div>
    </section>
  );
}
