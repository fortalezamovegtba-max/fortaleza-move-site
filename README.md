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
- O painel usa TOTP quando a conta já cadastrou um fator verificado.
- As fotos enviadas são processadas antes do armazenamento para remover metadados do aparelho.

## Conteúdo, fotos e banner

- O banner principal é carregado por `banner.js` somente quando existe registro `site_fotos` com `site = 'move'`, `grupo = 'banner'` e `live = true`; a URL passa pela validação `fotoOficial`. A verificação de modo de prévia fica dentro da função autoexecutável, evitando `return` inválido no escopo global.
- O service worker usa cache `fm-v24` para invalidar a cópia anterior do JavaScript do banner após a correção.

- Itens e fotos escondidos não aparecem no site público.
- O banner principal tem área própria, separada da galeria, e só aparece quando publicado.
- O painel permite salvar separadamente a descrição acessível (`alt`) e a legenda visível (`legenda`) pelo botão **Salvar textos**. A legenda aparece junto da foto no site quando preenchida.

## Anotações internas

Pendências, auditorias e histórico ficam num repositório privado. Não publicar essas anotações aqui.

## Cabeçalhos HTTP (ZAP 24/12/2026)

Pontos 8–13 do relatório Auto XDR de 24/12/2026 (scan de 17/12/2026 em
`www.move.fortalezadigitalsecurity.com.br`):

- **CSP (pontos 8 e 9) — corrigido no repositório.** As páginas públicas,
  o cartão e o painel têm meta CSP completa (`font-src`, `manifest-src`,
  `worker-src`, `media-src` incluídos) e **sem** `'unsafe-inline'`: os
  atributos `style=` viraram classes em `style.css` e o bloco `<style>`
  do cartão é liberado por hash sha256. Turnstile
  (`challenges.cloudflare.com`) e Supabase continuam permitidos na página
  principal. Teste: `tests/security/cabecalhos-csp.test.mjs`. Se o bloco
  de estilo do cartão mudar, o hash precisa ser recalculado (o teste
  aponta). `frame-ancestors` não funciona em meta CSP; depende de
  cabeçalho HTTP (abaixo).
- **CORS `*` (ponto 10) — risco baixo, documentado.** É o cabeçalho padrão
  do host estático (GitHub Pages, ver `CNAME`/`.nojekyll`) sobre arquivos
  públicos, sem `Access-Control-Allow-Credentials`: nenhum dado com
  login é exposto por ele. A função de contato
  (`supabase/functions/contato-publico-move`) não usa `*`: ela ecoa só
  origens da lista fechada. Remover o `*` só via Cloudflare (abaixo).
- **Permissions-Policy, HSTS e nosniff (pontos 11–13) — parte do
  servidor/Cloudflare.** O GitHub Pages não permite definir cabeçalhos.
  Com o domínio atrás do Cloudflare, criar uma regra de transformação de
  cabeçalho de resposta (Response Header Transform Rule) para
  `move.fortalezadigitalsecurity.com.br` e `www.move...` definindo:
  `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  (sem preload até conferir todos os subdomínios em HTTPS),
  `X-Content-Type-Options: nosniff`,
  `Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()`,
  `Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Resource-Policy: same-origin`,
  `Content-Security-Policy: frame-ancestors 'self'` (a prévia do painel é
  da mesma origem) e, opcionalmente, remover
  `Access-Control-Allow-Origin`. Não definir COEP sem testar: o
  Turnstile é iframe de outro domínio. Conferir com `curl -sI` nas duas
  URLs e abrir o site/formulário antes de considerar pronto; a volta é
  desativar a regra (HSTS já recebido fica no navegador até vencer).
  Alternativa sem Cloudflare: migrar o site para o VPS/nginx, onde os
  cabeçalhos são do servidor.
