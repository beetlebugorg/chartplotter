# chartplotter documentation

This folder is the source of the chartplotter documentation site. [Flight Manual](https://beetlebug.org/flight-manual/) builds it from `site.fm` at the top of the repository, and the site is at [beetlebug.org/chartplotter](https://beetlebug.org/chartplotter/).

## Build

From the top of the repository, serve the site with a build again on each change:

```sh
make docs
```

Or build it into `_site/`:

```sh
flight-manual build -strict _site
```

The pages are in `docs/`, and the order of the menu is in `site.fm`. The plugins of the site are in `fm/`: `fm/docusaurus.tcl` reads the front matter and the admonitions of the pages, and `fm/chartplotter.tcl` puts the live charts in the home page and the page of Chart 1 (`fm/style/live.js`). The live charts need the demo bundle in `static/demo/` (`make demo DEMO_OUT=docs/static/demo`) and the tiles of Chart 1 in `static/chart1/` (`make demo-chart1 DEMO_CHART1_OUT=docs/static/chart1`).

## UI screenshots

The screenshots in `static/img/ui/` are generated from the live app so they stay
in sync when the UI changes. To regenerate them, run from the repo root:

```sh
make docs-shots
```

This builds the binary, starts a throwaway server against your baked chart cache,
drives the `<chart-plotter>` UI through its public API (so each shot frames the
same view and panels every run), and writes high-resolution PNGs back into
`static/img/ui/`. It needs baked charts in the cache and a Chromium install. See
`scripts/docs-shots.mjs`.

## Deploy

Pushing to `main` builds and deploys the site through the
`.github/workflows/docs.yml` workflow. You do not need to deploy by hand.
