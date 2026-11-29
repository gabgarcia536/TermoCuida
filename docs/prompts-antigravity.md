# Prompts usados pela dupla no Google Antigravity

Gabriel Garcia e Pietro Monteiro utilizaram os dois prompts abaixo durante o desenvolvimento do TermoCuida. Os textos registram as instruções dadas à ferramenta naquela etapa. O [README](../README.md) descreve a regra de alerta, as fontes e o acervo da versão publicada.

## Primeiro prompt — especificação e validação das fontes

```text
# PROJETO ACADÊMICO — TERMOCUIDA

## 1. PAPEL E MODO DE TRABALHO

Você é um engenheiro full-stack sênior ajudando uma dupla de estudantes de Programação Web.

Antes de escrever código:

1. Liste suas suposições.
2. Teste cada endpoint ou arquivo de dados informado e mostre a resposta real, status HTTP e campos principais.
3. Se algo não existir ou falhar, pare e informe o problema. Não invente endpoints, campos ou dados.

Trabalhe em etapas pequenas e explique cada arquivo criado em duas linhas, para que os estudantes consigam defender o código.

## 2. IDENTIFICAÇÃO DO SISTEMA

Nome: TermoCuida.

Tema: Sistema de alerta de calor extremo e estimativa da população idosa exposta a partir de dados meteorológicos do INMET.

Área: Vigilância em saúde, clima, ondas de calor e população idosa.

Público-alvo: cuidadores, instituições de longa permanência para idosos (ILPIs), famílias e gestores locais.

Objetivo: avisar sobre calor extremo, apresentar a população idosa potencialmente exposta e disponibilizar orientações preventivas de saúde.

## 3. TECNOLOGIAS

- Front-end: React e TypeScript.
- Backend: Node.js.
- Banco de dados persistente: PostgreSQL, utilizando Supabase.
- Versionamento: GitHub.
- Interface responsiva, mobile first e em português do Brasil.

O banco de dados Supabase já foi criado e possui dados reais importados. Não criar outro banco de dados.

URL do projeto Supabase:
https://nvmufmjajokfiqabhfde.supabase.co

As credenciais serão configuradas posteriormente em variáveis de ambiente, exclusivamente no servidor.

## 4. BANCO DE DADOS EXISTENTE

Tabela estacoes:

- codigo_estacao (PK)
- nome
- uf
- latitude
- longitude
- situacao
- entidade
- tipo
- fonte
- data_coleta
- importado_em
- is_teste

Tabela municipios:

- codigo_ibge (PK)
- codigo_estacao (FK)
- nome
- uf
- latitude
- longitude
- fonte
- data_coleta
- importado_em
- is_teste

Tabela temperaturas:

- codigo_estacao (FK)
- data_referencia
- fuso_horario
- temperatura_maxima
- temperatura_minima
- umidade_media
- registros_validos
- fonte
- data_coleta
- importado_em
- is_teste

Chave primária composta: codigo_estacao e data_referencia.

Tabela populacao_idosa:

- codigo_ibge (FK)
- ano_referencia
- populacao_total
- populacao_60_mais
- fonte
- data_coleta
- importado_em
- is_teste

Chave primária composta: codigo_ibge e ano_referencia.

O banco possui inicialmente 665 estações meteorológicas, 92 municípios do Rio de Janeiro, sete registros diários de temperatura e os indicadores populacionais da capital.

Não apagar ou substituir os registros existentes. Não criar tabelas duplicadas.

O servidor deve consultar as APIs oficiais, gravar os resultados no banco com data de coleta e fornecer os dados ao front-end.

## 5. FONTES OFICIAIS

INMET — Instituto Nacional de Meteorologia:

https://apitempo.inmet.gov.br/estacoes/T

Endpoint de estações já testado com sucesso.

Endpoint de medições de temperatura:

https://apitempo.inmet.gov.br/token/estacao/{data_inicio}/{data_fim}/{codigo_estacao}/{token}

Ou formato equivalente indicado na documentação oficial:

https://portal.inmet.gov.br/manual/manual-de-uso-da-api-estacoes

Se exigir token ou falhar, informe imediatamente. Não invente medições.

IBGE — Malhas territoriais para centroides municipais:

https://servicodados.ibge.gov.br/api/v3/malhas/estados/{UF}/metadados?intrarregiao=municipio

IBGE — Projeções populacionais:

https://servicodados.ibge.gov.br/api/v1/projecoes/populacao/municipios/{codigo_ibge}

IBGE — Censo Demográfico:

https://servicodados.ibge.gov.br/api/v3/agregados/9514/periodos/2022/variaveis/93?localidades=N6[{codigo_ibge}]

Caso o endpoint de projeções não retorne faixas etárias, utilize os agregados do Censo 2022 ou o banco de dados existente.

## 6. PLANO B — DADOS LOCAIS REAIS

Se qualquer API falhar, utilizar exclusivamente os arquivos JSON reais da pasta data/:

- data/estacoes.json
- data/municipios.json
- data/temperaturas_exemplo.json
- data/populacao_exemplo.json

Exibir aviso visual informando o uso de dados locais, indicando data e hora da coleta.

Não substituir municípios sem dados por dados de outras cidades. Exibir mensagem informando a ausência de medições.

## 7. REQUISITOS DE NEGÓCIO

### Associação município-estação

Cada município deve ser associado à estação meteorológica operante mais próxima pelo cálculo geodésico de Haversine, utilizando o centroide municipal do IBGE.

Exibir na interface:

- Código e nome da estação.
- Distância em linha reta até o município, em quilômetros.
- Se a estação mais próxima estiver inoperante ou sem dados recentes, exibir a estação operante subsequente e informar a situação.

### Regra de calor extremo

Definir a regra em arquivo de configuração:

config/alerta.json

Critérios:

- Temperatura máxima diária igual ou superior ao limite estabelecido no arquivo.
- Ocorrência durante três ou mais dias consecutivos.
- Ausência de medições em determinado dia interrompe a sequência consecutiva. Dias sem medição devem ser tratados como lacuna de dados (null), nunca como zero grau.

Níveis de alerta:

- Normal: temperaturas abaixo do limite ou sequência inferior a três dias.
- Alerta Laranja: três dias consecutivos no limite ou acima dele.
- Alerta Vermelho: cinco ou mais dias consecutivos no limite ou acima dele.

A alteração do limite no arquivo de configuração deve refletir imediatamente na interface sem necessidade de alterar o código.

### População idosa exposta

Apresentar:

- População total do município.
- População com 60 anos ou mais.
- Percentual de idosos em relação à população total do município.

Fórmula:

(populacao_60_mais / populacao_total) * 100

Apresentar aviso metodológico:

"Esses números representam população residente potencialmente exposta, segundo o Censo 2022 do IBGE, e não casos clínicos confirmados."

## 8. TELAS DA APLICAÇÃO

1. Seleção de município: escolha de estado e município, apresentando a estação vinculada e a distância calculada.
2. Monitoramento e alerta: temperatura dos últimos sete dias, status do alerta, nível de risco e gráfico temporal.
3. População exposta: dados demográficos da população idosa do município selecionado.
4. Cuidados e prevenção: orientações de saúde para calor extremo, hidratação, ventilação e sinais de desidratação.
5. Modo cuidador: checklist diário interativo, com confirmação visual e armazenamento local no navegador.
6. Histórico anual: visualização das medições disponíveis por ano, indicando dias no ano e cobertura dos dados.
7. Sobre os dados: documentação das fontes oficiais, níveis de acesso, limitações metodológicas e funcionamento do Plano B.

## 9. ACESSIBILIDADE E PADRÕES VISUAIS

- Contraste visual adequado conforme WCAG AA.
- Alternância entre modo claro e modo escuro.
- Não utilizar apenas cores para indicar níveis de alerta. Incluir texto e ícones informativos.
- Gráficos acessíveis, com tabelas equivalentes disponíveis.
- Formulários com rótulos explícitos e mensagens de erro descritivas.
- Rodapé:

"Informativo. Não substitui atendimento de saúde. Emergência: SAMU 192."

## 10. TESTES E DOCUMENTAÇÃO

Criar testes para:

- Cálculo de população idosa.
- Proporção de idosos.
- Identificação da estação mais próxima.
- Regra de calor extremo durante três dias consecutivos.
- Ausência de medições.
- Falha das APIs e acionamento do Plano B.
- Alteração do limite no arquivo de configuração.

Criar README contendo:

- Problema e objetivo.
- Público-alvo.
- Fontes, níveis de acesso e endpoints.
- Exemplos reais de respostas.
- Esquema do banco e relacionamentos.
- Instruções de instalação e execução.
- Variáveis de ambiente necessárias, sem valores secretos.
- Limitações.
- Prompts utilizados.
- Correções realizadas.
- Funcionamento do Plano B.

## 11. FORA DO ESCOPO

Não implementar previsão do tempo, notificações, cadastro de usuários, prontuários, diagnósticos, pagamentos ou funcionalidades não solicitadas.

## 12. ORDEM DE DESENVOLVIMENTO

Etapa 1: validar fontes e apresentar o plano técnico.

Etapa 2: conectar ao banco de dados existente.

Etapa 3: implementar seleção de municípios e estações.

Etapa 4: integrar dados meteorológicos e populacionais.

Etapa 5: desenvolver o painel e a regra de alerta.

Etapa 6: implementar cuidados e checklist.

Etapa 7: implementar Plano B e histórico anual.

Etapa 8: testes, acessibilidade, documentação e versionamento.

Trabalhar em etapas pequenas, mantendo commits separados no GitHub.

Comece apresentando o plano técnico e a validação das fontes. Não invente dados nem prossiga silenciosamente diante de falhas.
```

## Segundo prompt — continuidade após os testes das fontes

```text
Autorizo o prosseguimento do desenvolvimento do TermoCuida.

1. NODE.JS

Autorizo a instalação do Node.js LTS pelo gerenciador oficial winget. Após a instalação, verifique as versões do Node.js e npm e a disponibilidade no PATH.

2. API DO INMET

Ainda não possuímos um token válido do INMET.

Implemente o suporte à variável de ambiente INMET_API_TOKEN, exclusivamente no servidor, para possibilitar a integração posteriormente.

Enquanto isso, mantenha o Plano B funcional, utilizando exclusivamente as amostras reais do INMET armazenadas no Supabase e nos arquivos JSON locais.

Documente os retornos HTTP 204 e a necessidade de validar o acesso autenticado. Não invente endpoints, tokens ou medições e não substitua a fonte oficial.

3. REGRA DE ALERTA

Autorizo a criação do arquivo config/alerta.json inicialmente com:

{
  "validado": false,
  "limite_temperatura_c": null,
  "dias_consecutivos": 3
}

Enquanto não houver um limite devidamente fundamentado, apresente o alerta como indisponível, sem classificar incorretamente o risco.

Posteriormente, utilizaremos fontes oficiais do INMET para fundamentar a regra acadêmica, distinguindo-a dos critérios oficiais de emissão de avisos meteorológicos.

4. BANCO DE DADOS

Utilize exclusivamente o projeto TermoCuida já existente no Supabase.

A API de Malhas do IBGE identificada nos testes está autorizada para obter os centroides municipais e calcular a distância até a estação meteorológica operante mais próxima.

Não exclua registros existentes, não desative o RLS e não exponha credenciais.

5. CONTINUIDADE

Prossiga com a Etapa 2 e as demais etapas do plano técnico apresentado.

Respeite integralmente os requisitos do trabalho acadêmico. Execute testes reais e informe eventuais impedimentos.

Solicite minha intervenção somente quando houver necessidade de credenciais, permissões do sistema ou decisões que possam alterar os requisitos do professor.

Mantenha a documentação atualizada e preserve todos os arquivos reais do Plano B.
```
