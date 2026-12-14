# Pendências — Fortaleza Move

> Auditoria consolidada em 14/12/2026. Base: branch `main` no commit `1174d1b954ed384f9509a429dfa2c56b6d92b8ce`. Consultas de banco foram somente leitura no Supabase compartilhado `xefeimjmvofeujcqlnuv` (PostgreSQL 17.11).

## Concluído e verificado

- Projeto Supabase ativo e saudável; migração `20261214032901_site_tables_least_privilege` registrada.
- Edge Function `contato-publico-move` ACTIVE, versão 3. O handler valida origem/hostname, token Turnstile, ação `contato`, campos e grava com credencial de servidor, fixando `site = 'move'`.
- O responsável informou que cadastrou o segredo Turnstile e enviou um formulário de teste. Nenhum valor de segredo foi lido.
- A função Move e a função FDS são separadas; a função FDS `contato-publico` também está ACTIVE, versão 5.
- O formulário não faz INSERT direto do navegador em `site_leads`.
- RLS ativo nas tabelas do site. A leitura pública de fotos e itens exige `live = true`; posts exigem `publicado = true`.
- A migração de privilégio mínimo removeu privilégios amplos de `anon` e `authenticated` nas tabelas de conteúdo. As permissões de escrita permanecem sob RLS.
- `site_leads` não concede acesso direto a `anon`; `authenticated` lê e exclui conforme RLS e só atualiza a coluna `lida`. A Edge Function usa `service_role`.
- O bucket `site-fotos` é público, limitado a 5 MiB e JPEG/PNG/WebP. As policies de Storage limitam escrita/alteração/exclusão a usuário autenticado com papel de editor/dono e pasta `digital/` ou `move/`.
- Conteúdo escondido não é exibido no site público.
- Banner principal separado da galeria e controlado pelo painel; o banner público só carrega se estiver publicado.
- Botão **Salvar descrição** implementado no painel. Salva `alt` (texto acessível), não uma legenda visual.
- PR #15 mesclada; os dois workflows consultados terminaram SUCCESS, e os testes de segurança registraram 13 aprovados.
- PR #16 mesclada; verificações, 24 testes automatizados e Gitleaks passaram (2/2 jobs).
- PR #18 mesclada; migração de privilégio mínimo registrada no Supabase.
- Não há pull requests abertas no repositório Move no momento da auditoria.

## Pendências e decisões

1. **MFA obrigatório:** a função `private.site_2fa_ok()` aceita contas sem fator verificado. Definir política para dono/administradores e recuperação antes de alterar.
2. **Legenda visível nas fotos:** se o texto digitado deve aparecer junto da imagem, falta campo próprio e renderização pública. O botão atual salva somente o atributo acessível `alt`.
3. **Cabeçalhos HTTP e CSP:** a verificação externa de 14/12/2026 confirmou HSTS (`max-age=31556952`), mas não encontrou CSP como cabeçalho HTTP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy ou Permissions-Policy. Na branch deste PR, as 9 páginas HTML com `<head>` agora possuem CSP via meta tag. A política da página principal mantém permitidos os recursos necessários ao Supabase e ao Cloudflare Turnstile (`challenges.cloudflare.com`) em `script-src`, `connect-src` e `frame-src`; os estilos inline existentes também foram considerados. Foi criado teste automatizado que verifica a cobertura das páginas e a presença das permissões do Turnstile; os testes de segurança, Turnstile, sintaxe JavaScript e Gitleaks concluíram SUCCESS no commit mais recente desta branch. **Cabeçalhos HTTP continuam pendentes:** a zona raiz `fortalezadigitalsecurity.com.br` consultada na Cloudflare aparece com status `pending`; o subdomínio Move não aparece como zona separada, e não há confirmação de que o tráfego esteja passando pela Cloudflare. Nenhuma regra foi aplicada e o DNS não foi alterado. Quando a zona estiver ativa e o proxy confirmado, aplicar cabeçalhos específicos para Move: CSP permitindo scripts e frames do Turnstile, conexões ao Turnstile e Supabase, recursos locais e estilos inline; X-Frame-Options `DENY`; X-Content-Type-Options `nosniff`; Referrer-Policy `strict-origin-when-cross-origin`; Permissions-Policy restringindo câmera, microfone, geolocalização e pagamentos. Manter HSTS atual, sem preload ou ampliação de escopo. TLS 1.3 válido; HTTP redireciona com 301 para HTTPS. Certificados FDS e Move vencem em 27/01/2027 e 10/02/2027, respectivamente (datas verificadas em 14/12/2026).
   **Configuração preparada para o cabeçalho HTTP CSP Move (ainda não aplicada):**
   ```
   default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://xefeimjmvofeujcqlnuv.supabase.co; font-src 'self' data:; connect-src 'self' https://xefeimjmvofeujcqlnuv.supabase.co https://challenges.cloudflare.com; object-src 'none'; frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
   ```
   Cabeçalhos adicionais: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`. Manter HSTS atual. A CSP permite os domínios exigidos pelo Turnstile em `script-src` e `frame-src`, conforme a documentação oficial da Cloudflare.
4. **Backup do Storage:** o backup do painel guarda dados e URLs, mas não os bytes das imagens. Definir retenção e teste de restauração dos objetos.
5. **Chave pública Supabase:** o site ainda usa chave pública legada `anon`. Planejar migração para `sb_publishable_` junto com FDS e outros clientes do mesmo projeto. A chave pública não é segredo.
6. **DNS e domínio:** não foram alterados nem auditados nesta rodada; manter como etapa separada.

### Decisão registrada — fora das pendências recorrentes

A proteção contra senhas vazadas do Supabase Auth foi adiada por decisão do responsável, sem prazo definido, até nova decisão expressa. Não contratar nem iniciar upgrade do plano. Em auditorias futuras, não reapresentar como tarefa pendente; se o alerta técnico continuar visível, tratá-lo apenas como limitação conhecida e decisão adiada.

## Pull requests e histórico

- PR #11: filtro de conteúdo escondido; encerrada sem merge e incorporada na integração PR #16.
- PR #12: botão de salvar descrição isolado; encerrada como substituída pela PR #14.
- PR #14: banner e salvamento de descrição; encerrada sem merge, incorporada na PR #16.
- PR #15: proteção Turnstile Move; mesclada.
- PR #16: integração de conteúdo publicado, banner e Turnstile; mesclada.
- PR #18: privilégios mínimos nas tabelas de conteúdo; mesclada.
- Não há PR aberta no repositório Move nesta auditoria.

## Limites desta auditoria

- Nenhuma alteração de banco, tabela, policy, grant, Storage, segredo, DNS ou publicação foi executada.
- O teste manual do formulário foi informado pelo responsável; a auditoria confirmou que a Edge Function está ACTIVE, mas não repetiu um envio real para evitar criar registros adicionais.
- Não foram executados testes de login/MFA, restauração do Storage ou auditoria externa dos cabeçalhos HTTP.


## Legendas visíveis das fotos — implementação em revisão

- Foi preparada uma coluna `legenda` separada de `alt`, com limite de 300 caracteres.
- O painel terá campos independentes para descrição acessível e legenda visível, salvos pelo botão **Salvar textos**.
- A legenda será exibida junto da foto nas áreas públicas de galeria/portfólio e no banner quando preenchida.
- A migração SQL está versionada no repositório Fortaleza Move porque os dois sites usam o mesmo projeto Supabase. Ela ainda **não foi aplicada** no banco de produção.
- A alteração está em branch/PR para revisão. Não houve publicação nem alteração de dados existentes.
