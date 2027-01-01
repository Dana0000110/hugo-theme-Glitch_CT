// Test actual Hugo output under a non-root baseURL, including paginated archives.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { rankPosts } from '../assets/js/search.js'
const { JSDOM } = createRequire(import.meta.url)('jsdom')

test('article discovery respects independent exclusions, subpaths and bounded snippets', t => {
  const base = 'https://example.org/journal/'
  const dir = mkdtempSync(join(tmpdir(), 'glitchct-discovery-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const content = join(dir, 'content')
  const config = join(dir, 'hugo.toml')
  const dest = join(dir, 'out')
  const read = file => readFileSync(join(dest, file), 'utf8')
  const head = path => JSDOM.fragment(read(path + 'index.html').split('</head>')[0])
  const schema = doc => JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)
  const post = (slug, day, params, body = 'Body of ' + slug) => {
    const bundle = join(content, 'posts', slug)
    mkdirSync(bundle, { recursive: true })
    writeFileSync(join(bundle, 'index.md'), `+++
title = "${slug}"
date = 2024-01-0${day}
tags = ["shared"]
${params}
+++
${body}
`)
  }
  post('unlisted', 7, 'hidden = true\ncover = "secret.jpg"')
  post('off-home', 6, 'hiddenFromHomePage = true\nsummary = "Preserve `API` and OMIT_HEADER when quoted by the author"')
  post('off-search', 5, 'hiddenFromSearch = true\ncover = "/journal/images/full.jpg"')
  post('off-web', 4, 'hiddenFromSearchEngines = true\ncover = "//cdn.example.org/post.jpg"')
  post('local', 3, 'cover = "/images/post.jpg"', '## OMIT_FIRST\n\nOrdinary setup.\n\n`OMIT_INLINE`')
  post('remote', 2, 'cover = "https://media.example.org/post.jpg"')
  post('sample', 1, `description = "Preview & details"
author = "A & B"
cover = "thumb.jpg"
shareImage = "full.svg"`, `## OMIT_HEADER

Intro.

<!--more-->

## OMIT_SECTION

\`\`\`txt
OMIT_CODE
\`\`\`

导热\`OMIT_INLINE\` 温度 0123456789 should-not-fit`)
  writeFileSync(join(content, 'posts/sample/full.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
  function build(limit) {
    writeFileSync(config, `title = 'Fixture'
[outputs]
  home = ['HTML', 'RSS', 'JSON']
[params]
  enableMixer = false
  enableCat = true
  homePageSize = 2
  archivePageSize = 3
  searchExcerptLength = ${limit}
  shareImage = "images/fallback.jpg"
[params.hero]
  enabled = false
`)
    execFileSync('hugo', ['--noBuildLock', '--config', config, '--contentDir', content,
      '--destination', dest, '--baseURL', base, '--minify'], {
      env: { ...process.env, HUGO_RESOURCEDIR: join(dir, 'resources') }
    })
    return JSON.parse(read('index.json'))
  }
  const index = build(18)
  const home = ['index.html', 'page/2/index.html', 'page/3/index.html'].map(read).join('')
  assert.doesNotMatch(home, /posts\/(unlisted|off-home)\//)
  assert.match(home, /posts\/off-search\//)
  assert.match(home, /posts\/off-web\//)
  assert.match(read('posts/index.html'), /posts\/off-home\//)
  assert.equal(index.length, 5)
  assert.match(index.find(p => p.title === 'off-home').summary, /Preserve API and OMIT_HEADER/)
  assert.deepEqual(new Set(index.map(p => p.title)), new Set(['local', 'remote', 'sample', 'off-home', 'off-web']))
  assert.doesNotMatch(read('sitemap.xml'), /posts\/(unlisted|off-web)\//)
  for (const file of ['index.xml', readdirSync(dest).find(f => f.startsWith('cat-picks.'))]) {
    assert.doesNotMatch(read(file), /posts\/unlisted\//)
    for (const slug of ['off-home', 'off-web', 'off-search']) assert.ok(read(file).includes('posts/' + slug + '/'))
  }
  const hidden = head('posts/unlisted/')
  assert.equal(hidden.querySelector('[name=robots]').content, 'noindex, nofollow')
  assert.equal(hidden.querySelector('[property="og:image"], [name=description], script[type="application/ld+json"]'), null)
  assert.equal(head('posts/off-web/').querySelector('[name=robots]').content, 'noindex')
  for (const prefix of ['', 'posts/', 'tags/shared/']) {
    const first = head(prefix)
    const second = head(prefix + 'page/2/')
    const address = base + prefix + 'page/2/'
    assert.equal(first.querySelector('[rel=next]').getAttribute('href'), address)
    assert.equal(second.querySelector('[rel=canonical]').getAttribute('href'), address)
    assert.equal(second.querySelector('[rel=prev]').getAttribute('href'), base + prefix)
    assert.equal(second.querySelector('[property="og:url"]').content, address)
    assert.equal(schema(second).url, address)
  }
  assert.equal(head('posts/page/2/').querySelector('[rel=next]'), null)
  // Section and term timelines cover every listed page, independent of card pagination.
  for (const prefix of ['posts/', 'tags/shared/']) {
    const archive = JSDOM.fragment(read(prefix + 'index.html'))
    const next = JSDOM.fragment(read(prefix + 'page/2/index.html'))
    const dates = [...archive.querySelectorAll('.year-entry time')].map(el => el.dateTime)
    assert.equal(dates.length, 6)
    assert.deepEqual(dates, [...dates].sort().reverse())
    assert.equal(archive.querySelectorAll('.log-year').length, 1)
    assert.equal(archive.querySelectorAll('.archive-cards .log-card').length, 3)
    assert.equal(archive.querySelector('.year-list img, .year-list .pagers'), null)
    assert.equal(archive.querySelector('.year-list a[href*="unlisted"]'), null)
    assert.equal(next.querySelector('.year-list'), null)
    assert.equal(next.querySelector('[data-years-url]').dataset.yearsUrl, '/journal/' + prefix + '?view=years')
  }
  const sample = head('posts/sample/')
  assert.equal(sample.querySelector('[property="og:image"]').content, base + 'posts/sample/full.svg')
  assert.equal(sample.querySelector('[name="twitter:image"]').content, base + 'posts/sample/full.svg')
  assert.equal(sample.querySelector('[property="og:description"]').content, 'Preview & details')
  assert.equal(schema(sample).author.name, 'A & B')
  assert.equal(schema(head('posts/local/')).image, base + 'images/post.jpg')
  assert.equal(schema(head('posts/remote/')).image, 'https://media.example.org/post.jpg')
  assert.equal(schema(head('posts/off-home/')).image, base + 'images/fallback.jpg')
  assert.equal(schema(head('posts/off-search/')).image, base + 'images/full.jpg')
  assert.equal(schema(head('posts/off-web/')).image, 'https://cdn.example.org/post.jpg')
  const record = index.find(p => p.title === 'sample')
  assert.equal(record.permalink, '/journal/posts/sample/')
  assert.match(record.excerpt, /导热 温度/)
  assert.ok([...record.excerpt].length <= 18)
  assert.doesNotMatch(JSON.stringify(index.filter(p => ['sample', 'local'].includes(p.title))), /OMIT_|should-not-fit/)
  assert.ok(build(0).every(row => !('excerpt' in row)))
})

test('article rank takes precedence over input order, including beyond the first 12 hits', () => {
  const filler = Array.from({length: 15}, (_, n) => ({title: 'Part ' + n, summary: 'See Markdown'}))
  const posts = [
    {title: 'Body only', excerpt: 'Intro '.repeat(10) + 'markdown text'},
    ...filler,
    {title: 'Reference', tags: ['Markdown']},
    {title: 'Markdown guide', tags: ['Markdown'], summary: 'Markdown'},
    {title: 'MARKDOWN', excerpt: 'Markdown'},
    {title: 'Notes', summary: 'Unrelated'}
  ]
  const ranked = rankPosts(posts, '  Markdown  ')
  assert.deepEqual(ranked.map(hit => hit.post.title),
    ['MARKDOWN', 'Markdown guide', 'Reference', ...filler.map(p => p.title), 'Body only'])
  assert.match(ranked.at(-1).snippet, /^….*markdown text/)
  assert.deepEqual(rankPosts(posts, '').map(hit => hit.post), posts)
  assert.equal(rankPosts(posts, 'absent').length, 0)
  const series = [{title:'学习（二）', summary:'学习（一）'}, {title:'学习（一）'}]
  assert.equal(rankPosts(series, '学习（一）')[0].post, series[1])
})
