-- Adiciona uma legenda pública independente da descrição acessível (alt).
-- Não altera RLS nem permissões: os privilégios existentes são concedidos à tabela.
ALTER TABLE public.site_fotos
  ADD COLUMN IF NOT EXISTS legenda text NOT NULL DEFAULT ''
  CHECK (char_length(legenda) <= 300);

COMMENT ON COLUMN public.site_fotos.legenda IS
  'Texto opcional exibido visualmente junto da foto; independente do atributo alt.';
