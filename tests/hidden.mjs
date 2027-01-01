// Run with node --test tests/hidden.mjs from the theme root. Needs Hugo Extended.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('hidden preserves direct URLs and removes automatic links until set to false', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'glitchct-hidden-'))
  t.after(() => rmSync(tmp, { recursive: true, force: true }))
  const config = join(tmp, 'hugo.toml')
  writeFileSync(config, '[outputs]\nhome = ["HTML", "RSS", "JSON"]\n')
  const content = join(tmp, 'content')
  const posts = join(content, 'posts')
  mkdirSync(posts, { recursive: true })
  const write = (slug, day, options = '') => writeFileSync(join(posts, slug + '.md'),
    `+++\ntitle = "${slug}"\ndate = 2024-01-0${day}\ntags = ["shared"]\n${options}\n+++\n\nBody of ${slug}.\n`)
  write('earlier', 1)
  write('later', 3)
  write('unpublished', 4, 'draft = true\nhidden = false')
  for (const hidden of [true, false]) {
    const dest = join(tmp, String(hidden))
    write('unlisted-post', 2, `hidden = ${hidden}\ncategories = ["unique-term"]`)
    execFileSync('hugo', ['--noBuildLock', '--config', config, '--contentDir', content, '--destination', dest,
      '--baseURL', 'https://example.org/notes/'], {
      env: { ...process.env, HUGO_RESOURCEDIR: join(tmp, 'resources') }
    })
    const read = file => readFileSync(join(dest, file), 'utf8')
    const direct = 'posts/unlisted-post/index.html'
    assert.match(read(direct), /Body of unlisted-post/)
    assert.equal(read(direct).includes('noindex'), hidden)
    const files = readdirSync(dest, { recursive: true }).map(f => f.replaceAll('\\', '/'))
    assert.ok(!files.some(f => f.includes('unpublished')))
    const cat = files.find(f => f.startsWith('cat-picks.') && f.endsWith('.json'))
    assert.ok(cat)
    for (const file of ['index.html', 'index.json', 'index.xml', 'posts/index.xml', 'posts/index.html',
      'tags/shared/index.html', 'sitemap.xml', cat]) {
      assert.equal(read(file).includes('unlisted-post'), !hidden, file)
    }
    for (const file of ['sitemap.xml', 'categories/index.html', 'categories/index.xml']) {
      assert.equal(read(file).includes('unique-term'), !hidden, file)
    }
    assert.equal(JSON.parse(read('index.json')).length, hidden ? 2 : 3)
    assert.match(read('tags/shared/index.html'), hidden ? /archive-count">02</ : /archive-count">03</)
    if (hidden) {
      for (const file of files.filter(f => f !== direct && /\.(html|xml|json)$/.test(f))) {
        assert.doesNotMatch(read(file), /unlisted-post/, file)
      }
      assert.match(read('posts/earlier/index.html'), /posts\/later\//)
      assert.match(read('posts/later/index.html'), /posts\/earlier\//)
    }
  }
})
