# How this works

There are 2 main parts of the app:

1. renderer: this is the HTML/Javascript-based UI rendered within the Electron container. This runs Vue.js, a React-like Javascript framework for rendering front-end.
2. main: includes the main app (written in Electron). Handles keyboard shortcuts, brings up the UI and overlays.

Note that these 2 both depend on each other, and one cannot run without the other.

# How to develop

The most up-to-date instructions can always be derived from CI:

[.github/workflows/main.yml](https://github.com/SnosMe/awakened-poe-trade/blob/master/.github/workflows/main.yml)

Install dependencies once in each app:

```shell
cd renderer
npm ci

cd main
npm ci
```

On Linux, start the renderer and Electron together from the repository root:

```shell
node scripts/dev-poe2.mjs
```

The launcher waits for Vite at `http://127.0.0.1:5173` before starting Electron
and stops both processes when interrupted. **Path of Exile 2** is the default.
Selecting a game in General settings updates the matching default window title
unless a custom title is configured. Restart the launcher after changing the
title so the overlay attaches to the correct game window. DevTools remain
closed by default and can be opened from the Electron window menu.

PoE 2 item searches use the official Path of Exile Trade API (`trade2`).
Currency and unique items use the same search UI and listing results as other
items; unique searches include the item name and base type.

Run renderer tests with `cd renderer && npm test`.

To run each process separately, use two terminals:

```shell
cd renderer && npm run dev -- --host 127.0.0.1 --strictPort

# In a second shell
cd main && npm run dev
```

# How to build

```shell
cd renderer
npm ci
npm run build

cd ../main
npm ci
npm run build
# We want to sign with a distribution certificate to ensure other users can
# install without errors
CSC_NAME="Certificate name in Keychain" npm run package
```
