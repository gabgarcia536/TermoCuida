# Checklist de validação para entrega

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

Veja [o método e os limites](historico-inmet.md). Rode `npm test` e `npm run build` na raiz. Os testes usam datas de referência fixas para que a demonstração não mude com o calendário.
