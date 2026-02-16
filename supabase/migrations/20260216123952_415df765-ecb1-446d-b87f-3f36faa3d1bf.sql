
ALTER TABLE public.orcamentos
  ADD COLUMN titulo_proposta text,
  ADD COLUMN objeto text,
  ADD COLUMN prazo_entrega text,
  ADD COLUMN nome_responsavel text,
  ADD COLUMN cidade text;

ALTER TABLE public.empresa_config
  ADD COLUMN cidade text,
  ADD COLUMN nome_responsavel text;
