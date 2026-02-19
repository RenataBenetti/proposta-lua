
CREATE TABLE public.opcoes_proposta (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL,
  valor TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.opcoes_proposta ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view opcoes_proposta"
ON public.opcoes_proposta FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can insert opcoes_proposta"
ON public.opcoes_proposta FOR INSERT
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete opcoes_proposta"
ON public.opcoes_proposta FOR DELETE
USING (true);
