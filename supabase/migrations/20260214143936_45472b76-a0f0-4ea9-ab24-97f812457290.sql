
-- Tabela de configurações da empresa
CREATE TABLE public.empresa_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_fantasia text,
  razao_social text,
  cnpj text,
  endereco text,
  email text,
  telefone text,
  site text,
  redes_sociais text,
  logo_url text,
  texto_rodape text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.empresa_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view empresa_config"
  ON public.empresa_config FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert empresa_config"
  ON public.empresa_config FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update empresa_config"
  ON public.empresa_config FOR UPDATE TO authenticated USING (true);

-- Tabela de clientes
CREATE TABLE public.clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  empresa text,
  email text,
  telefone text,
  observacoes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view clientes"
  ON public.clientes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert clientes"
  ON public.clientes FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update clientes"
  ON public.clientes FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete clientes"
  ON public.clientes FOR DELETE TO authenticated USING (true);

-- Tabela de produtos
CREATE TABLE public.produtos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text,
  categoria text NOT NULL DEFAULT 'podcast',
  valor_padrao numeric(10,2) NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view produtos"
  ON public.produtos FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert produtos"
  ON public.produtos FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update produtos"
  ON public.produtos FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete produtos"
  ON public.produtos FOR DELETE TO authenticated USING (true);

-- Tabela de orçamentos
CREATE TABLE public.orcamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  data_criacao timestamptz NOT NULL DEFAULT now(),
  validade text DEFAULT 'Proposta válida por 10 dias',
  condicoes_pagamento text,
  observacoes_gerais text,
  valor_total numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'rascunho',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.orcamentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view orcamentos"
  ON public.orcamentos FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert orcamentos"
  ON public.orcamentos FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update orcamentos"
  ON public.orcamentos FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete orcamentos"
  ON public.orcamentos FOR DELETE TO authenticated USING (true);

-- Tabela de itens do orçamento
CREATE TABLE public.orcamento_itens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  orcamento_id uuid NOT NULL REFERENCES public.orcamentos(id) ON DELETE CASCADE,
  produto_id uuid REFERENCES public.produtos(id) ON DELETE SET NULL,
  descricao_item text NOT NULL,
  quantidade integer NOT NULL DEFAULT 1,
  valor_unitario numeric(10,2) NOT NULL DEFAULT 0,
  valor_total_item numeric(10,2) NOT NULL DEFAULT 0
);

ALTER TABLE public.orcamento_itens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view orcamento_itens"
  ON public.orcamento_itens FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert orcamento_itens"
  ON public.orcamento_itens FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update orcamento_itens"
  ON public.orcamento_itens FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete orcamento_itens"
  ON public.orcamento_itens FOR DELETE TO authenticated USING (true);

-- Trigger para atualizar updated_at na empresa_config
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_empresa_config_updated_at
  BEFORE UPDATE ON public.empresa_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
