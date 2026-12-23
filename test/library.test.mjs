import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { buildSync } from 'esbuild';
import { toSvg, toDataUri } from '../src/svg.js'; import { localized } from '../src/locale.js'; import { prepare, search, rowsFrom } from '../src/search.js'; import { AgentIcon, BoldIcon, BoldIcon_bn, SendIcon } from '../dist/rounded/line.js'; import { WalletIcon } from '../dist/rounded/solid.js'; import { ClaudeLogo } from '../dist/logos.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), cli = path.join(root, 'bin/montro.mjs'), run = (...a) => execFileSync(process.execPath, [cli, ...a], { encoding: 'utf8' });

test('an icon is hidden from screen readers until it has a label', () => {
  assert.match(toSvg(AgentIcon), /aria-hidden="true"/); const s = toSvg(AgentIcon, { label: 'Agent "7"' }); assert.match(s, /role="img" aria-label="Agent &quot;7&quot;"/); assert.doesNotMatch(s, /aria-hidden/);
});
test('size, stroke and colour', () => {
  const s = toSvg(AgentIcon, { size: 48, strokeWidth: 1.5, absoluteStroke: true, color: 'red' }); assert.match(s, /width="48"/); assert.match(s, /stroke-width="0.75"/); assert.match(s, /stroke="red"/); assert.doesNotMatch(toSvg(WalletIcon, { strokeWidth: 3 }), /stroke-width/);
});
test('direction', () => { assert.match(toSvg(SendIcon), /data-mirror=""/); assert.match(toSvg(SendIcon, { mirror: true }), /matrix\(-1 0 0 1 24 0\)/); assert.doesNotMatch(toSvg(SendIcon, { mirror: false }), /mirror|matrix/); assert.doesNotMatch(toSvg(AgentIcon), /data-mirror/); });
test('a localized icon follows the language', () => { const b = localized(BoldIcon, { bn: BoldIcon_bn }); assert.match(toSvg(b, { lang: 'bn-BD' }), /data-icon="bold_bn"/); assert.match(toSvg(b, { lang: 'as' }), /bold_bn/); assert.match(toSvg(b, { lang: 'fr' }), /data-icon="bold"/); });
test('logos keep their name, shape and colour', () => { assert.match(toSvg(ClaudeLogo), /aria-label="Claude"/); assert.match(toSvg(ClaudeLogo, { color: 'brand' }), /fill="#[0-9A-F]{6}"/i); assert.ok(toSvg(ClaudeLogo, { tile: true }).includes(ClaudeLogo[3])); });
test('a data address has no raw # or <', () => assert.doesNotMatch(toDataUri(AgentIcon, { color: '#111' }).slice(20), /[#<>"]/));
test('a missing icon says what to do', () => assert.throws(() => toSvg(undefined), /Import one/));

test('search finds icons by job, by old name and in other scripts', () => {
  const ix = prepare(rowsFrom(JSON.parse(fs.readFileSync(path.join(root, 'dist/icons.json'), 'utf8')))), first = (q) => search(ix, q)[0]?.row.name;
  for (const [q, want] of Object.entries({ 'hand work to another agent': 'handoff', robot: 'agent', bot: 'agent', 'trash-2': 'trash', 'magnifying-glass': 'search', çay: 'tea-glass', cay: 'tea-glass', রিকশা: 'rickshaw', settings: 'settings', AgentIcon: 'agent', taka: 'taka', 'delete': 'trash' })) assert.equal(first(q), want, q); assert.deepEqual(search(ix, 'zzxxqq'), []);
});
test('one icon stays small in a bundle', () => {
  const size = (code) => buildSync({ stdin: { contents: code, resolveDir: root }, bundle: true, minify: true, write: false, format: 'esm' }).outputFiles[0].contents.length;
  const one = size("export { AgentIcon } from './dist/rounded/line.js'"); assert.ok(one < 700, `${one} bytes`); const svg = size("export { toSvg } from './src/svg.js'"); assert.ok(svg < 4000, `${svg} bytes`);
});
test('the command line finds, prints and moves', () => {
  assert.match(run('find', 'robot'), /^agent\s+AgentIcon/); assert.match(run('svg', 'wallet', '--style', 'solid', '--size', '32'), /^<svg [^>]*width="32"/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'montro-')); fs.cpSync(path.join(root, 'test/fixtures/lucide'), dir, { recursive: true }); const file = path.join(dir, 'App.tsx'), before = fs.readFileSync(file, 'utf8');
  assert.match(run('migrate', dir, '--from', 'lucide'), /Nothing was changed/); assert.equal(fs.readFileSync(file, 'utf8'), before);
  run('migrate', dir, '--from', 'lucide', '--write'); const after = fs.readFileSync(file, 'utf8'); assert.match(after, /const Bot = component\(AgentIcon\)/); assert.match(after, /UnfoldHorizontalNope.*from "lucide-react"/s); assert.equal(after.slice(after.indexOf('const nav')), before.slice(before.indexOf('const nav')));
  assert.match(fs.readFileSync(path.join(dir, 'Side.vue'), 'utf8'), /from '@tanziro\/montro\/vue'/); assert.match(run('migrate', dir, '--from', 'lucide', '--write'), /Changed 0 files/); fs.rmSync(dir, { recursive: true });
});
