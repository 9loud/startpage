# startpage

A quiet browser start page in the "Pixel" visual language: OKLCH tonal
palettes, M3 Expressive shapes and springs, no shadows, a big clock, a flat
bookmark agenda, an activity heatmap, and a wall for your artwork. Everything
lives in the browser — no account, no backend.

Live at **https://9loud.github.io/startpage/**

## Features

- **One-seed tones** — six OKLCH seeds (Amber, Rose, Violet, Ocean, Moss,
  Ember), each expanded into a full light/dark role set. The picker previews
  live and the saved choice is applied before first paint.
- **Ready-made themes** — the previous 40 curated palettes, regenerated for
  both light and dark modes and tucked into an expandable drawer so they do not
  crowd the tone picker.
- **Search bar** — URL detection (`example.com`, `localhost:3000`) plus inline
  suggestions from your bookmarks and open history. Keyboard-first: `↑`/`↓`,
  `Enter`, `Esc`.
- **Clock and date** — the time is the page headline, with a seal-shaped date
  badge and a localized greeting. Seconds are optional.
- **Bookmarks** — a flat, scrollable agenda instead of pages. One-tap stars,
  `All` / `Starred` / per-category filter chips, and an optional URL line.
- **Quick add** — the extended FAB opens a morphing sheet with URL, name and
  category, and rejects duplicates.
- **Activity** — opens are recorded locally (`startpage.history.v1`) and shown
  as a 26-week heatmap. Click a day to see what you opened; recent links and a
  starred (or most-visited) shelf update as you browse.
- **Artwork** — the cat GIF, a URL, an upload (stored in IndexedDB, 24 MB cap),
  or one of three built-in SVG wallpapers.
- **Full-screen settings** - links, appearance, data and about. The draft is edited
  locally: tone, mode and language preview live, and nothing is committed until
  you press **Save**. Closing with unsaved changes asks first.
- **Language** — English and Russian interface, dates and plural forms.
- **Data** — export/import the bookmark set as JSON, reset to defaults, or
  clear the open history without touching bookmarks.
- **Shortcuts** — `Ctrl`/`Cmd` + `K` or `/` focuses search, `Ctrl`/`Cmd` + `,`
  opens settings, `T` toggles light/dark, `Esc` backs out of sheets.

## The Pixel system

The page is plain HTML, CSS and ES modules. Material Web and Lit are gone; the
components are rebuilt from the same tonal roles so the whole surface can morph
with one palette.

- `js/tone-core.js` — the tone table (hue, chroma budget, lightness per role)
  shared by the runtime and the build.
- `css/tones.css` — the six tone palettes × two modes, generated from
  `tone-core.js`.
- `css/themes.css` — the 40 ready-made palettes × two modes, generated from
  `js/themes.js` with `@material/material-color-utilities`.
- `css/pixel.css` — the complete design system: roles, shapes, type, cards,
  search, heatmap, settings, sheets, snackbar, responsive rules and reduced
  motion.
- `assets/fonts/` — self-hosted Roboto Flex (latin, latin-ext, cyrillic and
  cyrillic-ext variable subsets), so there is no font CDN and no flash.
- Icons are inline SVG from `js/icons.js`; no icon font is loaded.

Everything is static and committed, including the generated CSS, so GitHub
Pages needs no build step.

## Development

Requires Node.js 18+.

```sh
cd tools
npm install
node build.mjs     # regenerates css/tones.css and css/themes.css
node serve.mjs     # http://localhost:8080/
```

`build.mjs` is only needed when you change the tone table, the seed list or the
ready-made themes. Application CSS and JS are plain static files — edit and
refresh.

### Visual regression pass

```sh
cd tools
npm install
node qa.mjs
```

The script drives Microsoft Edge through `playwright-core` (the executable
path is at the top of `qa.mjs`). It checks rendering, search, quick add,
starring, history, the heatmap, settings, tone/theme previews, language
switching, persistence, import/export, the about terminal and the mobile
layout, then writes
screenshots to your temp folder. Change `EDGE` if Edge is installed elsewhere.

## Customizing

- **Tones** — edit `TONES` / role tables in `js/tone-core.js`, then
  `node build.mjs`.
- **Ready-made themes** — add a six-colour entry to `js/themes.js` and rebuild;
  the picker and `css/themes.css` update together.
- **Default bookmarks, search engines and wallpapers** — `js/defaults.js`.
- **Layout and component styling** — `css/pixel.css`.
- **Icons** — add a 24 × 24 path to `js/icons.js`.
- **UI strings** — `js/i18n.js` (English and Russian dictionaries).

## Data and storage

State is stored in `localStorage` under `startpage.data.v3`. On first run the
previous `startpage.data.v2` object, and the older array-shaped
`bookmarksData` key, are migrated automatically; bookmarks and stars are kept.
Use **Settings → Data → Export JSON** to back up or move the bookmark set;
import accepts either the exported object or a bare array of categories.

Open history is stored separately under `startpage.history.v1` so it can be
cleared without touching bookmarks. Uploaded artwork lives in IndexedDB
(`startpage.media` → `assets` → `hero`) because images and GIFs are larger than
`localStorage` allows. Uploads apply immediately, are limited to 24 MB, and
never leave the browser; JSON exports intentionally omit them. Linked images
are stored as a URL in `settings.hero` and are fetched by the browser on load.

## Project layout

```
index.html          page shell, settings overlay, modal and snackbar
css/                fonts, generated tones and themes, Pixel design system
js/                 bootstrap, tones, store/migration, bookmarks, search,
                    history, artwork, settings, i18n, icons, shapes
assets/fonts/       self-hosted Roboto Flex subsets
assets/wallpapers/  three built-in SVG wallpapers
tools/              palette generator, dev server, QA script
```

## Credits

- Original start page and bookmark set: [NajmosSalahin](https://github.com/NajmosSalahin/startpage)
- "Pixel" dashboard language and reference: the user's Obsidian dashboard
- Ready-made palette source: [Zenith Tracker](https://github.com/NajmosSalahin/Zenith_Tracker), MIT
- Palette generation: [Material Color Utilities](https://github.com/material-foundation/material-color-utilities), Apache-2.0
- Cat GIF: [@avogado6](https://twitter.com/avogado6/status/1165595520967954432)
- MIT licensed — see [LICENSE](LICENSE).
