## Atualização de decisões e validações — 14/12/2026

- **Turnstile:** validação manual concluída nos dois sites. Foram confirmados três registros de formulário em cada site (seis no total) no Supabase. Não é necessário novo envio de teste nesta rodada.
- **Backup de imagens:** por decisão do responsável, não será desenvolvido backup adicional dos arquivos binários do Storage. As imagens originais já são guardadas em uma pasta própria e podem ser reenviadas. O backup atual de conteúdo/metadados permanece como está.
- **Documentação contínua:** novas correções, resultados de testes, merges e decisões devem ser registrados nesta documentação conforme a auditoria avançar. Preservar o histórico abaixo.
- **Registro da atualização documental:** PR #27 mesclada em 14/12/2026 (merge commit `886b9214952f8f3bb6d3bc7c349d915b55797b57`). Testes `Gitleaks`, `verificações` e `testes`: todos SUCCESS.

# Pendências — Fortaleza Move

> Auditoria consolidada em 14/12/2026. Base: branch `main` no commit `1174d1b954ed384f9509a429dfa2c56b6d92b8ce`. Consultas de banco foram somente leitura no Supabase compartilhado `xefeimjmvofeujcqlnuv` (PostgreSQL 17.11).

## Concluído e verificado

- Projeto Supabase ativo e saudável; migração `20261214032901_site_tables_least_privilege` registrada.
- Edge Function `contato-publico-move` ACTIVE, versão 4. O handler valida origem/hostname, token Turnstile, ação `contato`, campos e grava com credencial de servidor, fixando `site = 'move'`.
- Foram confirmados no banco três envios de formulário da Move e três do FDS (seis registros no total) em 14/12/2026. O conteúdo pessoal dos registros não foi exposto nesta documentação. Nenhum valor de segredo foi lido.
- A função Move e a função FDS são separadas; a função FDS `contato-publico` também está ACTIVE, versão 5.
- O formulário não faz INSERT direto do navegador em `site_leads`.
- RLS ativo nas tabelas do site. A leitura pública de fotos e itens exige `live = true`; posts exigem `publicado = true`.
- A migração de privilégio mínimo removeu privilégios amplos de `anon` e `authenticated` nas tabelas de conteúdo. As permissões de escrita permanecem sob RLS.
- A migration compartilhada `20261214150441_admin_roles_least_privilege` foi aplicada: dono/editor podem ler contatos; somente dono exclui contatos, conteúdo e arquivos do Storage.
- O registro da migration compartilhada foi alinhado ao histórico real do Supabase pela FDS PR #42, merge commit d2a42931c92024cf7d3df7b83b8ab4e291e4a869; não houve nova alteração de banco.
- `site_leads` não concede acesso direto a `anon`; leitura e atualização da coluna `lida` exigem dono/editor, e exclusão exige dono. A Edge Function usa `service_role`.
- O bucket `site-fotos` é público, limitado a 5 MiB e JPEG/PNG/WebP. Envio/alteração exigem editor/dono; exclusão exige dono e pasta `digital/` ou `move/`.
- Conteúdo escondido não é exibido no site público.
- Banner principal separado da galeria e controlado pelo painel; o banner público só carrega se estiver publicado.
- PR #20 implementou o botão **Salvar textos**, que grava separadamente `alt` (descrição acessível) e `legenda` (texto visível).
- PR #15 mesclada; os dois workflows consultados terminaram SUCCESS, e os testes de segurança registraram 13 aprovados.
- PR #16 mesclada; verificações, 24 testes automatizados e Gitleaks passaram (2/2 jobs).
- PR #18 mesclada; migração de privilégio mínimo registrada no Supabase.
- Não há pull requests abertas no repositório Move no momento da auditoria.

## Pendências e decisões

1. **MFA obrigatório:** a função `private.site_2fa_ok()` aceita contas sem fator verificado. Definir política para dono/administradores e recuperação antes de alterar.
2. **Legenda visível nas fotos:** concluída pela PR #20, já mesclada. O painel salva `alt` e `legenda` separadamente, e o site exibe a legenda quando preenchida.
3. **Cabeçalhos HTTP e CSP:** a verificação externa de 14/12/2026 confirmou HSTS (`max-age=31556952`), mas não encontrou CSP como cabeçalho HTTP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy ou Permissions-Policy. Na branch deste PR, as 9 páginas HTML com `<head>` agora possuem CSP via meta tag. A política da página principal mantém permitidos os recursos necessários ao Supabase e ao Cloudflare Turnstile (`challenges.cloudflare.com`) em `script-src`, `connect-src` e `frame-src`; os estilos inline existentes também foram considerados. Foi criado teste automatizado que verifica a cobertura das páginas e a presença das permissões do Turnstile; os testes de segurança, Turnstile, sintaxe JavaScript e Gitleaks concluíram SUCCESS no commit mais recente desta branch. **Cabeçalhos HTTP continuam pendentes:** a zona raiz `fortalezadigitalsecurity.com.br` consultada na Cloudflare aparece com status `pending`; o subdomínio Move não aparece como zona separada, e não há confirmação de que o tráfego esteja passando pela Cloudflare. Nenhuma regra foi aplicada e o DNS não foi alterado. Quando a zona estiver ativa e o proxy confirmado, aplicar cabeçalhos específicos para Move: CSP permitindo scripts e frames do Turnstile, conexões ao Turnstile e Supabase, recursos locais e estilos inline; X-Frame-Options `DENY`; X-Content-Type-Options `nosniff`; Referrer-Policy `strict-origin-when-cross-origin`; Permissions-Policy restringindo câmera, microfone, geolocalização e pagamentos. Manter HSTS atual, sem preload ou ampliação de escopo. TLS 1.3 válido; HTTP redireciona com 301 para HTTPS. Certificados FDS e Move vencem em 27/01/2027 e 10/02/2027, respectivamente (datas verificadas em 14/12/2026).
   **Configuração preparada para o cabeçalho HTTP CSP Move (ainda não aplicada):**
   ```
   default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://xefeimjmvofeujcqlnuv.supabase.co; font-src 'self' data:; connect-src 'self' https://xefeimjmvofeujcqlnuv.supabase.co https://challenges.cloudflare.com; object-src 'none'; frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
   ```
   Cabeçalhos adicionais: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`. Manter HSTS atual. A CSP permite os domínios exigidos pelo Turnstile em `script-src` e `frame-src`, conforme a documentação oficial da Cloudflare.
4. **Backup das imagens — decisão:** não implementar exportação/restauração dos arquivos binários do Storage nesta etapa. O responsável mantém cópias originais de todas as imagens em uma pasta própria e poderá reenviá-las se necessário. O backup atual continua cobrindo conteúdo, metadados e URLs; essa limitação é conhecida e aceita. Não tratar como pendência recorrente, salvo se o processo de armazenamento local mudar.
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
- PR #21: otimização do carregamento do Turnstile; aberta, aguardando verificações e revisão.

## Limites desta auditoria

- Foi aplicada somente a migration RLS `20261214150441_admin_roles_least_privilege`; nenhum dado, perfil, Storage, segredo, DNS ou configuração de autenticação foi alterado.
- O teste manual do formulário foi informado pelo responsável; a auditoria confirmou que a Edge Function está ACTIVE, mas não repetiu um envio real para evitar criar registros adicionais.
- Não foram executados testes reais com contas editor/leitor (não existem perfis desses níveis em produção), login/MFA com TOTP real, restauração do Storage ou auditoria externa dos cabeçalhos HTTP.


## Legendas visíveis das fotos — concluído

- PR #20 mesclada: o painel salva separadamente `alt` e `legenda` pelo botão **Salvar textos**.
- A legenda é exibida na galeria, nas fotos dos aplicativos e no banner quando preenchida.
- A coluna `public.site_fotos.legenda` está criada no Supabase, com limite de 300 caracteres.
- A migração `20261214070000_add_site_fotos_legenda` está registrada no projeto compartilhado.


## Consolidação da auditoria — 14/12/2026

Esta seção prevalece sobre notas históricas anteriores quando houver divergência.

### Atualizações confirmadas
- Matriz de permissões dono/editor/leitor aplicada no painel e no Supabase compartilhado. Move PR #32 mesclada; FDS PR #41 mesclada. Migration `20261214150441_admin_roles_least_privilege` aplicada e verificada no banco.
- Registro final da documentação do acesso administrativo: PR #30 mesclada; commit `5deccef3382d2824843d70ffbe1b2e6c7dc5095f`. Testes da documentação aprovados.
- Auditoria de acesso administrativo: PR #29 mesclada; falhas/níveis MFA inválidos agora bloqueiam a entrada no painel. Testes automatizados passaram. Detalhes e pendências em `docs/estado-acesso-administrativo.md`.
- PR #24: correção do reposicionamento da seção Contato/iframe Turnstile mesclada. Teste específico e verificações gerais de segurança passaram.
- PR #25: documentação de cabeçalhos e Turnstile atualizada e mesclada.
- PR #15: Turnstile do formulário Move; PR #16: integração de conteúdo, banner e proteção; PR #18: privilégio mínimo; PR #20: botão Salvar textos; PR #21: carregamento antecipado do Turnstile. Todas mescladas.
- O responsável informou teste do formulário Move com segredo Turnstile configurado; a auditoria não repetiu o envio para evitar criar registros adicionais.

### Pendências reais
1. Login e permissões de dono/editor/leitor foram validados com contas fictícias no Supabase local descartável. A produção continua sem perfis editor/leitor de pessoas reais; quando houver convidados autorizados, validar a entrega SMTP e o primeiro acesso, sem testes destrutivos em produção.
1. Acesso administrativo: login local, RLS, convites, alteração, revogação e MFA TOTP passaram no GitHub Actions run `49338851685`. A correção AAL2 foi implantada: função compartilhada `admin-perfis` versão 5, ACTIVE, `verify_jwt=true`. Nenhuma conta ou fator foi criado em produção. Permanecem pendentes a decisão sobre MFA obrigatório para proprietários, recuperação/segundo fator de reserva, conferência das configurações hospedadas de sessão/limites do Auth, equivalência integral do schema, teste concorrente do último dono e validação da entrega SMTP real.
2. **Backup das imagens — decisão registrada:** não implementar backup dos bytes do Storage; o responsável mantém cópias locais das imagens originais. A decisão está documentada e não é uma pendência.
3. Planejar migração da chave pública Supabase legada para publishable, coordenada com FDS e demais clientes do projeto compartilhado.
4. **Turnstile — validação manual concluída:** o responsável enviou três formulários em cada site. Os seis registros foram confirmados no banco em 14/12/2026. Não repetir testes em produção sem necessidade.
5. Revisar a validade dos certificados TLS antes das datas de vencimento já registradas no documento.

### Decisões e limites
- A zona Cloudflare permanece Somente DNS. Proxy, alteração de DNS e mudanças na VPS não fazem parte desta auditoria nem são pendências.
- CSP e Referrer-Policy em meta tags foram testadas. Cabeçalhos HTTP que o GitHub Pages não permite configurar continuam registrados como limitação técnica, não como tarefa para ativar proxy.
- A proteção contra senhas comprometidas do Supabase Auth permanece adiada por decisão do responsável.


## Registro de mesclagem da documentação — 14/12/2026

- Move PR #33 (documentação da matriz de papéis) mesclada com commit `050306a3ef1f9b295e87b1036b83069a0fc74c96`.
- Testes de documentação, segurança e Gitleaks concluíram SUCCESS.


## Registro final da documentação — 14/12/2026

- Move PR #34 mesclada com commit `e691d897cab6dbb6280d3750a4a68b41ad39dd63`.
- Testes de documentação, segurança e Gitleaks concluíram SUCCESS.


### Administração de perfis — atualização 14/12/2026
- Migration compartilhada `20261214152112_site_perfis_lock_last_owner_and_least_privilege` aplicada; privilégios excedentes removidos e proteção do último dono serializada por bloqueio transacional.
- Edge Function `admin-perfis` versão 4 ativa com JWT obrigatório, verificação de dono por site, MFA AAL2 quando houver TOTP e alterações submetidas às policies RLS.
- Painel Move recebeu gerenciamento de perfis: convite de editor/leitor, alteração de nível e revogação sem apagar a conta Auth.
- Concluído: Move PR #36 mesclada (`c4c392133859d6034cd93c1465c2e8e44c4ab9e9`), CI aprovada e painel atualizado confirmado no site público. A integração de perfis foi aprovada no Auth local; convites foram capturados pelo Mailpit. A entrega SMTP em produção permanece sem teste; nenhuma conta real foi criada ou alterada.


## Correção do banner principal — 14/12/2026

- Diagnóstico somente de leitura no Supabase: existe um registro em `public.site_fotos` com `site = 'move'`, `grupo = 'banner'`, `live = true` e posição 0. O registro não foi alterado e o arquivo não foi reenviado.
- Causa identificada: `banner.js` continha um `return` no escopo global, antes da função autoexecutável. Isso é erro de sintaxe JavaScript e interrompia o carregador do banner.
- Correção mesclada na PR #43: mover a checagem de `painel-preview=1` para dentro da função; manter consulta pública filtrada por site/grupo/publicado; manter validação de URL; atualizar service worker para `fm-v24`; incluir teste de regressão e verificações de sintaxe do site.
- Testes da PR: painel/MFA, Gitleaks/verificações gerais e Turnstile concluídos com sucesso (runs `49366391421`, `49366392027`, `49366392069`).
- Publicação: PR #43 mesclada, commit `4e9637279a427b02399b09f38a4580ef65720b1c`. O teste visual final do banner no Chrome ainda depende do responsável.
- Nenhuma linha do banco, imagem, configuração de autenticação, DNS ou Cloudflare foi alterada.


## Regra permanente de auditoria: somente recursos gratuitos

- As auditorias, correções e recomendações devem priorizar exclusivamente recursos disponíveis sem custo adicional nos planos e serviços já utilizados.
- Não propor como pendência, requisito, recomendação de implementação ou critério de aprovação qualquer recurso que exija upgrade de plano, assinatura, licença paga, contratação adicional ou cobrança por uso.
- Quando uma ferramenta ou plataforma oferecer determinado controle apenas em plano pago, registrar como **fora do escopo por custo**, não como vulnerabilidade pendente, falha de segurança ou bloqueio para concluir a auditoria.
- Antes de recomendar uma configuração, integração ou ferramenta, verificar se ela está disponível gratuitamente no plano atual. Se houver dúvida sobre cobrança, não ativar nem contratar: apresentar a limitação e aguardar decisão explícita.
- Não criar custos, habilitar avaliações pagas, migrar para planos superiores ou consumir serviços tarifados sem autorização expressa do responsável.
- Esta regra vale para os dois sites e deve ser aplicada também nas próximas auditorias dos demais projetos.
