# Ampliação do histórico meteorológico A621

Status: aguardando arquivos oficiais; nenhum registro anual adicional foi importado.

## Fontes
- Catálogo INMET: https://apitempo.inmet.gov.br/estacoes/T — A621 iniciou em abril de 2007, conforme o campo DT_INICIO_OPERACAO da amostra real.
- Acervo anual: https://portal.inmet.gov.br/dadoshistoricos/ — arquivos de todas as estações automáticas, um ZIP por ano.
- https://portal.inmet.gov.br/uploads/dadoshistoricos/2025.zip
- https://portal.inmet.gov.br/uploads/dadoshistoricos/2026.zip (o ano corrente ainda é parcial).
- Normais oficiais: https://portal.inmet.gov.br/normais — a planilha TMAX 1991–2020 não contém A621.

## Procedimento de importação
1. Extrair dos ZIPs apenas o CSV cujo nome contém _A621_. Preservar cabeçalhos e metadados originais.
2. Validar estação, datas, horários UTC, valores ausentes (-9999 ou branco), duplicatas e cobertura de horas. Calcular máxima e mínima por dia UTC a partir dos extremos horários, umidade média a partir das observações válidas e registrar a quantidade de horas.
3. Manter a origem anual e data real de coleta; não preencher lacunas. Não substituir medições mais completas por registros incompletos. Preservar a amostra de novembro de 2026.
4. Importar registros diários reais na tabela temperaturas por (codigo_estacao,data_referencia), com is_teste=false, após inspeção de qualidade. Conferir contagem por ano e cobertura. O endpoint de histórico está preparado para ler páginas de 500 linhas, evitando truncamento de séries longas.
5. Para referência **específica** de A621, proposta exploratória: usar 2015–2024 como período-base separado dos anos de avaliação (2025 em diante). Calcular média das máximas diárias de cada mês por ano, depois média das médias mensais anuais, com cobertura explícita. Definir previamente critério de qualidade (por exemplo, dias completos com 24 máximas horárias válidas e mínimo de 90% dos dias por mês, exigindo os dez anos válidos para cada mês); mês insuficiente fica indisponível. É uma referência histórica calculada pela dupla, não uma normal oficial de 30 anos nem um limiar clínico.
6. Se obtidos os arquivos suficientes, aplicar a cada dia o limite do seu mês (referência mensal + 5 °C), contabilizando apenas sequências de pelo menos três dias consecutivos e interrompendo por lacunas. Registrar cobertura, período-base, método, fonte oficial dos dados e a diferença entre indicador acadêmico e aviso oficial. Manter o limite regional de novembro até que a referência local seja efetivamente calculada e revisada.

O histórico anual é desafio extra. A versão atual permanece com a amostra real de 21–27/11/2026; a contagem anual de calor extremo continua indisponível. Não se declara ano completo com lacunas, nem se usa a referência de novembro nos demais meses.

## Plano B nacional

O script `scripts/importar-inmet.py` processa o ZIP anual oficial de todas as estações, não só A621. O workflow `.github/workflows/importar-inmet.yml` tenta baixar e gerar `data/temperaturas_nacionais_inmet.json`, com a última janela histórica disponível de cada estação. A tentativa de 29/11/2026 falhou no download (curl 56, conexão encerrada pelo servidor); nenhuma medição adicional foi publicada. O arquivo pode ser gerado localmente com `python scripts/importar-inmet.py caminho/2026.zip --ano 2026`. O backend lê as amostras por código, preserva datas e mantém o indicador indisponível onde não há referência local. Este arquivo contém janelas históricas, não um histórico anual completo nem os últimos sete dias em tempo real.

## Acervo nacional fornecido em 29/11/2026

O ZIP entregue pelo estudante contém 634 CSVs, de 01/01/2026 a 31/10/2026. A consolidação local gerou 136.132 registros diários em 562 estações de 26 UFs (20.170 dias com menos de 24 máximas horárias válidas). SHA-256 do ZIP: e50640dee9556273fcdf02874fc88518c5a82a377e3780eb0fcdf202cb9006fd. O JSON compacto `data/temperaturas_nacionais_inmet.json` usa as colunas data, máxima, mínima, umidade média e quantidade de horas. O backend aceita também o formato anterior. O arquivo deve ser incluído no repositório para ativar a cobertura nacional; não está sendo declarado importado nesta revisão. O histórico combina arquivo e banco sem duplicar datas e preserva a amostra de novembro de A621. Dados parciais não são extrapolados; a referência acadêmica de novembro continua restrita à A621.
