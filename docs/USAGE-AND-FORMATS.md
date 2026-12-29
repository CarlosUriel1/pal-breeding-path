# Usage and formats guide

[Español](GUIA-USO-Y-FORMATO.md) · **English**

This guide explains how to install and use **Palworld Breeding Path** on your computer, what it reads
from the save, and the internal JSON formats it uses. The app is an independent reconstruction inspired
by the PalBreed flow; it does not need an account or a data server.

## Contents

- [Local installation](#local-installation)
- [Full walkthrough](#full-walkthrough)
- [Privacy and storage](#privacy-and-storage)
- [Save formats and limits](#save-formats-and-limits)
- [JSON schema of a collection](#json-schema-of-a-collection)
- [JSON schema for bilingual passives](#json-schema-for-bilingual-passives)
- [Project structure](#project-structure)
- [Commands](#commands)
- [Update the game data](#update-the-game-data)

## Local installation

### Requirements

- Windows 10 or 11.
- Node.js 20 LTS or later, with `npm` included.
- A recent version of Chrome or Edge. The folder picker and `PlZ` decompression depend on modern browser
  features.
- A local copy of this project.

The [README](../README.en.md#supported-devices) lists what works on other systems, tablets, and phones.

### Quick start on Windows

1. Open the project folder.
2. Double-click `start-local.cmd`.
3. The first run installs the dependencies with `npm install`.
4. Open <http://127.0.0.1:5199> in your browser.

The development server only listens on `127.0.0.1`. Keep the terminal window open while you use the app.
To stop it, press `Ctrl+C`.

### Start from PowerShell

```powershell
cd C:\path\to\pal-breeding-path
npm ci
npm run dev
```

`npm ci` installs exactly the versions recorded in `package-lock.json`. If you are developing and want to
update that file, use `npm install`.

## Full walkthrough

The work is divided into seven steps:

```mermaid
flowchart LR
    A["1. Save"] --> B["2. World"]
    B --> C["3. Players"]
    C --> D["4. Collection"]
    D --> E["5. Target Pal"]
    E --> F["6. Passives"]
    F --> G["7. Tree or path"]
```

### 1. Load the save

Press the **Choose source** card, open the **Import save** tab, and use one of these options:

- **Choose SaveGames folder**: select the whole `%LOCALAPPDATA%\Pal\Saved\SaveGames` folder. This is the
  recommended option because it finds every world without opening each subfolder.
- **Choose Level.sav**: opens a `Level.sav` file directly. It is useful for a backup copy or a save
  outside the usual location.

In the Windows picker you can paste the path above into the address bar, press `Enter`, and confirm
**SaveGames**. Folders named `backup` are skipped to avoid duplicates.

While reading, you will see notices such as **Reading the world files…**, **Decompressing the world…**, and
**Reading the world data…**. Do not close the tab until it finishes.

### 2. Choose the world

If the folder contains more than one `Level.sav`, a table of worlds is shown, sorted by the most recent
modification date. Select the world you play in and press **Choose players**.

Each row brings together the files that belong to the same world folder:

- `Level.sav` provides the characters, Pals, groups, and containers of the world;
- `LevelMeta.sav` provides `WorldName`, `HostPlayerName`, `HostPlayerLevel`, `InGameDay`, and the
  timestamp;
- `WorldOption.sav` provides `OptionWorldData.Settings.bIsMultiplay`, which tells whether it is
  multiplayer;
- `Players/<PlayerUId>.sav` provides the identifiers of the player and their containers;
- `Players/<PlayerUId>_dps.sav` provides their Dimensional Pal Storage.

This lets the table show the name and date of the world, the in-game day, the host, the host's level, and
whether it is multiplayer. If an auxiliary file is missing, the world stays on the list and the value that
could not be read appears as `—`.

### 3. Choose players

In a multiplayer world, select one or more players. Each row shows their name, level, and how many Pals
belong to them. **Select all** marks the whole list and **Clear** removes the selection. The final button
shows how many Pals will be imported.

Pals are matched to players like this:

1. `PlayerUId` identifies the player.
2. `PalStorageContainerId` identifies their Palbox.
3. `OtomoCharacterContainerId` identifies their party.
4. Those values are matched against `SlotId.ContainerId` and `OwnerPlayerUId` of each Pal in `Level.sav`.
5. Only Pals that belong to the selected players are kept.

`Players/<PlayerUId>_dps.sav` files are detected by their `_dps.sav` suffix and loaded automatically. Pals
without an owner in Dimensional Pal Storage are added only once, as long as at least one player is
imported. A Pal in a base or another container is included when it keeps the `OwnerPlayerUId` of a selected
player. Base Pals without a verifiable owner are left out so they are not assigned to the wrong player.

If there are no profiles to separate but there is host data, the screen offers **Full collection** as the
only choice.

### 4. Review the imported collection

When reading finishes, the source card shows how many Pals were imported. The collection panel shows:

- species and nickname;
- level;
- sex (`♂`, `♀`, or unknown);
- location: Palbox, Party, Dimensional Pal Storage, Base or other, or unknown;
- passives;
- HP, Attack, and Defense IVs;
- favorite and alpha, when the save says so.

The search box accepts a name, nickname, Paldeck number, passive, or sex, in English and Spanish. The header
sums up Pals, distinct species, sexes, and distinct passives. If the save contains a species that is not in
`src/data/pals.json` yet, the app skips it and shows a notice.

The available buttons are:

- **Update folder**: reads `SaveGames` again to replace the active collection.
- **Another Level.sav**: imports a specific file.
- **Remove**: deletes the collection from the browser. It does not touch the original save.

### 5. Select the target Pal

Press the **Choose target** card. You can browse the full list of species that can be bred or search by name.
When you select a species, the planner starts working with the Pals in your collection.

The target is the **final species**, not a specific Pal. If you already own a Pal of that species with every
requested passive, the result says so and needs zero breeding steps.

Panthalus, Astralym, Golden Chikipi, and Flower Gumoss are not listed as targets because no pair produces
them, although they can be parents.

### 6. Select passives

Press **Add passives** to open the picker. The list only contains passives found on some Pal in the active
collection.

1. Search by English or Spanish name.
2. Select up to four passives.
3. Use **Clear** if you want to start over.
4. Confirm with **Done**.

The `0/4` counter shows how many passives you chose. Colors help you recognize the rank of each one, but the
calculation uses its internal identifier.

Inheritance is down to chance. The path assumes that you use Special Cake and repeat each step until you get
a child of the required sex that keeps the marked passives. Unwanted passives are shown as competing when
they can be inherited instead of the ones you want.

### 7. Read the path or the tree

The **Breeding Path** view shows each step as:

```text
father + mother → child
```

The **Breeding Tree** view places the target at the top and its parents below, joined by lines. The labels
mean:

- **OWNED**: a specific Pal that is already in the save.
- **BREED FIRST**: an intermediate Pal you must get before moving on.
- **TARGET**: the final Pal you asked for.

The tree is interactive: drag any empty area to move it, use the mouse wheel or the `−` and `+` buttons to
zoom, and press **Center** to fit the whole tree in the available space. On touch screens you can pinch to
zoom. With the keyboard, the arrow keys move the tree, `+`/`-` change the zoom, and `0` centers it again.

The sex symbol is part of the instruction: a Pal of the right species but the opposite sex does not replace
the one shown. The passives on each card are the ones that branch has to carry.

**Save path** keeps the setup in the browser. A path created from a save can only be opened if it matches the
active collection; the plan is recalculated, and no copy of the original file is stored.

## Privacy and storage

The world is read in a Web Worker in your browser. Normal use does not upload `Level.sav`, `LevelMeta.sav`,
`WorldOption.sav`, the `Players/` files, or the resulting collection; it does not send data to an API or ask
you to sign in either.

The app stores in your browser:

- the processed active collection, in IndexedDB, database `pal-breeding-path`, store `collections`;
- the language, theme, mode, target, chosen passives, species for manual mode, custom translations, and saved
  paths, in `localStorage`;
- no bytes from the original `.sav` files once parsing is complete.

Keep in mind that:

- `npm install` and `npm ci` do connect to the npm registry to download dependencies. This happens during
  installation, not when a save is parsed.
- The maintenance script `tools/refresh-data.mjs` does connect to `palbreed.com`.
- Clearing the site data in the browser deletes the collection and the saved paths.
- **Remove** deletes the collection from IndexedDB, but it never modifies or deletes Palworld files.
- If you share a JSON file or a screenshot, first check nicknames, file paths, and any other data that could
  identify your game.

## Save formats and limits

### Formats

| Format | Status | Notes |
| --- | --- | --- |
| `PlM1` | Supported | Current Oodle/Kraken container; decompressed on your computer with `ooz-wasm`. |
| `PlZ1` | Supported | One `deflate` layer; requires `DecompressionStream`. |
| `PlZ2` | Supported | Two `deflate` layers; requires `DecompressionStream`. |
| `GVAS` | Supported | Already decompressed save that contains `worldSaveData`. |
| `CNK` | Not supported | Container used by some Xbox saves. |

The file picker accepts `.sav`, but the content must be a valid `Level.sav`. A single `Players/<id>.sav` does
not contain the world structure that option expects. To get worlds, players, and Dimensional Pal Storage you
must select the whole **SaveGames** folder and keep the original names.

### Safety and time limits

- Maximum size of each file read: **512 MiB**.
- Maximum declared decompressed size: **1 GiB**.
- Maximum parsing time: **120 seconds**.
- `backup` folders are ignored when looking for worlds.
- Only `Players/<32 hexadecimal characters>.sav` profiles and
  `Players/<32 hexadecimal characters>_dps.sav` storages are recognized.
- If you load `Level.sav` directly, a global collection is created without `world`, `players`,
  `selectedPlayerIds`, `sharedPalCount`, or the Pals stored in `_dps.sav` files.
- When the folder is loaded, Pals in bases or other containers without an `OwnerPlayerUId` are left out. Those
  with a selected owner are kept.
- An incomplete save, an unknown header, or a lack of memory stops the import without replacing the previous
  collection.

### Calculation limits

- Imported breeding steps require known, compatible sexes (`M` + `F`).
- You can request up to four passives, and all of them must exist in the collection.
- The species and the compatibility of the plan are certain; the sex of each egg and passive inheritance are
  down to chance.
- IVs are a secondary criterion for choosing between equivalent Pals, but you cannot request minimum values or
  guarantee their inheritance.
- The search covers every combination of species, sex, and chosen passives. If no path exists, the app says so
  instead of asking you to narrow the search.
- Matching Pals to players depends on the identifiers saved by Palworld. A missing auxiliary file or an empty
  owner can lower the count, but it does not assign a Pal to someone else.
- **Select manually** only works with the species you mark. It ignores individual Pals, sex, nicknames, IVs,
  and passives.
- Format changes by Pocketpair may require an update of the reader and the data.

## JSON schema of a collection

The collection is the processed object that is stored in IndexedDB and passed to the planner. It is not a copy
of the save, and the interface has no button to import this JSON directly. The stored schema is version `2`;
the importer produces an equivalent version `1`, and `App.jsx` converts it before storing it.

Shortened example:

```json
{
  "schemaVersion": 2,
  "importedAt": 1785625200000,
  "format": "PlM1",
  "source": {
    "name": "Level.sav",
    "relativePath": "SaveGames/123456789/0123456789abcdef0123456789abcdef/Level.sav",
    "size": 73400320,
    "lastModified": 1785625100000
  },
  "world": {
    "id": "0123456789abcdef0123456789abcdef",
    "name": "Palpagos Islands",
    "timestampTicks": 639028557000000000,
    "timestamp": "2026-08-01T17:15:00.000",
    "day": 181,
    "hostPlayerName": "Player1",
    "hostPlayerLevel": 80,
    "multiplayer": true,
    "format": "PlM1",
    "relativePath": "SaveGames/123456789/0123456789abcdef0123456789abcdef/Level.sav",
    "lastModified": 1785625100000
  },
  "players": [
    {
      "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "name": "Player1",
      "level": 80,
      "palCount": 359,
      "palboxContainerId": "cccccccccccccccccccccccccccccccc",
      "partyContainerId": "dddddddddddddddddddddddddddddddd",
      "lastOnlineTicks": null,
      "platform": "Steam",
      "groupId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "isHost": true
    }
  ],
  "selectedPlayerIds": ["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"],
  "sharedPalCount": 12,
  "instances": [
    {
      "instanceId": "3f03...:17:0",
      "palId": "anubis",
      "speciesCode": "Anubis",
      "name": "Anubis",
      "nickname": "Builder",
      "gender": "M",
      "level": 55,
      "passiveIds": ["CraftSpeed_up2", "MoveSpeed_up_3"],
      "passives": ["Artisan", "Swift"],
      "location": "palbox",
      "containerId": "3f03...",
      "slotIndex": 17,
      "ownerPlayerUid": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "groupId": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "favorite": true,
      "alphaOrBoss": false,
      "ivs": {
        "hp": 91,
        "attack": 84,
        "defense": 88
      }
    }
  ],
  "speciesIds": ["anubis"],
  "warnings": {
    "skippedEmpty": 0,
    "skippedParse": 0,
    "unmatchedCodes": {},
    "unmatchedTotal": 0
  }
}
```

### Main fields

| Field | Type | Description |
| --- | --- | --- |
| `schemaVersion` | number | Version of the processed object, not of the Palworld save. |
| `importedAt` | number | Import date in Unix milliseconds. |
| `format` | string | Detected format: `PlM1`, `PlZ1`, `PlZ2`, or `GVAS`. |
| `source` | object | Minimal file details; it does not contain its bytes. |
| `world` | object | World data taken from `LevelMeta.sav`, `WorldOption.sav`, and `Level.sav`. Absent when a single file is imported. |
| `players` | array | Selected players and their known containers. |
| `selectedPlayerIds` | array | `PlayerUId` values chosen in the wizard. |
| `sharedPalCount` | number | Pals without an owner in Dimensional Pal Storage that were included automatically. |
| `instances` | array | Individual Pals the planner can use. |
| `speciesIds` | array | Identifiers of the species present, without repeats. |
| `warnings` | object | Skipped records or codes the app does not recognize. |

### `instances[]` fields

| Field | Type | Description |
| --- | --- | --- |
| `instanceId` | string | `InstanceId` (GUID) from the save; if missing, it is built as `container:slot:index` in reading order. |
| `palId` | string | Species key used by `src/data/pals.json` and the engine. |
| `speciesCode` | string | Internal Palworld code. |
| `name` | string | Species name in English. |
| `nickname` | string or `null` | Nickname of the Pal. |
| `gender` | `M`, `F`, or `""` | Sex; empty means unknown. |
| `level` | number or `null` | Level read from the save. |
| `passiveIds` | array | Internal identifiers; these are used for search and planning. |
| `passives` | array | English names obtained while reading; kept for reference. |
| `location` | string | `palbox`, `party`, `dimensional`, `base-or-other`, or `unknown`. |
| `containerId` | string or `null` | Palworld container the record came from. |
| `slotIndex` | number or `null` | Position inside the container. |
| `ownerPlayerUid` | string or `null` | `PlayerUId` of the owner; `null` if there is none. |
| `groupId` | string or `null` | Group or guild recorded by Palworld, when there is one. |
| `favorite` | boolean | Favorite mark, if any. |
| `alphaOrBoss` | boolean | Whether the code has the alpha or boss prefix. |
| `ivs` | object | `hp`, `attack`, and `defense` values; they can be `null`. |

Do not edit a collection directly in IndexedDB while the app is open. The planner and the saved paths assume
that `palId`, `gender`, `passiveIds`, and `instanceId` are consistent.

### `world` fields

| Field | Description |
| --- | --- |
| `id` | Name of the world folder, which is also its identifier. |
| `name` | `WorldName` from `LevelMeta.sav`; if missing, the folder name. |
| `timestampTicks` / `timestamp` | Original Palworld date and its local ISO version, with no time zone conversion. |
| `day` | In-game day (`InGameDay`). |
| `hostPlayerName` / `hostPlayerLevel` | Name and level of the host. |
| `multiplayer` | Value of `bIsMultiplay`. |
| `format` | Detected format of `Level.sav`. |
| `relativePath` / `lastModified` | Relative location and date of the main file. |

### `players[]` fields

| Field | Description |
| --- | --- |
| `id` | Normalized `PlayerUId`. |
| `name` / `level` | Character data found in `Level.sav`. |
| `palCount` | Pals owned by the player, not counting those without an owner in Dimensional Pal Storage. |
| `palboxContainerId` | `PalStorageContainerId` from the profile. |
| `partyContainerId` | `OtomoCharacterContainerId` from the profile. |
| `lastOnlineTicks` / `platform` | Optional data from the player file. |
| `groupId` | Group or guild identifier, when available. |
| `isHost` | Whether it matches the host of the world. |

## JSON schema for bilingual passives

The app includes `src/data/passives_i18n.json`. The passive picker can also load a custom file that replaces
texts by `id` without modifying the save or the included catalog.

Recommended format:

```json
{
  "passives": [
    {
      "id": "CraftSpeed_up2",
      "en": "Artisan",
      "es": "Maestría",
      "esMX": "Espíritu artesano",
      "descriptionEn": "Work Speed +50%",
      "descriptionEs": "Vel. de trabajo +50%",
      "descriptionEsMX": "Velocidad de trabajo +50%",
      "rank": 3
    }
  ]
}
```

### Rules

- `id` is required and must match a `passiveIds` value exactly. Changing case, underscores, or suffixes creates
  a different identifier and does not translate the existing passive.
- `en` is the English name.
- `es` is the name in Spanish from Spain.
- `esMX` is the name in Mexican Spanish. The Spanish interface uses `esMX`, then `es`, and finally `en`.
- If you only write `es` or only `esMX`, that text is used for both variants.
- `descriptionEn`, `descriptionEs`, and `descriptionEsMX` are optional.
- `rank` is a negative, zero, or positive number. It controls color and order, not the breeding result.
- Any other missing field takes the value from the included catalog when the same `id` exists.
- If an `id` is repeated within the file, only the first entry counts.
- Valid translations are merged with the previous ones and kept in `localStorage`.

A plain array or an object indexed by identifier is also accepted, but `{"passives": [...]}` is the recommended
format. There is a complete example in
[`examples/passives.custom.example.json`](../examples/passives.custom.example.json).

The included catalog adds these details about its origin:

```json
{
  "schemaVersion": 1,
  "source": "tylercamp/palcalc",
  "sourceVersion": "v29",
  "passives": []
}
```

Each included entry can also contain `randomInheritanceAllowed`. It comes from the source database, and the
planner does not use it.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/App.jsx` | Main state, stored preferences, and coordination between importer, pickers, and results. |
| `src/components/` | Interface: import, collection, target, passives, help, path, tree, and saved paths. Each component holds its own texts in both languages. |
| `src/i18n.js` | Supported languages, built-in guide texts, notices and errors, and translation helpers. |
| `src/messageCode.js` | Message codes (`save.unknownFormat\|detail`) sent by the workers and translated by the interface. |
| `src/data/pals.json` | Species, ranks, special combos, icons, and Spanish names when they differ. |
| `src/data/passives_i18n.json` | Included catalog of bilingual names and descriptions. |
| `src/data/passiveCatalog.js` | Normalization, search, custom translations, and styles by rank. |
| `src/data/passive_names.json` | English names by internal identifier; the save reader uses them to fill `passives`. |
| `src/engine/breedingRules.js` | Breeding rules without data; shared by the app and the scripts in `tools/`. |
| `src/engine/breeding.js` | Species engine, names, icons, and the path for manual mode. |
| `src/engine/collectionPlanner.js` | Search by individual Pal, sex, and set of up to four passives. |
| `src/engine/planner.worker.js` | Runs the planner without blocking the interface. |
| `src/engine/plannerClient.js` | Reuses the planner Worker and handles progress, errors, and cancellation. |
| `src/import/gvasParser.js` | Binary reader for the required `worldSaveData` properties. |
| `src/import/saveDecompress.js` | Detection and decompression of `GVAS`, `PlM`, and `PlZ`. |
| `src/import/importPalworldSave.js` | Turns the reader rows into the collection: world, players, location, owners, and Dimensional Pal Storage. |
| `src/import/save.worker.js` | Parses the save outside the main thread. |
| `src/import/workerClient.js` | Prepares the files, applies the 512 MiB and 120-second limits, and runs `save.worker.js`. |
| `src/import/findSaveCandidates.js` | Finds every `Level.sav` in the folder and groups its auxiliary files, skipping `backup`. |
| `src/import/collectionStore.js` | Stores or deletes the active collection in IndexedDB. |
| `src/vendor/` | Third-party decompressor bundled with the project. |
| `public/pals/` | Species icons in WebP. |
| `examples/` | Sample files that users can prepare. |
| `tools/` | Data maintenance scripts; they do not run during normal use. |
| `LICENSES/` | License texts of third-party components. |
| `start-local.cmd` | Simple start on Windows. |

## Commands

Run the commands from the project root.

| Command | Use |
| --- | --- |
| `npm ci` | Installs exactly the dependencies in `package-lock.json`. |
| `npm install` | Installs dependencies and may update `package-lock.json`. |
| `npm run dev` | Starts Vite at `http://127.0.0.1:5199`. |
| `npm run build` | Creates the production version in `dist/`. |
| `npm run preview` | Serves the version already built on your computer. |
| `npm audit` | Checks for known vulnerabilities in the dependencies. |

The project does not define `test` or `lint` scripts. The minimum check before submitting changes is to run
`npm run build` and review the import in Chrome or Edge.

## Update the game data

When Palworld changes species, breeding, or passives:

1. Download `db.json` and `breeding.json` from PalCalc's
   [`PalCalc.Model`](https://github.com/tylercamp/palcalc/tree/main/PalCalc.Model) folder, which extracts them
   from the game files. Keep them outside the repository.
2. Update the breeding data. The script corrects names and ranks, adds missing Pals and new recipes, and
   compares the whole table again. It writes nothing if any difference remains.

   ```bash
   node tools/update-breeding-data.mjs <db.json> <breeding.json>
   ```

3. Rebuild the passive catalog:

   ```bash
   node tools/build-passive-catalog.mjs <db.json>
   ```

4. Run `npm run build` and review the app.

`node tools/refresh-data.mjs` extracts data and icons from PalBreed again. It downloads code from that site and
runs it isolated in Node.js, replaces `src/data/pals.json`, and can lag behind the game: in December 2026 it did
not include the Palworld 1.1 breeding data yet. Use it only to get new icons and, afterwards, run
`node tools/optimize-icons.mjs` (Node.js 22 or later, with Edge or Chrome installed) and repeat steps 2 to 4.
