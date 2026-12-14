# Histórico de alterações — Fortaleza Move

## 2026-12-14

- Documentado o estado da integração Turnstile: Edge Function `contato-publico-move` ACTIVE, versão 3; o responsável informou configuração do segredo e envio de teste.
- Registradas as proteções de conteúdo publicado, banner separado e salvamento do atributo acessível `alt`.
- Registrada a migração de privilégio mínimo das tabelas e as verificações de RLS/Storage.
- Registrados os testes aprovados das PRs #15 e #16.
- Registradas como pendentes a legenda visual das fotos, proteção contra senhas vazadas, política de MFA, cabeçalhos HTTP, backup do Storage e migração coordenada da chave pública.
- Nenhuma alteração de produção foi realizada durante esta atualização documental.

- Incluída CSP na página legada `admin.html`; adicionados testes automatizados para cobertura CSP e compatibilidade do Turnstile. Cabeçalhos HTTP de resposta aguardam ativação da zona Cloudflare.
