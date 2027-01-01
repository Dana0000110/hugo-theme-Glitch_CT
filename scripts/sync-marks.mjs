// Run with simple-icons@16.42.0 and devicon@2.18.0 installed outside the published theme.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const si = dirname(require.resolve('simple-icons'));
const dev = dirname(require.resolve('devicon/package.json'));
const dest = fileURLToPath(new URL('../assets/marks/', import.meta.url));
mkdirSync(dest, { recursive: true });
const icons = Object.create(null);
for (const item of Object.values(require('simple-icons'))) {
  icons[item.slug] = { label:item.title, paths:[{ d:item.path }] };
}
// Use the familiar typeset wordmark for prose. Keep the LaTeX Project emblem too.
icons.latexproject = icons.latex;
for (const [key, label] of Object.entries({
  java:'Java', latex:'LaTeX', tex:'TeX', csharp:'C#', matlab:'MATLAB', vscode:'VS Code',
  visualstudio:'Visual Studio', powershell:'PowerShell', windows11:'Windows', azure:'Azure',
  visualbasic:'Visual Basic'
})) {
  const variant = ['tex','latex','windows11','java'].includes(key) ? 'original' : 'plain';
  const src = readFileSync(join(dev,'icons',key,key+'-'+variant+'.svg'),'utf8');
  if (!src.includes('viewBox="0 0 128 128"') || /<(?!svg|path|\/)[a-z]|transform=/.test(src)) throw Error(key);
  const paths = [...src.matchAll(/<path\b[^>]*>/g)].map(([tag])=>{
    const d = tag.match(/\bd="([^"]+)"/)[1];
    const path = { d };
    if (tag.includes('fill-rule="evenodd"')) path.evenodd = true;
    if (key === 'java') path.color = tag.match(/fill="(#[a-f0-9]+)"/i)[1];
    return path;
  });
  const box = {latex:'0 39 128 50',tex:'0 27 128 74'}[key] || '0 0 128 128';
  icons[key] = {label,box,paths};
}
icons.email = { label:'Email', paths:[{evenodd:true,d:'M1 4h22v16H1zm2.7 2 8.3 6 8.3-6zM3 8v10h18V8l-9 6.5z'}] };
for (const [key,item] of Object.entries(icons)) {
  if (!/^[a-z0-9_-]+$/.test(key) || !item.paths.length || item.paths.some(p=>!/^[a-zA-Z0-9.,+\s-]+$/.test(p.d))) throw Error(key);
}
// One entry per line so that a future update only changes the affected logos.
writeFileSync(join(dest,'catalog.json'), '{\n' + Object.keys(icons).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(icons[k])).join(',\n') + '\n}\n');
for (const [file,name] of [[join(si,'LICENSE.md'),'simple-icons-LICENSE.md'],[join(si,'DISCLAIMER.md'),'simple-icons-DISCLAIMER.md'],[join(dev,'LICENSE'),'devicon-LICENSE.txt']]) {
  copyFileSync(file,join(dest,name));
}
console.log(Object.keys(icons).length, 'marks');
