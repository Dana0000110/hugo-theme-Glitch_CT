import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const exec = promisify(execFile)
const text = path => readFileSync(path, 'utf8')
function write(file, data) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, data)
}

for (const name of ['Glitch_CT', 'glitchct']) test('npm update and rollback preserve files under ' + name, async t => {
  const root = mkdtempSync(join(tmpdir(), 'glitchct-updates-'))
  const site = join(root, 'blog')
  const home = join(root, 'home')
  const pkg = join(root, 'package')
  const archives = new Map()
  const old = 'v0.1.0-beta.2'
  const next = 'v0.1.0-beta.10'
  let tags = ['main', next, 'v0.1.0-beta.1', old, 'v0.1.0-beta.9', 'v9.0.0-unreleased']
  const server = createServer((req, res) => {
    if (req.url.includes('/tags?')) {
      res.writeHead(tags ? 200 : 403, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(tags?.map(name => ({ name }))))
    }
    if (!archives.has(req.url)) res.writeHead(404)
    res.end(archives.get(req.url))
  })
  t.after(() => {
    server.close()
    rmSync(root, { recursive: true, force: true })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const host = 'http://127.0.0.1:' + server.address().port
  const path = '/Dana0000110/hugo-theme-Glitch_CT/tar.gz/refs/tags/'
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^npm_/i.test(k)))
  Object.assign(env, { HOME: home, USERPROFILE: home, npm_config_cache: join(root, 'cache'),
    npm_config_registry: host, npm_config_audit: 'false', npm_config_fund: 'false',
    npm_config_update_notifier: 'false', NO_PROXY: '127.0.0.1' })
  const cli = process.env.npm_execpath || join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js')
  const npm = (cwd, ...args) => existsSync(cli)
    ? exec(process.execPath, [cli, ...args], { cwd, env })
    : exec('npm', args, { cwd, env })
  const run = (...args) => npm(site, 'run', 'theme:update', '--', ...args)
  const installed = join(site, 'node_modules/' + name)
  const backups = join(home, '.glitchct/backups')
  const verify = tag => {
    assert.equal('v' + JSON.parse(text(join(installed, 'package.json'))).version, tag)
    assert.equal(JSON.parse(text(join(site, 'package.json'))).devDependencies[name], host + path + tag)
    assert.equal(JSON.parse(text(join(site, 'package-lock.json'))).packages['node_modules/' + name].resolved, host + path + tag)
  }

  // Use the real npm CLI with local archives. No release, registry or credentials needed.
  const script = text(new URL('../scripts/update.mjs', import.meta.url))
    .replace('https://api.github.com', host).replace('https://codeload.github.com', host)
  write(join(pkg, 'scripts/update.mjs'), script)
  write(join(pkg, 'layouts/home.html'), 'Theme loaded from npm')
  const build = async () => {
    await exec('hugo', ['--quiet', '--noBuildLock'], { cwd: site, env })
    assert.equal(text(join(site, 'public/index.html')).trim(), 'Theme loaded from npm')
  }
  mkdirSync(home)
  for (const tag of [old, next]) {
    write(join(pkg, 'package.json'), JSON.stringify({ name: 'glitchct', version: tag.slice(1), private: true }))
    const result = await npm(pkg, 'pack', '--silent', '--offline', '--ignore-scripts', '--pack-destination', root)
    archives.set(path + tag, readFileSync(join(root, result.stdout.trim())))
  }
  write(join(site, 'package.json'), '{"private":true}')
  const config = 'themesDir = "node_modules"\ntheme = "' + name + '"'
  write(join(site, 'hugo.toml'), config)
  await npm(site, 'install', '--save-dev', '--ignore-scripts', (name === 'Glitch_CT' ? name + '@' : '') + host + path + old)
  await npm(site, 'pkg', 'set', 'scripts.theme:update=node node_modules/' + name + '/scripts/update.mjs')
  assert.ok((await run('--check')).stdout.includes(next))
  verify(old)
  await build()
  await assert.rejects(run('--to', 'v0.1.0-beta.1'))
  await assert.rejects(run('--to', 'main'))
  assert.equal(existsSync(backups), false)
  write(join(installed, 'local.txt'), 'old customization')
  await run()
  verify(next)
  await build()
  assert.equal(text(join(site, 'hugo.toml')), config)
  assert.equal(text(join(backups, readdirSync(backups)[0], name, 'local.txt')), 'old customization')
  const files = ['hugo.toml', 'config/_default/params.toml', 'content/posts/new.md', 'assets/css/site.css',
    'layouts/partials/custom.html', 'static/my.png', 'themes/Glitch_CT/hugo.toml', 'scripts/site.js']
  for (const file of files) write(join(site, file), 'edited after update: ' + file)
  await npm(site, 'pkg', 'set', 'scripts.mine=node scripts/site.js')
  write(join(installed, 'assets/custom.css'), 'keep me')
  await run()
  tags = null
  await assert.rejects(run())
  assert.equal(readdirSync(backups).length, 1)
  await run('--to', old)
  verify(old)
  assert.equal(readdirSync(backups).length, 2)
  const saved = readdirSync(backups).find(name => name.startsWith(next))
  assert.equal(text(join(backups, saved, name, 'assets/custom.css')), 'keep me')
  assert.equal(JSON.parse(text(join(site, 'package.json'))).scripts.mine, 'node scripts/site.js')
  await npm(site, 'ci', '--offline', '--ignore-scripts', '--include=dev')
  verify(old)
  for (const file of files) assert.equal(text(join(site, file)), 'edited after update: ' + file)
})
