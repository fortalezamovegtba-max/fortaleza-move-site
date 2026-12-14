# Histórico de alterações — Fortaleza Move

## 2026-12-14

- Documentado o estado da integração Turnstile: Edge Function `contato-publico-move` ACTIVE, versão 3; o responsável informou configuração do segredo e envio de teste.
- Registradas as proteções de conteúdo publicado, banner separado e salvamento do atributo acessível `alt`.
- Registrada a migração de privilégio mínimo das tabelas e as verificações de RLS/Storage.
- Registrados os testes aprovados das PRs #15 e #16.
- Registradas como pendentes a legenda visual das fotos, proteção contra senhas vazadas, política de MFA, cabeçalhos HTTP, backup do Storage e migração coordenada da chave pública.
- Nenhuma alteração de produção foi realizada durante esta atualização documental.

- Incluída CSP na página legada `admin.html`; adicionados testes automatizados para cobertura CSP e compatibilidade do Turnstile. Cabeçalhos HTTP de resposta aguardam ativação da zona Cloudflare.


## 2026-12-14 — Correção do banner público

- Corrigido erro de sintaxe em `banner.js`: a verificação de `painel-preview=1` foi movida para dentro da função autoexecutável. Antes, o `return` no escopo global impedia o navegador de executar o arquivo.
- Mantido o carregamento somente de banners da Fortaleza Move publicados (`site = 'move'`, `grupo = 'banner'`, `live = true`) e a validação da URL pela função `fotoOficial`.
- Cache do service worker atualizado de `fm-v23` para `fm-v24`.
- Teste de regressão para compilar o banner e verificar isolamento da prévia; painel/MFA, Gitleaks, verificações gerais e Turnstile passaram nos runs `49366391421`, `49366392027` e `49366392069`.
- PR #43 mesclada em `4e9637279a427b02399b09f38a4580ef65720b1c`. A validação visual final no Chrome permanece com o responsável.
