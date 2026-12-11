-- Restringe o acesso aos dados apenas a e-mails autorizados.
-- Antes: qualquer usuário logado (e, em opcoes_proposta, até anônimos) lia e alterava tudo.

-- 1. Lista de e-mails autorizados (sem policies: só a função abaixo lê)
CREATE TABLE IF NOT EXISTS public.usuarios_autorizados (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.usuarios_autorizados ENABLE ROW LEVEL SECURITY;

INSERT INTO public.usuarios_autorizados (email) VALUES
  ('renata@renatabenetti.com.br'),
  ('paulo@cristalfilmes.com'),
  ('renatabenetti@uol.com.br')
ON CONFLICT (email) DO NOTHING;

-- 2. Função que diz se o usuário logado está autorizado
CREATE OR REPLACE FUNCTION public.is_usuario_autorizado()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.usuarios_autorizados
    WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

REVOKE ALL ON FUNCTION public.is_usuario_autorizado() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_usuario_autorizado() TO authenticated;

-- 3. Troca todas as policies das tabelas do app por uma única, restrita
DO $$
DECLARE
  t text;
  p record;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'empresa_config', 'clientes', 'produtos',
    'orcamentos', 'orcamento_itens', 'opcoes_proposta'
  ] LOOP
    FOR p IN
      SELECT policyname FROM pg_policies
      WHERE schemaname = 'public' AND tablename = t
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p.policyname, t);
    END LOOP;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format(
      'CREATE POLICY "Somente usuarios autorizados" ON public.%I
         FOR ALL TO authenticated
         USING (public.is_usuario_autorizado())
         WITH CHECK (public.is_usuario_autorizado())',
      t
    );
  END LOOP;
END $$;

-- 4. Storage: logo/arquivos da empresa continuam públicos para leitura,
--    mas só autorizados enviam, alteram ou apagam
DROP POLICY IF EXISTS "Authenticated users can upload empresa assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update empresa assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete empresa assets" ON storage.objects;

CREATE POLICY "Autorizados enviam empresa assets" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'empresa-assets' AND public.is_usuario_autorizado());

CREATE POLICY "Autorizados alteram empresa assets" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'empresa-assets' AND public.is_usuario_autorizado());

CREATE POLICY "Autorizados apagam empresa assets" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'empresa-assets' AND public.is_usuario_autorizado());
