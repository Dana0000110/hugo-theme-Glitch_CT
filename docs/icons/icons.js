(() => {
  const $ = id => document.getElementById(id);
  const query=$('query'), grid=$('results'), more=$('more'), status=$('notice');
  const scopes = [...document.querySelectorAll('[data-scope]')];
  const priority = 'java latex github python cplusplus csharp vscode hugo steam bilibili email rss javascript typescript nodedotjs react vuedotjs go rust docker linux windows11 git markdown html5 css php kotlin apple android youtube wechat qq'.split(' ');
  const chinese = { java:'咖啡',latex:'排版 公式',github:'代码 仓库',bilibili:'哔哩哔哩 b站 小电视',email:'邮箱 邮件 信封',rss:'订阅',steam:'蒸汽 游戏',wechat:'微信',sinaweibo:'微博',qq:'企鹅',youtube:'油管',neteasecloudmusic:'网易云音乐',apple:'苹果',linux:'企鹅',android:'安卓',windows11:'微软 视窗',rust:'锈',zhihu:'知乎',douyin:'抖音',baidu:'百度',xiaohongshu:'小红书',alipay:'支付宝',tencentqq:'腾讯',tencentcloud:'腾讯云',cloudflare:'云',taobao:'淘宝',weixin:'微信',google:'谷歌',python:'蟒蛇',weixinpay:'微信支付' };
  let scope='all', recent=[], matches=[], shown=0, timer, previous;
  try { recent = JSON.parse(localStorage.getItem('gc_recent_marks') || '[]').filter(x=>typeof x==='string').slice(0,24); } catch {}
  function mode(value) {
    $('mode').textContent=value==='night' ? '☀ 日间' : '☾ 夜间';
  }
  const syncMode = () => mode(document.documentElement.dataset.mode);
  syncMode();
  document.addEventListener('glitchct:mode', syncMode);
  $('mode').onclick = () => document.dispatchEvent(new Event('glitchct:toggle-mode'));
  if (!window.glitchMarks) { $('count').textContent='图标加载失败，请刷新重试'; return; }
  const normalize = s=>s.toLowerCase().replace(/[\s`\\]/g,'');
  const index = new Map(window.glitchMarks.map(([id,label,token,aliases,box,...paths])=>{
    const terms=[id,label,...aliases, ...(chinese[id]||'').split(' ')].filter(Boolean).map(normalize);
    return [id,{id,label,token,box,paths,terms,code:'`\\'+token+'`'}];
  }));
  const all = [...new Set([...priority,...index.keys()])].map(id=>index.get(id)).filter(Boolean);
  function draw(item) {
    const el=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
    const svg=el('svg');
    svg.setAttribute('viewBox',item.box||'0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('fill','currentColor');
    for(const part of item.paths) {
      const [d,extra]=Array.isArray(part)?part:[part];
      const p=el('path');
      p.setAttribute('d',d);
      if(extra) p.setAttribute(extra==='evenodd'?'fill-rule':'fill',extra);
      svg.append(p);
    }
    return svg;
  }
  function preview(item) {
    $('sample-art').dataset.icon=item.id;
    $('sample-art').replaceChildren(draw(item));
    $('sample-label').textContent=item.label;
    $('sample-code').textContent=item.code;
  }
  async function copy(item,btn) {
    let ok=false;
    try { await navigator.clipboard.writeText(item.code); ok=true; }
    catch {
      const field=document.createElement('textarea');
      field.value=item.code;
      field.style.cssText='position:fixed;top:0;opacity:0';
      const focus=document.activeElement;
      document.body.append(field);field.select();
      try { ok=document.execCommand('copy'); } catch {}
      field.remove();focus?.focus({preventScroll:true});
    }
    if(!ok) { window.prompt('请手动复制 Markdown',item.code); return; }
    recent=[item.id,...recent.filter(id=>id!==item.id)].slice(0,24);
    try { localStorage.setItem('gc_recent_marks',JSON.stringify(recent)); } catch {}
    preview(item);
    if(previous) delete previous.dataset.copied;
    btn.dataset.copied='';previous=btn;
    clearTimeout(timer);
    status.textContent='已复制 '+item.code;
    timer=setTimeout(()=>{status.textContent='';delete btn.dataset.copied;},1800);
  }
  function append() {
    const batch=matches.slice(shown,shown+70);
    const fragment=document.createDocumentFragment();
    for(const item of batch) {
      const btn=document.createElement('button');
      btn.type='button';btn.dataset.icon=item.id;
      btn.setAttribute('aria-label','复制 '+item.label+' '+item.code);
      btn.title='复制 '+item.code;
      const text=document.createElement('span'),code=document.createElement('code');
      text.textContent=item.label;code.textContent=item.code;
      btn.append(draw(item),text,code);
      btn.onclick=()=>copy(item,btn);
      btn.onfocus=btn.onmouseenter=()=>preview(item);
      fragment.append(btn);
    }
    grid.append(fragment);
    shown+=batch.length;more.hidden=shown>=matches.length;
  }
  function search() {
    const term=normalize(query.value);
    const base=scope==='all'?all:recent.map(id=>index.get(id)).filter(Boolean);
    const buckets=[[],[],[]];
    for(const item of base) {
      const rank=!term||item.terms.includes(term)?0:item.terms.some(t=>t.startsWith(term))?1:item.terms.some(t=>t.includes(term))?2:-1;
      if(rank>=0)buckets[rank].push(item);
    }
    matches=buckets.flat();shown=0;
    grid.replaceChildren();
    $('count').textContent=matches.length+' / '+all.length;
    $('empty').hidden=!!matches.length;
    $('empty').textContent=!term && scope==='recent'?'还没有复制记录。点击任意图标即可收藏到这里。':'没有匹配的图标，试试英文名称或缩写。';
    document.querySelector('.sample').hidden=!matches.length;
    if(matches.length)preview(matches[0]);
    append();
  }
  function refresh() {
    search();
    const top=document.querySelector('.tools').getBoundingClientRect().top;
    if(top<=0)window.scrollTo(0,document.querySelector('.intro').offsetTop+document.querySelector('.intro').offsetHeight);
  }
  for(const btn of scopes)btn.onclick=()=>{
    scope=btn.dataset.scope;
    for(const b of scopes)b.setAttribute('aria-pressed',String(btn===b));
    refresh();
  };
  more.onclick=()=>{const start=shown;append();grid.children[start]?.focus({preventScroll:true});};
  query.addEventListener('input',refresh);
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='/'&&e.target!==query){e.preventDefault();query.focus();query.select();}
    if(e.key==='Enter'&&e.target===query&&matches.length){e.preventDefault();grid.firstElementChild.click();}
  });
  search();
})();
