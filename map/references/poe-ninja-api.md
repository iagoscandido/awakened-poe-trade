# poe.ninja API Reference (PoE 1 & PoE 2)

Reference based on `https://poe.ninja/docs` for maintaining `renderer/src/web/background/Prices.ts` and `renderer/src/games/{poe1,poe2}.ts`.

## Path of Exile 1

- **Dense Overview (used by `poe1Adapter`):**
  - `GET https://poe.ninja/poe1/api/economy/current/dense/overviews?league={league}&language=en`
- **Web URL:**
  - `https://poe.ninja/poe1/economy/{leagueSlug}/{categoryUrl}/{detailsId}`

## Path of Exile 2

PoE 2 economy data is aggregated from the in-game Currency Exchange and official trade estimates, split into two overview endpoints:

- **Leagues List:**
  - `GET https://poe.ninja/poe2/api/economy/leagues`
- **Exchange / Currency Overview:**
  - `GET https://poe.ninja/poe2/api/economy/exchange/current/overview?league={league}&type={type}`
  - Supported `type` values: `Currency`, `Fragments`, `Abyss`, `UncutGems`, `LineageSupportGems`, `Essences`, `SoulCores`, `Idols`, `Runes`, `Ritual`, `Expedition`, `Delirium`, `Breach`, `Verisium`.
- **Stash Item Overview (Uniques / Equipment):**
  - `GET https://poe.ninja/poe2/api/economy/stash/current/item/overview?league={league}&type={type}`
  - Supported `type` values: `UniqueWeapon`, `UniqueArmour`, `UniqueAccessory`, `UniqueFlask`, `UniqueCharm`, `UniqueJewel`, `Map`, `SanctumRelic`.
- **Web URL:**
  - `https://poe.ninja/poe2/economy/{leagueSlug}/{categoryUrl}/{detailsId}`

## Guidelines & Constraints

- **Caching:** Responses include ~5-minute ETag caching; underlying PoE 2 data updates roughly hourly. Do not poll faster than every few minutes (`Prices.ts` uses `UPDATE_INTERVAL_MS = 31 min`).
- **User-Agent:** Send a descriptive `User-Agent` header when making direct requests.
- **No SLA:** Public endpoints serve the web frontend and can change without notice.
- **Blocked:** Profile, ladder, and character-build endpoints are blocked for third-party use.

## Where the code uses this

- [poe.ninja prices](../objects/price-check/poe-ninja-prices.md) (`renderer/src/web/background/Prices.ts`)
- [Game adapters](../objects/config-data/game-adapters.md) (`renderer/src/games/poe1.ts`, `renderer/src/games/poe2.ts`)
