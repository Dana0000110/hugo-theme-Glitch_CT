import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const script = readFileSync(new URL('../assets/js/badges.js', import.meta.url), 'utf8');
const next = () => new Promise(resolve => setImmediate(resolve));

function fixture(t) {
  const html = ['stars','stars','forks','release'].map(name =>
    '<span class="gc-badge" data-repo="Example/Project" data-metric="github-' + name +
    '"><span class="gc-badge-text">offline</span></span>').join('');
  const dom = new JSDOM(html, {runScripts:'outside-only',url:'https://example.org/'});
  t.after(() => dom.window.close());
  return dom.window;
}

test('visible metrics share a request, preserve zero, cache locally and render tags as text', async t => {
  const win = fixture(t);
  const calls = [];
  win.fetch = async (url, options) => {
    calls.push(url);
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'no-referrer');
    return {ok:true, json:async () => url.endsWith('/releases?per_page=1')
      ? [{tag_name:'<img>beta'}] : {stargazers_count:0, forks_count:2345}};
  };
  let show;
  win.IntersectionObserver = class {
    constructor(cb) { show = () => cb([...win.document.querySelectorAll('.gc-badge')].map(target=>({target,isIntersecting:true}))); }
    observe() {}
    unobserve() {}
  };
  win.eval(script);
  assert.equal(calls.length,0);
  show();
  await next();
  assert.deepEqual(calls, ['https://api.github.com/repos/example/project',
    'https://api.github.com/repos/example/project/releases?per_page=1']);
  assert.deepEqual([...win.document.querySelectorAll('.gc-badge-text')].map(el=>el.textContent), ['0','0','2,345','<img>beta']);
  assert.equal(win.document.querySelector('img'),null);
  win.eval(script);
  show();
  await next();
  assert.equal(calls.length,2);
  win.Date.now = () => Date.now() + 11 * 60000;
  win.eval(script);
  show();
  await next();
  assert.equal(calls.length,4);
});

test('unavailable storage, network errors, rate limits and absent data keep the fallback', async t => {
  const win = fixture(t);
  Object.defineProperty(win,'sessionStorage',{get(){throw new Error('blocked')}});
  for (const response of [null,{ok:false,status:403},{ok:true,json:async()=>({stargazers_count:-1})}]) {
    win.fetch = async () => { if (!response) throw new Error('offline'); return response; };
    win.eval(script);
    await next();
    assert.ok([...win.document.querySelectorAll('.gc-badge-text')].every(el=>el.textContent==='offline'));
  }
});
