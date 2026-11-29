-- TermoCuida: estrutura aplicada ao PostgreSQL/Supabase.
-- Executar em um banco novo; o projeto existente já possui estas tabelas.
create table public.estacoes (
 codigo_estacao text primary key, nome text not null, uf text not null check (length(uf)=2), latitude double precision check(latitude between -90 and 90), longitude double precision check(longitude between -180 and 180), situacao text, entidade text, tipo text, fonte text not null, data_coleta date, importado_em timestamptz not null default now(), is_teste boolean not null default false
);
create table public.municipios (
 codigo_ibge integer primary key, nome text not null, uf text not null check(length(uf)=2), latitude double precision check(latitude between -90 and 90), longitude double precision check(longitude between -180 and 180), codigo_estacao text references public.estacoes(codigo_estacao), fonte text not null, data_coleta date, importado_em timestamptz not null default now(), is_teste boolean not null default false
);
create table public.temperaturas (
 codigo_estacao text not null references public.estacoes(codigo_estacao), data_referencia date not null, fuso_horario text not null default 'UTC', temperatura_maxima numeric, temperatura_minima numeric, umidade_media numeric check(umidade_media between 0 and 100), registros_validos integer not null check(registros_validos between 0 and 24), coletado_em timestamptz, fonte text not null, data_coleta date, importado_em timestamptz not null default now(), is_teste boolean not null default false, primary key(codigo_estacao,data_referencia), check(temperatura_minima <= temperatura_maxima)
);
create table public.populacao_idosa (
 codigo_ibge integer not null references public.municipios(codigo_ibge), ano_referencia integer not null, populacao_total bigint not null check(populacao_total>=0), populacao_60_mais bigint not null check(populacao_60_mais>=0 and populacao_60_mais<=populacao_total), fonte text not null, data_coleta date, importado_em timestamptz not null default now(), is_teste boolean not null default false, primary key(codigo_ibge,ano_referencia)
);
create index municipios_estacao_idx on public.municipios(codigo_estacao);
alter table public.estacoes enable row level security;
alter table public.municipios enable row level security;
alter table public.temperaturas enable row level security;
alter table public.populacao_idosa enable row level security;
revoke all on public.estacoes, public.municipios, public.temperaturas, public.populacao_idosa from public, anon, authenticated;
grant select,insert,update,delete on public.estacoes, public.municipios, public.temperaturas, public.populacao_idosa to service_role;
