# Checklist de validação para entrega

## Casos de aceite da regra de alerta e da contingência

Com máxima diária exatamente no limite em uma semana completa, os testes exigem normal por um ou dois dias consecutivos, laranja por três ou quatro e vermelho a partir de cinco. Lacunas interrompem a sequência. Os testes de estações verificam se uma alternativa com leitura na semana tem preferência sobre a série antiga e se a escolha manual é preservada. O teste de interface mede o tamanho real da fonte no navegador após o clique.

## Revisão de contraste e de municípios na divisa

Em 29/11/2026, a verificação com axe-core 4.10.3 no Chromium percorreu as sete telas com Nilópolis selecionado, primeiro no tema claro e depois no escuro. Após as correções, as 14 verificações passaram sem violações automáticas com as regras WCAG 2.0/2.1 A e AA. O resultado se refere aos estados de tela examinados.

Com o catálogo guardado, o teste de Varre-Sai (RJ) identificou a A617, em Alegre (ES), a 38,80 km do centroide municipal. O seletor manteve uma opção do acervo fluminense. Os 19 testes do servidor passaram, incluindo a disponibilidade de séries guardadas nas 27 UFs.

## Cobertura nacional em 29/11/2026

A conferência no PostgreSQL identificou 27 UFs com medições, 5.571 municípios cadastrados e 5.570 municípios com população do Censo 2022. Boa Esperança do Norte (MT) foi criada depois do Censo e aparece com população indisponível. O teste do acervo desliga os serviços externos e verifica uma série observada para cada UF.

Em Roraima, a estação A135 de Boa Vista consta em pane no catálogo consultado. O último dia disponível no acervo dessa estação é 31/12/2024. Para reproduzir a consulta, selecione RR, escolha Boa Vista, selecione a estação A135 entre as alternativas e confira o período no monitoramento. Nas UFs com leituras recentes, confira a data e a hora informadas no painel.

## Verificação anterior à integração nacional em 29/11/2026

O painel respondeu HTTP 200 nos três municípios abaixo. A configuração publicada tinha margem mensal de 5 °C e duração de três dias. A rota de saúde confirmou a conexão com o PostgreSQL. A contagem direta no banco confirmou 136.139 registros diários reais, incluindo 136.132 do acervo anual, em 562 estações.

| Município | Estação e período exibido | Resultado daquela semana | Histórico de 2026 |
|---|---|---|---|
| Nilópolis, RJ | A621, 23–29/11 | Limite 31,8 °C. Três dias consecutivos acima do limite; cinco dias com máxima e duas lacunas. | 54 dias em episódios, 309 dias avaliáveis |
| Rio de Janeiro, RJ | A636, 25–31/10 (acervo) | Limite 31,3 °C. Sem sequência. | 26 dias em episódios, 300 dias avaliáveis |
| Tauá, CE | A324, 25–31/10 (acervo) | Limite 40,1 °C. Sem sequência. | Nenhum dia em episódio confirmado entre 61 dias avaliáveis |

## Registro anterior à ampliação do acervo, 29/11/2026
| Rota | Resultado observado |
|---|---|
| / | HTTP 200 |
| /api/health | HTTP 200, banco conectado, 665 estações |
| /api/estados | HTTP 200, 27 UFs |
| /api/municipios/3303203/painel | HTTP 200, Nilópolis, A621, 7 dias reais em modo offline, 5 dias consecutivos acima do limiar, 29.542 idosos |
| /api/municipios/3304557/painel | HTTP 200, Rio, A636, 0 dias com medição, alerta indisponível, 1.253.171 idosos |
| /api/municipios/2313302/painel | HTTP 200, Tauá, A324, 0 dias com medição, alerta indisponível, 11.180 idosos |
| /api/sobre | HTTP 200, 7 fontes de dados |

O build de produção anterior (commit 1e3839b) passou nos 8 testes do back-end. Os testes HTTP acima não comprovam acessibilidade integral.

## Teste manual de interface (a executar pela dupla)
- [ ] Abrir o site em celular real, 360 a 430 px de largura, e em desktop; conferir menu, gráfico, tabelas e rodapé sem corte.
- [ ] Abrir e fechar menu em celular; navegar por todas as sete telas.
- [ ] Selecionar Nilópolis; conferir A621, período identificado e lacunas nas datas sem leitura.
- [ ] Selecionar Tauá; conferir o período histórico da A324 e a referência mensal de Tauá.
- [ ] Navegar apenas por Tab, Shift+Tab, Enter e Espaço; verificar foco, menu e link de salto.
- [ ] Alternar tema claro/escuro e ampliar texto; verificar legibilidade e ausência de sobreposição.
- [ ] Marcar um item do checklist, recarregar, retornar à aba; verificar persistência. Reiniciar checklist e conferir zero.
- [ ] Abrir as fontes e conferir a página de referências.
- [ ] Revisar contraste e acessibilidade com ferramenta como axe; registrar os problemas e corrigir antes de declarar conformidade WCAG AA.
- [ ] Cada integrante registrar suas contribuições e prompts reais.

## Histórico e testes da revisão

### Teste do Modo Cuidador — Pietro Monteiro

- Data: [29/11/2026]
- Celular e navegador: [Samsung Galaxy A11/Navegador Brave]
- Item que marquei: [Oferta hídrica da manhã (8h às 12h)]
- Resultado após recarregar a página: [Item continuou marcado]
  
Veja [o método e os limites](historico-inmet.md). Rode `npm test` e `npm run build` na raiz. Os testes usam datas de referência fixas para que a demonstração não mude com o calendário.
