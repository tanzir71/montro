// Zips build/svg into montro-svg-<version>.zip for the GitHub release. Run after: npm run build:svg
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { Zip, ZipDeflate } from 'fflate';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'build', 'svg');
if (!fs.existsSync(src)) { console.error('build/svg is missing. Run npm run build:svg first.'); process.exit(1); }
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')), out = path.join(root, `montro-svg-${version}.zip`);
const fd = fs.openSync(out, 'w'); let files = 0;
const zip = new Zip((err, chunk, last) => { if (err) throw err; fs.writeSync(fd, chunk); if (last) fs.closeSync(fd); });
const add = (name, data) => { const f = new ZipDeflate(name, { level: 6 }); zip.add(f); f.push(data, true); files++; };
const walk = (dir, rel) => { for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) e.isDirectory() ? walk(path.join(dir, e.name), `${rel}/${e.name}`) : add(`${rel}/${e.name}`, fs.readFileSync(path.join(dir, e.name))); };
add('montro-svg/LICENSE', fs.readFileSync(path.join(root, 'LICENSE'))); walk(src, 'montro-svg');
zip.end(); console.log(`${files - 1} SVGs, ${(fs.statSync(out).size / 1048576).toFixed(1)} MB, ${path.basename(out)}`);
