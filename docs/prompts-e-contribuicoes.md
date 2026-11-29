# Prompts e contribuições no TermoCuida

## Equipe e responsabilidades

Somos [Gabriel Garcia](https://github.com/gabgarcia536) e [Pietro Monteiro](https://github.com/pietro-faeterjrio), a dupla do TermoCuida. Usamos o Google Antigravity para especificar o sistema e dar continuidade ao desenvolvimento após os primeiros testes das fontes. A tabela indica a área de referência de cada integrante e o que cada um deve verificar.

| Integrante | Responsabilidade atribuída | Verificação sob sua responsabilidade |
|---|---|---|
| Gabriel Garcia | Dados e servidor. Integração do INMET e do IBGE, tabelas do Supabase, associação entre município e estação, regra de alerta e acervo para falhas de consulta. | Conferir a estação de Alegre (ES) para Varre-Sai (RJ), reproduzir um caso de três máximas consecutivas e verificar a interrupção da sequência quando falta uma medição. |
| Pietro Monteiro | Interface e acessibilidade. Seleção de município, gráfico semanal e tabela equivalente, população idosa, orientações de saúde e checklist local. | Percorrer as telas por teclado no celular e no computador, verificar o aviso e a data do acervo, conferir os dois temas e testar a persistência do checklist após recarregar a página. |

A revisão cruzada fica a cargo dos dois integrantes. Gabriel confere os valores que aparecem na interface e Pietro compara os resultados do painel com os exemplos documentados da API.

## Prompts utilizados no Antigravity

O primeiro prompt definiu o sistema e pediu a validação das fontes antes da implementação. O segundo autorizou a continuidade com o Supabase existente, o token do INMET em variável de ambiente e o uso das amostras reais após a resposta HTTP 204. O limite térmico ficou pendente de fundamentação nessa etapa. [Ler os dois prompts na íntegra](prompts-antigravity.md).

## Revisões solicitadas no ChatGPT

| Prompt enviado | Problema encontrado e resultado | Evidência no GitHub |
|---|---|---|
| “base bibliografica nn deveria estar no 7 sobre dados?”; “consegue fazer isso?” | As referências estavam distribuídas entre telas. A bibliografia passou para “Sobre os dados”, com acesso pela aba de cuidados. | [Alteração na interface](https://github.com/gabgarcia536/TermoCuida/commit/6b11830) |
| “certo, agora verifique se está de acordo com o que o professor pediu”; “conserte” | A revisão do alerta identificou a necessidade de justificar a referência térmica e explicitar as lacunas. O indicador passou a usar uma normal mensal do INMET e a informar a cobertura do histórico. | [Regra do alerta e testes](https://github.com/gabgarcia536/TermoCuida/commit/4895071) |
| “mas tinha q ser funcional, pegar dados em tempo real ou guardados para todos os estados do brasil” | O acervo de 2026 tinha medições de 26 UFs. A inclusão das observações de Boa Vista de 2024 completou a cobertura. O painel passou a identificar a data das séries guardadas e a consultar observações horárias por estação. | [Ampliação da cobertura](https://github.com/gabgarcia536/TermoCuida/commit/46894ce) |
| “verifique se o site está de acordo com tudo o que é pedido para o trabalho” | O teste de contraste identificou textos de difícil leitura. A comparação das estações em Varre-Sai revelou que a busca excluía a estação mais próxima por estar no Espírito Santo. | [Teste de Varre-Sai](../server/tests/cobertura.test.js) e [validação da interface](validacao.md) |

## Desenvolvimento inicial

O registro de execução do projeto contém a criação da API, das telas e dos testes, além das verificações de compilação e das consultas locais. A sequência também pode ser conferida nos commits de [estrutura e amostras](https://github.com/gabgarcia536/TermoCuida/commit/73f8322), [servidor](https://github.com/gabgarcia536/TermoCuida/commit/d377bed), [interface](https://github.com/gabgarcia536/TermoCuida/commit/e611a1f) e [testes e README](https://github.com/gabgarcia536/TermoCuida/commit/ad6f8b3).

## Autoria no GitHub

Os commits de desenvolvimento consultados na branch principal estão registrados na conta [gabgarcia536](https://github.com/gabgarcia536). A tabela acima define a responsabilidade de cada integrante pelo projeto. A autoria individual de alterações anteriores só pode ser confirmada por evidência específica de cada integrante.
