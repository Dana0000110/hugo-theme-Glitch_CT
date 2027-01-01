import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { initReading } from '../assets/js/reading.js'
import { initSearch } from '../assets/js/search.js'
const { JSDOM } = createRequire(import.meta.url)('jsdom')

function setup(t, body) {
  const dom = new JSDOM(body, { url: 'https://example.org/posts/demo/?ref=link#intro' })
  const attributes = new Map()
  function expose(key, value) {
    attributes.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, { value, configurable: true })
  }
  expose('document', dom.window.document)
  expose('location', dom.window.location)
  t.after(() => {
    dom.window.close()
    for (const [key, descriptor] of attributes) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  })
  return { expose, get: selector => document.querySelector(selector) }
}

test('archive layout does not replace Fore data, copy buttons respect article flags', async t => {
  const { get, expose } = setup(t, `
    <div data-archive="/cat.json"></div>
    <section data-log-layout="cards"><div class="view-switch" hidden>
      <button data-layout="cards"></button><button data-layout="years"></button>
    </div></section>
    <div class="cyber-prose"><h2 id="测-试">测试</h2></div>
    <div class="cyber-prose" data-no-anchors><h2 id="ignore">Other</h2></div>
    <button class="article-link" hidden><span></span></button>`)
  const copied = []
  expose('navigator', { clipboard: { writeText: text => copied.push(text) } })
  const saved = new Map([['archive', 'years']])
  initReading({ read: key => saved.get(key), save: (key, value) => saved.set(key, value) }, zh => zh)
  assert.equal(get('.view-switch').hidden, false)
  assert.equal(get('section').dataset.logLayout, 'years')
  get('[data-layout=cards]').click()
  assert.equal(saved.get('archive'), 'cards')
  assert.equal(get('[data-layout=cards]').getAttribute('aria-pressed'), 'true')
  assert.equal(get('[data-archive]').dataset.archive, '/cat.json')
  assert.equal(get('#ignore button'), null)
  get('.article-link').click()
  get('.heading-link').click()
  assert.deepEqual(copied, ['https://example.org/posts/demo/', 'https://example.org/posts/demo/#' + encodeURIComponent('测-试')])
})

test('search expands after ranking, avoids HTML injection, and respects composing text', async t => {
  const { get, expose } = setup(t, `
    <button id="openSearchBtn"></button>
    <dialog id="searchDialog" data-index-url="/index.json">
      <input id="cyberSearchInput"><button id="closeSearchBtn"></button><div id="cyberSearchResults"></div>
    </dialog>`)
  const d = get('dialog')
  d.showModal = () => { d.open = true }
  const logs = Array.from({length: 15}, (_, n) => ({title: 'post ' + n, summary: '<img>intro', permalink: '/p/' + n}))
  logs.push({title:'Intro', summary:'summary', permalink:'/intro/'})
  expose('fetch', async () => ({ok:true, json:async () => logs}))
  initSearch(zh => zh)
  get('#openSearchBtn').click()
  await new Promise(resolve => setImmediate(resolve))
  const query = get('input')
  query.value = 'INTRO'
  query.dispatchEvent(new document.defaultView.Event('input'))
  assert.equal(get('a').textContent, 'Introsummary')
  assert.equal(document.querySelectorAll('a').length, 12)
  assert.equal(get('img'), null)
  get('.search-more').click()
  assert.equal(document.querySelectorAll('a').length, 16)
  assert.ok(get('.search-more').hidden)
  let clicked = 0
  get('a').onclick = event => { event.preventDefault(); clicked++ }
  for (const isComposing of [true,false]) {
    query.dispatchEvent(new document.defaultView.KeyboardEvent('keydown', { bubbles:true, key:'Enter', isComposing }))
    assert.equal(clicked, isComposing ? 0 : 1)
  }
})
