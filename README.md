# Fortaleza Move — site

Site institucional da Fortaleza Move, publicado em https://move.fortalezadigitalsecurity.com.br.

## Prévia do site no painel

A tela inicial do painel exibe uma prévia visual da página pública, incluindo textos, configurações, cidades, aplicativos, galeria, banner e novidades publicados. O painel consulta apenas dados públicos/publicados e os envia ao quadro por `postMessage`. O iframe permanece em `sandbox="allow-scripts"`, sem `allow-same-origin`, sessão administrativa ou acesso ao armazenamento do painel.

Na prévia, links e formulários ficam desativados. O Turnstile não é executado dentro do quadro; uma indicação informa que a verificação continua ativa no formulário público. O envio real continua exigindo token Turnstile validado no servidor. O teste automatizado fica em `tests/painel/preview-isolation.test.mjs`.

## Estrutura

- Páginas públicas: `index.html`, `passageiro.html`, `motorista.html`, `comercio.html`, `novidades.html` e `404.html`.
- Painel administrativo: `admin.html` e arquivos em `painel/`.
- Cartão digital: diretório `cartao/`.
- Site e painel são instaláveis como PWA; `sw.js` controla o cache público.
- Conteúdo e contatos usam o Supabase `xefeimjmvofeujcqlnuv`, compartilhado com Fortaleza Digital Security.
- Ao alterar arquivos públicos, atualizar a versão do service worker.

## Formulário de contato

O formulário usa a Edge Function `contato-publico-move`, atualmente ACTIVE (versão 3). A função verifica origem e hostname autorizados, valida o token Turnstile no servidor, confere a ação `contato`, valida os campos e grava com credencial de servidor usando `site = 'move'`.

O responsável informou que cadastrou o segredo Turnstile e enviou um formulário de teste. O valor do segredo não deve ser colocado no repositório. A função está configurada com `verify_jwt = false` porque é uma rota pública; a proteção obrigatória ocorre dentro do próprio handler, não no navegador.

## Segurança confirmada

- RLS habilitado nas tabelas públicas do site.
- Visitantes anônimos só leem fotos e itens com `live = true`; posts exigem `publicado = true`.
- O painel grava conteúdo sob as policies RLS e os papéis de acesso.
- A migração de privilégio mínimo removeu permissões desnecessárias como TRUNCATE, TRIGGER e REFERENCES de `anon` e `authenticated`.
- O formulário não faz INSERT direto no navegador; a Edge Function grava o lead.
- O bucket `site-fotos` é público para imagens destinadas à publicação, com limite de 5 MiB e MIME JPEG/PNG/WebP. Escrita e exclusão exigem papel autorizado e pasta correta.
- O painel usa TOTP quando a conta já cadastrou um fator verificado. Atualmente, MFA ainda não é obrigatório para todas as contas.
- As fotos enviadas são processadas antes do armazenamento para remover metadados do aparelho.

## Conteúdo, fotos e banner

- O banner principal é carregado por `banner.js` somente quando existe registro `site_fotos` com `site = 'move'`, `grupo = 'banner'` e `live = true`; a URL passa pela validação `fotoOficial`. A verificação de modo de prévia fica dentro da função autoexecutável, evitando `return` inválido no escopo global.
- O service worker usa cache `fm-v24` para invalidar a cópia anterior do JavaScript do banner após a correção.

- Itens e fotos escondidos não aparecem no site público.
- O banner principal tem área própria, separada da galeria, e só aparece quando publicado.
- O painel permite salvar separadamente a descrição acessível (`alt`) e a legenda visível (`legenda`) pelo botão **Salvar textos**. A legenda aparece junto da foto no site quando preenchida.

## Testes e documentação

- PR #15: implementação Turnstile Move; testes de segurança aprovados e workflow aprovado.
- PR #16: integração de conteúdo publicado, banner e Turnstile; verificações e Gitleaks aprovados.
- PR #18: privilégio mínimo nas tabelas do site; migração registrada no Supabase.
- Consulte [PENDENCIAS.md](PENDENCIAS.md) para evidências, itens pendentes e estado da auditoria.
- Consulte [CHANGELOG.md](CHANGELOG.md) para as principais alterações concluídas.

## Itens ainda pendentes

- Definir se MFA deve ser obrigatório para dono e administradores.
- PR #20: legenda visual e botão **Salvar textos** implementados e mesclados; a coluna correspondente está registrada no Supabase.
- Aplicar e conferir cabeçalhos HTTP de segurança quando a zona Cloudflare estiver ativa e o tráfego proxy confirmado; CSP via meta já cobre as 9 páginas HTML com `<head>`.
- Validar backup e restauração dos arquivos do Storage; backup de conteúdo não inclui os bytes das imagens.
- Planejar migração da chave pública legada `anon` para chave publishable, coordenando todos os clientes do projeto compartilhado.
- Auditar DNS e domínio em etapa separada.

