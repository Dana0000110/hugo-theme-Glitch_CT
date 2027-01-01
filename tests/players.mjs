// Run from the theme root with Node and Hugo Extended. jsdom never loads remote resources.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Script } from 'node:vm';
import test from 'node:test';
const { JSDOM } = createRequire(import.meta.url)('jsdom');

test('legacy embeds, consent, URL validation and independent players in a minified subdirectory build', t => {
  const root = mkdtempSync(join(tmpdir(),'gc-players-'));
  const content = join(root,'content');
  const dest = join(root,'public');
  t.after(() => rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(content,'posts'), {recursive:true});
  writeFileSync(join(content,'posts','media.md'), `+++
title = "Embed"
+++
{{< youtube id=0RKpf3rK57I start=30 end=60 loading=lazy title="Demo" >}}
{{< bilibili BV1B7411m7LV 4 >}}
{{< bilibili id=BV1B7411m7LV p=4 >}}
{{< bilibili "https://www.bilibili.com/video/BV1B7411m7LV/?p=4" >}}
{{< bilibili av12345 >}}
{{< music "https://music.163.com/playlist?id=123456789" >}}
{{< music server="netease" type="song" id="1868553" >}}
{{< music auto="https://music.163.com/#/playlist?id=60198" >}}
{{< music netease album 88888 >}}
{{< music "https://open.spotify.com/playlist/Example1?si=abcd" >}}
{{< music "https://music.apple.com/cn/playlist/example/pl.abc" >}}
{{< music "https://soundcloud.com/example/sets/demo" >}}
{{< music "https://music.youtube.com/playlist?list=PL_test" >}}
{{< music tencent playlist 123 >}}
{{< music url="music/audio.ogg" cover="images/cover.jpg" name="Original" artist="Artist" >}}
{{< music "https://music.163.com.example.org/playlist?id=60198" >}}
{{< music "javascript:alert(1)" >}}
{{< bilibili "invalid" >}}
`);
  const overlay=join(root,'players.toml');
  writeFileSync(overlay,'[params.music.players]\ntencent = "https://player.example.org/widget"\n');
  execFileSync('hugo',['--minify','--noBuildLock','--contentDir',content,'--destination',dest,
    '--baseURL','https://example.org/notes/', '--config','hugo.toml,'+overlay],
    {env:{...process.env,HUGO_RESOURCEDIR:join(root,'resources')}});
  const dom=new JSDOM(readFileSync(join(dest,'posts/media/index.html'),'utf8'),
    {url:'https://example.org/notes/posts/media/',runScripts:'outside-only'});
  t.after(()=>dom.window.close());
  const {window}=dom;
  const {document}=window;
  window.matchMedia=()=>Object.assign(new window.EventTarget(),{matches:false});
  const all=selector=>[...document.querySelectorAll(selector)];
  const entry=all('script[src]').map(el=>new URL(el.src).pathname).find(p=>p.includes('/js/main.'));
  new Script(readFileSync(join(dest,entry.replace('/notes/','')),'utf8')).runInContext(dom.getInternalVMContext());

  const frames=all('.gc-video iframe').map(el=>new URL(el.src));
  assert.equal(frames.length,4);
  for(const u of frames.slice(0,3)){
    assert.equal(u.origin,'https://player.bilibili.com');
    assert.equal(u.searchParams.get('bvid'),'BV1B7411m7LV');
    assert.equal(u.searchParams.get('p'),'4');
    assert.equal(u.searchParams.get('autoplay'),'0');
  }
  assert.equal(frames[3].searchParams.get('aid'),'12345');
  const youtube=new URL(document.querySelector('iframe[src*="youtube"]').src);
  assert.equal(youtube.searchParams.get('start'),'30');
  assert.equal(youtube.searchParams.get('end'),'60');
  assert.equal(document.querySelector('audio').getAttribute('src'),'/notes/music/audio.ogg');
  assert.equal(document.querySelector('audio').preload,'none');
  assert.equal(all('a[href^="javascript:"]').length,0);
  assert.equal(all('.gc-music iframe').length,0);
  const buttons=all('.gc-load');
  assert.equal(buttons.length,9);
  for(const b of buttons){
    assert.equal(b.hidden,false);
    b.click();
    assert.equal(b.getAttribute('aria-expanded'),'true');
  }
  const embeds=all('.gc-music iframe').map(el=>new URL(el.src));
  assert.deepEqual(embeds.map(u=>u.hostname),['music.163.com','music.163.com','music.163.com',
    'music.163.com','open.spotify.com','embed.music.apple.com','w.soundcloud.com','www.youtube-nocookie.com','player.example.org']);
  assert.deepEqual(embeds.slice(0,4).map(u=>u.searchParams.get('type')),['0','2','0','1']);
  assert.equal(embeds[0].searchParams.get('id'),'123456789');
  assert.equal(embeds[2].searchParams.get('id'),'60198');
  assert.equal(embeds[8].searchParams.get('server'),'tencent');
  buttons[0].click();
  assert.equal(buttons[0].getAttribute('aria-expanded'),'false');
  assert.equal(all('.gc-music iframe').length,8);
  buttons[0].click();
  assert.equal(all('.gc-music iframe').length,9);
});
