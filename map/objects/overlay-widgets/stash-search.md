---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/stash-search/WidgetStashSearch.vue
description: types saved stash search strings
verified: 2026-12-17 @ 038ff62
---

# Stash search

Widget (`WidgetStashSearch.vue`) that displays saved stash regex/search buttons and sends `CLIENT->MAIN::user-action` (`action: 'stash-search'`) so `main/` pastes the string into PoE's stash search bar.

## Why this shape

Pasting into the game's search box requires OS-level focus and keystrokes (`main/`), while organizing and editing saved search entries belongs in the Vue overlay.

## Shape

- `WidgetStashSearch.vue` (148 lines), `stash-search-editor.vue`, `widget.ts`; registered in `widget-registry.ts:29`.

Citations: `renderer/src/web/stash-search/WidgetStashSearch.vue:1`, `renderer/src/web/overlay/widget-registry.ts:29`, `ipc/types.ts:174-177`

## Connected to

- **owns:** `stash-search-editor.vue`, `widget.ts`
- **owned-by:** [Widget registry](widget-registry.md)
- **joins:** [IpcEvent](../ipc/ipc-event.md) (`CLIENT->MAIN::user-action`), [Shortcuts](../host/shortcuts.md)
- **looks-like-but-is-not:** [Item search](item-search.md) (searches poe.ninja/game-data inside the overlay, not the in-game stash)

## If you change this

- **Hits:** `renderer/src/web/stash-search/stash-search-editor.vue`, `ipc/types.ts` (if `stash-search` payload changes).
- **Does not hit:** `renderer/src/parser/` or `renderer/src/web/price-check/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/widget-registry.ts` | registers widget |

## See

- Source: `renderer/src/web/stash-search/WidgetStashSearch.vue`
