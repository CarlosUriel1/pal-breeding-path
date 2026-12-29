# Palworld Breeding Path

[Español](README.md) · **English**

Copyright (C) 2026 CarlosUriel1. Released under the GPL-3.0 license; see [`LICENSE`](LICENSE).

A Palworld breeding planner that works with **the Pals you actually own**: import your game save,
choose the target species and up to four passives, and get a short breeding path made of pairs with
compatible sexes. Everything runs in the browser; there is no server, account, or telemetry.

Breeding data matches **Palworld 1.1**, including the recipes for the Tower Boss Pals.

It is inspired by [PalBreed · Breeding Path](https://palbreed.com/breeding-path), but it is not a
fork: PalBreed does not publish its code. The interface, the planners, and the save import are an
independent implementation in Vite + React that works on any device with a modern browser, including
the iPad, where the original tool was not usable.

## Features

- **Save import**: reads `Level.sav` and the world files directly in the browser (Web Worker) and
  extracts species, sex, level, nickname, location, passives, and IVs.
- **Planner for individual Pals**: starts from your own Pals, requires male and female pairs, and
  carries the chosen passives through the intermediate generations.
- **Breeding path and tree**: every step as `father + mother → child`, with the states `OWNED`,
  `BREED FIRST`, and `TARGET`, and the same information in a tree you can move and zoom.
- **Manual mode**: plans from the species you own without importing a save.
- **Bilingual passives**: a catalog of 125 passives in English, Spanish, and Mexican Spanish, with
  search in both languages and custom translations through JSON.
- **Saved paths**: keeps setups so you can reuse them with the same collection.
- **Interface in Spanish and English**, light and dark modes, a built-in guide, and a side panel that
  collapses on small screens.
- **Full privacy**: nothing leaves your device. See [Privacy](#privacy).

## Screenshots

The screenshots use a sample collection.

| Main screen (desktop) | Import save |
| --- | --- |
| ![Main screen with the Grizzbolt breeding tree and the imported collection](docs/img/en/imagen1.png) | ![Import save panel with its three-step guide](docs/img/en/imagen2.png) |

| Breeding path | Breeding tree on an iPad (light mode) |
| --- | --- |
| ![Grizzbolt breeding path in three steps](docs/img/en/imagen3.png) | ![Breeding tree on an iPad in portrait with light mode](docs/img/en/imagen4.png) |

The [usage and formats guide](docs/USAGE-AND-FORMATS.md) covers the whole flow, from the save to the
breeding tree, and the supported JSON formats.

## Supported devices

The app adapts to any screen size: desktop, laptop, tablet, and phone. On small screens the setup
panel collapses into a menu, the controls are touch-friendly, and the breeding tree supports dragging
and pinch-to-zoom (Pointer Events).

| Device | Import the `SaveGames` folder | Import a single `Level.sav` | Planner and tree |
| --- | --- | --- | --- |
| Windows, macOS, Linux (Chrome, Edge, Firefox, Safari) | Yes | Yes | Yes |
| iPad / iPadOS (Safari, Chrome) | No: iPadOS does not allow choosing folders | Yes, from the Files app | Yes, with touch gestures |
| iPhone and Android | No | Yes | Yes |

On iPads and phones, first copy your `Level.sav` to iCloud Drive, Files, or Google Drive, and then use
the **Choose Level.sav** button. All parsing happens in the browser on that device.

## Requirements

- [Node.js](https://nodejs.org/) 20 LTS or later.
- A modern browser with Web Workers, WebAssembly, and IndexedDB.
- To import PC saves: Palworld installed, with its saves in `%LOCALAPPDATA%\Pal\Saved\SaveGames`.

## Install and run

### Windows

Double-click `start-local.cmd`. The script installs the dependencies if needed and starts the app.
Then open <http://127.0.0.1:5199>; it only listens on your own computer.

### Any system

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5199>.

### Use it from an iPad or another device

The app does not need a backend. Build the static version and serve it with any HTTP server on your
network or on static hosting (GitHub Pages, Netlify, Vercel, and so on):

```bash
npm run build
npm run preview
```

`npm run preview` serves the `dist/` folder on your computer; to open it to your network, use
`npm run preview -- --host` and visit your computer's IP address from the iPad.

## Load your Pals from the game

1. Open **Import save → Choose SaveGames folder**.
2. Select `%LOCALAPPDATA%\Pal\Saved\SaveGames`.
3. Choose the world; the app combines `Level.sav`, `LevelMeta.sav`, `WorldOption.sav`, and
   `Players/*.sav`.
4. Select one or more players. Pals without an owner in Dimensional Pal Storage (`_dps.sav` files) are
   included automatically.
5. You can also use **Choose Level.sav** to load only that file, without separating players.

HP, Attack, and Defense IVs are shown for information and only break ties between equivalent Pals:
they cannot be requested as a goal.

Supported formats: `PlM1` (Oodle/Kraken, the current Palworld format), `PlZ1`, `PlZ2`, and already
decompressed GVAS. Xbox `CNK` containers are not supported yet. The picker skips `backup` folders and
limits each file to 512 MiB.

## How to use it

1. **Import save** loads the collection and shows every Pal with its sex and passives.
2. **Choose target** lets you search for the final species.
3. **Desired passives** lets you choose up to four of the passives your Pals have. Search recognizes
   both English and Spanish names.
4. **Breeding Path** shows every step as `father + mother → child`, with the states `OWNED`,
   `BREED FIRST`, and `TARGET`.
5. **Breeding Tree** shows the same steps as a hierarchy.
6. **Saved paths** keeps the setups you want to reuse in the browser. A path created from a save can
   only be opened with the same collection loaded, because it is recalculated.

The **Guide** button explains each section in Spanish and English. The theme button switches between
light and dark modes and remembers your choice.

### Bilingual passives and custom file

The app includes 125 passives with their official names in English, Spanish, and Mexican Spanish.
Under **Desired passives → Add JSON translations** you can load your own names or descriptions.
[`examples/passives.custom.example.json`](examples/passives.custom.example.json) shows the format. The
internal identifier must match the one in the save; the texts are up to you.

### What the result guarantees

The species and the sex compatibility of the path are certain. Passive inheritance and the sex of each
egg are down to chance: the number shown counts the successful steps in the plan, not the eggs. You
may need to repeat a step until you get the right child. Extra passives are marked as competing to
help you choose the cleanest Pals.

**Select manually** is still available if you do not want to import a save. It plans by species and
ignores the sex and passives of each Pal.

## Privacy

- `.sav` files are read in a Web Worker inside your browser. They are never uploaded: there is no
  backend, telemetry, advertising, or external web resource.
- The processed collection is stored in IndexedDB, and the original `.sav` files are not kept. The
  **Remove** button deletes the collection; it never touches the game files.
- The language, theme, target, passives, and saved paths are kept in `localStorage`.
- The app never writes to the Palworld saves folder.

More details in [Privacy and storage](docs/USAGE-AND-FORMATS.md#privacy-and-storage).

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server at `127.0.0.1:5199` with hot reload. |
| `npm run build` | Builds the static version into `dist/`. |
| `npm run preview` | Serves `dist/` to test the build. |
| `node tools/update-breeding-data.mjs <db.json> <breeding.json>` | Updates the breeding data from a local copy of PalCalc and checks it against the game's table. |
| `node tools/build-passive-catalog.mjs <db.json>` | Rebuilds the passive catalog from a local copy of PalCalc. |
| `node tools/refresh-data.mjs` | Extracts data and icons from PalBreed again. The other scripts must be run afterwards; read the [guide](docs/USAGE-AND-FORMATS.md#update-the-game-data) first. |
| `node tools/optimize-icons.mjs` | Converts new PNG icons to WebP (Node.js 22 or later). |

### Structure

| Path | What it is |
| --- | --- |
| `src/engine/breedingRules.js` | Breeding rules: special combos, same species, and the rank formula `(a+b+1)>>1`. |
| `src/engine/breeding.js` | Applies the rules to the app data; shortest path and tree for manual mode. |
| `src/engine/collectionPlanner.js` | Planner by individual Pal, sex, and set of passives; runs in a Web Worker. |
| `src/import/` | Decompression, GVAS reader, Web Worker, world picker, and local storage of the collection. |
| `src/vendor/ooz.js` | Kraken/Oodle decompressor for current saves. |
| `src/data/pals.json` | Breeding data for the 301 Pals (rank, priority, elements, and special combos). |
| `src/data/passives_i18n.json` | Bilingual passive catalog generated from PalCalc. |
| `public/pals/*.webp` | Pal icons. |
| `src/components/` | Importer, Pal list, pickers, guide, path, tree, and saved paths. |
| `src/i18n.js` | Guide texts, notices, and errors in Spanish and English. |
| `src/theme-light.css` | Light mode; `src/styles.css` contains the dark mode, which is the base. |
| `docs/` | Usage, privacy, and JSON format guide, in Spanish and English. |
| `examples/` | Sample files that users can prepare. |

Code comments and script messages are in Spanish.

### Breeding accuracy

`tools/update-breeding-data.mjs` compares the engine with the breeding table that PalCalc extracts from
the game files. With the Palworld 1.1 data (PalCalc v29), all 45,452 crosses match. The script writes
nothing if any difference remains.

## Known limits

- Xbox `CNK` containers cannot be imported yet.
- iPadOS, iOS, and Android do not allow choosing the whole `SaveGames` folder; use `Level.sav`.
- When the whole folder is loaded, base Pals without a verifiable owner are left out. Pals without an
  owner in Dimensional Pal Storage are included only once.
- The result does not guarantee that a given egg inherits the passives.
- IVs cannot be requested as a goal.
- The data must be updated whenever Pocketpair changes species, breeding, or passives.

## Contributing

Issues and pull requests are welcome, in Spanish or English. Only the repository owner reviews and
merges changes into `main` (see `.github/CODEOWNERS`). By sending a pull request you agree that your
contribution is distributed under GPL-3.0. Do not include `.sav` files or data from your game in
issues or pull requests.

## License and credits

The code of this app is distributed under **GPL-3.0** ([`LICENSE`](LICENSE)). Third-party components
and their licenses are listed in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md):

- The GVAS reader was adapted from
  [JohnnyDalvi/Palworld_Smart_Breeder](https://github.com/JohnnyDalvi/Palworld_Smart_Breeder), itself
  based on `palworld-save-tools` (GPL-3.0).
- Current saves are decompressed with [ooz](https://github.com/powzix/ooz) (GPL-3.0 or later).
- Passive names and descriptions and the Palworld 1.1 recipes come from
  [PalCalc](https://github.com/tylercamp/palcalc) (MIT).
- The breeding engine is an independent reimplementation of the behavior observed on
  [PalBreed](https://palbreed.com/breeding-path). The initial data in `src/data/pals.json` and the
  icons in `public/pals/` were obtained from that site, which does not publish a license; they are
  game data and artwork, not PalBreed code. If you hold rights over those materials and want them
  removed or credited differently, please open an issue.

Palworld and its names, data, and images belong to Pocketpair, Inc. This is an unofficial, non-profit
fan utility, not affiliated with Pocketpair or PalBreed.
