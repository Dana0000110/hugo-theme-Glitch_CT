import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { initCodeTools } from '../assets/js/code.js'
const { JSDOM } = createRequire(import.meta.url)('jsdom')

test('code folding honors page and fence settings without losing line numbers or copy', async t => {
  const tmp = mkdtempSync(join(tmpdir(),'gc-code-tools-'))
  t.after(() => rmSync(tmp, {recursive:true, force:true}))
  const content = join(tmp,'content')
  const config = join(tmp,'hugo.toml')
  mkdirSync(join(content,'posts'),{recursive:true})
  writeFileSync(config, '[params]\ncodeCollapsed=true\n[markup.highlight]\nnoClasses=false\nlineNos=true\n')
  writeFileSync(join(content,'posts/demo.md'), [
    '+++','title="Code"','+++','',
    '```js {title="test.js" wrap=true}','let a = 1','let b = 2','```','',
    '```js {collapsed=false}','let c = 3','```','',
    '```mermaid','flowchart LR','A --> B','```'
  ].join('\n'))
  writeFileSync(join(content,'posts/override.md'), [
    '+++','title="Overrides"','codeCollapsed=false','+++','',
    '```js','let d = 4','```','',
    '```js {collapsed=true}','let e = 5','```'
  ].join('\n'))
  execFileSync('hugo',['--noBuildLock','--config',config,'--contentDir',content,
    '--destination',join(tmp,'out'),'--baseURL','https://example.org/'],{
    env:{...process.env,HUGO_RESOURCEDIR:join(tmp,'res')}
  })
  const read = slug => readFileSync(join(tmp,'out/posts',slug,'index.html'),'utf8')
  const other = JSDOM.fragment(read('override'))
  assert.equal(other.querySelectorAll('.gc-code[data-collapsed]').length,1)
  assert.match(other.querySelector('.gc-code[data-collapsed]').textContent,/let e/)
  const dom = new JSDOM(read('demo'))
  const doc = dom.window.document
  const nav = Object.getOwnPropertyDescriptor(globalThis,'navigator')
  let copied
  globalThis.document = doc
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{
    clipboard:{writeText: text => { copied = text }}
  }})
  t.after(() => {
    delete globalThis.document
    if (nav) Object.defineProperty(globalThis,'navigator',nav)
    else delete globalThis.navigator
    dom.window.close()
  })
  initCodeTools(zh => zh)
  const [fold,second] = doc.querySelectorAll('.code-fold')
  assert.equal(doc.querySelectorAll('.code-fold').length,2)
  assert.equal(doc.querySelector('.gc-diagram .code-fold'),null)
  assert.equal(fold.querySelector('span').textContent,'test.js')
  assert.equal(fold.querySelector('small').textContent,'2 行')
  const pane = doc.getElementById(fold.getAttribute('aria-controls'))
  assert.ok(pane.hasAttribute('hidden'))
  assert.equal(fold.getAttribute('aria-expanded'),'false')
  const wrap = fold.parentElement.querySelector('[aria-pressed]')
  assert.equal(wrap.hidden,true)
  fold.parentElement.querySelector('.code-copy-btn').click()
  await Promise.resolve()
  assert.equal(copied.trim(),'let a = 1\nlet b = 2')
  assert.ok(pane.hasAttribute('hidden'))
  fold.click()
  assert.equal(fold.getAttribute('aria-expanded'),'true')
  assert.equal(wrap.getAttribute('aria-pressed'),'true')
  wrap.click()
  fold.click()
  assert.equal(second.getAttribute('aria-expanded'),'true')
  pane.dispatchEvent(new dom.window.Event('beforematch'))
  assert.equal(fold.getAttribute('aria-expanded'),'true')
  assert.equal(wrap.getAttribute('aria-pressed'),'false')
})
