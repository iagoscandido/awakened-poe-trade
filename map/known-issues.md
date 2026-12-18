# Problemas Conhecidos e Bugs Mapeados

Registro central de bugs abertos, restrições externas conhecidas e bugs críticos já resolvidos (para referência e prevenção de regressão).

---

## Abertos / Pontos de Atenção

| ID | Área | Severidade | Descrição | Status / Contorno |
|---|---|---|---|---|
| **ISS-01** | `main/package.json` / GGG Trade API | Alta | Alterar `version` de `3.30.x` para `0.1.0` faz o Cloudflare WAF da GGG bloquear `pathofexile.com` (`Sorry, you have been blocked`) porque `app.userAgentFallback` envia `awakened-poe-trade/<version>`. | **Contornado** mantendo `"version": "3.30.103"` em `main/package.json`. Considerar no rebranding oficial. |
| **ISS-02** | `main/src/server.ts` / Firefox | Média | No Firefox com perfil normal, extensões de privacidade/adblock ou **Modo Somente HTTPS** podem bloquear `ws://localhost:<porta>/events`, deixando a tela parada no fundo. Além disso, `server.ts` não envia `content-type: text/css` explicitamente nem trata 404 em `fs.createReadStream`. | **Contorno**: liberar `localhost` / `127.0.0.1` na extensão ou usar janela privativa. Melhoria futura em `server.ts`. |
| **ISS-03** | Linux / Wayland | Média | Em sessões Wayland (GNOME), o Electron precisa ser executado com `--ozone-platform=x11` (e `--no-sandbox` em dev via `npx electron .`) para o overlay e as hotkeys globais (`uiohook-napi`) funcionarem. | **Contorno**: iniciar com `--ozone-platform=x11`. |
| **ISS-04** | `renderer/src/web/price-check/filters/pseudo/maps.ts` | Baixa | Linhas 81–114 possuem non-null assertions (`pseudoStatByRef(PSEUDO.MORE_MAPS)!`). Hoje não disparam no PoE 2 porque Waystones não preenchem propriedades de mapas do PoE 1, mas ficam como risco latente se o parser passar a populá-las. | **Pendente** (baixo risco): adicionar guards nulos ao adaptar Waystone Rolling. |
| **ISS-05** | `main/src/host-files/GameConfig.ts` | Baixa | Log recorrente `[GameConfig] Failed to find game configuration file in the default location.` no Linux/Proton quando `production_Config.ini` não está no caminho padrão do Windows. | **Esperado no Linux**: não bloqueia o app; usuário pode informar o caminho manualmente em *Geral -> Arquivos do Jogo*. |
| **ISS-06** | `renderer/src/web/overlay/WidgetMenu.vue` | Baixa | Widgets `Stash Search`, `Cheat Sheets (image-strip)`, `Delve Grid` e `Map check` ainda não foram adaptados ao PoE 2. | **Mitigado**: exibidos como desabilitados (`Em breve` / `Soon`) no modo PoE 2 e registrados em [backlog.md](backlog.md). |
| **ISS-07** | `renderer/src/parser/calc-q20.ts` / `@/assets/data` | Média | Dependência circular no grafo de módulos (`calc-q20.ts` -> `@/assets/data` -> `item-property.ts` -> `QUALITY_STATS` em `calc-q20.ts`), causando `TypeError: Cannot read properties of undefined (reading 'ARMOUR')` ao importar `calc-q20.ts` isoladamente em testes unitários. | **Contornado** em `calc-q20.test.ts` com `vi.mock('@/assets/data', ...)`. Refatorar ciclo futuramente. |
| **ISS-08** | `renderer/public/data/poe2/en/client_strings.js` | Baixa | O JSDoc `@type{import('../../../src/assets/data/interfaces').TranslationDict}` está com um nível `../` faltando, fazendo o `vue-tsc` falhar caso o arquivo seja importado estaticamente em arquivos `.ts`. | **Contornado** em `poe2.test.ts` usando import dinâmico via `pathToFileURL`. |

---

## Resolvidos Recentemente (Histórico de Causa Raiz)

| Bug | Causa Raiz | Correção / Commit |
|---|---|---|
| `Twisted Amulet` abrindo Price Check em branco | `sumStatsByModType` somava dois hashes de `Allocates #` (`stat.trade.option`), gerando valor inexistente e disparando `throw new Error('never')` em `translateStatWithRoll`. | Não somar stats com `stat.trade.option` + fallback seguro em `modifiers.ts` (`3226e11`, `7a4b6c4`). |
| Preço de Uniques exibindo `?` no PoE 2 | `poe.ninja` PoE 2 usa nomes no plural (`UniqueWeapons`, etc.) em `stash/current/item/overview`, `primaryValue` em `divine` e base no campo `baseType` (não `variant`). | Carregamento de categorias `UNIQUE` + normalização para `exalted` + mapeamento `baseType -> variant` (`6eb4b5c`, `cc2e7cc`). |
| Currency Ticker exibindo `?` ou `1 = 1` e sumindo ao fechar overlay | Moedas core ficam em `data.core.items` (não `data.items`), razão precisava dividir `fromVal / toVal` e `wmFlags` continha `invisible-on-blur`. | Leitura de `core.items`, divisão `fromVal / toVal` e `wmFlags = []` (`401d261`, `66b307b`). |
| Popover `+` de adicionar widget ilegível (branco no branco) | `UiPopover` (Tippy) tem fundo claro e os itens usavam `text-gray-100`. | Contraste corrigido para `text-gray-900` / `hover:bg-gray-200` (`5ed52f7`). |
| Textos fixos em português mesmo com idioma em Inglês | Títulos e descrições dos novos cards estavam hardcoded em vez de usar `t(...)`. | Todas as strings migradas para `en/app_i18n.json` e `pt-BR/app_i18n.json` (`d0e65ee`, `5ed52f7`). |
| Workflows de PR travando em "Approve workflows to run" e releases em sequência | `auto-pr.yml` abria PRs como `github-actions[bot]` (exigindo aprovação manual de CI e ignorando o template de PR) e o `release-please` gerava múltiplos PRs/versões em sequência com atrito desnecessário para dev solo. | Removidos `auto-pr.yml` e `release-please` (workflow e configs); releases agora são disparadas em 1 clique via `Actions > Build > Run workflow` com `release_tag` gerando Draft + Release Notes automáticas. |
