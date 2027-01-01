// Build a disposable demo first. Neither a live blog nor an existing public/ is required.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'glitchct-suite-'));
const output = join(temp, 'public');
const env = {
  ...process.env,
  GLITCHCT_GUIDE_HTML: join(output, 'posts/glitchct-shortcodes.html/index.html'),
  HUGO_RESOURCEDIR: join(temp, 'resources')
};
const run = (exe, args) => execFileSync(exe, args, { cwd: root, env, stdio: 'inherit' });

try {
  run('hugo', ['--source', 'exampleSite', '--themesDir', dirname(root), '--theme', basename(root),
    '--destination', output, '--environment', 'production', '--minify', '--noBuildLock']);
  // The mixer harness takes its build directory as a positional argument.
  run(process.execPath, ['tests/mixer.mjs', output]);
  delete env.HUGO_RESOURCEDIR;
  const files = readdirSync(join(root, 'tests')).filter(f => f.endsWith('.mjs') && f !== 'mixer.mjs');
  run(process.execPath, ['--test', '--test-concurrency=3', ...files.map(f => join('tests', f))]);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
