# TermoCuida

Trabalho de Programação Web da dupla **[Gabriel Garcia](https://github.com/gabgarcia536) e [Pietro Monteiro](https://github.com/pietro-faeterjrio)**.

Sistema web informativo de vigilância em saúde climática para monitoramento de calor extremo e estimativa da população idosa potencialmente exposta a partir de dados oficiais do **INMET** e do **IBGE**.

> **Aviso:** Informativo. Não substitui atendimento de saúde. Emergência: **SAMU 192**.

---

## 1. Problema e Objetivo

Episódios de calor extremo aumentam o risco de desidratação, descompensação cardiovascular e insolação em pessoas idosas, que possuem menor percepção fisiológica de sede e termorregulação reduzida.

O **TermoCuida** tem como objetivo:
1. Associar automaticamente qualquer município brasileiro selecionado à estação operante mais próxima do INMET em todo o Brasil e identificar o histórico usado quando faltarem leituras.
2. Monitorar a temperatura máxima dos últimos sete dias, destacando lacunas de medição sem preenchê-las com zero.
3. Apresentar a população residente com 60 anos ou mais (Censo Demográfico 2022) potencialmente exposta.
4. Disponibilizar orientações preventivas verificadas em fontes de saúde pública e um checklist diário para cuidadores salvo exclusivamente no aparelho do usuário.

## 2. Público-Alvo

- Cuidadores familiares e profissionais.
- Instituições de Longa Permanência para Idosos (ILPIs).
- Famílias e gestores locais de saúde e assistência social.

---

## 3. Fontes Oficiais, Níveis de Acesso e Endpoints

| Fonte | Endpoint / URL | Nível de acesso | Status observado |
|---|---|---|---|
| INMET — Estações automáticas | `https://apitempo.inmet.gov.br/estacoes/T` | A — REST pública (JSON) | HTTP 200 |
| INMET — Medições por estação (público) | `https://apitempo.inmet.gov.br/estacao/{inicio}/{fim}/{codigo}` | A — rota pública testada | HTTP 204 (corpo vazio sem token) |
| INMET — Medições por estação (autenticado) | `https://apitempo.inmet.gov.br/token/estacao/{inicio}/{fim}/{codigo}/{INMET_API_TOKEN}` | B — token; acesso ativo não confirmado | HTTP 200 `"CHAVE INVÁLIDA!"` com chave inválida |
| INMET — Tabela de Estações | `https://tempo.inmet.gov.br/TabelaEstacoes/` | C — exportação manual | Usado para exportação manual da amostra `A621` |
| IBGE — Estados | `https://servicodados.ibge.gov.br/api/v1/localidades/estados` | A — REST pública (JSON) | HTTP 200 |
| IBGE — Municípios por UF | `https://servicodados.ibge.gov.br/api/v1/localidades/estados/{uf}/municipios` | A — REST pública (JSON) | HTTP 200 |
| IBGE — Malhas (centroides municipais) | `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{codigo}/metadados` | A — REST pública (JSON) | HTTP 200 |
| IBGE — Censo 2022 (metadados) | `https://servicodados.ibge.gov.br/api/v3/agregados/9514/metadados` | A — REST pública (JSON) | HTTP 200 |
| IBGE — Censo 2022 (população 60+) | `https://servicodados.ibge.gov.br/api/v3/agregados/9514/periodos/2022/variaveis/93?localidades=N6%5B{codigo}%5D&classificacao=2%5B6794%5D%7C287%5B100362,93095,93096,93097,93098,49108,49109,60040,60041,6653%5D%7C286%5B113635%5D` | A — REST pública (JSON) | HTTP 200 |
| Ministério da Saúde | `https://www.gov.br/saude/pt-br` | Fonte textual pública (não API) | Orientações preventivas; fontes específicas abaixo |

### Exemplos reais de respostas observadas

**INMET — `https://apitempo.inmet.gov.br/estacoes/T` (HTTP 200, trecho):**
```json
[
  {
    "CD_ESTACAO": "A621",
    "DC_NOME": "RIO DE JANEIRO - VILA MILITAR",
    "SG_ESTADO": "RJ",
    "CD_SITUACAO": "Operante",
    "TP_ESTACAO": "Automatica",
    "SG_ENTIDADE": "INMET",
    "VL_LATITUDE": "-22.86138888",
    "VL_LONGITUDE": "-43.41138888"
  }
]
```

**IBGE Malhas — `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/3304557/metadados` (HTTP 200):**
```json
[
  {
    "id": "3304557",
    "nivel-geografico": "município",
    "centroide": { "longitude": -43.458, "latitude": -22.9255 },
    "area": { "dimensao": "1200.329", "unidade": { "id": "km2", "nome": "Quilômetros quadrados" } }
  }
]
```

**IBGE Censo 2022 — Agregado 9514 para `3304557` (HTTP 200, trecho):**
```json
[
  {
    "id": "93",
    "variavel": "População residente",
    "resultados": [
      {
        "classificacoes": [
          { "id": "2", "nome": "Sexo", "categoria": { "6794": "Total" } },
          { "id": "287", "nome": "Idade", "categoria": { "100362": "Total" } },
          { "id": "286", "nome": "Forma de declaração da idade", "categoria": { "113635": "Total" } }
        ],
        "series": [
          { "localidade": { "id": "3304557", "nome": "Rio de Janeiro (RJ)" }, "serie": { "2022": "6211223" } }
        ]
      }
    ]
  }
]
```

---

## 4. Esquema do Banco de Dados (PostgreSQL / Supabase)

O banco segue exatamente o schema definido em [termocuida_banco_sql/estrutura.sql](termocuida_banco_sql/estrutura.sql), com RLS ativo e acesso exclusivo no servidor via `service_role`:

- **`estacoes`**: `codigo_estacao` (PK), `nome`, `uf`, `latitude`, `longitude`, `situacao`, `entidade`, `tipo`, `fonte`, `data_coleta`, `importado_em`, `is_teste`.
- **`municipios`**: `codigo_ibge` (PK), `codigo_estacao` (FK -> `estacoes.codigo_estacao`), `nome`, `uf`, `latitude`, `longitude`, `fonte`, `data_coleta`, `importado_em`, `is_teste`.
- **`temperaturas`**: (`codigo_estacao`, `data_referencia`) (PK composta; `codigo_estacao` FK -> `estacoes.codigo_estacao`), `fuso_horario`, `temperatura_maxima`, `temperatura_minima`, `umidade_media`, `registros_validos`, `fonte`, `data_coleta`, `importado_em`, `is_teste`.
- **`populacao_idosa`**: (`codigo_ibge`, `ano_referencia`) (PK composta; `codigo_ibge` FK -> `municipios.codigo_ibge`), `populacao_total`, `populacao_60_mais`, `fonte`, `data_coleta`, `importado_em`, `is_teste`.

---

## 5. Design System e Identidade Visual (Reformulação UI/UX)

A interface foi completamente reformulada com padrão profissional de produto de vigilância em saúde:

- **Logomarca vetorial em SVG:** Combina o escudo de proteção em saúde, termômetro com gradiente térmico dinâmico e ondas de conforto térmico.
- **Paleta de cores sofisticada:**
  - Verde-petróleo primário (`#0F766E`) e verde-esmeralda (`#10B981`) para saúde e acolhimento institucional.
  - Azul profundo (`#0F172A`) e superfícies neutras (`#F8FAFC` no claro / `#090E17` e `#111827` no escuro).
  - Indicadores acadêmicos (normal, laranja, vermelho e dados insuficientes) sempre acompanhados de ícones SVG da biblioteca **Lucide React** e textos descritivos.
- **Estrutura de Dashboard:**
  - Sidebar fixa e recolhível com rotas identificadas e chips de status.
  - Top header com status do município em tempo real, alternância de tema claro/escuro e botão de escalonamento de fonte para acessibilidade de leitura.
  - Cards com cantos arredondados, sombras suaves, microinterações e skeleton loaders.
  - Gráfico SVG reformulado com espaçamento estendido no eixo Y (`padLeft = 65px`), eliminando qualquer sobreposição entre rótulos de escala e marcadores de dados.
  - Rodapé fixo de emergência com destaque para o **SAMU 192**.

---

## 6. Instalação, Variáveis de Ambiente e Execução

### Pré-requisitos
- Node.js LTS (`>= 20`, validado em `v26.13.1`) e `npm` (`11.20.0`).

### Variáveis de ambiente (exclusivamente no servidor)
Copie `.env.example` para `.env` na raiz do projeto (nunca envie `.env` ao GitHub):

```env
PORT=3001
SUPABASE_URL=https://nvmufmjajokfiqabhfde.supabase.co
SUPABASE_SERVICE_ROLE_KEY=
INMET_API_TOKEN=
```

### Instalação das dependências
```bash
npm --prefix server install
npm --prefix web install
```

### Build do front-end e execução
```bash
# Gerar build de produção do front-end (web/dist)
npm run build

# Iniciar servidor API + front-end integrado em http://localhost:3001
npm start
```

Para desenvolvimento com recarregamento automático em duas janelas:
```bash
npm run dev:server
npm run dev:web
```

### Executar localmente com SQLite

No computador da dupla, com Node.js 24 LTS, instale as dependências conforme descrito acima, execute `npm run build` e inicie o servidor com `npm run start:sqlite`. Abra `http://localhost:3001`. A primeira execução cria `termocuida.sqlite` na raiz, com quatro tabelas relacionadas e a carga real inicial. As coletas posteriores usam esse mesmo arquivo. O acervo nacional continua disponível pelos arquivos JSON. Para escolher outro caminho, defina `TERMOCUIDA_SQLITE`. O comando `npm start` continua disponível para PostgreSQL/Supabase. Em ambos os modos, `/api/health` identifica o banco em uso.

As novas medições guardam o instante da coleta em `temperaturas.coletado_em` (UTC). Amostras históricas podem ter somente a data de coleta. O painel informa essa diferença. Para bancos PostgreSQL criados com o esquema anterior, aplique `ALTER TABLE public.temperaturas ADD COLUMN IF NOT EXISTS coletado_em timestamptz;`.

### Executar testes automatizados
```bash
npm test
```

---

## Cobertura das 27 UFs

O seletor guarda as 27 UFs e 5.571 municípios do IBGE em `data/brasil_ibge.json`. As coordenadas são centroides da API de Malhas; a exceção é Boa Esperança do Norte, que utiliza o ponto municipal documentado pela prefeitura. O Censo 2022 fornece totais e população 60+ para 5.570 códigos. Boa Esperança do Norte entrou na malha depois do Censo e fica sem esse indicador. As fontes são a API de [Localidades](https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado), Malhas por UF e a tabela SIDRA 9514.

O servidor consulta a rota oficial de medições; quando ela não entrega máximas da semana, verifica o CSV horário público de observações do INMET republicado pela [Agência Sertão](https://agenciasertao.com/tempo/estacao-a621/). Exemplo de transporte nível C: [CSV da A621](https://agenciasertao.com/tempo/stations-api.php?path=csv%2Fautomaticas%2FA621.csv). O código do cabeçalho precisa coincidir com a estação consultada. O painel mostra temperatura instantânea, umidade quando disponível, horário UTC e as máximas diárias. O cache no servidor é de uma hora. Leituras dependem da frequência de transmissão; a data exibida é da observação.

O servidor procura a estação operante mais próxima em todo o Brasil, inclusive além das divisas estaduais. Se a primeira estação não possui medições na última semana, o painel verifica as próximas operantes listadas, em ordem de distância. Esgotadas as alternativas recentes, usa a série guardada identificada. O painel identifica a estação, a distância, o período e as lacunas. Uma escolha manual de estação é respeitada. Para Roraima, a A135 consta em pane no catálogo de 29/11/2026. Preservamos 365 dias observados em 2024 na [cópia do CSV do INMET](https://github.com/juliababa/TCC/blob/8630adee81d4a8b9ab6344358e991d6d7c8438f8/data/INMET_database/2024/INMET_N_RR_A135_BOA%20VISTA_01-01-2024_A_31-12-2024.CSV). Um dia sem máxima permanece ausente. A data de coleta dos arquivos locais é 29/11/2026. O arquivo adicional `data/semana_capitais_inmet.json` guarda uma semana de observações recentes de estações de 26 UFs.

## 7. Funcionamento do Plano B (Modo Offline)

1. A pasta `data/` contém amostras reais indexadas por `data/amostra.json`:
   - `estacoes_inmet.json` (665 estações)
   - `municipios_ibge.json` (92 municípios do RJ)
   - `malhas_rj_ibge.json` (92 centroides oficiais do IBGE para o RJ)
   - `metadados_ibge.json` (metadados do agregado 9514)
   - `populacao_idosa_ibge.json` (Rio de Janeiro — Censo 2022)
   - `temperaturas_inmet.json` (168 registros horários UTC da estação `A621`, de `2026-11-21` a `2026-11-27`)
2. Sempre que uma API oficial falha ou retorna vazio (como o endpoint `/estacao/...` do INMET retornando HTTP 204 sem `INMET_API_TOKEN`), o servidor consulta o Supabase e, em seguida, os arquivos locais de `data/`.
3. A resposta retorna `modo_offline: true` e exibe o aviso `"Dados de [data de referência] (modo offline)."` sem apresentar dados históricos como atuais.
4. O acervo nacional acrescenta 136.132 registros diários de 562 estações em 26 UFs (janeiro a outubro de 2026). Quando há observações na semana solicitada, o gráfico preserva as datas sem medição. Na ausência de dados na semana, o painel identifica o período histórico exibido. Uma estação nunca empresta medições à outra.

## 8. Regra de alerta e histórico anual

O limite diário é a normal de máxima do mês da estação convencional georreferenciada mais próxima da automática + 5 °C. A normal vem da [planilha TMAX do INMET](https://portal.inmet.gov.br/uploads/normais/Normal-Climatologica-TMAX.xlsx). A anomalia se baseia na [explicação do INMET para avisos de onda de calor](https://portal.inmet.gov.br/noticias/inmet-emite-alerta-para-onda-de-calor-nos-pr%C3%B3ximos-dias). O TermoCuida usa uma regra acadêmica retrospectiva: três máximas diárias consecutivas iguais ou superiores aos respectivos limites para alerta laranja, e cinco para vermelho. Configure a anomalia e a duração em `config/alerta.json`. Falta de referência ou observação limita a classificação.

O desafio extra apresenta a quantidade de dias em episódios confirmados por ano, com cobertura por estação. Consulte o [método, as fontes geográficas e as limitações](docs/historico-inmet.md).

## 9. Prompts Utilizados e Correções Realizadas

Gabriel Garcia responde pelos dados, pelo servidor e pela regra de alerta. Pietro Monteiro responde pela interface, pela acessibilidade e pelo modo cuidador. A dupla compartilha a revisão dos resultados e da documentação. [Divisão de responsabilidades e evidências](docs/prompts-e-contribuicoes.md).

A dupla utilizou o Google Antigravity em duas etapas. O primeiro prompt especificou o TermoCuida e pediu a validação das fontes. O segundo autorizou a integração com o banco existente e o plano de contingência para a ausência de token do INMET. [Prompts originais completos](docs/prompts-antigravity.md).

- **Correções realizadas durante o desenvolvimento:**
  1. **Validação do endpoint de temperatura do INMET:** testes reais mostraram `HTTP 204` sem token em `/estacao/{inicio}/{fim}/{codigo}` e `HTTP 200 "CHAVE INVÁLIDA!"` em `/token/estacao/...`; implementou-se suporte opcional a `INMET_API_TOKEN` no servidor com acionamento automático do Plano B.
  2. **Coordenadas municipais:** o arquivo `municipios_ibge.json` não trazia latitude/longitude; integrou-se a API oficial de Malhas v3 do IBGE (`centroide`) com amostra real em `data/malhas_rj_ibge.json`.
  3. **Estação mais próxima do Rio de Janeiro vs. amostra `A621`:** o centroide geográfico do município do Rio de Janeiro fica a `5,88 km` de `A636` (Jacarepaguá) e `8,58 km` de `A621` (Vila Militar). Em vez de burlar o Haversine, o sistema mantém `A636` como mais próxima ao centroide, exibe automaticamente `A621` para municípios vizinhos como Nilópolis (`4,83 km`) e permite alternar manualmente entre as 3 estações operantes mais próximas.
  4. **Execução do npm no PowerShell:** contornada a política de scripts usando `npm.cmd` e atualizando o `PATH` após a instalação do Node.js LTS.

## Publicação na Vercel

Importe o repositório na raiz (não em `web/`). A configuração `vercel.json` instala as dependências com os lockfiles existentes, executa os testes, compila o React e encaminha as rotas `/api/*` a uma função Node que reutiliza o Express. As amostras JSON e a configuração do indicador são incluídas na função; o banco persistente continua sendo o Supabase. O cache de uma hora em memória é por instância da função e pode ser descartado pela hospedagem.

Configure `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` nas variáveis de ambiente do projeto Vercel (Production). Nunca publique o arquivo `.env`. `INMET_API_TOKEN` permanece opcional até ser obtido. Após o deploy, confira `/api/health` e `/api/municipios/3303203/painel`; confirme a conexão com o banco e teste as sete telas. A classificação semanal é retrospectiva.


## Auditoria de entrega — 29/11/2026

- Site: https://termocuida.vercel.app . API: /api/health . Repositório: https://github.com/gabgarcia536/TermoCuida .
- PostgreSQL/Supabase foi escolhido por persistência entre deploys e instâncias serverless, integridade relacional (PK/FK) e acesso por credencial exclusiva do servidor. Scripts: [estrutura](termocuida_banco_sql/estrutura.sql) e [carga real](termocuida_banco_sql/carga_real.sql).
- Níveis conforme o enunciado: A = REST sem cadastro, B = acesso com credencial, C = arquivos públicos/exportação. A rota autenticada do INMET ainda não foi validada com credencial ativa. A planilha de normais é nível C. Fontes bibliográficas não são APIs.
- O catálogo `data/amostra.json` registra URLs, coleta, escopo e arquivos reais. Exemplos adicionais de respostas preservadas, em trechos: municípios RJ (UF 33): `[{"id":3300100,"nome":"Angra dos Reis",…}]` em `data/municipios_ibge.json`; malhas RJ (UF 33, intrarregiao=municipio): `[{"id":"3300100","centroide":{"longitude":-44.3856,"latitude":-22.9364},…}]` em `data/malhas_rj_ibge.json`; metadados agregado 9514: `{"id":9514,"nome":"População residente, por sexo, idade e forma de declaração da idade",…}` em `data/metadados_ibge.json`. As reticências indicam campos omitidos. A resposta observada da rota pública de temperatura foi HTTP 204, sem corpo; a amostra A621 foi exportada do portal para 21–27/11/2026 UTC, não dessa rota. A lista de estados está preservada em `data/brasil_ibge.json`.
- Revisão de interface: linguagem simples, foco visível, menu móvel com breakpoint consistente, alternativa em tabela, checklist apenas local. Os resultados da verificação automática de contraste, por tema e por tela, constam no [registro de validação](docs/validacao.md).
- Os prompts utilizados na revisão, os resultados e os commits correspondentes estão no [registro de contribuições](docs/prompts-e-contribuicoes.md).

### Referências de saúde revisadas

- Ministério da Saúde. *Nota Técnica nº 38/2023-CACRIAD/COPID/CGACI/DGCI/SAPS/MS*. 2023. https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/notas-tecnicas/2023/nota-tecnica-conjunta-onda-calor.pdf/view (consulta: 29 nov. 2026).
- Ministério da Saúde. *Ondas de calor*. s.d.. https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/o/ondas-de-calor (consulta: 29 nov. 2026).
- Ministério da Saúde. *Insolação*. s.d.. https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/i/insolacao (consulta: 29 nov. 2026).
- OMS — Escritório Regional para a Europa. *Heat and health in the WHO European Region: updated evidence for effective prevention*. 2021. https://www.who.int/europe/publications/i/item/9789289055406 (consulta: 29 nov. 2026).
- Centers for Disease Control and Prevention (CDC). *Heat and Older Adults (Aged 65+)*. 2024. https://www.cdc.gov/extreme-heat/risk-factors/extreme-heat-and-older-adults-aged-65.html (consulta: 29 nov. 2026).
- Centers for Disease Control and Prevention (CDC). *Heat and Medications – Guidance for Clinicians*. 2025. https://www.cdc.gov/heat-health/hcp/clinical-guidance/heat-and-medications-guidance-for-clinicians.html (consulta: 29 nov. 2026).
- Bouchama, A.; Knochel, J. P. — N Engl J Med, 346(25), 1978–1988. *Heat stroke*. 2002. https://pubmed.ncbi.nlm.nih.gov/12075060/ (consulta: 29 nov. 2026).

## Material de entrega

- [Checklist de validação e resultados HTTP](docs/validacao.md)
- [Registro de prompts e contribuições da dupla](docs/prompts-e-contribuicoes.md)

- [Procedimento para ampliar o histórico e calcular uma referência local](docs/historico-inmet.md).
