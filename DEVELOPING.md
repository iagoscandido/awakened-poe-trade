# How this works

There are 2 main parts of the app:

1. renderer: this is the HTML/Javascript-based UI rendered within the Electron container. This runs Vue.js, a React-like Javascript framework for rendering front-end.
2. main: includes the main app (written in Electron). Handles keyboard shortcuts, brings up the UI and overlays.

Note that these 2 both depend on each other, and one cannot run without the other.

# How to develop

The most up-to-date instructions can always be derived from CI:

[.github/workflows/main.yml](https://github.com/SnosMe/awakened-poe-trade/blob/master/.github/workflows/main.yml)

Here's what that looks like as of 2026-08-01.

```shell
cd renderer
npm ci
npm run dev

# In a second shell
cd main
npm ci
npm run dev
```

# How to test

```shell
cd renderer
npm test
# Or in watch mode during development:
npm run test:watch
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

# CI, Pull Requests & Releases

For the complete step-by-step operational guide (branches, PRs, manual packaging and Release Please cuts), see [WORKFLOW_GUIDE.md](WORKFLOW_GUIDE.md).

- Never push directly to `master`. Open a Pull Request from a focused branch and merge using **Rebase and merge** (linear history).
- Required PR checks (`.github/workflows/main.yml`):
  - `renderer`: `npm run lint`, `npm run build`, `npm test` (Vitest) and `python3 -I map/_tools/links.py map`.
  - `main-check`: `npm run build` in `main/`.
- Releases are cut manually on demand:
  1. Run **Actions > Release Please > Run workflow** (`.github/workflows/release-please.yml`) to open/update the release PR.
  2. Merge the release PR into `master`.
  3. Run **Actions > Release Please > Run workflow** once more (or let the release creation step complete) so `release-please` creates the draft GitHub Release and calls `.github/workflows/main.yml` via `workflow_call` to package Windows/Linux installers and attach them to the draft release.
