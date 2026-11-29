# Prompts e contribuições no TermoCuida

## Revisões solicitadas no ChatGPT

| Prompt enviado | Problema encontrado e resultado | Evidência no GitHub |
|---|---|---|
| “base bibliografica nn deveria estar no 7 sobre dados?”; “consegue fazer isso?” | As referências estavam distribuídas entre telas. A bibliografia passou para “Sobre os dados”, com acesso pela aba de cuidados. | [Alteração na interface](https://github.com/gabgarcia536/TermoCuida/commit/6b11830) |
| “certo, agora verifique se está de acordo com o que o professor pediu”; “conserte” | A revisão do alerta identificou a necessidade de justificar a referência térmica e explicitar as lacunas. O indicador passou a usar uma normal mensal do INMET e a informar a cobertura do histórico. | [Regra do alerta e testes](https://github.com/gabgarcia536/TermoCuida/commit/4895071) |
| “mas tinha q ser funcional, pegar dados em tempo real ou guardados para todos os estados do brasil” | O acervo de 2026 tinha medições de 26 UFs. A inclusão das observações de Boa Vista de 2024 completou a cobertura. O painel passou a identificar a data das séries guardadas e a consultar observações horárias por estação. | [Ampliação da cobertura](https://github.com/gabgarcia536/TermoCuida/commit/46894ce) |
| “verifique se o site está de acordo com tudo o que é pedido para o trabalho” | O teste de contraste identificou textos de difícil leitura. A comparação das estações em Varre-Sai revelou que a busca excluía a estação mais próxima por estar no Espírito Santo. | [Teste de Varre-Sai](../server/tests/cobertura.test.js) e [validação da interface](validacao.md) |

## Desenvolvimento inicial

O registro de execução do projeto contém a criação da API, das telas e dos testes, além das verificações de compilação e das consultas locais. A sequência também pode ser conferida nos commits de [estrutura e amostras](https://github.com/gabgarcia536/TermoCuida/commit/73f8322), [servidor](https://github.com/gabgarcia536/TermoCuida/commit/d377bed), [interface](https://github.com/gabgarcia536/TermoCuida/commit/e611a1f) e [testes e README](https://github.com/gabgarcia536/TermoCuida/commit/ad6f8b3). A transcrição dos prompts originais dessa etapa ainda depende dos registros dos integrantes.

## Participação individual

O histórico público da branch principal registra os commits de desenvolvimento sob a conta [gabgarcia536](https://github.com/gabgarcia536). A identificação dos dois integrantes e a divisão das tarefas dependem de confirmação da dupla. Os commits vinculados acima documentam a evolução do projeto.
