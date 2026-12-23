# Montro: rules for working in this repo

Read `HANDOVER.md` first if it is here. It has the plan, the API and the checks for each milestone, and it stays out of git.

## How the icons work
- An icon is one line in `masters/*.txt`. Never edit anything in `dist/` or `build/`. Both are generated.
- `scripts/parse.mjs` documents the master format in its first lines. `scripts/recipes.mjs` builds the families, `scripts/local.mjs` the local scripts. `scripts/compile.mjs` makes the 15 styles.
- After any drawing change run `npm run check`, then look at it: `npm run sheet -- preview.png --names agent,model --all --size 64`. Passing checks do not mean it looks right.

## Diagrams and pieces
- A diagram is one line in `diagrams/*.txt`, a piece one line in `pieces/*.txt`. The first lines of `scripts/diagrams.mjs` and `scripts/pieces.mjs` explain the format.
- Look at them after a change: `npm run sheet -- preview.png --diagrams --names rag` and `npm run sheet -- preview.png --pieces --names agent`.
- Diagrams use the icon line and grammar: an arrow is work moving, dashes are waiting or not real yet, a solid dot is attention, a small square is a token, and one accent marks where the work is now. Build them from Montro icons where you can.
- Pieces are seen straight from above and face up. Give each part a height, and let the build make the edges and shadows. `C` is the colour people can change, so use it on the part that carries the identity.
- Pieces stay general. A new one should make sense on an empty dot canvas, not only on a street map.
- The example canvases live in `site/js/scene.js`, what lies under them in `site/ground.mjs`. The city, the port and the farm are real maps from OpenStreetMap. `node scripts/maps.mjs` fetches and simplifies them. Every page that shows one must credit "© OpenStreetMap contributors". The traffic on them is made up, so never use a real person, company or vehicle number.
- They should look like a real tool, not a picture of one. Pieces are small and the scale never changes. Lines on top are fine dots or hairlines, never over 1 px, and routes are curves. No brackets, no thick outlines, no random decoration. A floor is a little untidy, never perfect rows.
- The agent board is a machine, not a floor plan. Jobs ride a track and move one place on a shared beat, agents and robot arms stay at their stations and act only when a job stops there. Nobody walks around.
- Things on the other boards move at their real speed: they slow for corners, stop, wait and turn. Every trip fits one timetable per board, so check that nothing drives through anything else.
- Colour means attention there: everything is `quiet` except the piece that is followed and one `hot` piece that needs someone. Labels only on those two.

## Drawing rules
- 24 grid, 1.5 stroke, 2 px safe edge. Circle radius 9.25, square 18 with corner 4, page 15 by 18.5 with corner 3.
- No robot faces, no chip with pins, no four-point star, no corner sparkle.
- The hat means someone who does the work. The wand and its three ticks mean "do it for me". Do not spread either onto unrelated icons.
- Tag the parts honestly: `b` body, `d` detail cut out in solid, `k` filled detail, `h` hole, `l` line. Solid, bulk and duotone depend on it.
- Draw from the idea. Do not trace, convert or adapt files from other icon sets. The licences of Remix Icon, Hugeicons Pro and Apple's SF Symbols forbid using theirs this way. Names are fine to learn from, drawings are not.

## Asia set
- Read `ASIA.md` before touching a letter, a digit, a currency or a faith icon.
- Never flip or outline a letter from a font. Letters and digits live in `scripts/local-glyphs.mjs`.
- `!flat` marks an official currency sign, `!once` a sacred subject. Do not remove either.
- A new icon that points sideways needs a line in `data/direction.txt`.

## Names from other sets
- `data/alias-map.txt`: `their-name:ours` for the same idea, `their-name~ours` when a detail is lost. Do not write `:` to raise a percentage.
- `npm run coverage` rewrites `data/aliases.json` and `data/coverage.json`. The page takes its numbers from there.

## Logos
- Never redraw or restyle a logo. Shapes come only from the pinned `simple-icons` package through `scripts/logos.mjs`.
- Do not add a brand from the held list in `scripts/stacks.config.mjs` without the owner's written terms.

## Code
- Plain ES modules, no framework in the site, no runtime dependencies in the package.
- Export names come from `scripts/names.mjs` and nowhere else.
- UI text: sentence case, short, no italics.
- The site is plain HTML made by `site/*.mjs` and `scripts/site.mjs`. Counts come from the data, never typed by hand, except in `README.md`, `CHANGELOG.md` and `package.json`. A test checks those.
- Keep the landing page small and quiet: 34 px headline, 19 px titles, 12 to 13 px text, 18 px icons. Do not scale anything up to fill space.
- Run `npm test` before every commit, and `npm run test:apps` before a release.

## GitHub
- Use the `gh` CLI for everything on GitHub. Do not open a browser.
- `npm run deploy` publishes the site to the `gh-pages` branch, which holds only the latest build. Never commit `build/` to `main`. No GitHub Actions unless asked.
- `npm run release` makes the GitHub release. The npm package is `@tanziro/montro`, because npm refuses the plain name `montro`. `npm publish` needs the owner's security key.
