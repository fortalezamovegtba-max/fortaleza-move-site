-- Restringe os privilégios das tabelas de conteúdo dos sites.
-- O RLS continua responsável por limitar as linhas que cada usuário pode acessar.
-- O schema public é compartilhado com outros sistemas; por isso, esta migração
-- altera somente as cinco tabelas explicitamente pertencentes ao conteúdo do site.

REVOKE ALL PRIVILEGES ON TABLE
  public.site_fotos,
  public.site_itens,
  public.site_posts,
  public.site_settings,
  public.site_texts
FROM anon, authenticated;

-- Leitura pública permanece disponível; o RLS limita o conteúdo público.
GRANT SELECT ON TABLE
  public.site_fotos,
  public.site_itens,
  public.site_posts,
  public.site_settings,
  public.site_texts
TO anon, authenticated;

-- Escrita continua exclusiva de usuários autenticados e sujeita às políticas RLS.
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.site_fotos,
  public.site_itens,
  public.site_posts,
  public.site_settings,
  public.site_texts
TO authenticated;
