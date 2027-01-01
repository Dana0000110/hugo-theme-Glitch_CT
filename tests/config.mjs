import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { createRequire } from 'node:module';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const read = path => readFileSync(path, 'utf8');

function project(t) {
  const dir = mkdtempSync(join(tmpdir(), 'glitchct-start-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const site = join(dir, 'site');
  execFileSync('hugo', ['new', 'site', site]);
  const theme = process.cwd();
  const save = (path, data) => writeFileSync(join(site, path), data);
  const config = extra => save('hugo.toml', `baseURL = 'https://example.org/blog/'
theme = '${basename(theme)}'
title = 'Demo'
[outputs]
  home = ['HTML', 'RSS', 'JSON']
${extra}`);
  const hugo = (...args) => {
    const result = spawnSync('hugo', [...args, '--themesDir', dirname(theme)], { cwd: site, encoding: 'utf8' });
    if (result.error) throw result.error;
    const log = result.stdout + result.stderr;
    assert.equal(result.status, 0, log);
    return log;
  };
  const html = path => new JSDOM(read(join(site, 'public', path, 'index.html'))).window.document;
  return { site, config, save, hugo, html };
}

test('a new host can generate both archetypes and opt out of inherited About links', t => {
  const { site, config, save, hugo, html } = project(t);
  const settings = `[params]
  authorName = "Demo Author"
  github = "https://github.com/example"
  email = "hello@example.org"
[params.hero]
  dayImage = "images/scene.webp"
[params.about.drink]
  enabled = true`;
  config(settings);
  hugo('new', 'content', 'posts/first-note/index.md');
  hugo('new', 'content', '--kind', 'about', 'about.md');
  const post = read(join(site, 'content/posts/first-note/index.md'));
  assert.match(post, /title = "First Note"/);
  assert.match(post, /draft = true/);
  assert.match(read(join(site, 'content/about.md')), /layout = 'about'/);
  hugo('--minify', '--noBuildLock');
  assert.deepEqual(JSON.parse(read(join(site, 'public/index.json'))), []);
  save('content/_index.md', '+++\n[params]\nauthorName = "Home Name"\n+++\n');
  hugo('--minify', '--noBuildLock', '-D');
  const about = html('about');
  assert.equal(about.querySelector('#bar-stool').dataset.author, 'Home Name');
  assert.equal(about.querySelector('.bio-social a').href, 'https://github.com/example');
  assert.equal(about.querySelector('.bio-social a[href^="mailto:"]').href, 'mailto:hello@example.org');
  for (const doc of [about, html('')]) {
    assert.equal(doc.querySelector('.day-only.panorama').getAttribute('src'), '/blog/images/scene.webp');
    assert.ok(doc.querySelector('.social-links a[aria-label="RSS"]'));
  }
  config(settings + '\n[params.about]\nsocial = []\n');
  hugo('--noBuildLock', '-D');
  assert.equal(html('about').querySelector('.bio-social'), null);
  assert.ok(html('about').querySelector('.social-links a[aria-label="GitHub"]'));
});

test('invalid options warn by key without printing private values or blocking an ordinary build', t => {
  const { config, hugo, save, html } = project(t);
  config(`[params]
  archiveView = 'unknown'
  searchExcerptLength = -5
  homePageSize = 'invalid-value'
[params.giscus]
  repo = "private-placeholder"
  enabled = true`);
  save('content/about.md', '+++\ntitle = "About"\nlayout = "about"\n+++\n');
  const log = hugo('--noBuildLock');
  for (const key of ['archiveView', 'searchExcerptLength', 'homePageSize', 'giscus']) {
    assert.equal(log.split('Glitch_CT: ').filter(line => line.startsWith('params.' + key) ||
      line.startsWith('[params.' + key + ']')).length, 1, log);
  }
  assert.doesNotMatch(log, /private-placeholder|invalid-value/);
  assert.equal(html('about').querySelector('#comments'), null);
});
