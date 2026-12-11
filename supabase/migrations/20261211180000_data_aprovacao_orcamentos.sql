alter table public.orcamentos add column if not exists data_aprovacao timestamptz;

-- Propostas já aprovadas antes desta coluna existir: usa a data de criação como aproximação.
update public.orcamentos
set data_aprovacao = data_criacao
where status in ('aprovado', 'realizado', 'fechado') and data_aprovacao is null;
