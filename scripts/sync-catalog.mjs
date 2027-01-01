// Sync the standalone Pages reference without installing a second build system.
import { readFileSync, writeFileSync } from 'node:fs';
import { drinks } from '../assets/js/drinks.js';
const file = path => new URL('../' + path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8').replaceAll('\r\n', '\n');
const svg = read('layouts/_partials/drink-art.html');
const colors = read('assets/scss/_drink-art.scss');
const defs = svg.match(/<defs>[\s\S]*?<\/defs>/)[0];
const glasses = new Map(Array.from(svg.matchAll(/<g class="([\w-]+)">([\s\S]*?)<\/g>/g), ([,key,body]) => [key,body]));
const styles = new Map(Array.from(colors.matchAll(/@include serving\("([^"]+)",\s*([\w-]+),\s*(#\w+),\s*(#\w+),\s*(#\w+)\)/g),
  ([,name,...style]) => [name, style]));
const flavor = { sweet:'甜味', sour:'酸味', spicy:'辛辣', bitter:'苦味', bubbly:'气泡', bottled:'直饮' };
const ingredients = ['ADE','BRO','DEL','FLA','KAR'];
const markup = drinks.map(d => {
  const [shape,liquid,depth,fizz] = styles.get(d.name) || [];
  if (!glasses.has(shape) || !flavor[d.flavor]) throw Error('Missing artwork or flavor for ' + d.name);
  const art = '<svg aria-hidden="true" viewBox="0 0 40 40" style="color:' + liquid + ';--depth:' + depth + ';--fizz:' + fizz + '">'
    + '<use href="#gc-spark" x="2" y="20"/><use href="#gc-spark" x="34" y="3"/>' + glasses.get(shape) + '</svg>';
  const steps = [d.secret && '隐藏',flavor[d.flavor],d.ice && '加冰', d.aged && '陈化', !d.special && (d.blend ? '烈摇' : '调和')].filter(Boolean);
  const ratios = d.parts.map((n,i) => '<span>' + ingredients[i] + ' <b>' + (i === 4 && d.optional ? '＊' : n) + '</b></span>').join('');
  return '<article data-flavor="' + d.flavor + '">' + art + '<div><h3>' + d.name + '</h3><small>' + steps.join(' · ') + '</small></div>'
    + '<div class="parts">' + (d.special ? '按「调制」确认' : ratios) + '</div></article>';
}).join('\n');
const content = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + defs + '</svg>\n' + markup;
const page = read('docs/index.html');
const markers = /<!-- cocktails:start -->[\s\S]*?<!-- cocktails:end -->/;
if (!markers.test(page)) throw Error('Missing catalog markers');
const updated = page.replace(markers, () => '<!-- cocktails:start -->\n' + content + '\n<!-- cocktails:end -->');
if (process.argv.includes('--check')) {
  if (updated !== page) throw Error('Out of date. Run node scripts/sync-catalog.mjs');
} else {
  writeFileSync(file('docs/index.html'), updated);
}
console.log(drinks.length + ' illustrated recipes');
