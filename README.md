<a href="https://tanzir71.github.io/montro/"><img src="site/static/og.png" alt="Montro: icons for what software does now" width="800"></a>

# Montro

8,548 open source icons in 15 styles, 60 diagrams for AI workflows and 179 coloured pieces seen from above. AI and tech stacks first.

[Browse the icons](https://tanzir71.github.io/montro/icons/) · [Diagrams](https://tanzir71.github.io/montro/diagrams/) · [Pieces](https://tanzir71.github.io/montro/pieces/) · [Build a stack row](https://tanzir71.github.io/montro/stacks/) · [Guide](https://tanzir71.github.io/montro/guide/) · [Figma file](https://www.figma.com/community/file/1717613519119329109)

A hat for agents, a wand for "do it for me", a crystal ball for models. No robot faces, no microchips.

## Install

```sh
npm i @tanziro/montro
```

```jsx
import { Icon, Logo } from '@tanziro/montro/react'
import { AgentIcon } from '@tanziro/montro/line'
import { ClaudeLogo } from '@tanziro/montro/logos'

<Icon icon={AgentIcon} size={24} />
<Logo logo={ClaudeLogo} tile />
```

Vue is `@tanziro/montro/vue`, Svelte is `@tanziro/montro/svelte`, plain HTML is `@tanziro/montro/element`, and `@tanziro/montro/svg` gives you a string. Only the icons you import reach your bundle, at about 330 bytes each.

## What is in it

- **AI icons, 236 of them.** From `handoff` and `tool-call` to `rerank` and `guardrails`, each drawn for its own idea.
- **Tech logos, 713 of them.** Official shapes, kept apart from the icons with their own [policy](LOGOS.md).
- **Every icon in every style.** Line, duotone, two tone, bulk and solid, in rounded, standard and sharp corners.
- **The everyday set.** 2,147 icons are drawn one by one. Another 6,401 combine them with badges, frames and letters.
- **[Daily life in Asia](ASIA.md).** Money, letters, digits and dates in twelve languages, with right-to-left support. This part is a preview until native readers have checked it.

## Diagrams

60 drawings that show how an agent, a search or a check works, in the same 1.5 px line as the icons. For docs, empty screens and onboarding.

```jsx
import { RagDiagram } from '@tanziro/montro/diagrams'

<Icon icon={RagDiagram} accent="#3b4bd8" />
```

## Pieces

179 small 3D objects in colour, seen from above: agents, desks, servers, buildings, trees, vehicles and more. Put them on an agent canvas, a floor plan or a live map. One prop changes the colour and one turns them. `quiet` draws a piece in soft greys, so the few that need attention stand out.

<a href="https://tanzir71.github.io/montro/pieces/"><img src="site/static/pieces.png" alt="An agent team on a dot canvas in soft greys. One agent and one approval that is waiting are in colour" width="800"></a>

```jsx
import { AgentPiece, CarPiece } from '@tanziro/montro/pieces'

<Icon icon={AgentPiece} size={56} />
<Icon icon={CarPiece} size={40} color="#46a66c" heading={90} />
<Icon icon={CarPiece} size={40} quiet />
```

For MapLibre and Mapbox, `addPieces` from `@tanziro/montro/map` puts them on the map as images, so one layer can hold thousands. The [guide](https://tanzir71.github.io/montro/guide/#pieces) shows how.

## Names

`context-window` is `ContextWindowIcon`. The Bangla version of `bold` is `BoldIcon_bn`. The logo `claude` is `ClaudeLogo`, the diagram `rag` is `RagDiagram` and the piece `agent` is `AgentPiece`. The name stays the same in every style, so only the import changes:

```js
import { WalletIcon } from '@tanziro/montro/line'
import { WalletIcon } from '@tanziro/montro/solid'
import { WalletIcon } from '@tanziro/montro/sharp/duotone'
```

## Switch from another set

Works with Lucide, Phosphor, Remix Icon, Hugeicons and Tabler. It prints every match first, and changes files only when you add `--write`.

```sh
npx @tanziro/montro migrate ./src --from lucide
```

## For coding agents

- [llms.txt](https://tanzir71.github.io/montro/llms.txt) has the rules and the names.
- `npx @tanziro/montro find "hand work to another agent"` finds an icon by its job. Add `--diagrams` or `--pieces` to look in the other sets.
- `npx shadcn@latest add https://tanzir71.github.io/montro/r/agent.json` copies one icon into your project.
- Iconify files: [line](https://tanzir71.github.io/montro/iconify/montro-line.json), [duotone](https://tanzir71.github.io/montro/iconify/montro-duotone.json), [solid](https://tanzir71.github.io/montro/iconify/montro-solid.json).

## Licence

Icons and code are [MIT](LICENSE). The logos belong to their owners and are not covered by it. The example maps on the site are made from [OpenStreetMap](https://www.openstreetmap.org/copyright) data, © OpenStreetMap contributors, under the ODbL.

Montro (মন্ত্র) is Bangla for a spell. By [Tanzir Rahman](https://tanziro.com). To help, read [CONTRIBUTING.md](CONTRIBUTING.md).
