# Guia Rápido de Fluxo: Branches, PRs, Package e Release

Guia prático do dia a dia para desenvolver, validar, empacotar (`.exe` / `.AppImage`) e publicar versões neste repositório.

---

## 1. Fluxo do dia a dia (Feature, Fix, Docs, Refactor)

Regra absoluta: **nunca fazer push direto na `master`**. Toda alteração entra via Pull Request com histórico linear (**Rebase and merge**).

1. **Atualize a `master` local e crie uma branch:**
   ```bash
   git fetch origin
   git checkout master
   git merge --ff-only origin/master
   git checkout -b feat/nome-curto-da-tarefa
   ```
   Prefixos recomendados: `feat/`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/`.

2. **Desenvolva e atualize a documentação junto no mesmo PR:**
   - Atualize cards em `map/` se mudou arquitetura/fluxos.
   - Registre bugs ou restrições descobertas em `map/known-issues.md`.
   - Atualize `DEVELOPING.md` / este guia se mudou comandos ou workflows.

3. **Valide localmente antes do commit:**
   ```bash
   cd renderer && npm run lint && npm test && npm run build
   cd ../main && npm run build
   cd .. && python3 -I map/_tools/links.py map
   ```

4. **Faça commits atômicos (Conventional Commits) e suba a branch:**
   ```bash
   git add <arquivos>
   git commit -m "feat(escopo): descrição clara"
   git push -u origin feat/nome-curto-da-tarefa
   ```

5. **Abra o Pull Request no GitHub:**
   - Clique no link exibido pelo `git push` (o PR sai no seu usuário, carrega o `.github/PULL_REQUEST_TEMPLATE.md` e roda o CI sem pedir aprovação manual).
   - Aguarde os 2 checks obrigatórios ficarem verdes: **`renderer`** e **`main-check`**.
   - Clique em **Rebase and merge** (a branch remota é apagada automaticamente).

6. **Limpe o repositório local depois do merge:**
   ```bash
   git fetch origin
   git checkout master
   git merge --ff-only origin/master
   git branch -D feat/nome-curto-da-tarefa
   ```

---

## 2. Como cortar uma nova Release (com `.exe` e `.AppImage` em Draft)

O **Release Please** roda **apenas sob demanda** (não abre PR sozinho a cada merge). Quando você decidir lançar uma nova versão:

1. **Passo 1 — Gerar o PR de versão:**
   - No GitHub, acesse **Actions > Release Please > Run workflow** (branch `master`).
   - O workflow analisa os commits desde a última tag (`feat:` sobe minor, `fix:` sobe patch) e abre um PR `chore(master): release X.Y.Z` atualizando `CHANGELOG.md` e `.release-please-manifest.json`.

2. **Passo 2 — Aprovar e mergear o PR de versão:**
   - Revise o changelog no PR gerado.
   - Aguarde `renderer` e `main-check` ficarem verdes e clique em **Rebase and merge**.

3. **Passo 3 — Gerar a Release Draft + Instaladores (`package` e `release`):**
   - Acesse novamente **Actions > Release Please > Run workflow** (branch `master`).
   - Como o PR de release acabou de ser mergeado, o Release Please detecta a nova versão, cria a **Release `vX.Y.Z` em rascunho (Draft)** e **dispara automaticamente** o job `build-and-attach-release`:
     - Compila o `renderer`.
     - Executa `package` em **Windows** (`.exe` + `latest.yml`) e **Linux** (`.AppImage` + `latest-linux.yml`).
     - Executa `release` anexando todos os instaladores na Release `vX.Y.Z` em Draft.

4. **Passo 4 — Publicar para os usuários:**
   - Acesse **Releases** no GitHub, abra o rascunho `vX.Y.Z`, confira os arquivos anexados e clique em **Publish release**.

---

## 3. Como gerar apenas o instalador manualmente (sem Release Please)

Útil para testar um `.exe` ou `.AppImage` antes de lançar, ou re-gerar binários de uma tag já existente:

1. Acesse **Actions > Build > Run workflow** (branch `master`).
2. **Apenas gerar instaladores de teste (sem mexer em Releases):**
   - Deixe `release_tag` **em branco** e clique em **Run workflow**.
   - Os instaladores ficam disponíveis para download em **Artifacts** na página da execução (`build-windows-2022` e `build-ubuntu-22.04`, retidos por 7 dias).
3. **Gerar instaladores e anexar em uma Release existente/nova:**
   - Preencha `release_tag` (ex.: `v0.4.0`) e clique em **Run workflow**.
   - O workflow executa `renderer` -> `package` -> `release` (Draft).

---

## 4. Resumo rápido: o que roda em cada evento

| Evento | `renderer` | `main-check` | `package` (Win/Linux) | `release` (Draft) |
|---|---|---|---|---|
| **Pull Request** para `master` | Roda | Roda | Pulado | Pulado |
| **Push na `master`** (merge normal) | Roda | Pulado | Pulado | Pulado |
| **Actions > Build > Run workflow** (sem tag) | Roda | Pulado | Roda (gera Artifacts) | Pulado |
| **Actions > Build > Run workflow** (com `release_tag`) | Roda | Pulado | Roda | Roda |
| **Actions > Release Please** (após merge do PR de release) | Roda | Pulado | Roda | Roda |
| **Push de tag `v*`** manual | Roda | Pulado | Roda | Roda |
