// Publishes build/site to GitHub Pages:  npm run deploy  (add -- --dry to stop before pushing)
// The site goes to a gh-pages branch that holds only the latest build, so main stays free of generated files.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'build/site'), dry = process.argv.includes('--dry'), MARK = 'Publish site', BRANCH = 'gh-pages';
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e8 }).trim(), quiet = (...a) => { try { return run(...a); } catch { return null; } }, stop = (m) => { console.error(m); process.exit(1); };
if (!fs.existsSync(path.join(out, 'index.html'))) stop('There is no site yet. Run: npm run site');
const remote = quiet('git', ['config', '--get', 'remote.origin.url']) || stop('This folder has no "origin" remote. Create the GitHub repo first.');
if (run('git', ['ls-remote', '--heads', 'origin', BRANCH])) { run('git', ['fetch', '--depth', '1', 'origin', BRANCH]); const last = run('git', ['log', '-1', '--format=%s', 'FETCH_HEAD']); if (!last.startsWith(MARK)) stop(`${BRANCH} has a commit this script did not make: "${last}". Nothing was pushed.`); }
const from = quiet('git', ['rev-parse', '--short', 'HEAD']) || 'unknown', who = ['name', 'email'].map((k) => quiet('git', ['config', 'user.' + k]) || stop(`Set your git ${k} first: git config --global user.${k} "..."`));
fs.rmSync(path.join(out, '.git'), { recursive: true, force: true });
try {
  run('git', ['init', '-q', '-b', BRANCH], out); run('git', ['config', 'user.name', who[0]], out); run('git', ['config', 'user.email', who[1]], out); run('git', ['config', 'core.autocrlf', 'false'], out); run('git', ['add', '-A'], out); run('git', ['commit', '-q', '-m', `${MARK} from ${from}`], out);
  const files = run('git', ['ls-files'], out).split('\n').length; if (dry) console.log(`Ready: ${files} files for ${remote} ${BRANCH}. Nothing was pushed.`);
  else { run('git', ['-c', 'http.postBuffer=209715200', 'push', '-q', '--force', remote, `${BRANCH}:${BRANCH}`], out); console.log(`Pushed ${files} files to ${BRANCH}.`); }
} finally { fs.rmSync(path.join(out, '.git'), { recursive: true, force: true }); }
const { repo, site } = JSON.parse(fs.readFileSync(path.join(root, 'site/config.json'), 'utf8'));
if (!dry && /github\.com/.test(remote)) { if (quiet('gh', ['api', `repos/${repo}/pages`]) === null) { run('gh', ['api', '-X', 'POST', `repos/${repo}/pages`, '-f', `source[branch]=${BRANCH}`, '-f', 'source[path]=/']); console.log('Turned on GitHub Pages.'); } console.log(`Live in a minute or two: ${site}`); }
