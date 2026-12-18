# Guia Rápido de Fluxo: PRs, Package e Release

Fluxo enxuto com o menor trabalho manual possível.

---

## 1. Dia a dia (Feature, Fix, Docs, Refactor)

Regra única: **nunca fazer push direto na `master`** — tudo entra via Pull Request com **Rebase and merge**.

1. **Crie sua branch a partir da `master`:**
   ```bash
   git checkout master && git pull --ff-only
   git checkout -b feat/nome-curto
   ```
   Prefixos: `feat/`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/`.

2. **Faça commits atômicos (Conventional Commits) e suba a branch:**
   ```bash
   git add <arquivos>
   git commit -m "feat(escopo): descrição clara"
   git push -u origin feat/nome-curto
   ```
   *Não precisa rodar lint/test/build manualmente antes de todo commit* — o CI já roda tudo automaticamente no PR (`renderer` + `main-check` + `links.py`).
   *Lembrete:* se mudou comportamento, fluxo ou descobriu algum bug, atualize `map/` ou `map/known-issues.md` no mesmo PR.

3. **Abra o PR e faça o merge:**
   - Clique no link exibido pelo `git push` para abrir o PR no GitHub.
   - Aguarde `renderer` e `main-check` ficarem verdes e clique em **Rebase and merge** (a branch remota é apagada sozinha).

---

## 2. Lançar uma nova versão (1 clique)

Sem Release Please e sem PR extra de versão:

1. No GitHub, vá em **Actions > Build > Run workflow** (branch `master`).
2. Preencha **`release_tag`** com a nova versão (ex.: `v0.6.0`) e clique em **Run workflow**.
3. O CI faz tudo automaticamente:
   - Compila `renderer` e `main`.
   - Gera os instaladores de **Windows** (`.exe` + `latest.yml`) e **Linux** (`.AppImage` + `latest-linux.yml`).
   - Cria a **Release `v0.6.0` em Draft** com Release Notes automáticas do GitHub e todos os arquivos anexados.
4. Vá em **Releases**, confira o rascunho `v0.6.0` e clique em **Publish release**.

---

## 3. Gerar instalador apenas para teste (sem criar Release)

1. Vá em **Actions > Build > Run workflow** (branch `master`).
2. Deixe **`release_tag` em branco** e clique em **Run workflow**.
3. Baixe o `.exe` ou `.AppImage` na seção **Artifacts** da execução (retidos por 7 dias).

---

## 4. Resumo: o que roda em cada evento

| Evento | `renderer` | `main-check` | `package` (Win/Linux) | `release` (Draft) |
|---|---|---|---|---|
| **Pull Request** para `master` | Roda | Roda | Pulado | Pulado |
| **Push na `master`** (após merge) | Roda | Pulado | Pulado | Pulado |
| **Actions > Build > Run workflow** (sem `release_tag`) | Roda | Pulado | Roda (Artifacts) | Pulado |
| **Actions > Build > Run workflow** (com `release_tag`) | Roda | Pulado | Roda | Roda |
| **Push manual de tag `v*`** | Roda | Pulado | Roda | Roda |
