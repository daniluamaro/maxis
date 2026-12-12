# project_manager.md — Maxis

> **Maestro do projeto.** Controla fase ativa, progresso, entregáveis e log.
> Carregado junto de `@CLAUDE.md`. Aponta para os planos em `@docs/plans/`.
>
> **Regra de ouro:** antes de implementar qualquer módulo/funcionalidade nova, escreva **aqui** o plano e as etapas — só depois implemente. A fonte do schema é `@docs/plans/modelo-dados.md`; o detalhe de cada fase é `@docs/plans/fase-XX-*.md`.

---

## Legenda de status

`⬜ Não iniciada` · `🔄 Em andamento` · `✅ Concluída` · `⛔ Bloqueada` · `📋 Manual/checklist`

---

## Progresso geral

**Fundação:** `█░░░░░░░░░` 11% · 1 de 9 fases concluídas
**Fase ativa:** Fase 1 — Dados base & Segurança multi-tenant (🔄 aberta em 14/11/2026, com o plano revisado para o dev online). Fase 0 ✅ em 14/11/2026.

---

## Roadmap da fundação

> Roadmap **aprovado pelo Danilo em 18/10/2026**. Os planos `docs/plans/fase-XX-*.md` são criados um a um, cada um com aprovação explícita.

| Fase | Objetivo | Plano | Status |
|---|---|---|---|
| **0 — Infra & Setup** | Repositório git + GitHub, monorepo (`frontend/`, `supabase/`), Node 24 LTS fixado, Vite+React+TS strict, Tailwind+shadcn com os design tokens e fontes, ESLint/Prettier/Vitest, Supabase online (dev `maxis` + produção em São Paulo) via MCP e CLI remoto, Deno, `.mcp.json` com escrita só no dev, CI GitHub Actions (lint, tipos, testes, build) → Pages (portável para Vercel) + domínio + `404.html`, tema base do ECharts. Sem lógica de negócio. | `docs/plans/fase-00-infra-setup.md` | ✅ |
| **1 — Dados base & Segurança multi-tenant** | Schema base (`empresas`, `profiles`, papéis), funções auxiliares de tenant/papel do usuário logado, **RLS por `tenant_id`**, Auth (cadastro público off, Site URL/Redirect), Edge Function de provisionamento base (`service_role`, `email_confirm:true`, senha provisória), RPC de troca da própria senha, bootstrap do primeiro `super_admin`. TDD com testes de isolamento entre tenants. | `docs/plans/fase-01-dados-seguranca.md` | 🔄 |
| **2 — Login & Ciclo de sessão** | Login minimalista, troca obrigatória de senha no 1º acesso (`senha_provisoria`), gate "acesso suspenso" (usuário ou empresa inativos), tela de alerta "sem perfil", guarda de rota autenticada, idle-timer 8h. | `docs/plans/fase-02-login-sessao.md` | ⬜ |
| **3 — App Shell & Navegação** | Layout dual-tone, componentes reutilizáveis (`Sidebar`, `SidebarModule`, `SidebarItem`, `Breadcrumb`, `PageHeader`, `TabLayout`, `Tab`, `Workspace`), navegação dirigida por config + rotas por segmento + abas com deep-link, estados skeleton/vazio/erro, 404 estilizada, Home de boas-vindas, menu do usuário (trocar senha, sair), módulos do backlog como "em breve", hook de permissões placeholder. | `docs/plans/fase-03-app-shell.md` | ⬜ |
| **4 — Admin SaaS (super_admin)** | Tela exclusiva do `super_admin`: cadastrar/bloquear CNPJ, criar o `master_admin` da empresa, resetar senha do `master_admin`. | `docs/plans/fase-04-admin-saas.md` | ⬜ |
| **5 — Perfis de Acesso & Permissões** | Catálogo de permissões (seed a partir do menu-config), chaves `modulo.funcionalidade.aba.acao`, CRUD de perfis pelo `master_admin` (módulo/funcionalidade/aba + leitura/edição), bloqueio de exclusão de perfil com usuários vinculados, enforcement (sidebar filtrada + guards de rota). | `docs/plans/fase-05-perfis-permissoes.md` | ⬜ |
| **6 — Estrutura Organizacional** | CRUD de unidades gerenciais, setores e líderes pelo `master_admin`, já sob permissões. Semântica de "líder" definida em `docs/plans/modelo-dados.md`. | `docs/plans/fase-06-estrutura-organizacional.md` | ⬜ |
| **7 — Gestão de Usuários** | O `master_admin` cadastra/gerencia `admin` e `user`, vincula perfil + unidade gerencial/setor, reseta senha (provisória), ativa/desativa. Alerta "sem perfil vinculado". Imutabilidade do `master_admin`. | `docs/plans/fase-07-usuarios.md` | ⬜ |
| **8 — Notificações in-app** | Tabela `notificacoes`, sino + contador na barra superior, leitura individual (lida/não lida), "marcar todas como lidas", filtro por tipo. Primeiras notificações a partir de eventos das Fases 4–7. | `docs/plans/fase-08-notificacoes.md` | ⬜ |

**Dependências:** sequência 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8.
- A Fase 1 precede a 2: a segurança multi-tenant fecha (testes de isolamento verdes) antes de qualquer tela depender dela.
- A Fase 4 precede as 5–7: o `master_admin`, criado no Admin SaaS, é quem cria perfis, estrutura e usuários.
- A Fase 5 precede as 6 e 7: as telas de Estrutura e de Usuários nascem protegidas por permissão.
- A Fase 6 precede a 7: o cadastro de usuário referencia unidade gerencial e setor.
- A Fase 8 depende tecnicamente só da 3; fica por último para consumir eventos reais das Fases 4–7.

> **Revisão pendente (03/11/2026):** os planos das Fases 1–8 ainda citam ambiente, seed e testes de integração "local". Ao abrir cada fase, revisar o plano para o projeto de dev online (pendência #10), com aprovação do Danilo. Fase 1 revisada e aprovada em 14/11/2026 (PR #16); Fases 2–8 seguem pendentes. Na revisão da Fase 2, incluir também: o `@supabase/supabase-js` do frontend na mesma versão das Edge Functions (hoje 2.119.2), com uma checagem no CI de que as duas são iguais, porque o CORS libera os cabeçalhos da versão das funções (aprovado no STEP 1.8). *Propostas do STEP 1.9, para conferência do Danilo:* na Fase 2, o cliente das Edge Functions trata os dois formatos de 401 — o da função (`{ error: { codigo, mensagem } }`) e o da plataforma (`{ code, message }`, com o `sb-error-code`) — como sessão expirada; na Fase 4, uma rotina do Admin SaaS que liste os usuários do Auth sem profile (o órfão de uma compensação que falhou).

---

## Backlog de módulos de negócio (a detalhar fase a fase)

> Sistema "vivo": estes módulos **não** são planejados em profundidade agora. Cada um vira uma fase própria (plano + schema) quando chegar a vez, com aprovação. Aparecem no sidebar como placeholders ("em breve") até lá.

- **Home** — dashboard real (inicialmente tela de boas-vindas, entregue na Fase 3).
- **Dados de Rota** → Dashboard.
- **Dados de Armazém** → Dashboard.
- **Fretes** → Simulador · Tabela de Fretes · Gestão de Fretes · Parâmetros de Cálculo.
- **Produtividade** → Armazém (Parâmetros) · Transporte.
- **Campeões** → Ranking.
- **Cadastros** → Veículos · Transportadores.
- **Configurações** → Usuários · Perfis de Acesso · Unidades Gerenciais/Setores (telas da fundação, entregues nas Fases 5–7).

> **Sugestão (não travada):** **Cadastros** (Veículos · Transportadores) como primeiro módulo de negócio após a fundação — Fretes, Dados de Rota e Produtividade dependem deles. A ordem do backlog é decidida quando a fundação fechar.

---

## Fase ativa — Fase 1: Dados base & Segurança multi-tenant

**Status:** 🔄 Em andamento — aberta em 14/11/2026, com o plano revisado para o projeto de dev online (pendência #10) e aprovado pelo Danilo (PR #16).
**Objetivo:** construir e provar por testes a fundação de segurança multi-tenant (schema base, RLS por `tenant_id`, provisionamento por Edge Function, troca da própria senha, primeiro `super_admin`), antes de qualquer tela depender dela.

**Plano:** `docs/plans/fase-01-dados-seguranca.md` (12 STEPs). Decisões 10–13 da revisão para o dev online; pendência #24 proposta e aplicada no STEP 1.9; #26 proposta e aplicada no STEP 1.5; #5 aplicada no STEP 1.10.

**Entregáveis** *(espelho da §9 do plano)*

| # | Entregável | STEP | Status |
|---|---|---|---|
| 1 | Schema `private`, utilitários e helpers de teste | 1.1 | ✅ |
| 2 | `empresas`, `profiles` e funções de RLS com isolamento provado | 1.2 | ✅ |
| 3 | Imutabilidade do `master_admin` | 1.3 | ✅ |
| 4 | `eventos_auditoria` imutável | 1.4 | ✅ |
| 5 | RPC `obter_meu_acesso()` | 1.5 | ✅ |
| 6 | Auth endurecido e política de senha (dev + produção) | 1.6 | ✅ |
| 7 | Seed do dev | 1.7 | ✅ |
| 8 | Código compartilhado das Edge Functions | 1.8 | ✅ |
| 9 | Edge Function `provisionar-usuario` e o job `integracao` do CI | 1.9 | ✅ |
| 10 | Edge Function `trocar-senha` | 1.10 | ✅ |
| 11 | Primeiro `super_admin` em produção | 1.11 | ⬜ |
| 12 | Fechamento da fase | 1.12 | ⬜ |

**Critérios de aceite:** §5 do plano da fase.

**Fases concluídas:**
- **Fase 0 — Infraestrutura & Setup** ✅ 14/11/2026: 14 de 14 entregáveis (§9 de `docs/plans/fase-00-infra-setup.md`) e os 11 critérios de aceite conferidos (§5 do plano).

---

## Pendências de governança

> Propostas de ajuste aos `CLAUDE.md`. Cada uma só é aplicada com autorização explícita do Danilo (`CLAUDE.md §10`); a coluna "Situação" registra quando foi aplicada.

| # | Onde | Proposta | Situação |
|---|---|---|---|
| 1 | `CLAUDE.md §2` | Node 20 LTS → **Node 24 LTS** (Node 20 sem suporte desde abr/2026), fixado em `.nvmrc`, `engines` e CI. | ✅ Aplicada em 02/11/2026 |
| 2 | `CLAUDE.md §8` | MCPs Supabase e Context7 autenticam via OAuth (`/mcp`), sem PAT/API key; `supabase/agent-skills` já vem no plugin oficial `supabase`. | ✅ Aplicada em 02/11/2026 |
| 3 | `CLAUDE.md §2/§5` · `supabase/CLAUDE.md §9` · `frontend/CLAUDE.md §11` | Chaves novas nos dois projetos: `sb_publishable_…` no frontend (`VITE_SUPABASE_PUBLISHABLE_KEY`) e `sb_secret_…` só nas Edge Functions (`SUPABASE_SECRET_KEYS`, injetada pela plataforma); legadas `anon`/`service_role` desativadas. Verificado no STEP 0.10: os dois projetos nasceram com as duas famílias ativas, e as legadas param de funcionar no fim de 2026. | ✅ Aplicada em 07/11/2026 |
| 4 | `CLAUDE.md §7` | Tornar canônicos os tokens do mockup ausentes no §7 (`--gold-bright` só na sidebar, `--gold-dim` só no logo, `--radius`, `--shadow-md`); item ativo da sidebar passa a usar `--gold` com transparência no lugar de `rgba(212,175,55)`. **Aplicar antes da Fase 0** (o shadcn exige `--radius`). | ✅ Aplicada em 02/11/2026 |
| 5 | `CLAUDE.md §5` | Escrita em `profiles` só via Edge Function, **inclusive a troca da própria senha** (Edge Function `trocar-senha`), no lugar de "única exceção: RPC de troca da própria senha". Mais estrito: não há caminho para desmarcar a senha provisória sem trocá-la. | ✅ Aplicada em 12/12/2026, no PR do STEP 1.10, com o texto proposto nele (a Edge Function grava direto ou por RPC que só a `service_role` executa) |
| 6 | `CLAUDE.md §2` | Incluir na stack **react-hook-form + zod** para formulários (padrão do componente Form do shadcn; zod também nas Edge Functions). | Aprovada · aplicar sob autorização (até o fechamento da Fase 2) |
| 7 | `CLAUDE.md §4` | Esclarecer o "login minimalista": o botão de mostrar/ocultar senha **dentro do campo** é permitido; seguem proibidos "esqueci a senha", cadastro e login social. | Aprovada · aplicar sob autorização (até o fechamento da Fase 2) |
| 8 | `CLAUDE.md §6` + `frontend/CLAUDE.md §4` | Registro aberto em **painel lateral com o id como 4º segmento opcional** da rota: `/modulo/funcionalidade/aba/<id>`. Deep link e refresh reabrem o painel; fechar volta à lista. Convenção de todo cadastro. | Aprovada · aplicar sob autorização (até o fechamento da Fase 4) |
| 9 | `supabase/CLAUDE.md §6/§8` | Registrar o padrão: tabelas **escritas pelo cliente** (sob RLS) são auditadas por trigger `security definer` em `private` (`private.registrar_auditoria()`), sem conceder ao cliente escrita em `eventos_auditoria`. | Aprovada · aplicar sob autorização (até o fechamento da Fase 5) |
| 10 | `CLAUDE.md §1/§2/§5/§8/§9` · `supabase/CLAUDE.md §1/§2/§3/§7/§8/§9/§10/§11` · `frontend/CLAUDE.md §11` | Supabase **só online**, sem ambiente local: `maxis` = desenvolvimento (MCP com escrita, testes pgTAP, seed sem senha no repositório); produção separada em São Paulo, escrita só pelo CI, MCP somente leitura; CLI sempre com `--remote`; ferramentas de escrita do MCP fora da allowlist. | ✅ Aplicada em 03/11/2026 |
| 11 | `CLAUDE.md §2` · `frontend/CLAUDE.md §14` | Hospedagem portátil: GitHub Pages agora, Vercel no futuro. Build estático agnóstico; o específico da hospedagem fica no passo de publicação, dentro do pipeline e depois do backend. | ✅ Aplicada em 03/11/2026 |
| 12 | `frontend/CLAUDE.md §6` | Remover a nota "Pendência de governança #4 (aprovada, aplicar sob autorização)": a #4 já foi aplicada no `CLAUDE.md §7` em 02/11/2026, e a nota ficou desatualizada. | ✅ Aplicada em 03/11/2026 |
| 13 | `frontend/CLAUDE.md §6` | Registrar a nomenclatura dos utilitários de tema: o nome do utilitário é o nome exato do token (`bg-bg-panel`, `text-text-secondary`, `border-border-soft`, `text-gold-strong`); a escala tipográfica é só `text-2xs` … `text-2xl`. Evita colisão com os nomes do shadcn (`primary`, `secondary`…) e torna óbvio, ao ler a classe, de qual token vem a cor. **Complemento (06/11/2026):** dentro de `components/ui/` os primitivos usam os nomes semânticos do shadcn (`bg-card`, `text-muted-foreground`); no resto do app, os nomes dos tokens — um vocabulário por camada. | ✅ Aplicada em 14/11/2026 |
| 14 | `frontend/CLAUDE.md §2` | Exceção para `components/ui/`: os primitivos do shadcn mantêm o nome de arquivo do CLI (`button.tsx`) e vários exports por arquivo (`dialog.tsx`), para `shadcn add` e `add --diff` continuarem funcionando (os primitivos importam uns aos outros por esses caminhos). PascalCase e um componente por arquivo seguem valendo para o resto do app. | ✅ Aplicada em 14/11/2026 |
| 15 | `CLAUDE.md §7` | Série dos gráficos com **5 cores**: `[navy, gold, green, blue, cinza]` (cinza = `--text-tertiary`). Sai o âmbar: com o ouro, dá ΔE 4,7 em visão normal (mínimo 15) — num mesmo gráfico as duas mal se distinguem — e é cor funcional ("atenção"), que o §7 não usa como enfeite. O ouro fica, por ser a marca, embora dê 2,6:1 como marca sobre o painel (abaixo de 3:1, WCAG 1.4.11): o alívio é a legenda, a dica e a tabela equivalente do `GraficoCartesiano`. No mesmo commit, o código: `CORES_DAS_SERIES` em `theme/echarts.ts` e o limite de séries (6 → 5). | ✅ Aplicada em 07/11/2026 |
| 16 | `CLAUDE.md §7` | Rótulos dos gráficos (eixos) em **`--text-secondary`** (6,3:1 sobre o painel) no lugar de `--text-tertiary` (3,05:1, abaixo do AA de texto, 4,5:1). No mesmo commit, o código: a cor do rótulo em `criarTemaECharts`. | ✅ Aplicada em 07/11/2026 |
| 17 | `frontend/CLAUDE.md §1/§10` | Gráficos "com o tema do produto, criado a partir dos tokens" no lugar de "com o tema registrado": desde o code-review do STEP 0.8, o tema é criado por gráfico, com os tokens lidos ao montar, e não registrado no ECharts. | ✅ Aplicada em 07/11/2026 |
| 18 | `CLAUDE.md §7` | Tokens da sidebar para os neutros sobre a navy, hoje valores literais no `.sidebar` do mockup: texto primário `#FFFFFF`, secundário `#A9B4CC`, terciário **revisto** (o `#6B7793` dá 3,86:1 sobre `--sidebar-bg`, abaixo do AA para o rótulo de grupo de 10,5px; valor definido na aplicação, com contraste medido) e bordas brancas translúcidas. São os valores que a sidebar redefine localmente (`frontend/CLAUDE.md §6`). No mesmo commit, o `tokens.css` e a referência do tema. | Aprovada (07/11/2026) · aplicar sob autorização (antes da abertura da Fase 3) |
| 19 | `supabase/CLAUDE.md §2` | Caminho de reserva para aplicar migration no dev: quando o `apply_migration` do MCP voltar "declined" (o servidor pede confirmação para instrução destrutiva, e ela não chega à sessão), criar o arquivo com `npx supabase migration new <nome>` e aplicar com `npx supabase db push --remote=<ref do dev> --skip-vault`. A versão do arquivo continua sendo a registrada no dev, conferida no `list_migrations`. Aconteceu na primeira migration (STEP 0.10). | ✅ Aplicada em 07/11/2026 |
| 20 | `CLAUDE.md §8` | A regra "ferramentas de escrita do MCP nunca na allowlist" distingue o servidor: o `execute_sql` do `supabase-prod` (`read_only=true`; roda como `supabase_read_only_user` em transação somente leitura, e recusar escrita foi provado no STEP 0.10) pode ficar na allowlist. O do `supabase-dev`, nunca. | ✅ Aplicada em 07/11/2026 |
| 21 | `supabase/CLAUDE.md §8/§9` | Registrar a decisão do STEP 0.11. **§8:** a autenticação usa `@supabase/server` com **`createSupabaseContext`** e `auth: 'user'`, dentro do `comCors` do `_shared`, no lugar de "com `withSupabase`": o CORS do `withSupabase` é fixo (`*` ou cabeçalho estático, sem allowlist por origem) e o erro dele sai no formato do SDK, não em `{ error: { codigo, mensagem } }`. `verify_jwt` segue ligado nas funções de usuário: são duas camadas. A resposta padrão inclui o **405** (método fora de POST, recusado pelo `comCors`). **§9:** no lugar de "se decidem no STEP 0.11", o `verify_jwt` confere o JWT de sessão do usuário, que continua sendo JWT; as chaves novas vão só no cabeçalho `apikey`; o SDK exige JWT assinado pela chave assimétrica (ES256), que os dois projetos publicam no JWKS. | ✅ Aplicada em 08/11/2026 |
| 22 | `CLAUDE.md §1` | "Plano Pro na conclusão do SaaS" → **plano Pro desde nov/2026**, nos dois projetos: assinado pelo Danilo depois da pausa da produção no 1º deploy (o plano free pausa projeto parado). | ✅ Aplicada em 14/11/2026 |
| 23 | `CLAUDE.md §1/§5` | Domínio de produção **`maxis.vemperformar.com.br`** no lugar de `maxis.performargestao.com.br`, informado por engano no início do projeto (§1 Domínio; §5 Site URL e Redirect). | ✅ Aplicada em 14/11/2026 |
| 24 | `supabase/CLAUDE.md §8/§10/§12` | Integração das Edge Functions **no CI, contra o dev** (decisão 11 da Fase 1). **§8:** o deploy no dev deixa de ser só pelo MCP: o job `integracao` do PR publica no dev as funções da branch e roda os testes de integração. **§10:** o seed do dev é aplicado pelo MCP ou por `db query --remote=<dev> --file` (no CI, pelo job `integracao`; nunca `--include-seed`); traz só o hash bcrypt da senha, cujo valor fica no `.env.local` e no secret do `development`; é idempotente e não apaga nada, porque a auditoria imutável prende no dev o que a integração cria. **§12:** os comandos `db query --remote=<dev>` e `functions deploy --remote=<dev> --use-api`. **Complemento (22/11/2026, STEP 1.7):** §10: o valor da senha fica na variável `SENHA_SEED_DEV`, no `.env.local` da raiz e no secret de mesmo nome do `development`; §12: o comando `deno task hash-senha-seed` (em `supabase/functions`), que gera o hash do seed. **Complemento proposto (28/11/2026, STEP 1.9):** §8: durante o trabalho, o deploy no dev também pelo CLI (`functions deploy --remote=<dev> --use-api`, o comando do job); os testes de integração ficam em `functions/_integracao/` (`*.integracao.ts`, fora do `deno test` dos portões) e rodam pelo `deno task integracao`; o `deno.lock` da pasta vale para os portões, e o deploy com `--use-api` não o envia (CLI 3.0.0): as dependências transitivas são resolvidas no deploy, e o job `integracao` testa o que foi publicado no dev. §12: o comando `deno task integracao`. | ✅ Aplicada em 28/11/2026, com os dois complementos (o de 28/11 aprovado na mesma data) |
| 25 | `supabase/CLAUDE.md §10` | Exceção ao "`config.toml` como fonte única do Auth": a **alocação de conexões do Auth** (Dashboard → Authentication → Performance → Connection management: percentual, 17% das conexões máximas) não tem chave no `config.toml` do CLI 3.0.0 — o `db_max_pool_size` só existe na API de gestão (conferido no binário). Fica configurada no Dashboard, igual nos dois projetos, e é conferida pelos advisors (`npx supabase db advisors --remote=<ref>`, que acusa `auth_db_connections_absolute`). Rever quando o CLI mapear a chave. **Complemento proposto (STEP 1.10):** a proteção contra senha vazada (HIBP, `password_hibp_enabled` na API de gestão) também fica no Dashboard (Authentication → Sign In / Providers → Email → "Prevent use of leaked passwords"), ligada nos dois projetos: nenhuma versão do CLI tem a chave, nem a 3.4.0. É conferida pelos advisors (`auth_leaked_password_protection`). | Aprovada (21/11/2026) · aplicar sob autorização (até o fechamento da Fase 1) · complemento proposto em 03/12/2026 |
| 26 | `supabase/CLAUDE.md §5/§6` | `security definer` **só no `private`**. **§6:** sai a exceção "(ou RPC pública com justificativa no plano da fase)"; a RPC que precisa passar por cima da RLS é `security invoker` e chama a função `security definer` do `private`. **§5:** no `private`, `authenticated` executa as funções de policy **e as que uma RPC chama**. Motivo: o advisor acusa definer em `public` executável por `authenticated` (regra 0029, WARN), e o guardião passou a barrar (regra 5). Padrão aplicado no STEP 1.5 (`obter_meu_acesso()` → `private.acesso_atual()`). | ✅ Aplicada em 22/11/2026 |
| 27 | `supabase/CLAUDE.md §8/§12` | Registrar o que o STEP 1.8 fixou no `_shared`. **§8, passo 3 do fluxo:** além de papel, `ativo` e tenant, a função confere que a **senha provisória já foi trocada**; só a `trocar-senha` aceita a provisória (`identificarChamador`, `aceitarSenhaProvisoria`). **§8, resposta padrão:** o 400 de validação leva também `campos`, a mensagem de cada campo: `{ error: { codigo: 'entrada_invalida', mensagem, campos } }`, com a `mensagem` geral para a regra entre campos; o corpo que não é objeto JSON recebe `corpo_invalido`. **§12:** `deno test -P` no lugar de `deno test`: o `@supabase/server` lê variáveis de ambiente ao carregar, e o `test.permissions` do `deno.json` concede só ambiente (rede e arquivos seguem negados). | ✅ Aplicada em 28/11/2026, junto com a #24 |
| 28 | `supabase/CLAUDE.md §8` | "o deploy com `--use-api` não o envia (CLI 3.0.0)" → "(conferido no CLI 3.0.0 e no 3.4.0)": o CLI foi para a 3.4.0 no STEP 1.10 (a chave `require_current_password`), e o deploy continua sem o `deno.lock`. | Proposta (03/12/2026) · aplicar sob autorização |

---

## Log de atualizações

| Data | Evento |
|---|---|
| 18/10/2026 | Arquivo criado (scaffold + proposta de roadmap da fundação). Roadmap **pendente de validação** em PLAN MODE. |
| 18/10/2026 | Roadmap da fundação **aprovado** em PLAN MODE: 9 fases (0–8). Ajustes sobre a proposta: Fase 1 dividida em "Dados base & Segurança multi-tenant" e "Login & Ciclo de sessão"; nova fase "Estrutura Organizacional"; cadastro/reset de `admin`/`user` exclusivo do `master_admin` (alinhado ao `CLAUDE.md §4`). Pendências de governança registradas. |
| 18/10/2026 | Aprovados: `docs/plans/modelo-dados.md` (v1), `frontend/CLAUDE.md` e `supabase/CLAUDE.md` (Etapas E e F); mapa de fases validado (Etapa G). |
| 02/11/2026 | **Planejamento concluído:** planos das Fases 0–8 aprovados um a um (Etapa H); `modelo-dados.md` na v1.5 com os ajustes dos planos; 9 pendências de governança registradas. Próximo passo: aplicar #1, #2 e #4 no `CLAUDE.md` e abrir a Fase 0. |
| 02/11/2026 | Com autorização do Danilo: pendências #1 (Node 24, §2), #2 (MCPs via OAuth, §8) e #4 (tokens, §7) aplicadas no `CLAUDE.md`; §11 atualizada para "Fase 0 em implementação". |
| 02/11/2026 | **Fase 0 aberta** (🔄). STEP 0.1 executado; aguarda os itens 📋 do Danilo. Versões: Node **v24.22.2** (instalado, default do nvm; a sessão do VS Code ainda herda v22.21.1 no PATH), Deno **2.9.8** (instalado em `~/.deno/bin`), gh **2.103.3** (sem login), Docker **29.6.1** client/server (daemon ativo; WSL com ~3,8 GiB), git 2.34.1, Supabase CLI 3.0.0 (via npx, sem login). Bootstrap §8: skills/plugins disponíveis; MCPs Supabase e Context7 autenticados; `typescript-language-server` 6.0.3 + `typescript` 6.0.3 instalados globais no Node 24 (o TypeScript 7 não traz `tsserver`). Decisão: sem `unzip`/`7z`, o script oficial do Deno não roda sem sudo — binário oficial baixado de `dl.deno.land`, SHA-256 conferido, extraído via Python e PATH configurado pelo `installer-shell-setup` oficial. Achado: projeto `maxis` **pausado (INACTIVE)**, Postgres 17.6 — reativar antes do STEP 0.10. |
| 03/11/2026 | Com autorização do Danilo: **Supabase só online** em dois projetos — `maxis` vira desenvolvimento (MCP com escrita) e a produção nasce em São Paulo (escrita só pelo CI; plano Pro na conclusão do SaaS) — e **hospedagem portátil** (GitHub Pages agora, Vercel no futuro). Pendências #10 e #11 aplicadas nos três `CLAUDE.md`; #12 proposta. Plano da Fase 0 revisado (objetivo, decisões #5/#11/#12, STEPs 0.1, 0.3, 0.10, 0.12 e 0.13, critérios 5/9/10/11, riscos); `modelo-dados.md §13` ajustado aos dois projetos. Decisão #5: **TypeScript 6.0.x** (typescript-eslint 8.72.1 aceita só `<6.1`; o TS 7 não traz `tsserver`). Git `user.name` "daniluamaro" confirmado. STEP 0.1: Node v24.22.2 ativo na sessão; Docker dispensado; faltam os logins do gh e do Supabase CLI. |
| 03/11/2026 | Com autorização do Danilo: pendência #12 aplicada (nota obsoleta da #4 removida do `frontend/CLAUDE.md §6`). Login do Supabase CLI não roda fora de terminal interativo (`LoginMissingTokenError`) — feito pelo Danilo no terminal do VS Code, sem token no chat. |
| 03/11/2026 | **STEP 0.1 ✅.** gh logado como `daniluamaro` (escopos `gist`, `read:org`, `repo`, `workflow`; git usando a credencial do gh; token em `~/.config/gh/hosts.yml`, pois o WSL não tem chaveiro). Supabase CLI logado (lista os projetos; sem `link`). Projeto `maxis` reativado (`ACTIVE_HEALTHY`, PG 17.6). Versões finais: Node v24.22.2 · Deno 2.9.8 · gh 2.103.3 · git 2.34.1 · Supabase CLI 3.0.0. Próximo: STEP 0.2, aguardando aprovação. |
| 03/11/2026 | **STEP 0.2 ✅.** `git init` na `main`; `.gitignore` (inclui `.claude/settings.local.json` e `supabase/.temp/`), `.nvmrc` (24), `.editorconfig`, `README.md`. Commits `chore: governança e planejamento iniciais` e `chore: configuração base do repositório`. Repositório **público** `https://github.com/daniluamaro/maxis` criado e `main` enviada. Antes do envio: varredura de segredos e de dados pessoais limpa; 19 arquivos publicados, nenhum sensível. Mockup publicado como está (dados públicos do Preço da Hora, decisão do Danilo). Próximo: STEP 0.3, aguardando aprovação. |
| 03/11/2026 | **STEP 0.3 ✅** (branch `chore/step-0.3-frontend`, PR). Workspace npm na raiz (`engines.node` 24.x; `.npmrc` com `save-exact` e `engine-strict`; lockfile único). Frontend a partir do template `react-ts` do create-vite 9.3.3, versões exatas: Vite 8.3.5, React 19.3.1, `@vitejs/plugin-react` 6.2.1, TypeScript 6.0.3, `@types/react`/`react-dom` 19.3.0, `@types/node` 24.19.2; `npm audit` sem vulnerabilidades. `tsconfig` strict + `noUncheckedIndexedAccess` + `noImplicitOverride` + `noFallthroughCasesInSwitch`; alias `@/`; boilerplate removido; `App` em `src/app/` (named export); `index.html` em pt-BR com favicon do monograma. Verificado: `typecheck` e `build` limpos, servidor de dev responde 200 e resolve o alias. Decisões: ESLint da variante `--eslint` do template fora — entra configurado no 0.4 (o padrão do create-vite 9 é o Oxlint); alias por `resolve.alias` + `paths` (o `resolve.tsconfigPaths` do Vite 8 tem custo e é desaconselhado pelo time do TypeScript); favicon com o "M" em path, maior que no mockup para ser legível em 16 px, e letra em `--text-primary` (o `#0A0D14` do mockup não é token). Bug achado ao renderizar o favicon e corrigido: comentário XML com `--` deixava o SVG inválido. **Code-review (medium), 10 achados:** corrigidos `devEngines` (antes só a instalação era barrada fora do Node 24; os scripts rodavam no 22 — reproduzido e conferido), portas fixas 5173/4173 com `strictPort`, `tsconfig.base.json` com o rigor compartilhado, comentário errado herdado do template e texto sobre o linter do template; exceção do favicon registrada na verificação do STEP 0.5. Mantidos: tela sem estilo até o 0.5/0.9 (placeholder; nada é publicado antes), alias em `paths` + `resolve.alias` (padrão do shadcn), typecheck duplo no CI (decidir no 0.12). Adiados para decisão do Danilo: `apple-touch-icon` e favicon PNG/ICO de reserva para Safari antigo. Próximo: STEP 0.4, aguardando aprovação. |
| 03/11/2026 | PR #1 (STEP 0.3) mergeado com rebase na `main`. Ícones complementares (`apple-touch-icon` + favicon PNG de reserva) aprovados para o STEP 0.9. |
| 03/11/2026 | **STEP 0.4 ✅** (branch `chore/step-0.4-qualidade`, PR). ESLint **10.14** (flat config) com typescript-eslint 8.72.1 `strictTypeChecked` via `projectService`, react-hooks 7.1.1, react-refresh 0.5.7 e jsx-a11y 6.10.2 *strict*; `no-explicit-any` e `explicit-module-boundary-types` como erro; `noInlineConfig` (exceção a regra só no config). Prettier 3.9.10 na raiz para o repositório todo (fora `*.md`, `docs/`, `supabase/`, lockfile) + `eslint-config-prettier`. Vitest 5.1 + Testing Library 16.3 + jsdom 30.1 + jest-dom 7.0, com restauração de mocks/envs/globais. Scripts `lint`, `format`, `format:check`, `typecheck`, `test`, `build` na raiz. Node passa a `^24.15.0` (exigência do jsdom). Verificado: os cinco portões verdes e sem aviso, inclusive após `npm ci` limpo; provas com arquivos temporários — `any`, retorno sem tipo, promise solta (regra com tipos) e `img` sem `alt` barrados; `eslint-disable` reprovado; teste falha com a marca errada e volta a passar. **Decisão do Danilo:** ESLint 10 + jsx-a11y oficial, que não declara suporte ao 10 — o `overrides` restrito ao jsx-a11y aponta para o ESLint da raiz (`$eslint`). **Risco aceito:** 15 alertas moderados do `minimatch` só em dependências de desenvolvimento, sem correção compatível (produção: 0). **Code-review (medium), 14 achados:** corrigidos override global que travava o ESLint em silêncio, Prettier que reformataria os `CLAUDE.md` se rodado da raiz, faixa do Node abaixo do que o jsdom exige, `eslint-disable` burlando o `any`, falta de isolamento entre testes, import relativo no teste, extensões `.mjs/.cjs/.mts/.cts` fora do lint, `globals` sem efeito e script `format` na raiz. Mantidos: testes no typecheck do build, jsdom como ambiente padrão, `no-explicit-any` explícito. Próximo: STEP 0.5, aguardando aprovação. |
| 03/11/2026 | **STEP 0.5 ✅** (branch `chore/step-0.5-tema`, PR). Tailwind **4.3.4** + `@tailwindcss/vite` 4.3.4 (devDependencies; saiu em 02/11, registro e atestações conferidos por `npm audit signatures`) e `@fontsource` 5.3.0 de Manrope, Inter e JetBrains Mono (dependencies, vão no build). `src/theme/tokens.css` é a fonte única: os 24 tokens de cor do §7, sombras, `--radius`, famílias e escala tipográfica; o Prettier grava os hex em minúsculas. `src/index.css` desliga no Tailwind cores, sombras (inclusive inset/drop/text), raios, famílias, tamanhos e pesos padrão, e mapeia com `@theme inline reference`: utilitário com o nome exato do token (`bg-bg-panel`, `text-text-secondary`, `border-border-soft`), sem colidir com os nomes do shadcn. Raios derivados de `--radius` como no shadcn (6 · 8 · 10 · 14px = os do mockup). **Escala fixa** com os nomes padrão (o shadcn herda): `2xs` 10,5 · `xs` 11,5 · `sm` 12,5 · `base` 13,5 · `lg` 17 · `xl` 22 · `2xl` 25px, em rem; os 14 tamanhos do mockup se consolidam assim: 9–10,5 → `2xs`, 11–11,5 → `xs`, 12–12,5 → `sm`, 13–13,5 → `base`, 15–17 → `lg`. Pesos: 400–800. Base: fundo `--bg-base`, texto `--text-primary`, corpo em `base`, borda padrão `--border`, seleção `--gold` com texto `--navy` (o branco do mockup dá 2,6:1, abaixo do AA) e foco `--gold-strong` 2px. Fontes nunca embutidas em base64 no CSS (`assetsInlineLimit`): os subconjuntos pequenos iam para todo usuário (CSS caiu de 67 para 25 kB). **Verificado:** prova dupla no build com arquivo-sonda temporário — 22 classes proibidas não geradas (`bg-blue-500`, `bg-white`, `shadow-lg`, `rounded`/`shadow` sem sufixo, `font-serif`, `text-4xl`, `font-black`…), 34 permitidas geradas; Chromium headless (do cache do Playwright, com bibliotecas extraídas sem sudo no scratchpad) conferiu cascata, valores dos tokens, redefinição local de token num contêiner, foco, seleção, fontes carregadas e um único host nas requisições (só woff2 do subconjunto latin, só os pesos usados); nenhuma cor literal fora do `tokens.css` além da exceção do favicon; cinco portões verdes e sem aviso; `npm audit --omit=dev` 0. Um `tsc -b` travou uma vez (processo parado em espera, sem CPU) e não se repetiu em 8 execuções seguidas — anotado para observar no CI. **Code-review (medium), 8 achados:** corrigidos autorreferência de sombras/famílias na camada `theme` (frágil em shadow root ou camada; agora `reference`), borda padrão na cor do texto, comentários imprecisos (utilitários legados, pesos por família, sombra sem tingimento). Mantidos: `shadow-<cor>` sem efeito (só as duas sombras do §7), todos os subconjuntos do `@fontsource` (o `unicode-range` baixa só o latin; CSS 4,2 kB gzip), registro em docs neste commit. **Para decisão do Danilo:** a consolidação da escala (o mockup usa 11, 12 e 15px, que não existem como passo). Próximo: STEP 0.6, aguardando aprovação. |
| 05/11/2026 | Danilo aprova o STEP 0.5 e a **escala consolidada em 7 passos** (sem passo próprio para 11, 12 e 15px). Pendência #13 (nomenclatura dos utilitários de tema no `frontend/CLAUDE.md §6`) registrada como aprovada, a aplicar sob autorização até o STEP 0.14. |
| 05/11/2026 | PR #3 (STEP 0.5) mergeado com rebase na `main`; portões verdes na `main` após `npm ci` limpo. |
| 05/11/2026 | **STEP 0.6 ✅** (branch `chore/step-0.6-shadcn`, PR). **Decisões do Danilo:** primitivos sobre **Base UI** (padrão do shadcn para projeto novo desde jul/2026; markup idêntico ao do Radix), utilitário **`cn`** (pacote do shadcn que substitui clsx + tailwind-merge) e **exceção do §2 para `components/ui/`** (pendência #14). shadcn **4.23.0** (estilo `base-nova`); dependências exatas: `@base-ui/react` 1.9.0, `class-variance-authority` 0.7.1, `cn` 0.5.2, `lucide-react` 1.69.0 (saiu hoje), `sonner` 2.0.8, `tw-animate-css` 1.4.0. O `init` trouxe paleta `oklch` própria com tema escuro, um `--border` que sobrescreveria o token, a fonte Geist e o CLI como dependência de produção — tudo descartado: os nomes do shadcn apontam direto para os tokens no `@theme` (sem variável intermediária), `dark:` fica inerte por variante, e as 6 variantes de estado usadas foram copiadas do `shadcn/tailwind.css` (o build não depende do CLI, ~2.400 linhas a menos no lockfile; o CLI passa a ser `npx shadcn@4.23.0`). Bug do `init`: gravou `frontend/@/lib/utils.ts` literal porque o alias só estava no `tsconfig.app.json`; corrigido com `paths` também no `tsconfig.json` raiz. **Primitivos** (button, input, label, badge, skeleton, tabs, dialog, sonner) adaptados: alvo ≥ 40px (saem `xs`/`sm`), anel `ring-2` em `--gold-strong` cheio (o `ring-ring/50` do shadcn dá ~2:1) com `outline-hidden` (alto contraste do Windows), hover em `--bg-hover`, input e botão outline brancos com sombra como os filtros do mockup, badge no padrão do mockup (variantes `success`/`warning`/`destructive`/`info`), destructive translúcido em repouso e sólido no hover, overlay `--navy` a 20% com desfoque, título do dialog em Manrope 800, painel de aba focável com anel (o upstream tem `outline-none` sem indicador), textos em pt-BR, sem `"use client"` nem `next-themes`; sonner vestido no `index.css` (a lib injeta CSS sem camada depois do nosso; regras fora de camada com `:root` a mais, sem cor em `style`). Desvios da tabela do plano, por AA: `destructive` → `--red-text`; `secondary-foreground`/`accent-foreground` → `--text-primary`. Token técnico novo, fora da escala: `--font-size-touch-input` (16px abaixo de `md`, contra o zoom do iOS). Lint: exceções só no config (variantes exportadas, `Label` genérico) e `Label` sem campo associado barrado no app (provado). **Verificado:** auditor de classes contra o design system real do Tailwind (nenhuma classe morta: saíram `bg-black/10`, `rounded-4xl`, `cn-toast`; nenhuma `var()` órfã); sonda temporária no build de produção medida no Chromium — 22 pares texto/fundo AA (menor: badge de sucesso 4,51:1, par do mockup), alvos ≥ 40px, foco por **Tab real** via protocolo de depuração (anel 2px `--gold-strong`), toast/dialog com `--shadow-md`, campo 16px em 375px e 12,5px em 1280px; `src/theme/cn.test.ts` (o `cn` resolve os nomes do tema sem configuração); cinco portões verdes e sem aviso; `npm audit --omit=dev` 0; dev 12 (só `minimatch`). Skill `shadcn` indisponível nesta sessão (roda `info` na raiz do monorepo e falha) — fallback: Context7 + `--help` do CLI. **Code-review (medium), 9 achados:** corrigidos build dependente do CLI, `lib/utils.ts` ausente para o alias `utils`, zoom do iOS no campo, botão desabilitado pelo Base UI parecendo ativo, cursor em `role=button` desabilitado, título sob o botão de fechar e `outline-none` no popup. Mantidos (upstream, sem defeito): props do `Input` tipadas como `<input>` e `data-orientation` explícito nas abas. Próximo: STEP 0.7, aguardando aprovação. |
| 06/11/2026 | Danilo aprova o STEP 0.6 com os desvios registrados: `destructive` → `--red-text` e `secondary-foreground`/`accent-foreground` → `--text-primary` (AA), token técnico `--font-size-touch-input` (16px, fora da escala), botão sem os tamanhos `xs`/`sm` e badge com as variantes `success`/`warning`/`info`. Pendência #13 ganha o complemento de um vocabulário por camada (nomes do shadcn em `components/ui/`, nomes dos tokens no app). |
| 06/11/2026 | PR #4 (STEP 0.6) mergeado com rebase na `main`; portões verdes na `main` após `npm ci` limpo. |
| 06/11/2026 | **STEP 0.7 ✅** (branch `chore/step-0.7-formatadores`, PR). `src/lib/format.ts` com `formatarMoeda`, `formatarNumero` (inteiro por padrão, `casas` fixa as decimais), `formatarPercentual` (recebe **fração**, 1 casa por padrão), `formatarData` e `formatarDataHora`, todos com `Intl` pt-BR, mais a constante `VALOR_AUSENTE` ("—"). Regras: ausente/inválido (`null`, `undefined`, `NaN`, `Infinity`, data impossível, formato não ISO) → "—"; nunca "-0"; arredondamento meio-para-longe-do-zero sobre o decimal escrito (1,005 → 1,01; o `toFixed` daria 1,00); data de calendário (`date` do Postgres) não muda com o fuso, instante sai no fuso de quem vê; aceita o JSON do Supabase (microssegundos, `+00:00`) e o texto do Postgres (espaço, `+00`), normalizado para ISO; "06/11/2026" na entrada é recusado (o `Date` leria 11 de junho); data com hora em `dd/mm HH:mm` montada pelas partes (o pt-BR do `Intl` põe ", " e escreve o ano 26 como "26"). Formatadores reaproveitados (criar um `Intl` custa 10–15× usar um pronto); os do fuso local são refeitos quando o deslocamento muda. **TDD:** testes antes de cada implementação, RED conferido pela razão certa (asserção, não erro), GREEN mínimo, depois refactor; 79 casos em tabela com valores escritos à mão. Fuso dos testes fixo em `America/Sao_Paulo` no `vite.config.ts` (provado: com o processo em Tóquio e em Pago Pago os testes seguem verdes). **Teste de mutação:** 11 mutações realistas aplicadas uma a uma, todas pegas; a troca do espaço por `T` só importa no Safari (o V8 aceita o espaço), então não há teste que a isole. Cinco portões verdes e sem aviso (86 testes). **Code-review (medium), 8 achados:** corrigidos `signDisplay: 'negative'` (o Firefox < 116, dentro do alvo `firefox114` do Vite 8, o recusa com RangeError e todo número quebraria), texto do Postgres recusado, dia impossível aceito no caminho com hora, ano 0–99 tratado como inválido, formatador local preso ao primeiro fuso, falta de teste de instante em outro fuso e regex executada duas vezes. Mantido: `casas` fora da faixa estoura (é erro de programação, não valor inválido; deve aparecer no desenvolvimento). Fora do commit: `.claude/settings.json` (permissões aprovadas pelo Danilo nesta sessão, configuração local). Próximo: STEP 0.8, aguardando aprovação. |
| 06/11/2026 | Danilo aprova o STEP 0.7 com as escolhas registradas: percentual recebe fração (0,125 → 12,5%), número inteiro e percentual com 1 casa por padrão, data no formato brasileiro recusada na entrada. |
| 07/11/2026 | **STEP 0.8 ✅** (branch `chore/step-0.8-echarts`, PR). **Versões:** `echarts` **6.1.0** e `echarts-for-react` **3.0.6** (dependencies, exatas; a 3.0.7 saiu marcada pelo autor como "publicada por engano" e as 3.1.7/3.2.7 foram despublicadas no mesmo dia — fica a `latest`); entram junto `zrender` 6.1.0, `size-sensor` 1.0.3, `tslib` 2.3.0 e `fast-deep-equal` 3.1.3; `npm audit signatures` ok; `npm audit --omit=dev` 0. **Estrutura:** `theme/echarts.ts` (leitura dos tokens + `criarTemaECharts`, sem importar o ECharts), `components/charts/echarts.ts` (único ponto de entrada; registra só barra, linha, grade, dica e **SVG**), `opcoesCartesiano.ts` (dados → opções), `GraficoCartesiano.tsx` (componente público), `DesenhoCartesiano.tsx` (a parte com ECharts, carregada sob demanda), `exemplos.ts` (dados fictícios) e `graficoDeTeste.ts` (só testes). **Decisões tomadas no STEP (para conferência):** (1) o wrapper recebe **dados, não opções do ECharts** — sem prop de cor, um eixo de valor só (`moeda`/`numero`/`percentual`; duas unidades = dois gráficos, nunca eixo duplo), no máximo 6 séries (a 7ª repetiria a cor da 1ª: erro com mensagem); (2) renderizador **SVG**: o navegador redesenha o texto quando a fonte self-hosted carrega (no canvas ficaria a fonte reserva), nítido em zoom e impressão; (3) desenho **sob demanda** (`lazy`) com skeleton da altura do gráfico e **limite de erro** ("Recarregar a página"): o ECharts fica fora do bundle das telas sem gráfico; (4) **legenda em HTML**, acima do desenho, cores por classe do token — a do ECharts, no SVG, invadia a grade ao quebrar linha a 360px; perde-se o clique para esconder série, que nenhum plano pede; (5) **tema criado por gráfico** com os tokens lidos ao montar, em vez de registrado no módulo (sem estado global); (6) **novos formatadores** `formatarMoedaCompacta` ("R$ 40 mil") e `formatarNumeroCompacto` ("1,5 mi") em `lib/format`, só para rótulo de eixo — com centavos, "R$ 40.000,00" em cada marca; o valor exato fica na dica e na tabela; (7) percentual no eixo com as casas que o passo pede ("0,5%", "1%"); (8) **tabela equivalente** (`sr-only`) com os mesmos valores formatados — o desenho fica `aria-hidden`; (9) sem animação de entrada (só ao atualizar, 300ms) e sem animação para quem pede menos movimento, acompanhando a mudança com o gráfico aberto; (10) "cinza" do contrato = `--text-tertiary` (3,05:1 sobre o painel, o neutro mais claro com 3:1); (11) dica montada com `textContent` (nome de série do banco nunca vira HTML), chave de traço curto na cor da série, valor em mono à direita. **Bundle:** sem gráfico em tela, o build é idêntico ao da `main` (219,6 kB · 68,6 kB gzip); o pedaço do gráfico tem 547 kB (187 kB gzip) — o ECharts inteiro daria ~1.144 kB (~380 kB gzip). **Lint:** `@typescript-eslint/no-restricted-imports` barra qualquer import do ECharts fora de `components/charts` (regex ancorada: o padrão de `.gitignore` casava `@/theme/echarts`) e, dentro, as entradas inteiras; importação só de tipo de `echarts` permitida (alguns tipos só existem ali) — provado com arquivos-sonda. **Testes:** o setup aplica o `tokens.css` real ao documento (o Vitest transforma CSS em string vazia, inclusive com `?raw`; exceção só para ele em `test.css.include`) e simula a falta de canvas do jsdom. **Verificado:** TDD com RED por asserção antes de cada GREEN; 154 testes; o teste do tema **desenha de verdade** (SVG no jsdom) e confere toda cor contra o `tokens.css` (prova negativa: sem o tema aparecem `#dbdee4`, `#54555a`…) e toda fonte (Inter na UI, JetBrains Mono em número); **teste de mutação** com 24 mutações realistas, todas pegas (a única que escapou na 1ª rodada, eixo de valor sem mono, levou a um teste mais preciso); toda classe usada gera regra no CSS do build; sonda temporária no build de produção (Chromium headless por CDP, 900px e 360px, depois desfeita): dica "03/11/2026 · Realizado R$ 48.320,00 · Meta R$ 45.000,00" com a sombra `--shadow-md` computada, fundo `--bg-panel`, borda `--border-soft`, raio 10px; nenhum texto fora do SVG; sem rolagem horizontal; dica dentro da tela a 360px; legenda nas cores dos tokens; pedaço do gráfico baixado só sob demanda; barra negativa com a ponta embaixo. Conferidos só no navegador (o jsdom não faz layout): altura de linha dos rótulos, faixa do indicador por baixo das séries e dica contida. **Bugs achados na sonda e corrigidos:** rótulo do eixo cortado na borda (o ECharts estima a altura do texto pela largura de "国", que a JetBrains Mono não tem — altura de linha passa a vir do `--line-height-body`); faixa do indicador desenhada por cima da barra em foco (parecia desabilitada; `z` abaixo das séries); dica saindo da tela a 360px (`confine`); legenda do ECharts invadindo a grade. Teste intermitente (`waitFor` de 1 s contra a primeira carga do ECharts no Vitest) corrigido com limite de 5 s e provado em 6 rodadas. **Code-review (medium), 10 achados:** corrigidos limite de erro ausente no desenho sob demanda, barra negativa com a base arredondada, chaves por nome (repetíveis), opções refeitas a cada render do pai (memo pelo conteúdo), tokens lidos uma vez por módulo, "reduzir movimento" lido uma vez, `casas` documentado para moeda, comentário impreciso da forma compacta e testes duplicados. Mantido: rótulo compacto repetido no eixo — inatingível com o eixo partindo do zero e passos de 1, 2, 3 ou 5 × 10ⁿ (premissa registrada no código). **Para decisão do Danilo:** o validador de paleta (skill `dataviz`) acusa na série do §7 que **ouro e âmbar são quase iguais** (ΔE 4,7 em visão normal; o mínimo é 15) e ficam **abaixo de 3:1** sobre o painel como marca (ouro 2,6:1, âmbar 2,27:1; WCAG 1.4.11), e que os **rótulos em `--text-tertiary` dão 3,05:1**, abaixo do AA de texto (4,5:1). Fora do commit: `.claude/`. Próximo: STEP 0.9, aguardando aprovação. |
| 07/11/2026 | Danilo aprova o STEP 0.8 com os desvios registrados: exemplo do gráfico em `components/charts/exemplos.ts` (entra na página de referência no STEP 0.9), legenda em HTML (sem clique para esconder série), tema criado por gráfico, desenho carregado sob demanda e os formatadores compactos `formatarMoedaCompacta`/`formatarNumeroCompacto` em `lib/format`. Aprovadas as recomendações sobre a paleta do §7, registradas como pendências #15 (série com 5 cores, sem o âmbar; ouro mantido com o alívio da legenda, da dica e da tabela) e #16 (rótulos dos gráficos em `--text-secondary`) — o código do gráfico muda junto, quando cada uma for aplicada sob autorização. |
| 07/11/2026 | Com autorização do Danilo: pendências **#15** (série dos gráficos com 5 cores, sem o âmbar) e **#16** (rótulos dos gráficos em `--text-secondary`) aplicadas no `CLAUDE.md §7`, com o código no mesmo commit (`CORES_DAS_SERIES` sem o âmbar, limite de 5 séries, cor do rótulo no tema; sai o campo `textoTerciario`, que ficou sem uso); **#17** registrada e aplicada no `frontend/CLAUDE.md §1/§10` ("tema do produto, criado a partir dos tokens", no lugar de "tema registrado"). Validador de paleta na série nova: piso de visão normal ok em todos os pares (pior: cinza × ouro, ΔE 17,0); seguem como aviso o ouro a 2,6:1 como marca (alívio: legenda, dica e tabela) e ouro × verde para protanopia (ΔE 6,2, faixa permitida com codificação secundária — legenda, tabela, barra × linha); navy e cinza fora da faixa de luminosidade/croma por desenho (âncora da marca e neutro de "Outros"). Rótulos: 6,34:1. TDD: testes da ordem das 5 cores, da 6ª série recusada e da cor dos rótulos vistos falhar antes do código; 155 testes. **Code-review (medium), 6 achados:** corrigidos o item do STEP 0.8 no plano ainda com a série antiga, o nome de um teste que prometia conferir a ordem (a ordem é provada na leitura dos tokens e no `color` do tema) e o teste do limite de séries com números fixos (agora deriva do tamanho da paleta e prova os dois lados do limite). Mantidos: o teste da cor do rótulo (sem cor própria o ECharts usa o cinza dele, `#54555a`, não a cor global — a mutação foi pega), a cor do rótulo igual à do texto global (precisa ser explícita pelo mesmo motivo). **Para o Danilo:** o 5º lugar da série (cinza) vale para qualquer 5ª série, não só para "Outros" — já valia para a 6ª antes; tratar quando o primeiro painel agrupar séries. STEP 0.9 não iniciado, por pedido do Danilo. |
| 07/11/2026 | Danilo aprova o PR das pendências #15, #16 e #17 e a sugestão sobre o 5º lugar da série: o cinza vai para "Outros" de propósito quando o primeiro painel agrupar séries (até lá, vale para qualquer 5ª série). |
| 07/11/2026 | **STEP 0.9 ✅** (branch `chore/step-0.9-rotas`, PR). **Versão:** `react-router` **8.5.1** (dependency, exata; saiu em 27/10), modo declarativo, tudo importado de `react-router` (o 8 removeu o `react-router-dom`); `npm audit signatures` ok; `npm audit --omit=dev` 0. **Estrutura:** `app/App.tsx` (rotas), `app/paginas/` (`Abertura`, `PaginaNaoEncontrada`), `app/referencia/` (referência do tema, só em desenvolvimento), `components/shell/` (`Marca`, `MolduraDaMarca`), `theme/lerToken.ts` (leitor de token extraído do tema do ECharts, que passa a usá-lo). **Decisões tomadas no STEP (para conferência):** (1) **moldura das telas fora do shell** — marca na navy (`--sidebar-bg`), conteúdo no claro com o fundo radial do mockup, lado a lado a partir de 900px e empilhada abaixo: hoje abertura e 404, na Fase 2 login, troca de senha e alertas; (2) breakpoint `sidebar:` (56,25rem = 900px, o corte do `frontend/CLAUDE.md §6`) no tema do Tailwind e utilitário `bg-workspace` (o fundo do `body` do mockup) no `index.css`; (3) texto da abertura: "Gestão de transporte, armazém e logística em uma só plataforma."; (4) nome da marca em `--bg-panel` (o branco do contrato, o mesmo do texto do botão navy desde o 0.6) e letra do monograma em `--text-primary`, como no favicon; (5) rótulo de KPI e cabeçalho de tabela em `--text-secondary` (o `--text-tertiary` do mockup dá 3,05:1, abaixo do AA); (6) sem rótulo em caixa alta acima dos títulos de seção (o mockup tem; o `frontend/CLAUDE.md §6` só permite caixa alta em cabeçalho de tabela, rótulo de KPI e grupo da sidebar); (7) título da aba pelo `<title>` do React 19 (conferido no Chromium: vale sobre o do `index.html`); (8) a 404 mostra o endereço pedido, decodificado. **Bundle:** principal 260,9 kB (83,1 kB gzip), +41 kB (+14,5 kB gzip) sobre o 0.8, quase tudo React Router (35 kB); o `cn` (25 kB) ficou fora tirando-o da marca, que não precisava dele. Em produção nem o pedaço do ECharts é gerado: nenhuma rota de produção tem gráfico. **Achado e corrigido num primitivo do 0.6:** com `aria-invalid`, o anel de erro sobrepunha o de foco e o campo inválido ficava igual focado ou não; agora o anel `--gold-strong` vence e a borda vermelha fica (campo e botão). **Verificado:** TDD com RED por asserção antes de cada GREEN; 178 testes; nenhum texto da referência no `dist` e `/dev/tema` caindo na 404 no build servido pelo `vite preview`; auditoria de classes no compilador do Tailwind (toda classe escrita gera CSS); nenhuma cor literal fora do `tokens.css`; sonda no Chromium headless por CDP, a 1280 e 360px: todo par texto/fundo no AA (menor: selo "Entregue", 4,51:1), foco por Tab real em todas as paradas (anel 2px `--gold-strong`), diálogo pelo teclado (Enter abre com o foco em "Continuar editando", Tab preso dentro, Escape devolve ao gatilho), sem rolagem horizontal, sem erro no console; lado a lado com o mockup (KPIs, painéis de seção, tabela, marca); ícones conferidos pixel a pixel (cantos transparentes no favicon, ícone do iOS opaco); **teste de mutação** com 25 mutações realistas, todas pegas (a única que escapou na 1ª rodada, o `trim()` do valor do token, levou a um teste com o estilo injetado). Os servidores do Vite respondem 404 vazio a URL malformada antes de chegar ao app; a 404 do app trata o caso (provado no teste). **Code-review (medium), 8 achados:** corrigidos endereço codificado na 404 (`/opera%C3%A7%C3%B5es`), `lerTokenEmPx` aceitando qualquer unidade em silêncio, teste de produção com o roteador de outro carregamento, token ausente derrubando a referência, `Suspense` sem fallback e dois comentários imprecisos (px lidos ao abrir a página; borda de erro mantida de propósito no campo focado). Mantido: nome da marca em `--bg-panel` (o branco do contrato; precedente no 0.6). **Para decisão do Danilo:** (a) o texto da abertura; (b) proposta de pendência para antes da Fase 3 — a sidebar do mockup redefine os neutros sobre a navy com valores fora do §7 (`#FFFFFF`, `#A9B4CC`, `#6B7793` e bordas brancas translúcidas); registrá-los no §7 como tokens da sidebar, com o terciário revisto: `#6B7793` dá 3,86:1 sobre `--sidebar-bg`, abaixo do AA para o rótulo de grupo (10,5px). Fora do commit: `.claude/`. Próximo: STEP 0.10, aguardando aprovação. |
| 07/11/2026 | Danilo aprova o STEP 0.9 com os desvios registrados: estrutura de pastas (`app/paginas/`, `app/referencia/`, `Marca` e `MolduraDaMarca` em `components/shell/`, `theme/lerToken.ts`), breakpoint `sidebar:` e utilitário `bg-workspace`, nome da marca em `--bg-panel` e monograma em `--text-primary`, rótulo de KPI e cabeçalho de tabela em `--text-secondary`, sem caixa alta acima dos títulos de seção, bundle principal de 260,9 kB e a correção do anel de foco no campo e no botão inválidos. Aprovados o texto da abertura ("Gestão de transporte, armazém e logística em uma só plataforma.") e a proposta sobre os neutros da sidebar, registrada como pendência #18 (aplicar sob autorização, antes da abertura da Fase 3). |
| 07/11/2026 | **STEP 0.10 ✅** (branch `chore/step-0.10-supabase`, PR). **Projetos:** dev `maxis` (us-west-2) e produção `maxis-producao` (sa-east-1, ref `ktcryodtgxpmgatihaic`, criada pelo Danilo), vazios, Postgres 17.11 nos dois. A senha do banco do dev foi redefinida pelo Danilo: o MCP e o CLI recebiam `28P01` em toda consulta. **Versão:** Supabase CLI **3.0.0** (devDependency da raiz), sempre com `--remote=<ref>` e sem `link`. **Entregue:** `supabase/` inicializado (`CLAUDE.md` preservado); `config.toml` como fonte do Auth dos dois projetos (base = produção, `[remotes.dev]` acrescenta o localhost) com cadastro desligado, `site_url`/redirect no domínio e senha mínima 8 com letras e dígitos, aplicado com `config push` e conferido com `config diff --exit-code` nos dois; `.mcp.json` com `supabase-dev`, `supabase-prod` (`read_only=true`) e Context7, com os MCPs dos plugins desativados no projeto; teste guardião pgTAP (14 asserções); migration `20261107231525_f00_remove_rls_automatica`; `frontend/src/types/database.ts` gerado do dev; `modelo-dados.md §13` com o estado real. **Decisões do Danilo:** (1) tirar do dev a RLS automática (`ensure_rls` + `public.rls_auto_enable()`, executável por `anon`), que a produção não tem — só no dev, ela esconderia a migration sem `enable row level security`; (2) pendência #3 aplicada (chaves novas nos `CLAUDE.md`, inclusive a linha do `frontend/CLAUDE.md §11` que dependia dela) e chaves legadas desativadas nos dois projetos; (3) saem da allowlist o `execute_sql` do plugin e o `Bash(npx supabase *)`, que deixavam o `config push` e o `test db` rodarem sem aprovação; (4) o `test db --remote` usa um contêiner Docker do `pg_prove` (o banco segue online; o "nem Docker" do §9 vale para o Supabase local); (5) senha mínima 8 com letras e dígitos (decisão 2 da Fase 1, antecipada). **Desvios:** a migration foi aplicada no dev por `db push --remote`, porque o `apply_migration` do MCP voltou "declined" duas vezes sem diálogo (pendência #19), e a versão do arquivo é a registrada no dev; o guardião assume o papel `postgres` (o papel de login do CLI só herda assumindo) e junta a saída TAP numa tabela temporária para o MCP, que devolve só o último resultado; os tipos gerados ficam fora do ESLint e do Prettier (o `tsc` checa); o Auth foi conferido pelo `config diff`, que lê a mesma API do Dashboard. **Achados no caminho:** o `has_sequence_privilege` falhava num índice do schema `auth` porque o `where` não tem ordem garantida (resolvido com `case`); o `execute_sql` do `supabase-prod` entrou na allowlist por escolha do Danilo — lá ele só lê (pendência #20). **Verificado:** guardião 14/14 pelos dois caminhos, sem resíduo; antes da migration, 11/12 acusando a `rls_auto_enable` (RED real); mutantes pegos (grant por coluna e `MAINTAIN` falharam com a consulta antiga; sem o `revoke` da sequência conforme, o teste 13 falha); `supabase-dev` e `supabase-prod` só alcançam o próprio projeto, e o `supabase-prod` recusa escrita (`25006`, papel `supabase_read_only_user`); `migration list --remote` alinhado no dev; advisors sem alerta nos dois; os 5 portões verdes (178 testes). **Code-review (medium), 7 achados:** corrigidos grant por coluna e `MAINTAIN` escapando da regra de `anon` e a prova de conformidade sem sequência; aplicada a política de senha (decisão do Danilo). Mantidos: o seed (o `enabled = false` não impede o `--include-seed` — provado em dry-run —, então a proteção é o CI nunca usar `--include-seed`, STEP 0.12); o TOTP ligado (padrão da plataforma; nada exige `aal2`, então o usuário não se tranca); o CLI na raiz (decisão do plano; rever o custo do download no CI no STEP 0.12). **Incidente:** um `sed` sem intervalo trocou localmente todos os `enabled = false` do `config.toml`; o arquivo voltou ao commit antes de qualquer push, e o `config diff` dos dois projetos seguiu sem diferença. **Para os próximos STEPs:** 0.11 decide o `verify_jwt` e o SDK `@supabase/server` (as chaves novas não são JWT); 0.12 sem `--include-seed`, com `--skip-vault` e Docker no runner para o `test db`. Fora do commit: `.claude/`. Próximo: STEP 0.11, aguardando aprovação. |
| 07/11/2026 | Com autorização do Danilo: pendências **#19** (caminho de reserva para aplicar migration no dev, `migration new` + `db push --remote --skip-vault`, no `supabase/CLAUDE.md §2`) e **#20** (o `execute_sql` do `supabase-prod`, somente leitura, pode ficar na allowlist; o do `supabase-dev` nunca — `CLAUDE.md §8`) aplicadas no PR do STEP 0.10. |
| 07/11/2026 | Danilo aprova o STEP 0.10 (PR #9) com os desvios registrados: migration aplicada no dev por `db push --remote` (o `apply_migration` voltou "declined" sem diálogo; caminho registrado pela pendência #19), guardião assumindo o papel `postgres` e juntando a saída TAP numa tabela temporária para o MCP, tipos gerados fora do ESLint e do Prettier, Auth conferido pelo `config diff` (a API do Dashboard), `pg_prove` em contêiner Docker no `test db --remote`, linha do `frontend/CLAUDE.md §11` incluída na pendência #3 e `supabase-prod` sem a feature `functions`. Mantidos do code-review: seed com `enabled = true` (a proteção é o CI sem `--include-seed`), TOTP no padrão da plataforma e CLI na raiz. Ficam para o STEP 0.11 o `verify_jwt` e o SDK `@supabase/server`; para o 0.12, CI sem `--include-seed`, com `--skip-vault`, Docker no runner para o `test db` e o custo do download do CLI. |
| 07/11/2026 | **Achado da conferência pós-merge do STEP 0.10:** `npm audit` com **12 vulnerabilidades moderadas, só em desenvolvimento**; produção (`npm audit --omit=dev`) com **0**. Todas vêm do `minimatch` **10.2.6** (GHSA-g3hv-75wg-m249, faixa `>=7.0.0 <11.0.1`), puxado pelo typescript-eslint 8.72.1 (`@typescript-eslint/typescript-estree`) e pelo ESLint 10.14 (direto e via `@eslint/config-array`); a cópia 3.1.5 do jsx-a11y fica fora da faixa. O lockfile anterior ao 0.10 (`4b10f6b`) já tinha essa versão: o 0.10 não a trouxe. **Decisão adiada para o STEP 0.12** (política de audit do CI). |
| 07/11/2026 | **STEP 0.11 ✅** (branch `chore/step-0.11-edge-functions`, PR).

**Versões:** Deno **2.9.8** (a instalada é a última estável, de 21/10/2026); `@std/assert` **1.0.19** (jsr, só testes; puxa `@std/internal` 1.0.14). Consultados para a decisão: `@supabase/server` 1.9.2 (12/10) e `@supabase/supabase-js` 2.119.0 (04/11).

**Decisão do Danilo:** as funções do app usam **`verify_jwt` ligado + `@supabase/server`**, com `createSupabaseContext({ auth: 'user' })` dentro do `comCors`. São duas camadas: a plataforma barra a chamada sem JWT de usuário antes do código, e o SDK confere de novo no JWKS. O `withSupabase` não entra: o CORS dele é fixo (`*` ou cabeçalho estático) e o erro sai no formato do SDK. O SDK entra só na Fase 1, com a primeira função. Pendência **#21** proposta, para o `supabase/CLAUDE.md §8/§9`.

**Base da decisão** (search_docs do `supabase-dev` + Context7):
- O `verify_jwt` confere o JWT **de sessão do usuário**, HS256 ou ES256. O "as chaves novas não são JWT" só pesa se a chave for no `Authorization`, e no app ela vai no `apikey`.
- A página "Securing Edge Functions" manda manter o `verify_jwt` com `auth: 'user'`; o guia de migração das chaves manda desligar. Prevaleceu a referência de cabeçalhos ("Authorization headers"): ligado nas funções chamadas só com JWT de usuário.
- O `@supabase/server` recusa JWT HS256 legado (exige `kid`). O JWKS público dos dois projetos (`/auth/v1/.well-known/jwks.json`, só leitura) tem uma chave ES256.
- O runtime embutido no CLI 3.0.0 pula a checagem de JWT no `OPTIONS`.

**Entregue:**
- `supabase/functions/deno.json`: rigor do `tsconfig.base.json`, lint `recommended` + 9 regras, fmt como o Prettier e `deno.lock` congelado.
- `_shared/resposta.ts`: `sucesso`, `erro` (400/401/403/404/405/409) e `erroInterno` (500 genérico); `Cache-Control: no-store` em todas.
- `_shared/cors.ts`: `comCors`, com allowlist por igualdade exata, preflight, 405 e exceção → 500 com CORS.
- `_shared/consoleDeTeste.ts`, só para testes.

**Decisões tomadas no STEP (para conferência):**
1. O 500 só sai por `erroInterno()`. O tipo de `erro` não o aceita, e em execução um status fora da lista vira o 500 genérico.
2. Origem negada recebe **403** antes de qualquer trabalho, inclusive no preflight. A chamada sem `Origin` (servidor a servidor) passa sem cabeçalhos CORS: o JWT continua exigido.
3. Só **POST** (as funções são comandos). Outro método recebe 405 com `Allow`.
4. Os cabeçalhos permitidos são a lista do supabase-js 2.119.0 (`@supabase/supabase-js/cors`), copiada à mão. `Max-Age` 7200 (teto do Chrome).
5. `Vary: Origin` em toda resposta e `Cache-Control: no-store` em toda resposta padrão.
6. O log de exceção leva só o tipo e a pilha, nunca a mensagem.
7. Nomes em pt-BR, como no frontend; testes em `*.test.ts`, como no frontend.

**Verificado:**
- `deno fmt --check`, `deno lint`, `deno check` e `deno test` com saída 0 (14 testes).
- TDD com RED por asserção antes de cada GREEN. O contrato de tipo teve o RED pelo `deno check` (`@ts-expect-error` sem uso), e a exceção, pelo erro escapando do wrapper. O teste "sem `Origin`" passou já no esqueleto, que só repassava a chamada: a garantia de passagem foi provada pela mutação.
- Sonda temporária barrada pelas 7 regras (`any`, retorno sem tipo, `enum`, variável sem uso, índice sem checagem, `!`, `==`).
- O lockfile congelado recusou a instalação até ser gerado de propósito.
- **Teste de mutação:** 33 mutações realistas, todas pegas, entre elas origem por prefixo e por sufixo de domínio, preflight caindo no handler, curinga no Allow-Origin, exceção escapando e log com a mensagem.
- Os cinco portões do frontend verdes (178 testes), com o Prettier e o ESLint da raiz fora de `supabase/`.
- `list_edge_functions` do dev vazio; nada mudou nos dois projetos.

**Code-review (medium), 8 achados.**

Corrigidos:
- o método fora de POST chegava ao handler (agora 405);
- a exceção ia inteira para o log: a mensagem pode trazer dado pessoal ou segredo, e o `JSON.parse` do V8 cita a entrada;
- a barreira do `erro()` virava 500 em silêncio (agora registra o status; o 405 entrou na lista).

Mantidos:
- **localhost aceito também na produção:** decisão do Danilo neste STEP e no §8. A autenticação é por token no cabeçalho, não por cookie: uma página em localhost não tem o token da sessão de produção. Fica como proposta abaixo.
- **lista de cabeçalhos copiada à mão:** o supabase-js ainda não está em lugar nenhum. Na Fase 1 a lista passa a vir do `corsHeaders` do pacote.
- **preflight negado com corpo JSON:** o navegador o descarta.
- **`Vary` acrescentado sem checar o do handler:** nenhum handler define `Vary`.
- **`deno.json` único:** o código de produção do `_shared` só usa import relativo; o `deno.json` por função entra com a primeira função.

**Para o Danilo:**
- (a) Restringir o localhost ao projeto de dev, pelo `SUPABASE_URL` que a plataforma injeta: o mesmo desenho do `[remotes.dev]` do `config.toml`.
- (b) 📋 Conferir no Dashboard dos dois projetos (Project Settings → JWT Keys) que a **chave atual** é a ECC P-256. O SDK recusa token HS256, e o JWKS também mostraria uma chave de reserva.
- (c) No VS Code, a extensão do Deno com `deno.enablePaths: ["supabase/functions"]`: sem ela, o TypeScript do editor marca `Deno` e `@std/assert` como desconhecidos nessa pasta (só no editor; o `deno check` é o portão).

**Para os próximos STEPs:**
- 0.12: o job `edge-functions` com Deno 2.9.8 fixado, rodando os quatro portões em `supabase/functions`. Proposta: falhar se aparecer `deno-lint-ignore`, `@ts-ignore` ou `@ts-nocheck`.
- Fase 1: `deno.json` da `provisionar-usuario` com o `@supabase/server` exato; `[functions.provisionar-usuario] verify_jwt = true` explícito no `config.toml`; provar no dev publicado o preflight com `verify_jwt`; provar que o 401 da plataforma chega legível ao navegador.

Fora do commit: `.claude/`. Próximo: STEP 0.12, aguardando aprovação. |
| 08/11/2026 | Com autorização do Danilo: pendência **#21** aplicada no `supabase/CLAUDE.md`, no PR do STEP 0.11.
- **§8, autenticação:** `@supabase/server` com `createSupabaseContext` dentro do `comCors`; o `withSupabase` fica de fora; `verify_jwt` ligado, em duas camadas.
- **§8, resposta padrão:** inclui o 405.
- **§9:** a frase "se decidem no STEP 0.11" sai. No lugar dela: o `verify_jwt` confere o JWT de sessão, as chaves novas vão só no `apikey`, e o SDK exige ES256.

Item (c) do STEP 0.11 resolvido: a extensão do Deno para o VS Code (`denoland.vscode-deno` 3.53.1) foi instalada no WSL, com `deno.enablePaths`, `deno.path` e `deno.config` no `.vscode/settings.json` local, fora do git. O painel de problemas deixou de acusar `Deno` e `@std/assert` em `supabase/functions/`. |
| 08/11/2026 | Danilo aprova o STEP 0.11 (PR #10).

**Desvios aceitos:**
- o 405 na resposta padrão;
- `Cache-Control: no-store` em toda resposta padrão;
- o 500 da exceção com CORS e, no log, só o tipo e a pilha;
- a correção do entregável 10 na §9 do plano.

**Também aceitas:** as decisões 1–7 do STEP e os achados mantidos do code-review.

**Proposta (a) aprovada:** o localhost passa a valer só no projeto de dev, decidido pelo `SUPABASE_URL` que a plataforma injeta, no mesmo desenho do `[remotes.dev]` do `config.toml`. Entra na Fase 1, com a primeira função publicada no dev, onde dá para provar o ambiente real. Até lá, o `comCors` aceita as duas origens nos dois projetos.

**Segue pendente com o Danilo:** 📋 confirmar no Dashboard dos dois projetos (Project Settings → JWT Keys) que a chave atual é a ECC P-256, antes da abertura da Fase 1. |
| 08/11/2026 | Confirmações do Danilo depois do merge do PR #10 (STEP 0.11), registradas na abertura do STEP 0.12:
- **Localhost só no dev** (proposta (a) do 0.11): confirmado. Entra na Fase 1, com a primeira função publicada no dev, decidido pelo `SUPABASE_URL` que a plataforma injeta (o mesmo desenho do `[remotes.dev]` do `config.toml`).
- 📋 **Chave atual de assinatura de JWT = ECC P-256 nos dois projetos** (dev `maxis` e `maxis-producao`), conferida pelo Danilo no Dashboard (Project Settings → JWT Keys). Fecha o 📋 pendente do registro anterior e resolve o risco "JWT de usuário assinado com ES256" da §8 do plano da Fase 0. |
| 12/11/2026 | **STEP 0.12 ✅** (branch `chore/step-0.12-pipeline`, PR #11).

**Versões** (Actions por SHA de commit, a última estável de cada uma):
- `actions/checkout` v7.0.1 (`3d3c42e`), `actions/setup-node` v7.1.0 (`949feb2`) e `denoland/setup-deno` v2.0.5 (`22d081f`);
- `actions/upload-artifact` v7.0.2 (`cf430e0`) e `actions/download-artifact` v8.0.2 (`9000827`);
- `actions/upload-pages-artifact` v5.0.0 (`fc324d3`) e `actions/deploy-pages` v5.0.1 (`368f825`);
- runner `ubuntu-24.04`, Node pela `.nvmrc`, Deno 2.9.8 e Supabase CLI 3.0.0 (o do lockfile; a 3.1.0 saiu e não foi adotada).

Na conferência local, fora do repositório: `actionlint` 1.7.12, `shellcheck` 0.11.0 e `jq` 1.7.1 (a linha do runner), todos com SHA-256 conferido.

**Decisões do Danilo:**
1. **Só o token, sem a senha do banco.** Sem senha, o CLI cria um papel de login temporário pela API de gestão (provado no dev), e o `test db` nem aceita senha. São tokens com escopo, um por projeto, como `SUPABASE_ACCESS_TOKEN` em cada environment.
2. **Pages habilitado já no 0.12**, com origem "GitHub Actions" e sem domínio (o domínio fica no 0.13).
3. **`npm audit`:** produção barra qualquer alerta; todas as dependências barram alto ou crítico.
4. **Actions:** SHA obrigatório e lista fechada (as do GitHub + `denoland/setup-deno`) nas configurações do repositório.

**Configurado no GitHub:**
- environments `development` (sem restrição de branch) e `production` (só a `main`); o `github-pages` foi criado pelo Pages, também só para a `main`;
- variáveis públicas de produção no `production`.

**Decisões tomadas no STEP (para conferência):**
1. **Seis jobs.** O deploy-frontend do plano virou dois. O **build-frontend** é agnóstico de hospedagem, roda junto com o deploy-backend e guarda o `dist` como artefato. O **deploy-frontend** espera os dois e só publica. `pages`/`id-token` ficam num job onde não roda código de dependência, e migrar para a Vercel troca só ele.
2. **Refs dos dois projetos fixos no `env` do workflow**, e não em variável cadastrada. São públicos, e cada comando leva o `--remote` explícito.
3. **`npm ci --ignore-scripts`.** No Linux, só o `fsevents` (macOS) tem script de instalação.
4. **`deployment: false` no banco e no build-frontend**, para não criar registro de deployment a cada PR. A regra de branch do environment vale assim mesmo (provado).
5. **`timeout-minutes` em todo job.** É a resposta ao `tsc -b` que travou uma vez no 0.5: um job preso cai em minutos, não em 6 horas.
6. **`functions deploy` pulado enquanto não houver função.** Sem nenhuma, o CLI sai 1 (provado no dev). Não usa `--prune`: tirar uma função de produção é decisão explícita.
7. **Conferência das migrations com `jq` sobre o JSON.** O `migration list` sai 0 mesmo com diferença (provado com arquivo-sonda). No JSON, o lado ausente vem como `""`, nos dois sentidos (provado).
8. **Barreira de supressões no Deno** (proposta do 0.11). O `@ts-expect-error` segue permitido.
9. **Barreiras de chave:**
   - varredura de `sb_secret_…` no `dist`, no build do PR e no de produção, com `grep -l` (o valor nunca vai para o log);
   - no build de produção, a URL tem de ser a do projeto de produção e a chave tem de ser publishable.
10. **Typecheck e build mantidos os dois** (pendência do 0.3). No CI, tipos levam 3s e o build 4s: o `tsc -b` do build é incremental.
11. **`npx --no`.** No CI, um `npx` sem o pacote instalado baixaria a última versão do CLI; com `--no`, falha.
12. **`.env.example` em `frontend/`**, o `envDir` do Vite.
13. **Variáveis públicas cadastradas pelo Claude.** São públicas por desenho; no plano, o cadastro era do Danilo.

**Achado no CI:** sem terminal, o `test db` recusa rodar num projeto hospedado ("Confirmation required … Nothing was changed"). Ganhou `--yes`.

**Incidente:** no primeiro cadastro, os dois tokens viraram o **nome** dos segredos, em vez do valor. Os nomes apareceram na listagem e, com eles, nesta conversa.
- O Danilo revogou os dois tokens no Supabase.
- Os segredos com nome errado foram apagados.
- Os tokens novos foram cadastrados como `SUPABASE_ACCESS_TOKEN`, conferido pelo nome (nenhum valor exposto desta vez).

**Verificado:**
- **PR #11:** `frontend` (1min47), `banco` (1min23) e `edge-functions` (10s) verdes; os três jobs de deploy pulados.
- **pgTAP pelo CI:** 14/14, PASS.
- **Log público sem segredo:** nenhum token, chave ou URL com senha; o token aparece como `***`.
- **PR descartável #12**, fechado sem merge e com a branch apagada. Cada job falhou no passo esperado:
  - chave no build;
  - migration sem aplicação no dev, com a linha "repositório: 20261112000000 · dev: —";
  - `@ts-ignore`.
- **Sondas do `production` num PR**, com e sem `deployment: false`: as duas foram recusadas pelo GitHub antes de rodar ("not allowed to deploy to production due to environment protection rules").
- **Cada passo de shell testado à parte**, com o `npx` simulado:
  - migrations: 10 casos (alinhado, vazio, só no repositório, só no dev, versões trocadas, `null`, `""`, JSON sem a chave, saída vazia e erro do CLI);
  - supressões: 5 formas barradas e o `@ts-expect-error` permitido;
  - desvio do `functions deploy`;
  - varredura de chave: só o prefixo `sb_secret_`, que o supabase-js usa para avisar, não dispara;
  - variáveis de produção: 7 casos;
  - fallback `404.html`.
- **`actionlint` + `shellcheck`** sem achado. A sonda com erro de chave, expressão e aspas foi pega.
- **`config diff --exit-code` sem diferença nos dois projetos.** O `list_migrations` da produção está vazio: o primeiro deploy aplica a `f00_remove_rls_automatica`, que lá não muda nada.

**Code-review (medium), 10 achados.**

Corrigidos:
- a varredura de chave só rodava no build do PR (agora também no de produção);
- a conferência das migrations aceitava versão vazia ou `null` dos dois lados;
- o ref de produção aparecia duas vezes no workflow (agora um lugar só para cada projeto);
- além do achado: o erro do CLI ficava escondido no arquivo JSON.

Já atendido: o `production` restrito à `main` (configurado e provado pelas sondas).

Mantidos:
- **o bundle publicado não passa por lint e testes:** é o mesmo código do job `frontend`, e o build roda o `tsc -b`;
- **o token do dev roda em PR:** a proteção é o escopo (só o projeto de dev); um token clássico ali alcançaria a produção;
- **PRs simultâneos com migration se bloqueiam:** é o contrato do `supabase/CLAUDE.md §2` (repositório e dev sempre alinhados), e os STEPs são um por vez;
- **o `npm audit` pode barrar um hotfix:** decisão do Danilo; tratar é decidir num PR;
- **preparo do Node repetido em 4 jobs:** explícito por job num arquivo sensível, mais fácil de auditar;
- **deploy sem transação:** registrado como risco na §8, com a mitigação.

**Riscos novos na §8:** permissão de escrita do `config push`, deploy parcial, instalação de ~58s por job (cerca de um quarto do `node_modules` é o binário do CLI) e o CLI 3.1.0.

**Para os próximos STEPs:**
- **0.13:**
  - o primeiro deploy (o merge deste PR) é conferido e registrado no 1º commit da branch;
  - o Pages já está habilitado; falta o domínio, o HTTPS e a verificação do domínio.
- **0.14:** os checks obrigatórios do ruleset são os nomes dos jobs: `frontend`, `banco` e `edge-functions`.
- **Fase 1:**
  - a primeira função sai pelo deploy-backend (o token de produção já tem Edge Functions em leitura-escrita);
  - mudança de Auth no `config.toml` exige decidir a permissão de escrita do token.

Fora do commit: `.claude/`. Próximo: STEP 0.13, aguardando aprovação. |
| 12/11/2026 | Danilo aprova o STEP 0.12 (PR #11).

**Desvios aceitos:**
- o deploy-frontend do plano em dois jobs: build agnóstico de hospedagem e publicação com `pages`/`id-token`;
- os refs dos projetos fixos no workflow, não em variável cadastrada;
- sem a senha do banco no GitHub;
- o Pages habilitado no 0.12, com `daniluamaro.github.io/maxis/` em branco até o 0.13;
- as variáveis públicas de produção cadastradas pelo Claude.

**Também aceitas:** as decisões 1–13 do STEP e os achados mantidos do code-review.

**Pontos decididos com a aprovação:**
- a permissão de escrita do `config push` só é decidida quando a primeira mudança de Auth no `config.toml` aparecer (até lá, o token de produção só lê a configuração);
- o Supabase CLI segue no 3.0.0; atualizar para a 3.1.0 é decisão à parte.

**Depois do merge:** o primeiro deploy é acompanhado, e o resultado entra no 1º commit da branch do STEP 0.13. |
| 14/11/2026 | **Primeiro deploy do pipeline (merge do PR #11): duas falhas, registradas na branch `fix/step-0.12-config-pro`.**

**1ª tentativa (12/11): o `db push` falhou** com "IPv6 is not supported on your current network".
- Causa: o `maxis-producao` estava **pausado** (`INACTIVE` na API de gestão). O plano free pausa projeto parado; a produção tinha 5 dias, não os 7 do risco da §8.
- Projeto pausado devolve a configuração do pooler vazia (`[]`, HTTP 200). Sem pooler, o CLI cai na conexão direta, que é só IPv6, e o runner não tem IPv6. O erro engana.
- O mesmo erro se repetiu localmente com o login do CLI do Danilo (acesso total), o que descarta o token.
- Nada mudou na produção. O frontend não saiu: a ordem do pipeline funcionou.

**O Danilo reativou os dois projetos e assinou o plano Pro**, antecipado (a decisão #11 o previa para a conclusão do SaaS). Com o Pro, a pausa por inatividade deixa de existir. Pendência **#22** proposta, para o `CLAUDE.md §1`.

**2ª tentativa (14/11, run inteiro de novo; o artefato de 12/11 tinha expirado):**
- `db push` aplicou a `f00_remove_rls_automatica` na produção, onde ela não muda nada (dois `if exists`).
- `config push` parou em 403 (`storage_config_write`). Ao assinar o Pro, a plataforma ligou nos dois projetos `storage.analytics` (com `max_namespaces` 10) e `storage.image_transformation`. O `config.toml`, vindo do `config pull` no plano free, dizia o contrário.
- Nada foi escrito na configuração; o frontend não saiu.

Logs das duas tentativas sem segredo.

**Proposta para o Danilo:** a checagem do status do projeto antes do CLI (sugerida no chat, para trocar o erro de IPv6 por "projeto pausado") perde a urgência com o Pro. Recomendação: não implementar agora.

**Decisões do Danilo:**
- alinhar o `config.toml` ao Pro: os dois recursos ligados, sem uso, e o token de produção segue sem escrita no Storage;
- corrigir num PR curto, que fecha o deploy do 0.12 antes de abrir o 0.13.

**Correção:**
- `[storage.analytics]` com `enabled = true` e `max_namespaces = 10`;
- `[storage.image_transformation]` declarado com `enabled = true`.

Ao ligar o analytics, o CLI passou a comparar também os limites dele, e o `max_namespaces` (5 no modelo do CLI) apareceu como diferença.

**Verificado:**
- `config diff --remote=<ref> --exit-code` sem diferença nos dois projetos (produção pela base; dev pelo `[remotes.dev]`);
- na produção, pela API de gestão: `vectorBuckets` desligado com 10/5, iguais ao arquivo; os limites dele ficam fora da comparação só porque o recurso está desligado.

**Code-review (medium), 6 achados.**

Corrigidos:
- o risco do `config push` só previa mudança de Auth no arquivo; agora inclui a mudança feita pela própria plataforma;
- o risco da pausa dizia 7 dias, e a produção pausou com 5.

Refutados pela conferência acima:
- `config diff` não registrado;
- `storage.vector` possivelmente divergente;
- "como nos dois projetos" sem prova.

**Proposta para o Danilo:** o job `banco` rodar `config diff --remote=<dev> --exit-code`, como já faz com as migrations (repositório e dev alinhados). Uma mudança da plataforma apareceria no PR, antes de qualquer `db push` na produção. Exige dar ao token do dev a leitura de configuração que o `config push` usa (Add-ons, Database Config, SSL Enforcement, Network Restrictions, Auth Config, Data API Config, Realtime Config, Storage Config). Sugestão: entrar no 0.13, se aprovado. |
| 14/11/2026 | Danilo aprova o PR #13 (correção do primeiro deploy do STEP 0.12) e autoriza os três itens do resumo:
- **Pendência #22** aplicada no `CLAUDE.md §1`, neste PR: plano Pro desde nov/2026, nos dois projetos.
- **Conferência do `config.toml` contra o dev no job `banco`** (`config diff --remote=<dev> --exit-code`): aprovada, entra no STEP 0.13. Antes, o Danilo dá ao token do dev a leitura de configuração listada acima.
- **Checagem de "projeto pausado" antes do CLI:** não será implementada (com o Pro, a pausa por inatividade deixa de existir).

**Depois do merge:** o deploy é acompanhado até o frontend sair no Pages, e o resultado entra no 1º commit da branch do STEP 0.13. |
| 14/11/2026 | **Deploy do merge do PR #13 e conferência pós-merge** (registrados na abertura do STEP 0.13, branch `chore/step-0.13-dominio`).

**Deploy** (run 43589739056, commit `f98778e`): fecha a verificação do STEP 0.12 ("merge dispara deploy-backend e depois deploy-frontend").
- Os 6 jobs verdes, na ordem: o deploy-frontend começou 4s depois do fim do deploy-backend.
- `db push`: "Remote database is up to date". O `list_migrations` da produção tem só a `f00_remove_rls_automatica`.
- `config push`: API, banco, Auth e Storage sem diferença. Edge Functions puladas com aviso.
- Pages publicado em `daniluamaro.github.io/maxis/`: HTTP 200 e `<title>Maxis</title>`, em branco pelo `base: '/'` até o domínio.
- Rota inexistente devolve o app pelo `404.html` com **status HTTP 404** (o fallback do Pages): conferir de novo no domínio, no STEP 0.13.
- Log público sem segredo.

**Pós-merge na `main`:**
- `npm ci` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados (eram 12), nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 14/11/2026 | **STEP 0.13 ✅** (branch `chore/step-0.13-dominio`, PR). Produto no ar em `https://maxis.vemperformar.com.br`.

**Domínio corrigido (Danilo):** o domínio é **`maxis.vemperformar.com.br`**; o `maxis.performargestao.com.br` foi informado por engano no início do projeto. Trocado onde aparecia:
- origem de produção do CORS do `_shared` e o teste (RED com 5 falhas pela origem recusada, depois GREEN);
- `site_url` e redirects do `config.toml`, na base e no `[remotes.dev]`;
- `CLAUDE.md §1/§5`: **pendência #23**, aplicada com autorização do Danilo;
- plano da Fase 0.

Na zona antiga não sobrou registro (nem CNAME órfão). Fora do repositório, nenhuma outra menção além de permissões locais em `.claude/`.

**Decisões do Danilo:**
- Auth da produção (`site_url` e redirects): **à mão, antes do merge**, pelo `config push` com o login do CLI e aprovação no prompt. O token de produção segue sem escrita no Auth; no merge, o `config push` do pipeline não encontra diferença. Primeira mudança de Auth no arquivo, o caso previsto no risco da §8.
- Verificação do domínio raiz `vemperformar.com.br`, que cobre os subdomínios imediatos.

**Pages:**
- domínio cadastrado pela API (`PUT /repos/{owner}/{repo}/pages`, `cname`);
- o Danilo criou o CNAME `maxis → daniluamaro.github.io` no Registro.br e verificou `vemperformar.com.br` no perfil do GitHub (TXT `_github-pages-challenge-daniluamaro`, que fica na zona);
- certificado do Let's Encrypt emitido em minutos; HTTPS forçado pela API (`https_enforced`).

O arquivo `CNAME` é dispensado: com publicação por Actions, o GitHub o ignora (documentação conferida). O domínio mora só nas configurações do Pages, como diz o comentário do job `deploy-frontend`. O `base` do Vite é o padrão `/`. Nada no app depende do Pages.

**Conferência do `config.toml` contra o dev no job `banco`** (aprovada no PR #13): `config diff --remote=<dev> --exit-code`.
- Diferença sai 2 e erro do CLI sai 1, os dois com anotação no PR. Só lê; as credenciais vêm mascaradas pela API.
- A produção não é comparada: o token dela não chega aos PRs.
- O token do dev precisa da leitura de configuração que o `--help` lista. Add-ons ficou de fora, porque só o `config push` o exige: desvio da lista aprovada, por menor privilégio.
- Auth do dev alinhado ao arquivo novo pelo `config push --remote=<dev>`, com aprovação. Antes, o `config diff` mostrou nos dois projetos só as duas mudanças do domínio.

**Verificado (14/11/2026, no ar):**
- certificado válido até 12/02/2027, cadeia conferida; `protected_domain_state` = `verified`;
- `/` responde 200; `http://` → `https://` e `daniluamaro.github.io/maxis/` → domínio, os dois com 301;
- no Chromium, a abertura em `/` e a 404 da SPA com a marca em `/qualquer/rota` e `/configuracoes/usuarios/lista`;
- acesso direto a rota inexistente: **status 404** com o corpo do `index.html` (o fallback do Pages; risco novo na §8, some na Vercel);
- passo do `config diff`, com o texto do workflow, nos três casos: 0, 2 e 1;
- `actionlint` + `shellcheck` sem achado; cinco portões do frontend (178 testes) e quatro do Deno (14) verdes.

**Code-review (medium), 9 achados.**

Corrigidos:
- falha de leitura da configuração (saída 1) sem anotação no PR;
- comentário do passo prometendo proteger a produção, que ele não compara;
- `)` sobrando no registro do deploy do 0.12;
- checklist do arquivo `CNAME` aberto no plano.

Refutados:
- "`banco` vermelho: o dev segue com o domínio antigo" — o Auth do dev foi aplicado e o `config diff` volta 0;
- "produção apontando para um domínio que ainda não serve o app" — DNS, Pages, verificação e HTTPS já estão no ar.

Já decididos: o `config push` do merge recusado na produção (decisão de aplicar à mão, acima).

Mantidos:
- teste para recusar o domínio antigo: a allowlist é por igualdade exata, e um revert do commit reverteria o teste junto;
- permissões locais de `dig` para o domínio antigo em `.claude/settings.json` (não versionado).

**No merge:** antes, o `config push` da produção à mão (com aprovação); depois, o deploy acompanhado, com o `environment.url` do Pages já no domínio.

Fora do commit: `.claude/`. Próximo: STEP 0.14, aguardando aprovação. |
| 14/11/2026 | Danilo aprova o STEP 0.13 (PR #14).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes, e os três jobs de deploy pulados.
- No `banco`, o `config diff` rodou com o token do dev: "No config differences found". Com isso, o token já tem a leitura de configuração e o Auth do dev confere com o domínio novo.
- pgTAP 14/14; token mascarado (`***`) no log.

**Desvios aceitos:**
- o token do dev só com a leitura que o `config diff` exige, sem Add-ons;
- a produção fora da conferência no PR (mudança só nela aparece no `config push` do deploy);
- os achados mantidos do code-review.

**No merge:** o Auth da produção é aplicado à mão antes, e o deploy é acompanhado. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 0.14. |
| 14/11/2026 | **Merge do PR #14 (STEP 0.13): Auth da produção, deploy e conferência pós-merge** (registrados na abertura do STEP 0.14, branch `chore/step-0.14-fechamento`).

**Auth da produção à mão, antes do merge** (decisão do Danilo):
- `config diff --remote=<produção>`: só `site_url` e `additional_redirect_urls`;
- `config push` com o login do CLI e aprovação no prompt: só o Auth mudou (API, banco e Storage sem diferença);
- `config diff` depois: sem diferença.

**Merge com rebase** (commit `68d3f5e`) depois do CI verde no commit da aprovação (run 43603456886).

**Deploy** (run 43603581960):
- os 6 jobs verdes, na ordem: o deploy-frontend começou 4s depois do fim do deploy-backend;
- `db push`: "Remote database is up to date";
- `config push`: API, banco, **Auth** e Storage sem diferença. A primeira mudança de Auth do arquivo passou sem escrita no token;
- Edge Functions puladas com aviso;
- deployment do Pages com `environment_url` = `https://maxis.vemperformar.com.br/`. No ar, o build novo: `/` com 200 e rota inexistente com 404 (fallback);
- log público sem segredo.

**Pós-merge na `main`:**
- `npm ci` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, sem mudança;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 14/11/2026 | **STEP 0.14 ✅ e Fase 0 ✅** (branch `chore/step-0.14-fechamento`, PR). Fase 0 fechada com os 14 entregáveis e os 11 critérios de aceite conferidos (conferência na §5 do plano). Fase ativa → **Fase 1**, a abrir com aprovação do Danilo, depois da revisão do plano para o dev online.

**Decisões do Danilo:**
- ruleset com o do plano mais merge só com rebase e a `main` não pode ser apagada;
- comandos reais nos três `CLAUDE.md` como propostos;
- pendências **#13** e **#14** aplicadas neste PR;
- **§11** do `CLAUDE.md` com a Fase 1 como próxima.

**Ruleset `main`** (id 27265460), ativo na branch padrão, sem bypass (nem admin):
- PR obrigatório, com 0 aprovações (o Danilo é o único revisor) e merge só com rebase;
- checks `frontend`, `banco` e `edge-functions` obrigatórios, presos ao app `github-actions` (15368);
- sem force-push e sem apagar a `main`.

O GitHub preencheu `require_extra_approval_for_unattributed_changes: true`. Mantido: só vale para PR aberto pelo Copilot sem pessoa associada e não tem efeito com 0 aprovações (documentação conferida).

**Segredos:**
- `gitleaks` 8.30.1 (release conferido pelo checksum e pelo digest do GitHub) em todas as refs, inclusive as dos 14 PRs, 169 commits: nada;
- busca própria em todo o histórico (chave secreta e publishable do Supabase, token `sbp_`, JWT, URL do Postgres com senha, chave privada, token do GitHub): só a sonda fictícia `sb_secret_PROVAPROVA` do PR #12, fechado sem merge, fora da `main`;
- logs de todos os runs do Actions (16 logs, 17.845 linhas; o run do PR #12 job a job, porque as sondas recusadas não têm log): nenhum segredo, com 166 linhas mascaradas (`***`). Só aparece a chave **publishable**, pública por desenho (vem de uma *variable* e vai no JavaScript publicado).

**Comandos reais** (autorização do Danilo):
- `frontend/CLAUDE.md §15`: scripts npm da raiz e os cinco portões;
- `supabase/CLAUDE.md §12`: CLI com `--remote`, refs apontados para as fontes, e os quatro portões do Deno;
- uma linha de portões no §9 do raiz;
- os cabeçalhos "comandos ao final da Fase 0" apontam para as seções.

Também o `README.md`: requisitos, instalação, `dev`, `build`, portões e a regra de publicação. Cada comando documentado rodou como escrito: instalação com `--ignore-scripts`, `dev` e `preview` com 200, o bloco de portões do README, `migration list`, `config diff` e `db push --dry-run --yes` no dev.

**Verificado:**
- push de um commit-sonda direto na `main` recusado (`GH013`: PR obrigatório e 3 checks esperados);
- force-push para um commit anterior recusado também com "Cannot force-push to this branch"; a `main` seguiu em `68d3f5e`;
- critérios de aceite refeitos onde cabia: sonda com `any` barrada pelo lint; sonda de paleta no build (`bg-blue-500`, `text-white`, `shadow-lg`, `font-serif` sem CSS; `bg-bg-panel` com); Postgres 17.11 nos dois projetos pelo MCP; `config diff` sem diferença nos dois; o MCP da produção como `supabase_read_only_user` em transação somente leitura;
- cinco portões (178 testes) e quatro do Deno (14) verdes.

**Code-review (medium), 10 achados.**

Corrigidos (9, todos no texto novo dos comandos):
- "os mesmos do CI" prometia demais: o CI também roda a auditoria e as varreduras de chave secreta e de supressão;
- instalação com `--ignore-scripts`, como no CI. **Desvio da proposta autorizada**, que dizia `npm ci`;
- Node 24.15 ou mais novo, não qualquer 24 (`devEngines`);
- `config push` só com `<dev>`: a produção recebe pelo pipeline;
- `db push` de reserva com `--yes`;
- `test db` é o comando do CI (Docker no runner); no trabalho local, os testes rodam pelo MCP (o raiz diz "nem Docker");
- refs dos projetos apontados para as fontes (`config.toml` e pipeline), não copiados;
- portões "antes de todo commit" nos três documentos (o `supabase/CLAUDE.md` restringia aos commits em `supabase/functions/`);
- bloco do README sem trocar o diretório do terminal.

Feito neste commit: o checklist do plano e o log.

Fora do commit: `.claude/`. Próximo: abertura da Fase 1, aguardando aprovação. |
| 14/11/2026 | Danilo aprova o STEP 0.14 e o fechamento da Fase 0 (PR #15).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes; primeiro PR sob o ruleset, com `mergeStateStatus` `CLEAN` e 0 aprovações.

**Desvios aceitos:**
- `npm ci --ignore-scripts` no lugar do `npm ci` da proposta autorizada;
- as correções do code-review no texto autorizado dos comandos.

**Ponto decidido com a aprovação:** a aplicação à mão do Auth da produção no STEP 0.13 fica registrada só no risco da §8 do plano da Fase 0, sem pendência para o contrato.

**No merge:** o deploy é acompanhado. O resultado e a conferência pós-merge entram no 1º commit da branch de abertura da Fase 1, que começa pela revisão do plano para o dev online. |
| 14/11/2026 | **Merge do PR #15 (STEP 0.14 e fechamento da Fase 0): deploy e conferência pós-merge** (registrados na abertura da Fase 1, branch `docs/fase-01-revisao-plano`).

**Merge com rebase** (commit `0c6c4f5`, branch apagada), o primeiro sob o ruleset `main`, depois do CI verde no commit da aprovação (run 43610715519).

**Deploy** (run 43610838550):
- os 6 jobs verdes, na ordem: o deploy-frontend começou 4s depois do fim do deploy-backend;
- `db push`: "Remote database is up to date";
- `config push`: API, banco, Auth e Storage sem diferença;
- Edge Functions puladas com aviso;
- deployment do Pages em `https://maxis.vemperformar.com.br/`. No ar, o build novo (`last-modified` 15:35:28 GMT): `/` com 200 e certificado válido, rota inexistente com 404 (fallback);
- log público sem segredo.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, sem mudança;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 14/11/2026 | **Revisão do plano da Fase 1 para o dev online** (pendência #10; branch `docs/fase-01-revisao-plano`, PR). Nada no plano depende mais de Supabase local.

**Decisão do Danilo:** testes de integração das Edge Functions **no CI, contra o dev** (decisão 11 do plano). O job `integracao` do PR publica no dev as funções da branch, reaplica o seed e roda a integração. Pendência **#24** proposta, para o `supabase/CLAUDE.md §8/§10/§12`.

**Conferido:**
- no dev, pelo MCP e só leitura: banco vazio (0 usuários, nenhuma tabela em `public`, sem schema `private`), `pgcrypto` instalado, e o `postgres` grava em `auth.users` e `auth.identities`;
- no CLI 3.0.0: `db query --remote` (SQL no dev, inclusive pelo CI) e `functions deploy --remote`.

**Mudanças no plano:**
- pré-requisitos: Fase 0, pendência #3 e o padrão de autenticação do STEP 0.11 marcados; dois 📋 novos do Danilo (a senha do seed no `.env.local`, antes do 1.7; a escrita em Edge Functions no token do dev e o secret da senha, antes do 1.9);
- decisões 10–13: Supabase só online; integração no CI; seed só com o hash bcrypt (proposta); dev compartilhado que não se limpa (proposta);
- regra comum a todo STEP com migration (o checklist do `supabase/CLAUDE.md §11`);
- STEP 1.6: o 3º item fechado (o mecanismo já está no contrato); verificação no dev pela API e na produção pelo `config diff`;
- STEP 1.7: seed do dev idempotente, sem senha em claro, com usuário de empresa bloqueada e usuário com senha provisória (o roteiro da Fase 2 usa os dois);
- STEP 1.8: as pendências do STEP 0.11 (`deno.json` por função, `corsHeaders` do pacote, localhost só no dev);
- STEP 1.9: integração contra a função publicada no dev, job `integracao`, `verify_jwt` explícito, provas no dev publicado e `integracao` no ruleset;
- **STEP 1.11 corrigido:** o Dashboard é o do `maxis-producao`. O plano dizia `maxis`, que hoje é o dev;
- STEP 1.12, critérios 1/6/8/11, riscos e entregáveis 6/7/9 ajustados. O `modelo-dados.md` não muda.

**Code-review (medium), 9 achados.**

Corrigidos:
- o seed reescrevendo `papel`/`ativo` do `master_admin` bateria no trigger do STEP 1.3: o seed só devolve o que muda no uso, e o 1.3 prova que um update sem mudança nesses campos passa;
- runs de PRs diferentes publicariam funções e reaplicariam o seed no dev ao mesmo tempo (o grupo de concorrência do pipeline é por ref): concorrência global no job `integracao`, e o risco de o run de um PR sem função republicar a versão da `main`;
- **caminho direto do Auth para trocar a senha:** com `secure_password_change = false` (o valor atual do `config.toml`), o GoTrue aceita `updateUser({ password })` com o token do próprio usuário, sem a senha atual, sem auditoria e sem encerrar sessões. A `senha_provisoria` continua só na função. Novo item no STEP 1.10 (teste do invariante, conferir se há como fechar, decidir o `secure_password_change` com o Danilo) e risco na §8;
- formato das linhas de `auth.users`/`auth.identities` que o GoTrue aceita no login, conferido no PR do 1.7;
- fixtures da integração na execução local: pela mesma rotina do CI (`db query`, com o login do CLI e aprovação);
- como gerar o hash sem a senha passar pela conversa: script local que imprime só o hash;
- todo run do CI devolve os usuários do seed ao estado canônico: a regra para o teste à mão ficou no 1.7.

Refutados:
- "compensação impossível de montar por fixture": `profiles.email` é só uma cópia, então o profile de outro usuário com o e-mail pedido faz o Auth criar e o insert do profile falhar. O exemplo ficou no plano;
- "PR de fork barrado pelo `integracao`": o `banco` já exige os secrets do dev e já é obrigatório. Nada muda; a frase do risco diz isso.

Fora do commit: `.claude/`. Próximo: aprovação do plano revisado. Com ela, a Fase 1 abre (🔄) e os entregáveis são espelhados aqui. |
| 14/11/2026 | Danilo aprova a revisão do plano da Fase 1 (PR #16). **Fase 1 aberta (🔄)**; entregáveis espelhados na seção da fase ativa.

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes; os três jobs de deploy pulados.

**Aprovado junto:**
- decisões 11 (integração no CI, contra o dev), 12 (seed só com o hash bcrypt) e 13 (dev compartilhado que não se limpa);
- o seed com usuário de senha provisória e usuários na empresa bloqueada;
- a concorrência global do job `integracao` e o job nos checks obrigatórios do ruleset (aplicado com aprovação, no STEP 1.9);
- o 3º item do STEP 1.6 fechado (o mecanismo já está no contrato);
- os achados do code-review: 7 corrigidos e 2 refutados;
- pendência **#24** aprovada, a aplicar sob autorização no STEP 1.9.

**No merge:** o deploy é acompanhado. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.1. |
| 14/11/2026 | **Merge do PR #16 (revisão do plano da Fase 1): deploy e conferência pós-merge** (registrados na abertura do STEP 1.1, branch `chore/step-1.1-utilitarios`).

**Merge com rebase** (commit `4cf67e2`, branch apagada), depois do CI verde no commit da aprovação (run 43613119177).

**Deploy** (run 43613229941):
- os 6 jobs verdes, na ordem: o deploy-frontend começou 5s depois do fim do deploy-backend;
- `db push`: "Remote database is up to date";
- `config push`: API, banco, Auth e Storage sem diferença;
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 16:02:10 GMT): `/` com 200 e certificado válido, rota inexistente com 404 (fallback);
- log público sem segredo (varredura de chave secreta, token, JWT e URL com senha: nada; 22 linhas mascaradas).

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, sem mudança;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 14/11/2026 | **STEP 1.1 ✅** (branch `chore/step-1.1-utilitarios`, PR).

**Decisão do Danilo:** CNPJ **numérico ou alfanumérico** (decisão 14 do plano). A Receita emite CNPJ com letras desde o fim de jul/2026: 12 caracteres `[0-9A-Z]` + 2 dígitos verificadores, com cada caractere valendo o código ASCII − 48 e os verificadores pelo módulo 11 (o cálculo dos numéricos não muda). `modelo-dados.md` §4, §5.1 e §9.1 ajustados.

**Entregue:**
- migration `20261114171911_f01_cria_schema_private_e_utilitarios`, aplicada no dev pelo `apply_migration`: schema `private`, `private.cnpj_valido(text)` (`immutable`, `strict`, `search_path` vazio) e `private.set_updated_at()`; `execute` revogado de `PUBLIC` nas duas;
- `supabase/tests/helpers/ambiente.psql`: o ambiente comum dos testes (papel, search_path, pgTAP, tabela `tap`) e a simulação de usuário (`autenticar_como`, `acessar_como_anon`, `voltar_ao_postgres`);
- testes `utilitarios_test.sql` (42 asserções) e `simulacao_de_usuario_test.sql` (9); o guardião passa a 19, com a regra 4 (schema `private`).

**Decisões tomadas no STEP (para conferência):**
1. Helpers carregados por `\ir`, com extensão `.psql`. O `test db` do CLI 3.0.0 roda `pg_prove --ext .pg --ext .sql -r supabase/tests` e monta a pasta inteira (conferido no binário); a extensão `.psql` fica fora dos testes. Pelo MCP, o conteúdo do helper entra no lugar da linha `\ir` (script local, fora do repositório).
2. Simulação de usuário por **procedimentos**: o `call` não imprime linha, e a saída do teste é o TAP.
3. **Desvio do plano:** os helpers de fixture (empresa, usuário) entram com as tabelas, no STEP 1.2.
4. `cnpj_valido` `strict` (nulo devolve nulo; o `not null` da coluna decide) e com as classes de caracteres escritas por extenso (um intervalo `A-Z` pode depender da collation).
5. Nenhum privilégio no `private` nesta migration: o `usage` de `authenticated` e o `execute` das funções de policy chegam com elas.

**Verificado:**
- TDD com RED pelo motivo certo antes de cada GREEN: `procedure pg_temp.autenticar_como does not exist`; `schema "private" does not exist`; na regra 4 do guardião, só as 3 provas de violação.
- Casos de CNPJ gerados por um cálculo independente (Python), que reproduz o exemplo oficial da Receita (`12ABC34501DE35`). A análise de mutação mostrou que os casos de formato também eram recusados pelo cálculo. Eles viraram casos que passam no cálculo e só falham no formato, e entraram os restos 0 e 1.
- **Mutação:** 11 mutantes do `cnpj_valido`, todos pegos (sem checar repetição, formato sem diferenciar maiúscula, qualquer caractere na base, sem âncora final, `resto < 1`, `resto < 3`, só o 1º verificador, letra A = 10, pesos deslocados, sem `strict`, `10 − resto`); o original, 0 falhas. Nos helpers, 2 mutantes (sem trocar o papel; sem limpar as claims), pegos.
- Migration ensaiada dentro da transação do teste (42/42) antes do `apply_migration`. Depois, no dev pelo MCP: 42/42, 9/9 e 19/19. `migration list`: repositório e dev alinhados.
- O `check` com a função exige `execute` de quem grava, no insert e no update de qualquer coluna (`42501` para `authenticated` e `service_role`; `postgres` passa).
- Advisors do dev: segurança sem alerta; performance com 1 aviso informativo da plataforma (`auth_db_connections_absolute`: as conexões do Auth em número absoluto), sem relação com a migration.
- Tipos gerados do dev iguais ao `database.ts` (`public` vazio, PostgREST 14.18): arquivo sem mudança.
- Produção (MCP, só leitura): nenhum privilégio padrão de função fora dos schemas da plataforma.

**Code-review (medium), 9 achados.**

Corrigidos:
- o `check` exige `execute` de quem grava: documentado no `modelo-dados.md §4` e no STEP 1.2, inclusive `authenticated` nas tabelas escritas pelo cliente;
- guardião sem regra para o `private`: regra 4 (`anon` não alcança nada; `authenticated` só executa as funções de policy listadas);
- guardião repetindo o ambiente: passa a carregar o `ambiente.psql`;
- normalização do CNPJ: "quem grava normaliza" no `modelo-dados.md §5.1`;
- `project_manager.md` sem o registro do STEP: este commit.

Parcial: `authenticated` sem prova no schema. A regra 4 cobre a execução; o `usage` dele é concedido e testado no STEP 1.2.

Refutado: "o `revoke` só de `PUBLIC` pode não bastar na produção". A produção não tem privilégio padrão de função fora dos schemas da plataforma (conferido). Depois do merge, confiro lá que `anon` e `authenticated` não executam as duas funções.

Mantido: trocar o regex de repetição por `cnpj = '00000000000000'`. A migration aplicada é imutável, e o regex está correto e provado.

**Para os próximos STEPs e fases:**
- 1.2: helpers de fixture; `execute` do `cnpj_valido` a `service_role`; a lista das funções de policy na regra 4.
- Fase 4, na revisão do plano (pendência #10): o campo de CNPJ aceita letras (máscara `XX.XXX.XXX/XXXX-00` alfanumérica), normaliza para maiúsculas sem máscara, e a validação do cliente usa a mesma lista de casos do `utilitarios_test.sql`.

**No merge:** deploy acompanhado (a 1ª migration da Fase 1 vai para a produção) e, na produção, só leitura: a migration registrada e `anon`/`authenticated` sem `execute` nas duas funções.

Fora do commit: `.claude/`. Próximo: STEP 1.2, aguardando aprovação. |
| 14/11/2026 | Com autorização do Danilo, no PR do STEP 1.1: **§11 do `CLAUDE.md`** com a Fase 1 em andamento ("🔄 em andamento desde 14/11/2026", com o link do plano). |
| 21/11/2026 | **Conexões do Auth em percentual** (achado dos advisors no STEP 1.1, tratado a pedido do Danilo).

- O Auth dos dois projetos estava limitado a 10 conexões fixas (`auth_db_connections_absolute`, aviso informativo de performance, o único dos advisors). Com a alocação fixa, crescer a instância não aumenta o que o Auth pode usar.
- O ajuste não tem chave no `config.toml`: o CLI 3.0.0 só conhece `db_max_pool_size`/`db_max_pool_size_unit` na API de gestão, sem mapeamento para o arquivo (conferido no binário). O pipeline não o aplica nem o compara.
- Valor: **17% das conexões máximas**. Os dois projetos têm `max_connections` = 60 (lido pelo CLI, só leitura), então o orçamento segue em 10 conexões e passa a acompanhar a instância. É a conversão que o próprio Dashboard faz (o código da tela, no repositório da Supabase, arredonda para cima e recomenda o percentual). As conexões não ficam reservadas.
- 📋 Danilo, no Dashboard (Authentication → Performance → Connection management), nos dois projetos: "Percent of max connections", 17%.
- **Conferido** (`npx supabase db advisors --remote=<ref> --type all --level info`, só leitura): "No issues found" no dev e na produção.
- Pendência **#25** para o `supabase/CLAUDE.md §10`: a exceção ao `config.toml` como fonte única do Auth. `modelo-dados.md §13` com o estado novo. |
| 21/11/2026 | Danilo aprova o STEP 1.1 (PR #17).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes; no `banco`, o `pg_prove` rodou os 3 arquivos (70 asserções), PASS, e o `migration list` conferiu repositório e dev.

**Desvio aceito:** os helpers de fixture (empresa, usuário) entram com as tabelas, no STEP 1.2.

**Também aceitas:** as decisões 1–5 do STEP (helpers por `\ir` em `.psql`, simulação por procedimentos, `cnpj_valido` `strict` e com as classes por extenso, nenhum privilégio no `private` nesta migration) e os achados do code-review (parcial, refutado e mantido).

**Pontos decididos com a aprovação:** §11 do `CLAUDE.md` aplicada; conexões do Auth em percentual; pendência #25 aprovada, a aplicar sob autorização.

**No merge:** deploy acompanhado (a 1ª migration da Fase 1 vai para a produção) e, na produção, só leitura: a migration registrada e `anon`/`authenticated` sem `execute` nas duas funções. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.2. |
| 21/11/2026 | **Merge do PR #17 (STEP 1.1): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.2, branch `chore/step-1.2-nucleo-identidade`).

**Merge com rebase** (commit `941a38b`, branch apagada), depois do CI verde no commit da aprovação (run 44900458581).

**Deploy** (run 44900627745):
- os 6 jobs verdes, na ordem: o deploy-frontend começou 8s depois do fim do deploy-backend;
- `db push` aplicou `20261114171911_f01_cria_schema_private_e_utilitarios` na produção ("Finished supabase db push") — a 1ª migration da Fase 1 em produção;
- `config push`: API, banco, Auth e Storage sem diferença. O ajuste de conexões do Auth, feito no Dashboard, fica fora da comparação e não foi sobrescrito;
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 11:48:11 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):**
- `list_migrations` com as duas migrations;
- `cnpj_valido` e `set_updated_at` com ACL só `{postgres=X/postgres}`: `anon`, `authenticated` e `service_role` sem `execute`, ninguém com `usage` no `private`; `search_path` vazio; `cnpj_valido` `immutable` e `strict`;
- o próprio `supabase_read_only_user` do MCP recebeu `42501` ao chamar a função.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, sem mudança, nenhum alto ou crítico (uma leitura intermediária mostrou 9; relidos, o JSON e o texto dão 11);
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 21/11/2026 | **STEP 1.2 ✅** (branch `chore/step-1.2-nucleo-identidade`, PR).

**Entregue:**
- migration `20261121125657_f01_cria_nucleo_identidade`, aplicada no dev pelo `apply_migration`:
  - enum `papel_usuario`; `empresas` e `profiles` com as constraints do modelo;
  - `private.tenant_atual()`, `private.papel_atual()` e `private.is_super_admin()`: `security definer`, `stable`, `search_path` vazio, sempre a partir do `auth.uid()`. Usuário inativo ou de empresa bloqueada fica sem tenant e sem papel;
  - as cinco policies de leitura do plano, uma por escopo, e nenhuma de escrita;
  - grants: `authenticated` só `select`; `service_role` `select`, `insert` e `update`; `anon` nada; `authenticated` com `usage` no `private` e `execute` só nas três funções de policy; `service_role` com `execute` no `cnpj_valido` do `check`;
- migration `20261121161220_f01_restringe_motivo_bloqueio` (achado do code-review, abaixo);
- testes: `nucleo_identidade_test.sql` (72 asserções), `fixtures_test.sql` (9), `simulacao_de_usuario_test.sql` (11, com `service_role`) e o guardião (20);
- helpers de fixture no `ambiente.psql`: a tabela `fixture` com `pg_temp.id(nome)`, `criar_empresa`, `criar_usuario` e `acessar_como_service_role`;
- `frontend/src/types/database.ts` regenerado do dev pelo CLI (`gen types --remote`); `modelo-dados.md` §5.1 e §5.2 com o que a migration fixou.

**Decisões tomadas no STEP (para conferência):**
1. **Checks a mais, tirados do texto do modelo:** `bloqueada_em` se e somente se a empresa está bloqueada; telefone E.164 sem o `+` (`^[1-9][0-9]{7,14}$`, classes por extenso). O modelo descrevia as duas regras, sem `check`.
2. **`service_role` com o mínimo:** `select`, `insert` e `update`, sem `delete` nem `truncate`. Os privilégios padrão do projeto davam tudo; empresa se bloqueia e usuário se desativa.
3. **FKs de rastro sem `on delete`:** quem já cadastrou algo não sai do Auth (achado do code-review, mantido de propósito e provado por teste).
4. **Policies separadas por escopo**, como no `supabase/CLAUDE.md §6` e na tabela do plano. O advisor de performance acusa `multiple_permissive_policies` (WARN) nas duas tabelas: cada policy permissiva é avaliada, e as funções em `(select …)` rodam uma vez por consulta. **Ponto para o Danilo:** manter (recomendado: o contrato pede uma policy por escopo, e o custo é pequeno com o `select`) ou juntar numa policy por operação, com `or`, mudando a convenção.
5. Fixtures com `papel` em `text` e corpo em plpgsql: o ambiente carrega mesmo num banco sem as tabelas, e os outros testes não quebram por isso.

**Verificado:**
- TDD com RED pelo motivo certo antes de cada GREEN: `relation "fixture" does not exist`; depois do code-review, "no exception" no motivo da empresa ativa e a sobrecarga não acusada pela regra por nome.
- Migration ensaiada dentro da transação do teste (67/67) antes do `apply_migration`; no dev real, pelo MCP: núcleo 72/72, guardião 19/19 (antes da sobrecarga; a regra nova provada no ensaio, 5/5), fixtures 9/9. `migration list`: repositório e dev alinhados nas quatro migrations.
- **Mutação:** 14 mutantes, todos pegos — `tenant_atual` sem checar a empresa ativa, sem checar o usuário ativo; `papel_atual` sem checar o ativo; policy do super_admin vendo todos os profiles; policy de tenant frouxa; cliente com insert (grant + policy) e só com o grant; `anon` com `select`; `service_role` sem o `execute` do `cnpj_valido`; sem o check papel × tenant; sem o único `master_admin`; `is_super_admin` aceitando `master_admin`; `tenant_atual` como invoker (recursão infinita); policy do super_admin para todos. O original não acusou nada. (A checagem tinha um erro de tipo ao acumular os nomes; cada mutante estourou na primeira checagem que falhou, com o nome dela na mensagem.)
- Advisors do dev: segurança sem alerta. Performance: `multiple_permissive_policies` (WARN, decisão 4) e `unused_index` (INFO) nos índices das FKs de rastro, que o modelo exige ("toda FK é indexada") e que as tabelas vazias ainda não usaram.
- Tipos do frontend: diferença só nas tabelas e no enum novos; `typecheck`, `lint` e `format:check` verdes; regenerados de novo depois da 2ª migration, sem mudança.

**Code-review (medium), 5 achados.**

Corrigidos:
- **`motivo_bloqueio` legível pelo tenant:** o `select` vale para a tabela inteira, e o motivo sobrava depois do desbloqueio. Migration nova: o motivo só existe com a empresa bloqueada, quando ninguém do tenant a lê (RED antes, "no exception"; GREEN depois, com o desbloqueio sem limpar o motivo recusado);
- **regra 4 do guardião por nome:** passou a comparar a assinatura exata (`to_regprocedure`), com prova de que uma sobrecarga é acusada;
- **valores fixos nos testes, no dev compartilhado:** e-mails únicos por execução; o prefixo `TST` dos CNPJs reservado às fixtures.

Mantidos:
- **FKs de rastro prendem o usuário no Auth:** de propósito (decisão 3), registrado no `modelo-dados.md §5.2` e provado por teste — e o recém-criado sem nada continua saindo em cascata (a compensação do STEP 1.9);
- **`service_role` altera um `master_admin` antes do STEP 1.3:** a ordem do plano já garante o 1.3 antes de qualquer Edge Function que grave em `profiles` (1.9).

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations registradas, a RLS ligada e os grants conferidos.

Fora do commit: `.claude/`. Próximo: STEP 1.3, aguardando aprovação. |
| 21/11/2026 | Danilo aprova o STEP 1.2 (PR #18).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 5 arquivos (154 asserções), PASS, inclusive o guardião 20/20 no banco real, com a prova da sobrecarga.

**Ponto decidido com a aprovação:** as policies seguem **separadas por escopo** (`supabase/CLAUDE.md §6`). O aviso `multiple_permissive_policies` (WARN, performance) do advisor fica aceito de propósito, nesta e nas próximas tabelas com mais de um escopo de leitura. O critério "advisors sem alerta" continua valendo para os de segurança.

**Também aceitas:** a migration de correção do motivo do bloqueio; as decisões 1–5 do STEP (checks de `bloqueada_em` e do telefone, `service_role` sem `delete` nem `truncate`, FKs de rastro sem `on delete`, policies por escopo, fixtures em plpgsql); e os achados mantidos do code-review.

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations, a RLS e os grants. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.3. |
| 21/11/2026 | **Merge do PR #18 (STEP 1.2): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.3, branch `chore/step-1.3-protege-master-admin`).

**Merge com rebase** em 21/11/2026 23:10:14Z (commit `830c715`, branch apagada), depois do CI verde no commit da aprovação (run 44959172071).

**Deploy** (run 44960451269):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 23:13:09 e o deploy-frontend começou às 23:13:23, 4s depois do fim do build-frontend;
- `db push` aplicou `20261121125657_f01_cria_nucleo_identidade` e `20261121161220_f01_restringe_motivo_bloqueio` na produção ("Finished supabase db push");
- `config push`: API, banco, Auth e Storage "up to date";
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 23:13:29 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):**
- `list_migrations` com as quatro migrations;
- `empresas` e `profiles` com RLS ligada, as cinco policies (só `SELECT`) e três checks cada;
- `anon` sem privilégio algum nas duas tabelas e sem `usage` no `private`;
- `authenticated` só com `select`, `usage` no `private` e `execute` só nas três funções de policy (não no `cnpj_valido`);
- `service_role` com `select`, `insert` e `update`, sem o resto, e `execute` no `cnpj_valido`;
- advisors de segurança da produção: nenhum alerta.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.3 ✅** (branch `chore/step-1.3-protege-master-admin`, PR).

**Decisões do Danilo** (perguntadas no STEP, antes de aplicar no dev):
1. **Mecanismo: marca da transação.** A alteração legítima passa por `private.autorizar_alteracao_master_admin()`, que só o dono do banco executa e que grava o id da transação corrente em `maxis.alteracao_master_admin`. Recusadas: a marca simples `'on'` (um `set_config` de sessão vazado numa conexão do pool desligaria a proteção para os pedidos seguintes) e a checagem só pelo papel (não protegeria o seed nem a manutenção, que rodam como `postgres`).
2. **Promoção a `master_admin` fora deste STEP:** segue o plano ("outros papéis não são afetados"); risco registrado na §8 do plano, para decidir com a troca do titular (Fase 4).
3. **Exclusão protegida agora** (achado do code-review): migration nova no mesmo PR.

**Entregue:**
- migration `20261122034817_f01_protege_master_admin`: `private.proteger_master_admin()` (trigger, `security invoker`, `search_path` vazio), `private.autorizar_alteracao_master_admin()` (procedure) e o trigger `trg_proteger_master_admin` (`before update`), com `execute` revogado de `PUBLIC` nas duas;
- migration `20261122042412_f01_protege_exclusao_master_admin` (achado do code-review, abaixo): a função passa a cobrir o delete e nasce o `trg_proteger_exclusao_master_admin` (`before delete`);
- teste `master_admin_imutavel_test.sql` (28 asserções);
- `modelo-dados.md` §4 e §5.2; plano com o mecanismo fixado e dois riscos novos na §8.

**Decisões tomadas no STEP (para conferência):**
1. Erro `42501` (`insufficient_privilege`) com mensagem própria, uma para o update e outra para a exclusão: os testes conferem a mensagem exata, e assim não se confundem com a falta de grant, que também é `42501`.
2. Trigger de update **sem** `update of <colunas>`: o `when` compara os valores, inclusive os que um trigger anterior tenha mudado, e a função só roda quando um dos três muda de fato.
3. A autorização é uma **procedure**, e não um `set_config` escrito à mão: o nome e o formato da marca ficam num lugar só, ao lado do trigger. O `revoke` evita que um caminho do código a chame por engano.
4. As duas funções `security invoker`: o trigger não lê tabela nenhuma, e a autorização só grava a marca.

**Verificado:**
- TDD com RED pelo motivo certo antes de cada GREEN: na 1ª migration, 12 falhas ("no exception" nas alterações; trigger e procedure inexistentes); na 2ª, as 3 da exclusão (trigger inexistente; "no exception" nas duas exclusões).
- Cada migration ensaiada dentro da transação do teste (22/22 e 28/28) antes do `apply_migration`; os arquivos têm o mesmo md5 do que o dev registrou.
- No dev real, pelo `test db` (o caminho do CI): 6 arquivos, 182 asserções, PASS — inclusive o guardião com as duas funções novas no `private`.
- **Mutação** (pelo MCP, no dev real): 22 mutantes; o original não acusou nada; 21 pegos — sem cada trigger, `when` sem comparar os valores, sem cada um dos três campos, `when` com `new.papel`, função que nunca recusa, que isenta o `postgres`, marca simples `'on'`, qualquer marca não vazia, função que sempre recusa, autorização com valor fixo, autorização para `service_role` ou sem o `revoke` de `PUBLIC`, função do trigger sem o `revoke` (pego pelo guardião), `security definer`, exclusão sem o `when`, função que devolve `new` no delete (a exclusão cancelada em silêncio, pega só pela conferência de que o profile saiu), uma só mensagem, delete sem a checagem. **Sobrevive** a autorização gravada na sessão (`set_config(…, false)`): dentro da transação ela se comporta igual, e fora dela a marca leva o id de uma transação passada, que não vale em nenhuma outra — é o que o id da transação garante.
- Advisors do dev: segurança sem alerta; performance só com o `multiple_permissive_policies` aceito no STEP 1.2.
- Tipos do frontend regenerados do dev (`--schema public`): sem diferença (a mudança é toda no `private`).
- Nenhum resíduo no dev (zero linhas em `empresas`, `profiles` e `auth.users`; pgTAP desinstalado); ACL das duas funções só `postgres`.
- Portões: os cinco do frontend verdes (178 testes) e os quatro do Deno (14). O `format:check` acusou só o `.claude/settings.json`, local e fora do commit; o Prettier sobre os arquivos versionados passa.

**Code-review (medium), 5 achados.**

Corrigidos:
- **exclusão do `master_admin` sem proteção:** pela cascata do `auth.users` (o `auth.admin.deleteUser`) ou por um `delete` do dono do banco. Migration nova (decisão 3 do Danilo), com a compensação do provisionamento provada (o user recém-criado sai do Auth);
- **teste da marca "de outra transação" com o literal `'1'`:** passou a usar o id real da transação anterior, o que uma marca vazada carregaria;
- **plano sem o mecanismo registrado:** este commit, com o desvio do exemplo do plano — a Edge Function não autoriza sozinha; a troca do titular chega na Fase 4 por uma RPC própria, `security definer`, só para `service_role`;
- **"a marca não se falsifica" exagerado na documentação:** quem roda SQL livre grava a marca sem a procedure. O `modelo-dados.md §4` agora diz que é proteção contra engano. Na prática, só o dono do banco roda SQL livre: `service_role` e `authenticated` não fazem login (conferido no dev) e chegam ao banco só pela Data API. Não endureci com `current_user`: o ganho seria só contra quem já pode desligar o trigger.

Mantido: **promoção a `master_admin` desprotegida** (decisão 2 do Danilo).

**Para os próximos STEPs e fases:**
- 1.7: o seed reaplica o `master_admin` com os mesmos valores sem erro (provado com o upsert); reescrever `papel`, `tenant_id` ou `ativo` dele falha.
- 1.9: a compensação apaga o usuário do Auth só **antes** de o profile existir; depois dele, o `master_admin` não sai.
- 1.10: a `trocar-senha` desmarca a `senha_provisoria` do `master_admin` normalmente (provado).
- 1.11: o bootstrap é `insert`, fora dos triggers.
- Fase 4, na revisão do plano: a troca do titular por RPC `security definer` só para `service_role`, que chama a autorização; e a decisão sobre a promoção.

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations registradas, os dois triggers em `profiles` e as duas funções com `execute` só do `postgres`.

Fora do commit: `.claude/`. Próximo: STEP 1.4, aguardando aprovação. |
| 22/11/2026 | Danilo aprova o STEP 1.3 (PR #19).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 6 arquivos (182 asserções), PASS, inclusive o `master_admin_imutavel_test.sql` (28).

**Desvios aceitos:**
- a Edge Function não autoriza sozinha: só o dono do banco autoriza, e a troca do titular chega na Fase 4 por uma RPC própria, `security definer`, só para `service_role`;
- a exclusão do `master_admin` no escopo, numa 2ª migration (`f01_protege_exclusao_master_admin`).

**Também aceitas:** as decisões 1–4 do STEP (erro `42501` com mensagem própria para alteração e exclusão, trigger sem `update of`, autorização por procedure, marca como proteção contra engano sem endurecer com `current_user`) e os achados do code-review (4 corrigidos, 1 mantido).

**Riscos novos na §8 do plano:** promoção a `master_admin` fora da proteção (decidir com a troca do titular, Fase 4); a compensação do STEP 1.9 vale só antes de o profile existir.

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations, os dois triggers e o `execute` das duas funções só do `postgres`. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.4. |
| 22/11/2026 | **Merge do PR #19 (STEP 1.3): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.4, branch `chore/step-1.4-eventos-auditoria`).

**Merge com rebase** em 22/11/2026 11:41:27Z (commit `d40f65a`, branch apagada), depois do CI verde no commit da aprovação `d4eaf03` (run 45018387004).

**Deploy** (run 45018556295):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 11:44:48 e o deploy-frontend começou às 11:44:52;
- `db push` aplicou `20261122034817_f01_protege_master_admin` e `20261122042412_f01_protege_exclusao_master_admin` na produção ("Finished supabase db push");
- `config push`: API, banco, Auth e Storage "up to date";
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 11:45:02 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):**
- `list_migrations` com as seis migrations;
- em `profiles`, os triggers `trg_proteger_master_admin` (`before update`, com o `when` dos três campos) e `trg_proteger_exclusao_master_admin` (`before delete`), além do `trg_set_updated_at`;
- `private.proteger_master_admin()` e `private.autorizar_alteracao_master_admin()`: `security invoker`, `search_path` vazio, ACL só `postgres`, com o mesmo corpo do dev (mesmo md5); `anon`, `authenticated` e `service_role` sem `execute` nas duas;
- advisors de segurança da produção: nenhum alerta.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes). O Prettier rodou sobre os arquivos versionados: o `.claude/settings.json` local, fora do repositório, não passa no `format:check`;
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.4 ✅** (branch `chore/step-1.4-eventos-auditoria`, PR).

**Decisão do Danilo** (perguntada no STEP, antes de aplicar no dev): a Edge Function (`service_role`) só **insere**, e só nas colunas do evento (`tenant_id`, `ator_profile_id`, `acao`, `alvo_tabela`, `alvo_id`, `detalhes`). Não lê, e `id` e `created_at` vêm sempre do banco: o rastro não escolhe a própria data. Conferido na documentação do PostgREST 14.18: o insert padrão (`return=minimal`, o do `supabase-js`) funciona em tabela só de escrita. Recusado: `insert` e `select` na tabela inteira, como em `empresas` e `profiles`.

**Entregue:**
- migration `20261122122108_f01_cria_eventos_auditoria`:
  - a tabela do `modelo-dados.md §5.3`, com as FKs sem `on delete` (o evento prende a empresa e o ator) e o `check` do formato da ação;
  - os três índices;
  - RLS e duas policies de leitura: o `super_admin` lê tudo, inclusive os eventos do SaaS; o `master_admin` ativo de empresa ativa lê os do próprio tenant;
  - o trigger `trg_impedir_alteracao_auditoria` (`private.impedir_alteracao_auditoria()`), por comando: recusa `update`, `delete` e `truncate` para todo papel, inclusive o dono do banco;
  - grants: o cliente só lê; a Edge Function só insere, por coluna; `anon` nada;
- migration `20261122124033_f01_ajusta_eventos_auditoria` (achados do code-review, abaixo);
- teste `eventos_auditoria_test.sql` (49 asserções);
- tipos do frontend regenerados (a tabela nova); `modelo-dados.md` §4 e §5.3; plano do STEP 1.8 com o que a `service_role` pode mandar.

**Decisões tomadas no STEP (para conferência):**
1. **Trigger por comando, não por linha:** barra também o `truncate` (que não dispara trigger de linha) e o comando que não acha linha.
2. **O dono do banco também não altera:** a imutabilidade não tem caminho privilegiado, ao contrário do `master_admin` (STEP 1.3). Corrigir um evento errado é gravar outro.
3. **Erro `42501` com mensagem própria** ("eventos_auditoria é imutável: só aceita inserção"), como no STEP 1.3.
4. **`alvo_id` sem FK:** o alvo pode ser de qualquer tabela.

**Verificado:**
- TDD com RED pelo motivo certo antes de cada GREEN: na 1ª migration, `relation "public.eventos_auditoria" does not exist`; na 2ª, as 5 falhas novas (a ordem dos eventos e os 4 formatos de ação).
- Cada migration ensaiada dentro da transação do teste antes do `apply_migration`: a 1ª pelo MCP (42/42); a 2ª por um arquivo temporário rodado pelo `test db` e apagado no mesmo comando (49/49). Os arquivos têm o mesmo md5 do que o dev registrou.
- No dev real, pelo `test db` (o caminho do CI): 7 arquivos, 231 asserções, PASS — inclusive o guardião com a tabela nova.
- **Mutação** (no dev real, cada mutante num bloco desfeito): 31 mutantes, todos pegos; o original não acusou nada. Entre eles: sem o trigger, trigger por linha, sem o `update` ou o `delete` no trigger, trigger por linha mais um de `truncate`, sem RLS, policy do `master_admin` sem o papel ou sem o tenant, policy do `super_admin` para todos, escrita concedida ao cliente, `select` para `anon`, `insert` na tabela toda, `select` ou `update` para a `service_role`, oito afrouxamentos do formato da ação, ação opcional, sem cada FK, FK do ator com `on delete set null`, função `security definer`, função sem o `revoke` (pega pela regra 4 do guardião), sem o índice do ator e `created_at` com `now()`. Desta vez o harness rodou pelo `test db`, como arquivo temporário: cada resultado vira uma linha TAP, e a saída mostra o texto sem colar o arquivo no MCP.
- Advisors do dev: segurança sem alerta. Performance: `multiple_permissive_policies` na tabela nova (aceito no STEP 1.2 para toda tabela com mais de um escopo de leitura) e `unused_index` (INFO) no índice do alvo, que o modelo exige e a tabela vazia ainda não usou.
- Tipos do frontend: diferença só na tabela nova; regenerados de novo depois da 2ª migration, sem mudança.
- Nenhum resíduo no dev (zero eventos, empresas, profiles e usuários; pgTAP desinstalado).
- Portões: os cinco do frontend verdes (178 testes) e os quatro do Deno (14).

**Code-review (medium), 6 achados.**

Corrigidos:
- **eventos da mesma transação com a mesma data:** `now()` é o início da transação. `created_at` passa a `clock_timestamp()` (migration nova; RED antes);
- **formato da ação frouxo:** `'_._'`, `'usuario_.criado'` e o sublinhado repetido passavam. Cada segmento começa e termina com letra (migration nova; RED antes);
- **comando sem linha sem teste:** a razão do trigger por comando não estava provada, e um trigger por linha mais um de `truncate` passaria. Dois testes novos, como o dono do banco (já passavam; agora o mutante é pego);
- **falta de `select` da `service_role` sem registro para quem escreve a Edge Function:** o item do STEP 1.8 no plano diz o que ela pode mandar.

Mantidos:
- **o ator de um evento não sai do Auth:** de propósito (FK sem `on delete`), registrado no `modelo-dados.md §5.2/§5.3` e provado por teste. Na v1 não há exclusão de usuário, só desativação (Fase 7), e o dev não se limpa (decisão 13);
- **o `revoke` da função do trigger sem teste no arquivo:** a regra 4 do guardião já o cobre (o mutante foi pego por ela), e uma função de trigger não pode ser chamada direto.

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations, a tabela com RLS, as duas policies, o trigger, os grants por coluna e os advisors.

Fora do commit: `.claude/`. Próximo: STEP 1.5, aguardando aprovação. |
| 22/11/2026 | Danilo aprova o STEP 1.4 (PR #20).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 7 arquivos (231 asserções), PASS, inclusive o `eventos_auditoria_test.sql` (49).

**Desvios aceitos:**
- duas migrations no lugar de uma (`f01_ajusta_eventos_auditoria`, pelos achados do code-review);
- a imutabilidade cobre também o `truncate` e o dono do banco, sem caminho privilegiado: corrigir um evento errado é gravar outro;
- o formato da ação mais estrito que o regex original do modelo (cada segmento começa e termina com letra).

**Também aceitas:** as decisões 1–4 do STEP (trigger por comando, dono do banco sem exceção, erro `42501` com mensagem própria, `alvo_id` sem FK), a mudança do método (o 2º ensaio e a mutação pelo `test db`, com arquivo temporário apagado no mesmo comando) e os achados do code-review (4 corrigidos, 2 mantidos).

**No merge:** deploy acompanhado (as duas migrations vão para a produção) e, na produção, só leitura: as migrations, a tabela com RLS, as policies, o trigger, os grants por coluna e os advisors. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.5. |
| 22/11/2026 | **Merge do PR #20 (STEP 1.4): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.5, branch `chore/step-1.5-obter-meu-acesso`).

**Merge com rebase** em 22/11/2026 13:03:20Z (commit `3c22103`, branch apagada), depois do CI verde no commit da aprovação `85dd099` (run 45025267209).

**Deploy** (run 45025453713):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 13:06:50 e o deploy-frontend começou às 13:06:54;
- `db push` aplicou `20261122122108_f01_cria_eventos_auditoria` e `20261122124033_f01_ajusta_eventos_auditoria` na produção ("Finished supabase db push");
- `config push`: API, banco, Auth e Storage "up to date";
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 13:07:10 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):**
- `list_migrations` com as oito migrations;
- `eventos_auditoria` com RLS, as duas policies (`select`, `authenticated`) e o trigger `trg_impedir_alteracao_auditoria` (`before delete or update or truncate`, por comando);
- ACL da tabela: `postgres` e `authenticated` só com `select`; a `service_role` só com `insert` nas 6 colunas do evento;
- `private.impedir_alteracao_auditoria()`: `security invoker`, ACL só `postgres`, com o mesmo corpo do dev (mesmo md5); o `check` da ação também igual ao do dev;
- `created_at` com `clock_timestamp()`; os três índices e a PK; nenhum evento;
- advisors de segurança da produção: nenhum alerta.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier sobre os arquivos versionados);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.5 ✅** (branch `chore/step-1.5-obter-meu-acesso`, PR).

**Decisões do Danilo** (perguntadas no portão do `apply_migration`, depois do RED e do ensaio):
1. **A parte `security definer` fica no `private`:** a RPC `public.obter_meu_acesso()` é `security invoker` e só chama `private.acesso_atual()`. O plano pedia a própria RPC `security definer` em `public`, mas o advisor tem a regra 0029 (WARN), que acusa definer em schema exposto executável por `authenticated`, e o contrato pede zero alerta. O ensaio provou isso com a consulta da regra (do repositório `supabase/splinter`). O que sai pela API é o mesmo. Recusado: a RPC definer em `public`, com o alerta aceito.
2. **Retorno no tipo composto `acesso_usuario`:** a API devolve um objeto, e os tipos gerados marcam cada campo como anulável (`empresa_ativa` é nula para o `super_admin`). Recusado: `returns table`, que o gerador tipa como não nulo (conferido nos testes do `postgres-meta`).

**Entregue:**
- migration `20261122133355_f01_cria_rpc_obter_meu_acesso`:
  - o tipo `acesso_usuario`;
  - `private.acesso_atual()`: `security definer`, `stable`, `search_path` vazio, pelo `auth.uid()`, com `left join` na empresa;
  - a RPC, `security invoker`;
  - `execute` só para `authenticated`, nas duas;
- teste `obter_meu_acesso_test.sql` (18 asserções);
- guardião: regra 5 (nenhuma função `security definer` em `public`, com as provas de que acusa e de que não acusa) e `private.acesso_atual()` na lista da regra 4;
- **correção na regra 4 do guardião**, achada no RED, em commit próprio (`fix:`):
  - com uma função da lista ainda inexistente, o `to_regprocedure` dava nulo, e o `= any` com um nulo dava nulo para toda função de fora da lista: a regra calava;
  - o nulo sai da lista;
  - uma prova nova renomeia o `is_super_admin` dentro da transação: sem a correção, ela falha; com ela, passa;
- tipos do frontend regenerados; `modelo-dados.md` §3, §4 e §11.

**Verificado:**
- TDD com RED pelo motivo certo: `function public.obter_meu_acesso() does not exist`.
- A migration foi ensaiada dentro da transação, pelo `test db` com arquivos temporários:
  - o teste: 18/18;
  - o guardião: 23/23;
  - a consulta da regra 0029: nada acusado; com a RPC `security definer`, acusada.
- O arquivo tem o mesmo md5 do que o dev registrou.
- No dev real, pelo `test db`: 8 arquivos, 253 asserções, PASS.
- **Mutação:** 26 mutantes, todos pegos; o original não acusou nada. Entre eles:
  - leitura `security invoker` (a empresa bloqueada some pela RLS) e RPC `security definer` (pega pela estrutura e pela regra 5);
  - a RPC lendo direto, sem o `private`;
  - `inner join` (o `super_admin` fica sem resultado), sem o filtro por `auth.uid()`, só usuário ativo, só empresa ativa;
  - `ativo` e `empresa_ativa` trocados ou combinados, `empresa_ativa` verdadeira para o `super_admin`, `senha_provisoria` fixa, um campo a mais (`tenant_id`);
  - `execute` para `anon`, `service_role` ou PUBLIC em cada função (os de `anon` e PUBLIC, também pela regra 2 ou 4 do guardião);
  - sem `search_path`, `volatile`, sobrecarga que escolhe o usuário, o nome de outro usuário;
  - os dois que tiram o `execute` de `authenticated`, pegos pelo erro da própria chamada.
- Advisors do dev: segurança sem alerta. Performance sem nada novo: o `multiple_permissive_policies` aceito no STEP 1.2 e o `unused_index` do 1.4.
- Tipos do frontend: só a função e o tipo composto, com `isSetofReturn: false` (um objeto).
- Nenhum resíduo no dev: zero fixtures e eventos, pgTAP desinstalado.
- Portões: os cinco do frontend verdes (178 testes) e os quatro do Deno (14).

**Code-review (medium), 5 achados.**

Corrigidos:
- **o contrato diz que `authenticated` só executa função de policy** (`supabase/CLAUDE.md §5`), e agora ele executa a que a RPC chama: entra na pendência #26, junto com o §6;
- **plano desatualizado:** a decisão 6, o STEP 1.5 e o risco do `security definer` agora dizem o que foi feito;
- **o JWT sem profile recebe um objeto de nulos:** um gate que testasse `=== false` deixaria passar. A regra está no plano (§8) e no `modelo-dados.md §4`: o gate da Fase 2 fecha por padrão e libera só com `ativo === true` e, fora o `super_admin`, `empresa_ativa === true`;
- **cabeçalho da §4 do modelo:** dizia que toda função do `private` é de policy.

Mantido:
- **o `usage` padrão do tipo `acesso_usuario` para PUBLIC:** um tipo não dá acesso a dado, o `papel_usuario` (STEP 1.2) está igual, e mudar exigiria migration nova sem ganho.

**Pendência de governança nova:** #26 (`supabase/CLAUDE.md §5/§6`), proposta.

**Para os próximos STEPs e fases:**
- 1.7: a primeira chamada pela Data API de verdade (login com cada usuário do seed e `obter_meu_acesso()`). Aqui, só a simulação do papel no banco: não há `.env.local` nesta máquina.
- Fase 2: o gate fecha por padrão (acima).
- Fase 4, na revisão do plano: `listar_empresas_admin` e a troca do titular seguem o mesmo padrão (definer no `private`, RPC invoker). A regra 5 barra definer em `public` mesmo quando só a `service_role` executa.

**No merge:** deploy acompanhado (a migration vai para a produção) e, na produção, só leitura: a migration, o tipo, as duas funções (modo, `search_path` e `execute` só de `authenticated`) e os advisors.

Fora do commit: `.claude/`. Próximo: STEP 1.6, aguardando aprovação. |
| 22/11/2026 | Danilo aprova o STEP 1.5 (PR #21) e autoriza aplicar a pendência de governança #26.

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 8 arquivos (253 asserções), PASS, inclusive o `obter_meu_acesso_test.sql` (18).

**Desvios aceitos:**
- a RPC `security invoker`, com a parte `security definer` em `private.acesso_atual()` (decisão dele no STEP);
- a regra 5 do guardião e a correção da regra 4, fora do STEP.

**Também aceitas:**
- os nomes `private.acesso_atual()` e `acesso_usuario`;
- o JWT sem profile com todos os campos nulos, e o gate da Fase 2 que fecha por padrão;
- o mesmo padrão na Fase 4 (`listar_empresas_admin` e a troca do titular);
- os achados do code-review (4 corrigidos, 1 mantido).

**Pendência #26 aplicada** no `supabase/CLAUDE.md`:
- **§5:** `authenticated` executa no `private` as funções de policy e as que uma RPC chama;
- **§6:** o `security definer` sai da exceção "(ou RPC pública com justificativa no plano da fase)". A linha da RPC pública passa de "`security invoker` por padrão" a "sempre `security invoker`": a que precisa passar por cima da RLS, com a justificativa no plano, chama a função `security definer` do `private`, com o motivo (regra 0029 do advisor e regra 5 do guardião).

**No merge:** deploy acompanhado (a migration vai para a produção) e, na produção, só leitura: a migration, o tipo, as duas funções e os advisors. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.6. |
| 22/11/2026 | **Merge do PR #21 (STEP 1.5): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.6, branch `chore/step-1.6-auth-endurecido`).

**Merge com rebase** em 22/11/2026 14:30:54Z (commit `9aece44`, branch apagada), depois do CI verde no commit da aprovação `3a66ead` (run 45033026721).

**Deploy** (run 45033229107):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 14:33:57 e o deploy-frontend começou às 14:34:02;
- `db push` aplicou `20261122133355_f01_cria_rpc_obter_meu_acesso` na produção ("Finished supabase db push");
- `config push`: API, banco, Auth e Storage "up to date";
- Edge Functions puladas com aviso;
- no ar, o build novo (`last-modified` 14:34:14 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):**
- `list_migrations` com as nove migrations;
- o tipo `acesso_usuario` com os cinco atributos, na ordem;
- `public.obter_meu_acesso()`: `security invoker`, `stable`, `search_path` vazio, sem sobrecarga;
- `private.acesso_atual()`: `security definer`, `stable`, `search_path` vazio;
- as duas devolvem `acesso_usuario`, com ACL só de `postgres` e `authenticated` e o mesmo corpo do dev (mesmo md5);
- nenhuma função `security definer` em `public`;
- advisors de segurança da produção: nenhum alerta.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier sobre os arquivos versionados);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.6 ✅** (branch `chore/step-1.6-auth-endurecido`, PR).

Os três itens do STEP já estavam feitos desde o STEP 0.10 (07/11/2026): a política de senha e o cadastro público desligado no `config.toml`, e a produção igual a ele. Este STEP faz a verificação do plano.

**Verificado:**
- **Cadastro público recusado no dev, pela API**, como qualquer pessoa na internet chamaria: só com a chave publishable e um e-mail em domínio reservado (`@exemplo.test`):
  - cadastro com e-mail e senha: 422 `signup_disabled` ("Signups not allowed for this instance");
  - código por e-mail criando usuário (`/otp` com `create_user`): 422 `signup_disabled`;
  - login anônimo: 422 `anonymous_provider_disabled`;
  - nenhum usuário criado: o Auth do dev segue com zero usuários e nenhum anônimo (conferido pelo MCP).
- As configurações públicas do Auth (`/auth/v1/settings`): `disable_signup` verdadeiro, confirmação por e-mail exigida e só o provedor de e-mail ligado.
- **Chave legada recusada nos dois projetos:** a `anon` (JWT), que o MCP mostra desativada, recebe 401 ("Legacy API keys are disabled", desde 07/11/2026) no dev e na produção. Na produção, só uma leitura (`GET /auth/v1/settings`), que não grava nada.
- **Produção, só leitura:** as configurações públicas do Auth com `disable_signup` verdadeiro e só o provedor de e-mail, sem nenhuma tentativa de cadastro.
- **`config diff --exit-code` sem diferença** na produção e também no dev (só leitura). O CLI 3.0.0 deixa 11 propriedades declaradas fora da comparação. São todas de recursos desligados (restrição de rede, vetores do Storage, Twilio, Apple, servidor OAuth) ou o limite de e-mails enviados, que não se aplica sem SMTP. Nenhuma lacuna de endurecimento.
- **O `diff` compara a política de senha** (contraprova): com `minimum_password_length = 9` e `password_requirements = "lower_upper_letters_digits"` só no arquivo local, o `diff` contra a produção saiu 2 e mostrou as duas chaves, com os valores dela (8 e `letters_digits`). O arquivo voltou ao original.
- **A senha fraca recusada pelo Auth** continua no STEP 1.7, com um usuário do seed, como no plano. Até lá, o entregável 6 vale pela configuração (dev e produção iguais ao `config.toml`, conferido), não pelo comportamento.

**Decisões tomadas no STEP (para conferência):**
1. **A chave publishable do dev veio do MCP** (`get_publishable_keys`): não há `.env.local` nesta máquina, e ela é pública por design. Ficou num arquivo do scratchpad durante as chamadas, apagado no fim; nada versionado.
2. **Nenhuma tentativa de cadastro na produção:** o MCP dela é só leitura e o contrato proíbe teste contra ela. O `config diff` é a prova de que ela tem a mesma configuração.
3. **Provas além do plano:** o código por e-mail, o login anônimo e a chave legada, que são outros caminhos de criar conta ou de usar a API.

**Code-review (medium), 3 achados, todos corrigidos:**
- **o `diff` podia não comparar a política de senha:** a contraprova acima prova que compara;
- **a chave legada só no dev:** conferida também na produção, por leitura;
- **a nota do plano sem a ressalva das 11 propriedades fora da comparação:** acrescentada.

**Para os próximos STEPs:**
- 1.9: o job `integracao` roda contra o dev com a chave publishable. Uma asserção de "cadastro público recusado" pegaria, em todo PR, uma mudança no `config.toml` que o `config diff` só confirma depois de aplicada.

Fora do commit: `.claude/`. Próximo: STEP 1.7, aguardando aprovação. |
| 22/11/2026 | Danilo aprova o STEP 1.6 (PR #22).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 8 arquivos (253 asserções), PASS, e o `config diff` do dev sem diferença.

**Desvios:** nenhum.

**Também aceitas:**
- as decisões 1–3 do STEP: a chave publishable do dev pelo MCP; nenhuma tentativa de cadastro na produção; as provas além do plano;
- os achados do code-review (3, todos corrigidos);
- a proposta para o STEP 1.9: a integração confere também que o cadastro público é recusado. Entrou no item do teste de integração do plano.

**No merge:** só documentação; deploy acompanhado e site no ar conferido. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.7. |
| 22/11/2026 | **Merge do PR #22 (STEP 1.6): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.7, branch `chore/step-1.7-seed-dev`).

**Merge com rebase** em 22/11/2026 15:04:30Z (commit `1589364`, branch apagada), depois do CI verde no commit da aprovação `be13e0c` (run 45036057853).

**Deploy** (run 45036264051):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 15:07:17 e o deploy-frontend começou às 15:07:21;
- `db push`: "Remote database is up to date" (nenhuma migration nova);
- `config push`: API, banco, Auth e Storage "up to date";
- "Nenhuma Edge Function para publicar";
- no ar, o build novo (`last-modified` 15:07:29 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):** as mesmas nove migrations; advisors de segurança: nenhum alerta.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier sobre os arquivos versionados);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (14 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.7 ✅** (branch `chore/step-1.7-seed-dev`, PR).

**Entregue:**
- `supabase/seed.sql`, com 3 empresas fictícias e 13 usuários:
  - Alfa e Beta ativas; Gama bloqueada;
  - um `super_admin`; em Alfa e Beta: `master_admin`, `admin`, `user`, um inativo e um com senha provisória; na Gama, `master_admin` e `user`;
  - e-mails `<papel>.<empresa>@exemplo.test` e ids fixos começados por `5eed`;
  - `auth.users`, `auth.identities` e `profiles` no mesmo arquivo, que traz só o hash bcrypt da senha.
- `supabase/functions/_seed/hashDaSenha.ts`: lê a `SENHA_SEED_DEV` do `.env.local` da raiz e imprime só o hash. Pela `deno task hash-senha-seed`, com permissão só de leitura do `.env.local`. TDD com 14 testes; mutação com 19 mutantes, todos pegos.
- `.env.example` na raiz, com a variável e o comando que gera a senha direto no arquivo, sem mostrá-la; link no README.
- O `.env.local` foi criado pelo Danilo com esse comando: `-rw-------`, ignorado pelo git; o valor não passou pela conversa.

**Verificado no dev:**
- **RED e ensaio:** as 7 verificações do estado (empresas, profiles, formato do Auth, hash único de custo 10, identidades) falharam com o dev vazio. O ensaio, numa transação desfeita no fim, provou:
  - a 1ª aplicação, a reaplicação sem gravar nada e a restauração depois de bagunçar o estado;
  - que o `master_admin` desativado pela operação privilegiada não é reescrito e não dispara o trigger.
  - O dev voltou vazio.
- **Aplicado duas vezes:** a 1ª pelo MCP gravou 13/13/3/13/3 linhas (`auth.users`, `auth.identities`, `empresas`, `profiles`, `created_by` das empresas). A 2ª, pelo `db query --remote=<dev> --file supabase/seed.sql`, gravou zero, o que prova também que os dados do arquivo são os mesmos aplicados pelo MCP.
- **Login pela API**, com a chave publishable e a senha lida do `.env.local` por um script que nunca a imprime:
  - os 13 usuários autenticam (200, sem `weak_password`);
  - a senha errada dá 400 `invalid_credentials`;
  - o `GET /auth/v1/user` devolve `aud` e `role` `authenticated`, e-mail confirmado e a identidade `email`.
- **`obter_meu_acesso()`** informa o motivo:
  - `ativo: false` nos dois inativos;
  - `empresa_ativa: false` na Gama;
  - `empresa_ativa` nula no `super_admin`;
  - `senha_provisoria: true` nos dois de senha provisória.
- **RLS:** inativos e Gama leem 0 empresas e só o próprio profile; os demais, a própria empresa e os 5 profiles dela; o `super_admin`, as 3 empresas e os 4 profiles (os 3 `master_admin` e o dele).
- **Senha fora da política recusada pelo Auth**, pelo caminho direto (`PUT /auth/v1/user` com o token do usuário): `abcdefgh` e `12345678` com 422 `weak_password` `characters`; `abc1234` com `length`. Fecha a verificação do STEP 1.6.
- **O caminho direto existe:** a troca para uma senha válida e descartável passou (200), e a do seed deixou de valer. A reaplicação gravou 1 linha em `auth.users` e devolveu a senha canônica; a seguinte, zero. Os mais de 20 logins não mudaram nada que o seed compare: o GoTrue não refaz o hash nem mexe na identidade.
- **Produção, só leitura:** nenhuma linha do seed; advisors de segurança sem alerta.
- Portões verdes: os cinco do frontend (178 testes; o Prettier só acusa o `.claude/settings.json`, local e não versionado) e os quatro do Deno (28 testes).

**Decisões tomadas no STEP (para conferência):**
1. **CNPJ alfanumérico com o prefixo `SEED`** (`SEED0001000147`, `SEED0002000191`, `SEED0003000136`), verificadores por um cálculo independente que reproduz o exemplo da Receita, conferidos no `cnpj_valido` do dev. Não colide com o `TST` do pgTAP, e um CNPJ numérico poderia ser o de uma empresa real, num repositório público.
2. **Script em Deno, na pasta `_seed` das funções**, com o `bcryptjs` 3.0.3 (sem dependências; integridade do lock igual à do registro npm): fica coberto pelos quatro portões do CI e fora do deploy (o pipeline só publica `[a-z]*/index.ts`). Bcrypt de custo 10, o padrão do GoTrue.
3. **A senha tem de 24 a 72 letras e números**, com ao menos uma letra e um número: forte (32 no comando documentado), dentro da política do Auth, sem escape no `.env.local` nem no secret do CI, e no limite de 72 bytes do bcrypt.
4. **`.env.local` na raiz**, separado do `frontend/.env.local` (o Vite só lê o da pasta do frontend).
5. **Canônico além do plano:** `senha_alterada_em`, nome e e-mail, o bloqueio das empresas e, no Auth, ban, exclusão lógica e `app_metadata`. `papel` e `tenant_id` nunca são reescritos, de ninguém.
6. **O seed não grava auditoria:** é carga de dados do dev, não ação no produto, e a cada run do `integracao` empilharia eventos imutáveis.
7. **2ª aplicação pelo `db query --file`**, e não de novo pelo MCP: lê o arquivo versionado (prova que os dados dele são os aplicados) e é o caminho do job `integracao`. Com `--read-only`, o CLI usa o `supabase_read_only_user`; sem a flag, escreve em `auth.users`.

**Code-review (medium), 8 achados:**
- **Corrigidos (4):**
  - exclusão lógica e `app_metadata` do Auth fora do estado canônico;
  - script sem permissão de leitura caía em "falha inesperada": agora diz como rodar, com TDD do `NotCapable` e do `PermissionDenied`;
  - `.env.local` salvo com BOM não era lido: TDD, e o BOM no código como sequência de escape, não o caractere invisível que o editor gravou;
  - o comando do `.env.example` falhava calado quando o arquivo já existia.
- **Refutado (1):** "o resumo do fim se perde pelo MCP". A aplicação pelo MCP o devolveu.
- **Mantidos (3):**
  - reaplicar o seed não encerra sessões: é dado do dev, e o corte é da RLS (risco da §8);
  - e-mail do seed já usado com outro id aborta tudo: falhar alto, com rollback, é o certo;
  - `bcryptjs` no `deno.json` compartilhado: mesmo caso do `@std/assert`, só de teste; mapeamento sem uso não entra no bundle das funções.

**Para os próximos STEPs:**
- **Proteção contra senha vazada (HIBP):** o advisor de segurança do dev passou a acusar `auth_leaked_password_protection` (WARN), porque agora há usuários. A produção acusará quando o primeiro `super_admin` existir (STEP 1.11). Sem chave no `config.toml` do CLI 3.0.0, como na pendência #25. Proposta: decidir no STEP 1.10, junto com o caminho direto do Auth (os dois tratam da troca de senha), antes do fechamento (1.12 exige zero alerta).
- **1.9:** o seed não sabe em que projeto roda (nenhuma configuração do banco traz o ref). Proposta: o job `integracao` confere que o ref de destino é o do dev e diferente do `REF_PRODUCAO` antes do `db query`.
- **1.9:** complemento à pendência #24 (§10/§12): a variável `SENHA_SEED_DEV` (`.env.local` da raiz e secret do `development`) e o comando `deno task hash-senha-seed`.

Fora do commit: `.claude/`. Próximo: STEP 1.8, aguardando aprovação. |
| 22/11/2026 | Danilo aprova o STEP 1.7 (PR #23).

**CI do PR:** `frontend`, `banco` e `edge-functions` verdes. No `banco`, o `pg_prove` rodou os 8 arquivos (253 asserções), PASS, com o seed já no dev; no `edge-functions`, 28 testes.

**Desvios aceitos:**
1. a 2ª aplicação e os ensaios pelo `db query --remote=<dev> --file`, não pelo MCP;
2. o script do hash em `supabase/functions/_seed/`, com o `bcryptjs` 3.0.3;
3. o estado canônico além do plano (nome, e-mail, bloqueio das empresas e, no Auth, ban, exclusão lógica e `app_metadata`);
4. o `.env.example` na raiz, com link no README;
5. o CNPJ alfanumérico com o prefixo `SEED`.

**Também aceitas:**
- as decisões 1–7 do STEP;
- o code-review (8 achados: 4 corrigidos, 1 refutado pela prova, 3 mantidos);
- as três propostas, registradas onde vão valer:
  - **HIBP:** decidir no STEP 1.10, junto com o caminho direto do Auth. Item novo no 1.10 e o risco da §8 do plano atualizado;
  - **STEP 1.9:** o job `integracao` confere que o ref de destino é o do dev e diferente do `REF_PRODUCAO` antes de publicar e de reaplicar o seed. Item novo no 1.9; o secret do `development` se chama `SENHA_SEED_DEV` (pré-requisito da §2);
  - **pendência #24 complementada:** a variável `SENHA_SEED_DEV` (§10) e o comando `deno task hash-senha-seed` (§12).

**No merge:** nenhuma migration e nenhuma Edge Function (a pasta `_seed` fica fora do deploy); o seed nunca vai para a produção. Deploy acompanhado e site no ar conferido. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.8. |
| 22/11/2026 | **Merge do PR #23 (STEP 1.7): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.8, branch `chore/step-1.8-codigo-compartilhado`).

**Merge com rebase** em 22/11/2026 21:12:40Z (commit `52bcfae`, branch apagada), depois do CI verde no commit da aprovação `8f1d86b` (run 45070546191). O "ok" do merge veio junto com o pedido de abrir o STEP 1.8.

**Deploy** (run 45070811154):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 21:15:46 e o deploy-frontend começou às 21:15:51;
- `db push`: "Remote database is up to date" (nenhuma migration nova);
- `config push`: API, banco, Auth e Storage "up to date";
- "Nenhuma Edge Function para publicar" (a pasta `_seed` fica fora, como previsto);
- no ar, o build novo (`last-modified` 21:16:07 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):** as mesmas nove migrations; advisors de segurança: nenhum alerta; `empresas`, `profiles` e `eventos_auditoria` vazias (nada do seed).

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier só acusa o `.claude/settings.json`, local e não versionado);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (28 testes);
- `git fetch --prune`: só a `main`. |
| 22/11/2026 | **STEP 1.8 ✅** (branch `chore/step-1.8-codigo-compartilhado`, PR).

**Versões** (npm e Context7, conferidas antes de começar):
- `@supabase/server` **1.9.2** (12/10, a API do `createSupabaseContext` conferida no Context7);
- `@supabase/supabase-js` **2.119.2** (19/11): a 2.119.0 mais duas correções, a última de segurança no Storage;
- `zod` **4.6.7** (12/10).

As 15 entradas npm do lock têm a integridade igual à do registro; nenhum alerta no GitHub Advisory para nenhuma delas. As dependências opcionais do `@supabase/server` (hono, elysia, h3, pg, nestjs) não entraram.

**Entregue (`supabase/functions/_shared/`):**
- `chamador.ts`: `identificarChamador`, com o JWT pelo `createSupabaseContext` (modo `user`, emissor preso ao projeto). Confere o acesso pelo `obter_meu_acesso()` e o tenant pelo profile, os dois com o token do chamador. Devolve o chamador, o cliente sob RLS e o `admin` da requisição;
- `validacao.ts`: `lerEntrada`, com o corpo JSON e o schema zod, e o 400 com a mensagem de cada campo;
- `senha.ts`: `problemasDaSenha` e `gerarSenhaProvisoria`;
- `auditoria.ts`: `registrarEvento`;
- `cors.ts`: as duas pendências do STEP 0.11;
- `resposta.ts`: `erroDeValidacao` e o tipo `Resultado`;
- `jwtDeTeste.ts` e `fetchDeTeste.ts`, só para testes, como o `consoleDeTeste.ts`.
- Testes com `deno test -P` (CI e README atualizados).

**Decisões tomadas no STEP (para conferência):**
1. **`deno test -P`:** o `@supabase/server` lê variáveis de ambiente já ao ser importado (`NODE_ENV`, pelo `std-env`). O `test.permissions` do `deno.json` concede só ambiente; rede e arquivos seguem negados (provado). Sem o `-P`, o `deno test` falha alto, pedindo a flag. Pendência #27 para o §12.
2. **Versões no `deno.json` da pasta das funções**, que os portões usam. A documentação recomenda um `deno.json` por função; o da `provisionar-usuario` nasce com ela no 1.9, que também confere o deploy dos imports do `_shared` (item novo no plano).
3. **Emissor preso ao projeto** (`issuer: fromSupabaseUrl`), além do JWKS: o token de outro projeto é recusado mesmo com chave válida.
4. **Acesso lido com o token do chamador, sob a RLS**, não com o admin (o §8 proíbe o admin na leitura que a RLS resolve). São duas leituras: a RPC dos gates e o `tenant_id` do próprio profile.
5. **Senha provisória pendente barra por padrão** (403 `troca_de_senha_pendente`); só a `trocar-senha` passa `aceitarSenhaProvisoria`. É defesa em profundidade além do plano: sem isso, um `master_admin` com a senha provisória poderia provisionar pela API, pulando o gate da Fase 2. Pendência #27.
6. **400 de validação com `campos`.** A mensagem de cada campo vai para o formulário, e a regra entre campos sem caminho vira a mensagem geral. O corpo que não é objeto JSON recebe `corpo_invalido`. Pendência #27 para o formato do §8.
7. **Mensagens padrão em pt-BR por tipo de problema:** campo obrigatório, tamanho, opção, formato e campo não permitido. A mensagem do schema vence, e nenhuma repete o valor recebido.
8. **CORS:** o dev é reconhecido pela origem da URL (esquema e host inteiros). Se o supabase-js deixar de declarar os cabeçalhos, o módulo falha ao carregar, nos testes da atualização, em vez de liberar o preflight sem eles.
9. **Política de senha:** também o limite de 72 bytes do bcrypt. O mínimo conta caracteres, e o Auth conta bytes: com acento, a revalidação é um pouco mais estrita, nunca mais frouxa.
10. **Senha provisória:** alfabeto de 57 caracteres, exatamente sem `0 O 1 l I` (decisão 4), sorteio sem viés de módulo (o byte acima de 228 é descartado). Sem letra ou sem número, sorteia a senha inteira de novo; são cerca de 70 bits.
11. **Auditoria:** a ação é um tipo fechado (`usuario.criado`, `usuario.senha_alterada`), conferido na compilação. Credencial em `detalhes` é recusada pelo nome do campo (só marca booleana ou nulo) e pelo formato do valor (JWT, chave de API, token de acesso, `Bearer`). A falha leva só o código.

**Verificado:**
- os quatro portões verdes: 56 testes no `_shared` e 70 no total;
- TDD com RED por asserção antes de cada GREEN. Dois testes de guarda passavam no esqueleto ("nunca repete o valor" e "fora do formato"); a mutação provou os dois;
- **mutação com 62 mutantes, todos pegos e todos compilando.** Os 8 que, na 1ª rodada, só falhavam na compilação foram reescritos como mutantes válidos. Um deles achou uma lacuna: o caso "tenant que não é uuid" usava um número, e passou a usar um texto;
- **prova contra o dev, além do plano:** o `identificarChamador` com tokens do Auth do dev (logins do seed) e o JWKS público do dev:
  - `master_admin`, `admin` e `super_admin` seguem, com o tenant certo;
  - o inativo, a empresa bloqueada e a senha provisória recebem 403 com o motivo, e a provisória passa quando aceita;
  - o token adulterado e a chave publishable no lugar do token recebem 401;
- **item (b) do STEP 0.11 resolvido:** o JWKS do dev tem só a chave EC P-256, e os tokens saem em ES256.

**Code-review (medium), 8 achados:**
- **Corrigidos (5):**
  - `chave` e `key` soltos no nome barravam as chaves de permissão do domínio: agora só nomes de credencial;
  - a regra entre campos virava `corpo_invalido` e perdia a mensagem;
  - a mensagem do limite dizia "caracteres" para um limite em bytes;
  - o `z.uuid()` exigia versão e variante da RFC (agora `z.guid()`);
  - a fonte de bytes vazia travava o gerador num laço sem fim.
- **Comentário corrigido (1):** quem envia os cabeçalhos é o supabase-js do navegador; proposta para a Fase 2 abaixo.
- **Para depois (2):** o §12 com `deno test -P` (pendência #27) e o `deno.json` da função (item novo do STEP 1.9).

**Para os próximos STEPs:**
- **1.9:** o `deno.json` da `provisionar-usuario` com as mesmas versões, e o deploy conferido resolvendo os imports do `_shared`.
- **1.10:** a `trocar-senha` usa `aceitarSenhaProvisoria: true` e o `problemasDaSenha` no schema.
- **Fase 2 (proposta):** o frontend com o mesmo `@supabase/supabase-js` 2.119.2, e uma checagem no CI de que as duas versões são iguais. O CORS libera os cabeçalhos da versão das funções.

Fora do commit: `.claude/`. Próximo: STEP 1.9, aguardando aprovação. |
| 27/11/2026 | Danilo aprova o STEP 1.8 (PR #24).

**CI do PR** (run 45084465769): `frontend`, `banco` e `edge-functions` verdes. No `edge-functions`, os 70 testes rodaram com `deno test -P`; no `banco`, o `pg_prove` rodou os 8 arquivos (253 asserções), PASS.

**Desvios aceitos:**
1. os testes com `deno test -P`, e o `test.permissions` do `deno.json` concedendo só ambiente;
2. as versões no `deno.json` da pasta das funções até a primeira função; o da `provisionar-usuario` nasce no 1.9, com a conferência do deploy;
3. a senha provisória pendente barrando as funções por padrão (403 `troca_de_senha_pendente`), exceto na `trocar-senha`;
4. o 400 de validação com `campos`, e a regra entre campos como a mensagem geral.

**Também aceitas:**
- as decisões 1–11 do STEP;
- o code-review (8 achados: 5 corrigidos, 1 comentário corrigido, 2 encaminhados);
- as propostas:
  - **pendência #27** aprovada, para aplicar sob autorização no STEP 1.9, junto com a #24 (as duas mexem no `supabase/CLAUDE.md`);
  - **Fase 2:** o supabase-js do frontend na versão das funções, com a checagem no CI. Registrada na nota de revisão dos planos, no Roadmap, para entrar quando a Fase 2 for aberta.

**No merge:** só o `_shared`, sem função para publicar (o pipeline só publica `[a-z]*/index.ts`), e nenhuma migration. Deploy acompanhado e site no ar conferido. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.9. |
| 27/11/2026 | **Merge do PR #24 (STEP 1.8): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.9, branch `chore/step-1.9-provisionar-usuario`).

**Merge com rebase** em 27/11/2026 22:17:50Z (commit `40a81fa`, branch apagada), depois do CI verde no commit da aprovação `f0d07bd` (run 46073266203). O "ok" do merge foi o "pode seguir" do Danilo.

**Deploy** (run 46075762995):
- os 6 jobs verdes, na ordem: o deploy-backend terminou às 22:21:01 e o deploy-frontend começou às 22:21:06;
- `db push`: "Remote database is up to date" (nenhuma migration nova);
- `config push`: API, banco, Auth e Storage "up to date";
- "Nenhuma Edge Function para publicar" (o `_shared` não é função, como previsto);
- no job `edge-functions`, o `deno test -P` com os 70 testes;
- no ar, o build novo (`last-modified` 22:21:16 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura (MCP `supabase-prod`):** as mesmas nove migrations; advisors de segurança: nenhum alerta; `empresas`, `profiles`, `eventos_auditoria` e `auth.users` vazias.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier só acusa o `.claude/settings.json`, local e não versionado);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (`deno test -P`, 70 testes);
- `git fetch --prune`: só a `main`. |
| 28/11/2026 | **STEP 1.9 — código concluído** (branch `chore/step-1.9-provisionar-usuario`, PR). Falta o primeiro run verde do job `integracao`, que depende do 📋 da §2 do plano (token do dev com Edge Functions e o secret `SENHA_SEED_DEV`).

**Versões:** as do STEP 1.8, conferidas no npm antes de começar (nenhuma nova). O Supabase CLI fica na 3.0.0 do lockfile (saiu a 3.4.0, não adotada).

**Decisão do Danilo (27/11/2026):** o profile e o evento `usuario.criado` numa transação só, por uma RPC (opção recomendada). Se o evento falhasse depois do profile, o `master_admin` não sairia do Auth (STEP 1.3) e o usuário ficaria sem rastro.

**Entregue:**
- migration `20261128000208_f01_cria_rpc_registrar_usuario_provisionado`: `public.registrar_usuario_provisionado()`, `security invoker`, `search_path` vazio, `execute` só da `service_role`. Recusa `super_admin` e ator nulo; nenhum argumento é de senha. Teste pgTAP com 21 asserções; `modelo-dados.md` (§4, §5.2, §11) e tipos do frontend no mesmo commit;
- `functions/provisionar-usuario/`: `index.ts` (só o `Deno.serve`), `provisionar.ts` (o handler), `cascata.ts` (as regras, módulo puro), `entrada.ts` (o schema zod) e o `deno.json` da função;
- `config.toml`: `[functions.provisionar-usuario]` com `verify_jwt = true` e o `import_map`;
- `functions/_integracao/`: a suíte contra o dev e o apoio dela; no `deno.json` da pasta, a task `integracao` e o conjunto de permissões `integracao`;
- pipeline: o job `integracao` e, no `edge-functions`, a conferência do `deno.json` de cada função; README com o comando;
- `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` do dev no environment `development` (públicas, cadastradas pelo Claude).

**Verificado:**
- pgTAP no dev pelo `test db`: 9 arquivos, 274 asserções, PASS (no CI do PR; daqui, 272, antes das duas asserções `lives_ok` que a mutação pediu); guardião verde. Advisors do dev: segurança só com o `auth_leaked_password_protection` já conhecido (decisão no 1.10); performance só com o `multiple_permissive_policies` aceito no 1.2;
- mutação: RPC com 22 mutantes, todos pegos; função com 50: 46 pegos, 2 equivalentes (trocam um valor que, naquele ponto, já é o mesmo) e 2 que o TypeScript barra;
- Deno: os quatro portões verdes, 111 testes (70 + 41);
- integração contra o dev, daqui: 12 etapas verdes em 40 s. O seed reaplicado depois gravou zero linhas (a suíte não mexe nos usuários do seed);
- logs da função no dev: só boot, shutdown e a linha com o código da compensação; nenhuma senha, nenhum e-mail;
- deploy no dev pelo CLI: envia só o que o `index.ts` alcança; a função publicada tem `verify_jwt` e o `deno.json` dela como import map;
- passos de shell novos testados à parte: 10 casos do destino e 4 do `deno.json` das funções; `actionlint` 1.7.12 e `shellcheck` 0.11.0 sem achado;
- `config diff` do dev sem diferença.

**Desvios do plano:**
1. o profile e o evento pela RPC transacional (decisão do Danilo), e não em duas chamadas: o `registrarEvento` do 1.8 não é usado nesta função;
2. o deploy no dev pelo CLI (`functions deploy --use-api`), e não pelo MCP, para provar o empacotamento pelo `deno.json` da função;
3. o `master_admin` que informa a empresa, mesmo a própria, recebe 403 `empresa_nao_permitida` (o plano dizia só "recusado");
4. a integração simula a troca de senha do `master_admin` novo pela marca `senha_provisoria` no banco: a `trocar-senha` é do 1.10.

**Achados:**
- com a chave publishable no `apikey`, a plataforma deixa passar a chamada sem JWT de usuário, e quem recusa é a função (401 `sessao_invalida`). Sem `apikey`, ou com JWT forjado, recusa a plataforma, com `access-control-allow-origin: *` e o corpo `{ code, message }`. Os dois chegam legíveis ao navegador (pendência do STEP 0.11), e a Fase 2 trata os dois formatos;
- o `deleteUser` do supabase-js 2.119.2 busca o usuário antes de apagar (supabase-js, issue 2751): a compensação faz um `GET` e um `DELETE`;
- o `functions deploy --use-api` do CLI 3.0.0 não envia `deno.lock` nenhum (provado com o lock na pasta e na função);
- no zod 4, a mensagem do `z.email({ error })` vale também para o `.max()` sem mensagem própria.
- o Supabase CLI muda o formato do `--output-format json` quando detecta um agente (no Claude Code, as linhas vêm em `rows`; no CI, a lista direto). O primeiro run do `integracao` com os secrets falhou por isso, no `jq` do seed; o passo do seed e o `sql()` da integração passaram a fixar `--agent no`.

**Code-review (medium), 8 achados:**
- **Corrigidos (2):** o `deno.json` de cada função conferido também por um `deno check` com a configuração dela (antes, só as versões); o erro do `db query` da integração com o fim do stderr do CLI.
- **Conferido sem mudança (1):** o `jq` do passo do seed; o `db query` devolve o resumo do fim do seed.
- **Riscos registrados na §8 do plano (4):** a fila do grupo de concorrência do `integracao`; o usuário órfão no Auth se a compensação falhar; o deploy sem lockfile; a corrida no provisionamento do `master_admin`.
- **Já coberto (1):** o deploy no dev pelo CI, contra o texto atual do `supabase/CLAUDE.md §8`, é a pendência #24.

**Para o Danilo:**
- o 📋 da §2 (token e secret), passo a passo na conversa;
- `integracao` nos checks obrigatórios do ruleset `main`, com a aprovação dele;
- autorizar a aplicação das pendências #24 (com o complemento) e #27 no `supabase/CLAUDE.md`.

**Proposta para a Fase 4:** uma rotina do Admin SaaS que liste os usuários do Auth sem profile (o órfão da compensação que falha).

Fora do commit: `.claude/`. Próximo: o run verde do `integracao`, depois a aprovação. |
| 28/11/2026 | Com autorização do Danilo, no PR do STEP 1.9: **pendências #24 (com os complementos de 22/11 e 28/11) e #27 aplicadas no `supabase/CLAUDE.md`**.
- **§8:**
  - o passo 3 do fluxo confere também a senha provisória já trocada (`identificarChamador`; só a `trocar-senha` aceita a provisória);
  - o 400 de validação com `campos`, e o `corpo_invalido`;
  - o `deno.lock` vale para os portões, e o deploy com `--use-api` não o envia;
  - os testes de integração em `functions/_integracao/`, pelo `deno task integracao`, e o job `integracao` do PR;
  - o deploy no dev pelo MCP ou pelo CLI.
- **§10:** o seed pelo MCP ou pelo `db query --file` (no CI, pelo `integracao`; nunca `--include-seed`), idempotente; só o hash bcrypt, com o valor na `SENHA_SEED_DEV` do `.env.local` e do secret do `development`.
- **§12:** o `db query --file` e o `functions deploy --use-api` no dev; `deno test -P`, `deno task hash-senha-seed` e `deno task integracao`; o job `integracao` ao lado do `banco`. |
| 28/11/2026 | Danilo aprova o STEP 1.9 (PR #25).

**📋 da §2 do plano:** token com escopo não se edita depois de criado. O primeiro token novo, com Edge Functions em leitura-escrita, não tinha todas as leituras que o `config diff` do `banco` exige (oito: Database Config, Database, SSL Enforcement, Network Restrictions, Auth Config, Data API Config, Realtime Config e Storage Config), e o `banco` falhou com "Access denied". O Danilo criou o `ci-maxis-dev-v3` com a tabela completa, trocou o `SUPABASE_ACCESS_TOKEN` do `development` (15:42Z) e apagou os anteriores. `SENHA_SEED_DEV` cadastrado.

**CI do PR** (run 46160492432, 2ª tentativa dos jobs que falharam):
- `frontend`, `banco`, `edge-functions` e `integracao` verdes;
- no `integracao`: a `provisionar-usuario` publicada no dev (só o que o `index.ts` alcança, mais o `deno.json` dela); o seed sem nada a gravar; os 12 passos da integração em 21 s;
- log sem segredo: token e senha só como `***`; o único `sb_secret_` é a regex do passo que procura chave no build.

**Ruleset `main`:** `integracao` nos checks obrigatórios, com a aprovação do Danilo: `frontend`, `banco`, `edge-functions` e `integracao`.

**Aceitos com o "ok" do merge:**
- os quatro desvios do registro do código concluído (RPC transacional; deploy no dev pelo CLI; 403 `empresa_nao_permitida` ao `master_admin` que informa a empresa; troca de senha simulada pela marca no banco);
- os riscos registrados na §8 do plano;
- as propostas: Fase 2 com os dois formatos de 401; Fase 4 com a listagem dos usuários do Auth sem profile.

**No merge:** a migration da RPC pelo `db push` e a `provisionar-usuario` publicada na produção pelo deploy-backend. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.10. |
| 28/11/2026 | **Merge do PR #25 (STEP 1.9): deploy, produção conferida e pós-merge** (registrados na abertura do STEP 1.10, branch `chore/step-1.10-trocar-senha`).

**Merge com rebase** em 28/11/2026 16:31:23Z (commit `d618a11`, branch apagada), depois do CI verde no commit da aprovação `2cdb4f7` (run 46165263173, já com o `integracao` obrigatório no ruleset). O "ok" do merge foi o "1 sim, 2 sim, 3 ok" do Danilo.

**Deploy** (run 46165603969):
- seis jobs verdes e o `integracao` pulado (só roda em PR), na ordem: o deploy-backend terminou às 16:34:10 e o deploy-frontend começou às 16:34:14;
- `db push`: aplicou a `20261128000208_f01_cria_rpc_registrar_usuario_provisionado`;
- `config push`: API, banco, Auth e Storage "up to date";
- a `provisionar-usuario` publicada na produção com `--use-api`: os cinco arquivos da função e os cinco do `_shared` que ela alcança;
- no ar, o build novo (`last-modified` 16:34:19 GMT): `/` com 200, rota inexistente com 404;
- log público sem segredo (varredura de chave secreta, token do Supabase, JWT, URL com senha e token do GitHub: nada; 22 linhas mascaradas).

**Produção, só leitura:**
- MCP `supabase-prod`: as dez migrations; advisors de segurança sem alerta; `empresas`, `profiles`, `eventos_auditoria` e `auth.users` vazias; a RPC `security invoker`, volátil, `search_path` vazio, retorno `void`, uma só assinatura, `execute` só da `service_role`;
- a função por HTTP, sem sessão: preflight do domínio de produção com 204 e a origem dele; **localhost e outra origem com 403** `origem_nao_permitida` (fecha, na produção, a pendência do STEP 0.11); sem `apikey`, 401 da plataforma (`verify_jwt` ligado); com a publishable e sem sessão, 401 `sessao_invalida` da função.

**Pós-merge na `main`:**
- `npm ci --ignore-scripts` limpo e os cinco portões verdes (178 testes; o Prettier só acusa o `.claude/settings.json`, local e não versionado);
- `npm audit --omit=dev`: 0 alertas; todas as dependências: 11 moderados, nenhum alto ou crítico;
- os quatro portões do Deno verdes com cache vazio (`deno test -P`, 111 testes);
- `git fetch --prune`: só a `main`. |
| 03/12/2026 | **STEP 1.10 — Edge Function `trocar-senha` concluída** (branch `chore/step-1.10-trocar-senha`, PR). Aberto em 28/11/2026.

**Decisões do Danilo (28/11/2026), as recomendadas:**
1. **Caminho direto do Auth:** `require_current_password = true` (a opção "exigir a senha atual") e `secure_password_change = false`. No código do GoTrue v2.199.0 (a versão do dev), o `secure_password_change` não pede nada nas primeiras 24h da sessão e depois exige um código por e-mail, que sem SMTP não chega. Consequência: a `trocar-senha` pede a senha atual também na troca obrigatória (desvio da decisão 5).
2. **Onde fica a opção:** no `config.toml`, com o CLI 3.0.0 → **3.4.0** (o 3.0.0 ignorava a chave em silêncio; a 3.1.0 a trouxe). O 3.4.0 conferido antes: `config diff` sem diferença nos dois projetos, e a contraprova com a chave ligada acusa.
3. **HIBP:** ligar nos dois projetos, pelo Dashboard (nenhuma versão do CLI tem a chave). O Danilo ligou em 03/12/2026.
4. **Registro da troca:** a RPC `registrar_senha_alterada()` numa transação (perguntado no portão do `apply_migration`, depois do RED e do ensaio).

**Entregue:**
- migration `20261128204324_f01_cria_rpc_registrar_senha_alterada`: `security invoker`, `search_path` vazio, `execute` só da `service_role`; desmarca a provisória, grava `senha_alterada_em` e `updated_by` e o evento `usuario.senha_alterada` com `{ obrigatoria }`, lido do banco com `for update`. Teste pgTAP com 23 asserções; `modelo-dados.md` (§4, §5.2, §5.3, §11) e tipos do frontend no mesmo commit (iguais à saída do `gen types`);
- `functions/trocar-senha/`: `index.ts`, `trocar.ts` (o handler), `entrada.ts` (o schema) e o `deno.json` da função. A troca vai pelo `PUT /auth/v1/user` com o token do chamador e a `current_password`: o Auth confere a senha atual, a política, o HIBP e a senha igual e encerra as demais sessões, mantendo a atual. O admin (`updateUserById`) não confere a senha atual e encerra todas, inclusive a atual (conferido no código do GoTrue);
- `config.toml`: `require_current_password = true` e `[functions.trocar-senha]` com `verify_jwt = true` e o `import_map`; o `config push` aplicou no dev;
- `functions/_integracao/trocarSenha.integracao.ts` (9 passos) e, no `apoio.ts`, sessão com renovação, o caminho direto do Auth e a Data API com o token do usuário. A task `integracao` lista as duas suítes;
- na suíte da `provisionar-usuario`, o `master_admin` novo sai da senha provisória pela `trocar-senha`, no lugar da marca gravada direto no banco (desvio 4 do STEP 1.9), e o rastro dele confere os dois eventos.

**Verificado (no dev):**
- RED antes de cada GREEN: a integração contra o dev antes da função (a função ausente, o caminho direto trocando sem a senha atual e a senha vazada aceita), o pgTAP antes da migration (20 de 23 falhando) e os unitários antes de cada módulo;
- pgTAP pelo `test db` (com o CLI 3.4.0): 10 arquivos, 297 asserções, PASS; guardião verde;
- Deno: os quatro portões verdes, 134 testes (111 + 23);
- integração: as 2 suítes, 21 passos, verdes (a `trocar-senha` em 45 s);
- mutação: a função com 40 mutantes (38 pegos, 1 equivalente: descartar o corpo da resposta de sucesso; 1 que o TypeScript barra); a RPC com 24 (23 pegos, 1 equivalente: tirar o `for update`, que só importa em trocas simultâneas);
- advisors do dev: segurança sem alerta (o `auth_leaked_password_protection` saiu com o HIBP); performance só com o `multiple_permissive_policies` aceito no 1.2;
- logs da função no dev: nenhuma senha, nenhum e-mail;
- deploy pelo CLI 3.4.0: envia só o que o `index.ts` alcança, e ainda sem o `deno.lock` (risco da §8 revisto);
- `config diff`: o dev sem diferença; a produção só com o `require_current_password`, que chega no merge.

**Desvios do plano:**
1. a senha atual exigida também na troca obrigatória (decisão do Danilo; o Auth passa a exigir em toda troca);
2. a troca pelo endpoint do próprio usuário, não pelo admin: o encerramento das demais sessões é do Auth, no mesmo passo;
3. o profile e o evento pela RPC transacional (decisão do Danilo), e não o `registrarEvento` do 1.8;
4. o CLI 3.0.0 → 3.4.0, para a chave do `config.toml`;
5. o `cross-spawn` 7.0.6 → 7.1.2 no lockfile (decisão do Danilo, 05/12/2026). O job `frontend` do PR caiu no `npm audit` com um alerta crítico novo (GHSA-ghv9-86vm-4v8m) e dois altos (GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f), publicados em 01/12 e 04/12, depois do último CI verde do `main`. É dependência só de desenvolvimento (vem do ESLint), as três falhas são só do Windows, e o `main` tinha a mesma versão. A 7.1.2 fica na faixa `^7.0.6` do ESLint, sem mudar o `package.json`; a 8.0.0 tem mudanças incompatíveis. Conferido: integridade igual à do registro, `npm audit signatures` ok, `npm audit --omit=dev` 0, todas as dependências com 11 moderados (a base) e nenhum alto ou crítico, cinco portões verdes.

**Decidido para depois (Danilo, 05/12/2026):** os moderados do `minimatch`, a base aceita no STEP 0.12 porque não tinham correção, agora têm: ESLint 10.16.0 e typescript-eslint 8.74.0, sem versão major. Vão num PR de dependências próprio, fora do 1.10.

**Achados:**
- ao ligar o HIBP no Dashboard, o provedor de e-mail do dev ficou desligado (`email_provider_disabled` no login; no `config diff`, `auth.email.enable_signup` remoto falso). O `config push` do dev restaurou o `config.toml`. A produção ficou só com a diferença esperada;
- o código do Auth para senha atual errada é `current_password_invalid` (o nome da constante no GoTrue é outro);
- o `db query` do CLI 3.4.0 exige `--yes` (ou `--read-only`) também para leitura com saída JSON; a suíte e o CI já passam `--yes`;
- o `test db` com mais de ~16 arquivos passa de 5 min e o `psql` deixa de conectar no pooler (`EAUTHQUERY`): a mutação da RPC rodou em lotes;
- `deno fmt <pasta da função>` usa o `deno.json` da função, sem a configuração de formatação: rodar sempre o `deno fmt` da pasta das funções, como o CI;
- versões que saíram durante o STEP, não adotadas: `@supabase/server` 1.10.0, `@supabase/supabase-js` 2.120.0 e o CLI 3.5.0.

**Code-review (medium), 5 achados:**
- **Corrigidos (2):** `session_expired` (401 `sessao_invalida`) e `user_banned` (403 `usuario_inativo`) caíam em 500; a senha atual acima de 72 bytes saía como 400 de entrada, e agora é 401 `senha_atual_incorreta`, como qualquer senha errada.
- **Conferido sem mudança (1):** a RPC pelo cliente admin filtra pelo id do próprio chamador (do JWT), mais estrito que o tenant (`supabase/CLAUDE.md §8`).
- **Riscos registrados na §8 do plano (2):** a corrida com a desativação entre o gate e a RPC; as tentativas da senha atual com uma sessão roubada (o Auth limita por IP, não por usuário).
- Também na §8: a conferência da senha atual é do Auth (o `config diff` e a integração de todo PR a protegem); a troca no Auth sem o registro, se a RPC falhar depois.

**Para o Danilo:**
- autorizar a pendência **#5** no `CLAUDE.md §5` (o assunto deste STEP);
- os complementos propostos: **#25** (o HIBP também no Dashboard) e **#28** (o lockfile no `supabase/CLAUDE.md §8` com o CLI 3.4.0);
- conferir na produção que o provedor de e-mail continua ligado e o HIBP também (o advisor só acusa quando houver usuário).

**Proposta para a Fase 2:** a tela de troca obrigatória pede a senha atual (a provisória) com a nova; o 401 `senha_atual_incorreta` vai para o campo da senha atual, e o 400 `entrada_invalida`, para os campos.

Fora do commit: `.claude/`. Próximo: o CI do PR, depois a aprovação. |
| 12/12/2026 | Danilo aprova o STEP 1.10 (PR #26) e autoriza a pendência **#5**, aplicada no `CLAUDE.md §5` neste PR.

**CI do PR:**
- 1º run (04/12/2026): `banco`, `edge-functions` e `integracao` verdes; o `frontend` caiu no `npm audit` com o alerta crítico novo do `cross-spawn` (desvio 5, decidido pelo Danilo em 05/12/2026);
- run 47545129837 (05/12/2026, commit `e8802df`), na 1ª tentativa: os quatro jobs verdes; no `integracao`, a `provisionar-usuario` e a `trocar-senha` publicadas no dev, e as 2 suítes com 21 passos em 54 s.

**Aceitos com o "ok" do merge:**
- os cinco desvios do registro do STEP: a senha atual também na troca obrigatória; o endpoint do próprio usuário no Auth; a RPC transacional; o CLI 3.4.0; o `cross-spawn` 7.1.2;
- os riscos registrados na §8 do plano;
- a proposta da Fase 2: a tela da troca obrigatória pede a senha atual (a provisória) junto com a nova.

**Seguem propostos**, para aplicar só com autorização, até o fechamento da Fase 1: o complemento da **#25** (o HIBP no Dashboard) e a **#28** (o lockfile com o CLI 3.4.0). Fica para depois o PR de dependências dos moderados do `minimatch`.

**No merge:** a migration `20261128204324` pelo `db push`, o `require_current_password` pelo `config push` e a `trocar-senha` publicada na produção pelo deploy-backend. O resultado e a conferência pós-merge entram no 1º commit da branch do STEP 1.11. |

---

## Como manter este arquivo (lembrete de workflow)

1. Trabalhar **somente na fase ativa**; STEPs na ordem; entregas pequenas e verificáveis.
2. Ao concluir cada entregável: atualizar a tabela de **Entregáveis** da fase ativa.
3. Ao concluir a fase: atualizar a **barra de progresso**, o **status no Roadmap** e o **Log** (com data).
4. Não iniciar a fase N+1 sem os entregáveis da fase atual ✅ (ou explicitamente adiados) e os critérios de aceite validados.
5. Nova tabela/coluna numa fase → atualizar `@docs/plans/modelo-dados.md` no mesmo commit.
6. Editar os `CLAUDE.md` só com autorização explícita do Danilo (propor, aguardar).
