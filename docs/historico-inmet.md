# Histórico de calor por estação e por ano

O município usa a estação automática operante mais próxima do seu centroide. Cada máximo diário observado (UTC) é comparado com a normal de máxima do mês da estação convencional georreferenciada mais próxima da automática. A tela mostra as duas estações e a distância entre elas. Uma referência vizinha pode diferir em altitude, relevo e exposição urbana. A distância serve para interpretar essa aproximação.

## Referência e regra

A planilha TMAX 1991–2020 do INMET tem 190 estações. O arquivo de referência do projeto conserva 186 com coordenadas identificadas pelo código da estação. A primeira fonte de coordenadas foi uma cópia do catálogo convencional do INMET (136 correspondências por código e UF). Outras 50 foram localizadas no inventário ISD do NCEI pelo código OMM brasileiro. As quatro sem coordenadas verificadas ficaram fora da seleção. Os campos ausentes da planilha permanecem nulos. URLs e assinaturas dos arquivos-fonte estão em [normais mensais](../data/normais_tmax_1991_2020.json).

O [INMET explica o desvio de 5 °C e sua persistência em avisos previstos](https://portal.inmet.gov.br/noticias/inmet-emite-alerta-para-onda-de-calor-nos-pr%C3%B3ximos-dias). Neste trabalho, a regra é retrospectiva: máxima observada estritamente maior que a normal mensal + 5 °C por pelo menos três dias consecutivos. Cada dia usa o seu mês. A margem e a duração podem ser alteradas em [config/alerta.json](../config/alerta.json). As cores descrevem a semana exibida; a classificação não equivale a aviso oficial ou a risco clínico individual.

O histórico conta todos os dias pertencentes a sequências confirmadas e os distribui por ano civil, inclusive quando a sequência atravessa 31 de dezembro. Um pico isolado não entra no total. Dias ausentes interrompem a sequência. Uma máxima parcial acima do limite confirma que o dia ultrapassou o limite. Uma leitura parcial abaixo não permite excluir um pico. Em anos incompletos, leia o número como um mínimo observado e confira as duas contagens: dias registrados e dias avaliáveis.

## Cobertura em 29 de novembro de 2026

O arquivo anual fornecido tem 136.132 registros diários de 562 estações entre 1º de janeiro e 31 de outubro. A amostra A621 acrescenta 21–27 de novembro. A distribuição dos dias varia por estação. O banco recebeu as séries por chave (estação, dia) com preservação dos registros existentes. A659 e A773 estão no acervo e não constavam do catálogo operacional local. Foram cadastradas para preservar a integridade das séries, sem atribuir situação operacional ou coordenadas não verificadas. Não participam da seleção automática até o catálogo fornecer os campos necessários.

Para atualizar o arquivo anual a partir de um ZIP oficial, rode `python scripts/importar-inmet.py caminho/2026.zip --ano 2026`. A importação lê todos os dias válidos de cada estação. O servidor combina arquivo e banco, sem duplicar datas. Na semana solicitada, lacunas continuam visíveis. Quando nenhum dos sete dias tem observação, o painel apresenta separadamente o último período histórico disponível. O período-base das normais (1991–2020) é independente das observações de 2026.
