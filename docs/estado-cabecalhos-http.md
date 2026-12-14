# Estado dos cabeçalhos HTTP e proteção anti-robô — Fortaleza Move

## Situação confirmada em 14/12/2026

O site é servido pelo GitHub Pages. A zona DNS está em modo Somente DNS na Cloudflare; as respostas públicas não passam pelo proxy da Cloudflare.

- HSTS já é entregue pelo GitHub Pages.
- A CSP existente permanece nas meta tags HTML e não foi alterada nesta auditoria.
- As páginas HTML declaram `strict-origin-when-cross-origin` ou mantêm `no-referrer`; a página de redirecionamento administrativo também declara a política.
- As políticas mais restritivas `no-referrer` foram preservadas.

## Proteção Cloudflare Turnstile

A seção Contato permanece fixa durante a reorganização das seções do site pelo painel administrativo. Isso evita mover o iframe do Turnstile e provocar uma reinicialização desnecessária do widget.

- Correção integrada pela PR #24.
- Testes específicos do Turnstile e verificações gerais de segurança concluídos com sucesso.
- Validação manual concluída pelo responsável: três formulários enviados na Move e três no FDS. Os seis registros foram confirmados no Supabase em 14/12/2026. Não é necessário repetir o teste nesta rodada.

## Limitações dos cabeçalhos HTTP

Sem uma camada que controle os cabeçalhos HTTP de resposta, meta tags não substituem todos os cabeçalhos de segurança.

Permanecem como limitações técnicas do GitHub Pages:

- `X-Frame-Options` (ou política equivalente via CSP por cabeçalho).
- `X-Content-Type-Options: nosniff`.

Não ativar proxy, não alterar DNS e não aplicar regras na VPS como parte desta auditoria. Qualquer mudança futura na infraestrutura exige decisão e autorização separadas.

- Atualização documental desta rodada integrada pela PR #27, mesclada em 14/12/2026.

## Validação

Os testes automatizados verificam a política Referrer-Policy, a CSP e o comportamento de reorganização das seções sem mover a seção Contato. A aprovação automatizada não substitui o teste funcional do Turnstile real no site publicado.

A presença de meta tags não significa que todos os cabeçalhos HTTP de resposta estejam implementados.
