// Installs the packed library into small fresh apps and builds them:  npm run test:apps [react migrate vue svelte next]
// Needs the network for npm. Works in a temp folder and never touches this repo.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { gzipSync } from 'node:zlib';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..'), work = path.join(os.tmpdir(), 'montro-apps'); const want = process.argv.slice(2);
const run = (cmd, cwd) => { try { return execSync(cmd, { cwd, stdio: 'pipe', encoding: 'utf8', maxBuffer: 1e8 }); } catch (e) { throw new Error(`${cmd}\n${e.stdout}\n${e.stderr}`); } };
fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });
const tgz = path.join(work, run(`npm pack --silent --pack-destination "${work}"`, root).trim().split(/\r?\n/).pop());
const ts = (jsx, more = {}) => JSON.stringify({ ...more, compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', strict: true, noEmit: true, skipLibCheck: false, lib: ['ES2022', 'DOM', 'DOM.Iterable'], types: [], ...jsx }, include: ['src'] });
const html = '<!doctype html><html lang="en"><body><div id="app"></div><script type="module" src="/src/main"></script></body></html>';
const APPS = {
  react: { deps: 'react react-dom', dev: 'vite @vitejs/plugin-react typescript @types/react @types/react-dom', main: 'main.tsx', files: { 'tsconfig.json': ts({ jsx: 'react-jsx' }), 'vite.config.js': "import r from '@vitejs/plugin-react'; export default { plugins: [r()] }" }, check: 'npx tsc -p .' },
  // Written for five other sets, then moved over by the command itself. It has to type-check and build afterwards.
  migrate: { deps: 'react react-dom lucide-react@0.577 @phosphor-icons/react @remixicon/react @tabler/icons-react @hugeicons/react @hugeicons/core-free-icons', dev: 'vite @vitejs/plugin-react typescript @types/react @types/react-dom', main: 'main.tsx', files: { 'tsconfig.json': ts({ jsx: 'react-jsx' }).replace('"skipLibCheck":false', '"skipLibCheck":true'), 'vite.config.js': "import r from '@vitejs/plugin-react'; export default { plugins: [r()] }" }, before: ['npx tsc -p .', ...['lucide', 'phosphor', 'remix', 'tabler', 'hugeicons'].map((l) => `npx @tanziro/montro migrate src --from ${l} --write`)], check: 'npx tsc -p .' },
  vue: { deps: 'vue', dev: 'vite @vitejs/plugin-vue typescript vue-tsc', main: 'main.ts', files: { 'tsconfig.json': ts({ jsx: 'preserve' }), 'vite.config.js': "import v from '@vitejs/plugin-vue'; export default { plugins: [v()] }" }, check: 'npx vue-tsc -p .' },
  svelte: { deps: 'svelte', dev: 'vite @sveltejs/vite-plugin-svelte typescript svelte-check @sveltejs/ts-content-mapper', main: 'main.ts', files: { 'tsconfig.json': ts({ verbatimModuleSyntax: true }, { contentMappers: [{ package: '@sveltejs/ts-content-mapper' }] }), 'vite.config.js': "import { svelte } from '@sveltejs/vite-plugin-svelte'; export default { plugins: [svelte()] }" }, check: 'npx svelte-check --tsconfig ./tsconfig.json' },
  next: { deps: 'next react react-dom', dev: 'typescript @types/react @types/react-dom @types/node', files: { 'tsconfig.json': JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'esnext', moduleResolution: 'bundler', strict: true, noEmit: true, skipLibCheck: true, jsx: 'preserve', lib: ['dom', 'esnext'], esModuleInterop: true, isolatedModules: true, resolveJsonModule: true }, include: ['**/*.ts', '**/*.tsx'], exclude: ['node_modules'] }) }, build: 'npx next build' },
};
let failed = 0;
for (const [name, a] of Object.entries(APPS)) {
  if (want.length && !want.includes(name)) continue; const dir = path.join(work, name), t = Date.now();
  try {
    fs.cpSync(path.join(here, name), dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: `montro-test-${name}`, private: true, type: 'module' })); for (const [f, s] of Object.entries(a.files)) fs.writeFileSync(path.join(dir, f), s); if (a.main) fs.writeFileSync(path.join(dir, 'index.html'), html.replace('/src/main', '/src/' + a.main));
    run(`npm i --no-audit --no-fund ${a.deps} "${tgz}"`, dir); run(`npm i -D --no-audit --no-fund ${a.dev}`, dir);
    for (const c of a.before || []) run(c, dir); if (a.check) run(a.check, dir);
    const b = Date.now(); run(a.build || 'npx vite build', dir); const took = ((Date.now() - b) / 1000).toFixed(1); let note = '';
    if (a.main) { const js = fs.readdirSync(path.join(dir, 'dist/assets')).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(dir, 'dist/assets', f))); note = `, ${(gzipSync(Buffer.concat(js)).length / 1024).toFixed(1)} KB gzipped with the framework`; }
    console.log(`${name}: types and build pass, built in ${took} s${note} (${((Date.now() - t) / 1000).toFixed(0)} s in all)  ${dir}`);
  } catch (e) { failed++; console.log(`${name}: FAILED\n${e.message.slice(0, 4000)}`); }
}
process.exit(failed ? 1 : 0);
