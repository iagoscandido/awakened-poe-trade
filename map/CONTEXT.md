# How to walk the map

Open [AGENTS.md](AGENTS.md), pick a cluster in [objects/CONTEXT.md](objects/CONTEXT.md), read its `_index.md`, open one card. Do not load the whole `objects/` folder: the indexes exist so you do not have to.

## Universes

| Universe | Meaning |
|---|---|
| live | in force; implement and cite against these |
| leftover | still present, no longer the main path; touch only if that path is in scope |
| ghost | named or filed but not wired; do not implement against these |

## Status

`stub` (frontmatter only), `verified` (filled, with a date, a commit and `path:line` citations), `stale` (source moved since `verified`). Every card's status is in its frontmatter and shows in the cluster `_index.md`.

## Factory vs product

- Factory (stable): `_meta/schema.md`, `_templates/`, `_tools/`.
- Product (grows): the cards under `objects/` and, later, `processes/` and `effects/`.

## Check

After any batch of card edits, run from the repo root:

1. `python -I map/_tools/index.py map/objects/<cluster>` for each touched cluster.
2. `python -I map/_tools/links.py map` must exit 0.
