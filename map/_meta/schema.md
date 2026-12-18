# Schema - card types and fields

Closed set. A card that needs a new type or field gets it added here first.

## Naming

Kebab-case file names (`parsed-item.md`), one card per noun, grouped by how an editor asks, not by folder layout.

## object (noun)

| Field | Values |
|---|---|
| `type` | `object` |
| `cluster` | `host`, `ipc`, `parser`, `price-check`, `overlay-widgets`, `config-data` |
| `universe` | `live`, `leftover`, `ghost` |
| `status` | `stub`, `verified`, `stale` |
| `entity` | repo-relative path of the owning file |
| `description` | one line, shown in `_index.md` |
| `verified` | `YYYY-MM-DD @ <short commit>` (only when `status: verified`) |

Body sections, in order: one-sentence identity, Why this shape, Shape (with `path:line` citations), Connected to, If you change this (Hits / Does not hit), Surfaces, See.

## process (verb)

| Field | Values |
|---|---|
| `type` | `process` |
| `status` | `stub`, `verified`, `stale` |
| `consumes` / `produces` | lists of relative links to object cards |

Body sections: Input -> Movement -> Output, Why this shape, Steps (cited), If you change this, Surfaces, See.
