# Effects - change-impact index

Catalog only: "if you are changing X, open these cards first." Waterfalls live on the cards themselves, not here. If this index and a card disagree, fix the card.

## If you are changing...

| Area / change | Open these cards | Usually does NOT hit |
|---|---|---|
| IPC message name or payload (`ipc/types.ts`) | [IpcEvent](../objects/ipc/ipc-event.md), [Server](../objects/host/server.md) | `renderer/src/parser/` |
| Global hotkeys or `ShortcutAction` | [ShortcutAction](../objects/ipc/shortcut-action.md), [Shortcuts](../objects/host/shortcuts.md), [App config](../objects/config-data/app-config.md) | `ipc/KeyToCode.ts` (unless new key format) |
| User settings schema or migrations | [App config](../objects/config-data/app-config.md), [HostConfig](../objects/ipc/host-config.md), [config-sync](../processes/config-sync.md) | [ConfigStore](../objects/host/config-store.md) (stores opaque JSON) |
| Item clipboard parsing or new PoE mechanic | [Parser](../objects/parser/parser.md), [ParsedItem](../objects/parser/parsed-item.md), [Item filters](../objects/price-check/item-filters.md) | `main/src/shortcuts/HostClipboard.ts` |
| Mod line matching or roll calculation | [Stat translations](../objects/parser/stat-translations.md), [Modifiers](../objects/parser/modifiers.md), [Advanced mod description](../objects/parser/advanced-mod-desc.md) | [i18n](../objects/config-data/i18n.md) (`app_i18n.json`) |
| Price-check filters or pseudo stats | [Filter presets](../objects/price-check/presets.md), [Item filters](../objects/price-check/item-filters.md), [Stat filters](../objects/price-check/stat-filters.md), [Pseudo stats](../objects/price-check/pseudo-stats.md) | `renderer/src/parser/Parser.ts` |
| Trade API or bulk exchange requests | [Trade query](../objects/price-check/trade-query.md), [Bulk exchange](../objects/price-check/bulk-exchange.md), [RateLimiter](../objects/price-check/rate-limiter.md), [price-check](../processes/price-check.md) | [poe.ninja prices](../objects/price-check/poe-ninja-prices.md) |
| Adding or changing an overlay widget | [Widget registry](../objects/overlay-widgets/widget-registry.md), [Widget](../objects/overlay-widgets/widget.md), [OverlayWindow (renderer)](../objects/overlay-widgets/overlay-root.md), [App config](../objects/config-data/app-config.md) | [OverlayWindow (main)](../objects/host/overlay-window.md) |
| Electron overlay window or focus behavior | [OverlayWindow (main)](../objects/host/overlay-window.md), [GameWindow](../objects/host/game-window.md), [IpcEvent](../objects/ipc/ipc-event.md) | `renderer/src/web/price-check/` |
| Heist OCR / screen capture | [Vision / OCR](../objects/host/vision-ocr.md), [Item search](../objects/overlay-widgets/item-search.md), [ocr-heist](../processes/ocr-heist.md) | [Parser](../objects/parser/parser.md), [HostClipboard](../objects/host/host-clipboard.md) |
| Build, lint, or desktop packaging | [build-package](../processes/build-package.md), [Server](../objects/host/server.md), [AppUpdater](../objects/host/app-updater.md) | `docs/` (separate Pages workflow) |

## External consumers pointing into the tree

Paths hardcoded outside the TypeScript module graph. Moving or renaming these breaks external tooling silently:

| External consumer | Path it expects | Card |
|---|---|---|
| Crowdin (`crowdin.yml`) | `/renderer/public/data/en/app_i18n.json` and `/renderer/public/data/<lang>/app_i18n.json` | [i18n](../objects/config-data/i18n.md) |
| GitHub Actions (`.github/workflows/main.yml`) | `renderer/`, `renderer/dist`, `main/`, `main/dist/latest*.yml` | [build-package](../processes/build-package.md) |
| GitHub Actions (`.github/workflows/pages.yml`) | `docs/` | none (user site) |
| VS Code workspace (`awakened-poe-trade.code-workspace`) | `renderer/`, `main/`, `docs/` | none |
