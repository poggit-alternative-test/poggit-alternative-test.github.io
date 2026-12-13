# Axolotl Plugin Registry — site

The website for the Axolotl PocketMine-MP plugin registry: a read-only viewer where people browse
plugins and download them from each plugin's own GitHub release. There is no backend and no login.

The data lives in a separate repo, [`plugin-registry`](https://github.com/poggit-alternative-test/plugin-registry),
where plugins are submitted by pull request, reviewed by a maintainer, and written to `data/index.json`.
This site only reads that file.

## Development

```bash
npm install
npm run dev        # http://localhost:5173, real registry data
npm run dev:mock   # same, but with ~30 fictional sample plugins (see below)
npm run typecheck  # tsc --noEmit
npm run build      # production build into dist/
```

`npm run dev:mock` is for reviewing the UI while the real registry holds only a few plugins. It shows
pagination, featured plugins, forks, unverified and unavailable plugins, and a sample README, without
touching GitHub. A banner at the top of every page says the data is fake. The sample data lives in
`src/dev/` and is switched on by a build-time constant (`__USE_MOCK__`, set in `vite.config.ts` only while
serving in `mock` mode), so it is never part of a production build.

After changing `tailwind.config.js`, stop and restart `npm run dev`. A running dev server keeps the old
Tailwind config in memory and fails with "The `bg-background` class does not exist".

## How it works

- **Registry data:** `src/hooks/useRegistry.ts` fetches `data/index.json` from the registry repo once per
  visit (URLs are built from `REGISTRY_REPO` in `src/lib/constants.ts`). Download counts and stars are
  stored in that file and refreshed by the registry's scheduled workflow; the site never calls the GitHub
  API for them.
- **READMEs:** fetched straight from `raw.githubusercontent.com` and rendered with `react-markdown`.
  Raw HTML goes through `rehype-raw`, then `rehype-slug`, then `rehype-sanitize` (in that order, the
  sanitizer must come last). See `src/lib/readme.ts` and `src/components/ReadmeView.tsx`.
- **Links from registry data** (download, repository) are only used when they are `https` URLs.

## Structure

```
src/
  pages/        Home, plugin list (/plugins), plugin detail (/plugins/:owner%2Frepo), About, 404
  components/   PluginRow, PluginIcon, ReadmeView, Pagination, layout/ (Header, Footer), ui/ (Button, Badge, Card, Input, Select, Spinner)
  hooks/        useRegistry, useReadme, usePageTitle
  lib/          constants, format helpers, readme helpers, icon resolver
  contexts/     ThemeContext (light / dark / system)
```

## Design

Tailwind CSS with design tokens defined as CSS variables in `src/index.css` (Catppuccin Latte for light,
Mocha for dark, brand blue for the main action) and mapped to utility names in `tailwind.config.js`.
Text colours are checked for WCAG AA contrast in both themes. Font: Inter Variable, self-hosted via
`@fontsource-variable/inter`. The site loads no third-party scripts or stylesheets.

The home page has a decorative wallpaper (`.hero-wallpaper` in `src/index.css` plus the canvas in
`src/components/HeroArt.tsx`): small coloured dots drift slowly and link up with a thin line when they come
close, like a network of plugins. It is always on while the hero is visible. It is hidden from assistive tech,
keeps dots and lines away from the text, runs at 30 fps and costs about a millisecond or less per frame, and stops drawing while scrolled
out of view, in a background tab, or on a device too slow to keep up (it then keeps a still picture).

## Deployment

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy-pages.yml`). The build
also writes `404.html` as a copy of `index.html` so deep links work on GitHub Pages.
