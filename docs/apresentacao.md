# Roteiro de apresentação — TermoCuida (até 5 minutos)

**Demonstração:** https://termocuida.vercel.app  
**Código:** https://github.com/gabgarcia536/TermoCuida

Sugestão de divisão entre os dois integrantes; ajustem conforme as contribuições reais. Não é necessário apresentar slides se o professor aceitar a demonstração ao vivo.

## 0:00–0:40 — Integrante 1: problema e objetivo
“Nosso projeto é o TermoCuida, um sistema web informativo de vigilância em saúde climática. O calor excessivo pode prejudicar a saúde das pessoas idosas. Nosso público são cuidadores, famílias, instituições de longa permanência e gestores locais. Cruzamos dados meteorológicos do INMET com a população de 60 anos ou mais do Censo 2022 do IBGE, para apoiar ações preventivas.”

## 0:40–1:25 — Integrante 1: município e arquitetura
[Abra Município; escolha RJ e pesquise Nilópolis.]
“O servidor associa o município à estação meteorológica operante mais próxima pelo cálculo de Haversine, usando coordenadas do IBGE. Em Nilópolis, a estação associada é A621, Vila Militar, a aproximadamente 4,8 km. O front-end é React e TypeScript; o servidor Node.js consulta as fontes e o PostgreSQL no Supabase. O código está no GitHub e a hospedagem na Vercel. O banco tem quatro tabelas relacionadas: estações, municípios, temperaturas e população idosa.”

## 1:25–2:30 — Integrante 1: monitoramento
[Abra Monitoramento e mostre o gráfico e o aviso do Plano B.]
“O gráfico mostra máximas e mínimas da série disponível. Neste exemplo real, de 21 a 27 de novembro de 2026, registramos máxima de 37,8 °C e cinco dias seguidos acima de 33,45 °C. O critério acadêmico configurável usa três dias seguidos. A referência é uma média regional exploratória de novembro, acrescida de 5 °C, baseada em normais oficiais do INMET; não é um aviso oficial nem uma normal específica da estação. O INMET retornou HTTP 204 na rota pública de medições. Por isso o Plano B apresenta uma amostra real, com a data indicada, sem inventar temperaturas ou preencher lacunas com zero.”

## 2:30–3:15 — Integrante 2: população
[Abra População Idosa.]
“O Censo 2022 registra em Nilópolis 146.774 habitantes, dos quais 29.542 têm 60 anos ou mais, aproximadamente 20,13%. Somamos as faixas etárias a partir dos 60 e dividimos pelo total de moradores. São pessoas potencialmente expostas, não casos confirmados de doença.”

## 3:15–4:05 — Integrante 2: prevenção e checklist
[Abra Cuidados; depois Modo Cuidador e marque um item.]
“O sistema oferece orientações de prevenção e sinais de emergência, com fontes oficiais e linguagem simples. O checklist permite acompanhar cuidados diários, sem cadastrar pacientes. As marcações são salvas somente no navegador. Todas as telas lembram que o sistema não substitui atendimento de saúde e indicam o SAMU 192.”

## 4:05–4:45 — Integrante 2: transparência e testes
[Abra Sobre os Dados; mostre fontes, metodologia e referências. Se houver tempo, Histórico Anual.]
“O sistema documenta URLs, datas de coleta, metodologia, referências e limitações. Oito testes automatizados verificam cálculos, estação mais próxima, regra de alerta, lacunas, contingência e escopo da referência regional. O histórico anual ainda é parcial; não extrapolamos uma semana de novembro para o ano inteiro.”

## 4:45–5:00 — Encerramento
“O TermoCuida demonstra como integrar dados públicos de clima e saúde para orientar ações de prevenção, com transparência e respeito à privacidade. Obrigado.”

## Antes da apresentação
- Confirme o fluxo com Nilópolis (A621). Abra também a versão no celular.
- Tenha prints da demonstração caso a internet da sala falhe.
- Confirme os números na tela antes de falar. Não apresente a amostra como tempo real.
- Ensaiem em dupla; cada pessoa deve explicar suas contribuições reais.
