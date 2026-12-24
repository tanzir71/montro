# Changes

## 0.2.3

- Evened out the `tree` and `bush` pieces, so their two sides match more closely.
- 0.2.2 was released on GitHub only. On npm, this version also brings its changes.

## 0.2.2

- Redrew the `tree`, `bush` and `campfire` pieces. The first two have layered leaves instead of shiny balls, the fire has flat stones, logs and flames.

## 0.2.1

- Fixed details that were filled in on 40 solid icons, such as the panes of `grid-2x2-check`, the parcel tape of `courier` and the line on `iv-bag`. It affects 25 icons in rounded corners and 38 in standard corners. Sharp corners and the other styles are unchanged.

## 0.2.0

- **Diagrams.** 60 drawings of AI workflows in `@tanziro/montro/diagrams`: how work flows, what the model knows, how agents act, how models are made and run, how you stay in control, and moments such as an empty screen. Duotone and line, in three corner shapes, with an `accent` colour.
- **Pieces.** 179 coloured 3D objects seen from above in `@tanziro/montro/pieces`, for canvases, floor plans and live maps. `color` changes a piece, `heading` turns it, `quiet` draws it in soft greys so the pieces that need attention stand out, and `shadow` can be turned off.
- `@tanziro/montro/map` has `addPieces` for MapLibre and Mapbox, and `toImageData` for canvas libraries.
- 25 new icons, so every vehicle has a side view for lists: `minibus`, `kick-scooter`, `delivery-bike`, `pickup`, `semi-truck`, `tanker`, `dump-truck`, `tow-truck`, `garbage-truck`, `street-sweeper`, `ferry`, `speedboat`, `fishing-boat`, `river-boat`, `light-aircraft`, `harvester`, `road-roller`, `concrete-mixer`, `warehouse-robot`, `delivery-robot`, `bus-stop`, `courier`, `security-guard`, `valve` and `sensor`.
- The command finds and prints both sets: `montro find approval --diagrams`, `montro svg piece:agent`.
- The registry has them too, as `diagram-rag` and `piece-agent`.

## 0.1.2

- Fixed stray spikes in bulk or solid on `saree`, `sandwich`, `number-2_bn` and `circle-number-3` in Arabic, Farsi and Urdu. The same fix changes the outlines of 88 other icons slightly, in bulk and solid only.
- A [Figma file](https://www.figma.com/community/file/1717613519119329109) with every icon as a component, in five styles and rounded corners.

## 0.1.1

- On npm as `@tanziro/montro`. Imports start with that name now, for example `@tanziro/montro/line`. The command is still `montro`.
- The licence file is plain MIT. The note about logos is in LOGOS.md.

## 0.1.0

First public version.

- 8,523 icons in 15 styles: line, duotone, two tone, bulk and solid, in rounded, standard and sharp corners
- 236 AI icons drawn for their idea, with no robot faces or microchips
- 713 official tech logos in their own import
- React, Vue, Svelte, web component and plain SVG
- A command that moves a project over from Lucide, Phosphor, Remix Icon, Hugeicons or Tabler
- Right-to-left support, and a preview set for Arabic, Bangla, Chinese, Farsi, Hindi, Bahasa, Japanese, Korean, Nepali, Thai, Turkish and Urdu

Names can still change before 1.0.
