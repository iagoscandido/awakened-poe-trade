# Objects - noun cards by cluster

One folder per cluster; each holds cards and a generated `_index.md` (never hand-edited).

| Cluster | Covers | Index |
|---|---|---|
| host | Electron main process: hotkeys, clipboard, windows, OCR, config file, server, updater | [host](host/_index.md) |
| ipc | the main <-> renderer contract | [ipc](ipc/_index.md) |
| parser | item text to `ParsedItem` | [parser](parser/_index.md) |
| price-check | filters, pseudo stats, trade API, prices | [price-check](price-check/_index.md) |
| overlay-widgets | widget system and each widget | [overlay-widgets](overlay-widgets/_index.md) |
| config-data | app config, game data, i18n, leagues | [config-data](config-data/_index.md) |

Source of truth for a card is its `entity` file. Cite `path:line`; if a comment and the code disagree, the code wins.
