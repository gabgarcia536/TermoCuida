# Banco TermoCuida

Estrutura e carga inicial aplicadas no Supabase. Para reproduzir em um banco novo, execute estrutura.sql e depois carga_real.sql. A carga é repetível, sem duplicação.

- 665 estações, 92 municípios do RJ, sete agregados diários UTC da estação A621 (168 medições), uma linha populacional do Rio de Janeiro (Censo 2022).
- Fontes e data de coleta registradas em cada tabela. A amostra meteorológica foi exportada pelo portal INMET, não pelo endpoint REST de medições.
- RLS ativo; acesso direto de anon e authenticated revogado; backend autorizado via service_role, exclusivamente no servidor.
- Coordenadas municipais e associação com estação ainda não preenchidas: exigem fonte oficial de coordenadas e cálculo da estação mais próxima. População e temperatura dos demais municípios dependem de consultas futuras.
- Não inclui integração automática, regra de alerta, interface nem fallback implementado.
