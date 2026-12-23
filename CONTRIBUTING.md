# Contributing

The quickest help is a good issue: an icon you miss, a letter that looks wrong in your language, or a name you expected to find.

## Draw an icon

You need Node 22 or newer.

```sh
npm install
npm run check
npm run sheet -- preview.png --names clock --all --size 64
```

An icon is one line in `masters/`:

```
clock: time hour schedule | b c 12 12 9.25; d p 12,6.75 12,12/.4 15.5,14
```

The name comes first, then search words, then the shapes. `b` is the body and `d` a detail that is cut out in solid. The first lines of `scripts/parse.mjs` explain the rest. Add your line, run the check, then look at the sheet in every style. Passing the check does not mean it looks right.

- 24 px grid, 1.5 px lines, and 2 px clear at the edge.
- Draw the job, not a robot, a chip or a sparkle.
- Start from the idea. Never trace or convert a drawing from another icon set. Several licences forbid it, and we cannot accept it.
- Letters, digits, currency and faith icons have extra rules in [ASIA.md](ASIA.md).
- Logos come only from Simple Icons, unchanged. See [LOGOS.md](LOGOS.md).

## Change the site or the package

```sh
npm run build       # makes dist/, about two minutes
npm run site:open   # builds the site and serves it at http://localhost:4173/montro/
npm test
npm run test:apps   # installs the package into fresh React, Vue, Svelte and Next apps
```

Pages are plain HTML made by the files in `site/`. The share image is a picture of `site/og.mjs`.

## Publish (maintainers)

```sh
npm publish       # the package, as @tanziro/montro
npm run release   # GitHub release with the package and the SVGs
npm run deploy    # the site, on the gh-pages branch
```
