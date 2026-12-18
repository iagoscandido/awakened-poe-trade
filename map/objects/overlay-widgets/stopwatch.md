---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/stopwatch/WidgetTimer.vue
description: timer widget
verified: 2026-12-17 @ 038ff62
---

# Stopwatch

Simple overlay timer widget (`WidgetTimer.vue`) with start/stop/reset controls and optional hotkey bindings.

## Why this shape

Self-contained overlay utility with no dependency on the item parser or trade API.

## Shape

- `WidgetTimer.vue` (176 lines), `settings-stopwatch.vue`; registered in `widget-registry.ts:28`.

Citations: `renderer/src/web/stopwatch/WidgetTimer.vue:1`, `renderer/src/web/overlay/widget-registry.ts:28`

## Connected to

- **owns:** `settings-stopwatch.vue`
- **owned-by:** [Widget registry](widget-registry.md)
- **joins:** [Widget](widget.md), [App config](../config-data/app-config.md)
- **looks-like-but-is-not:** none

## If you change this

- **Hits:** `renderer/src/web/stopwatch/settings-stopwatch.vue`.
- **Does not hit:** any other widget, `parser/`, or `main/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/widget-registry.ts` | registers widget |

## See

- Source: `renderer/src/web/stopwatch/WidgetTimer.vue`
