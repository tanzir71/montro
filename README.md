<a href="https://tanzir71.github.io/montro/"><img src="site/static/og.png" alt="Montro: icons for what software does now" width="800"></a>

# Montro

8,523 open source icons in 15 styles. AI and tech stacks first.

[Browse the icons](https://tanzir71.github.io/montro/icons/) · [Build a stack row](https://tanzir71.github.io/montro/stacks/) · [Guide](https://tanzir71.github.io/montro/guide/) · [Figma file](https://www.figma.com/community/file/1717613519119329109)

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
- **The everyday set.** 2,122 icons are drawn one by one. Another 6,401 combine them with badges, frames and letters.
- **[Daily life in Asia](ASIA.md).** Money, letters, digits and dates in twelve languages, with right-to-left support. This part is a preview until native readers have checked it.

## Names

`context-window` is `ContextWindowIcon`. The Bangla version of `bold` is `BoldIcon_bn`. The logo `claude` is `ClaudeLogo`. The name stays the same in every style, so only the import changes:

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
- `npx @tanziro/montro find "hand work to another agent"` finds an icon by its job.
- `npx shadcn@latest add https://tanzir71.github.io/montro/r/agent.json` copies one icon into your project.
- Iconify files: [line](https://tanzir71.github.io/montro/iconify/montro-line.json), [duotone](https://tanzir71.github.io/montro/iconify/montro-duotone.json), [solid](https://tanzir71.github.io/montro/iconify/montro-solid.json).

## Licence

Icons and code are [MIT](LICENSE). The logos belong to their owners and are not covered by it.

Montro (মন্ত্র) is Bangla for a spell. By [Tanzir Rahman](https://tanziro.com). To help, read [CONTRIBUTING.md](CONTRIBUTING.md).
