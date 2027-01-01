// Runs from the site's npm script. Only tagged archives from this repository are eligible.
import { spawnSync } from 'node:child_process'
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = 'Dana0000110/hugo-theme-Glitch_CT'
const archive = tag => `https://codeload.github.com/${repo}/tar.gz/refs/tags/${tag}`
const usage = 'npm run theme:update [-- --check | -- --to v0.1.0-beta.2]'
const read = file => JSON.parse(readFileSync(file, 'utf8'))

function version(tag) {
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(beta|rc)\.(0|[1-9]\d*))?$/.exec(tag)
  if (!match) return
  const [, major, minor, patch, stage, counter] = match
  const parts = [+major, +minor, +patch, stage === 'beta' ? 0 : stage === 'rc' ? 1 : 2, +(counter ?? 0)]
  if (parts.every(Number.isSafeInteger)) return parts
}

function compare(a, b) {
  const right = version(b)
  return version(a).map((n, i) => n - right[i]).find(Boolean) || 0
}

async function latest(current) {
  let best = current
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/repos/${repo}/tags?per_page=100&page=${page}`, {
      signal: AbortSignal.timeout(15000)
    })
    if (!res.ok) throw Error(`GitHub HTTP ${res.status}. Retry later or use --to with a known tag.`)
    const tags = await res.json()
    for (const { name } of tags) {
      if (version(name) && compare(name, best) > 0) best = name
    }
    if (tags.length < 100) return best
  }
}

async function update(args) {
  if (args.length === 1 && args[0] === '--help') return console.log(usage)
  const check = args.length === 1 && args[0] === '--check'
  const explicit = args.length === 2 && args[0] === '--to'
  if (args.length && !check && !explicit) throw Error(usage)
  if (explicit && (!version(args[1]) || compare(args[1], 'v0.1.0-beta.2') < 0)) {
    throw Error('Choose an npm-compatible tag (v0.1.0-beta.2 or newer). For beta.1 use Git or ZIP.')
  }

  const dir = resolve('node_modules/glitchct')
  const current = 'v' + read(join(dir, 'package.json')).version
  const project = read('package.json')
  const npm = process.env.npm_execpath
  if (!npm || !version(current) || project.devDependencies?.glitchct !== archive(current) ||
      lstatSync(dir).isSymbolicLink() || realpathSync(dir) !== realpathSync(fileURLToPath(new URL('../', import.meta.url)))) {
    throw Error('Run the npm script in a site with Glitch_CT installed from a tagged archive.')
  }
  const target = explicit ? args[1] : await latest(current)
  if (current === target) return console.log(`Glitch_CT ${current} (unchanged)`)
  console.log(`Glitch_CT ${current} -> ${target}`)
  if (check) return

  // npm may replace the entire dependency. Preserve even local additions before invoking it.
  const backups = join(homedir(), '.glitchct', 'backups')
  mkdirSync(backups, { recursive: true, mode: 0o700 })
  const backup = mkdtempSync(join(backups, current + '-'))
  cpSync(dir, join(backup, 'glitchct'), { recursive: true, verbatimSymlinks: true, errorOnExist: true, force: false })
  console.log('Saved previous theme:', backup)
  const result = spawnSync(process.execPath, [npm, 'install', '--include=dev', '--save-dev',
    '--ignore-scripts', '--no-audit', '--no-fund', archive(target)], { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0 || 'v' + read(join(dir, 'package.json')).version !== target ||
      read('package.json').devDependencies?.glitchct !== archive(target)) {
    throw Error('Could not verify installation. Check the npm output and saved theme.')
  }
  console.log(`Installed Glitch_CT ${target}. Preview with hugo server -D`)
}

update(process.argv.slice(2)).catch(error => {
  console.error('Glitch_CT:', error.message)
  process.exitCode = 1
})
