const query = document.querySelector('#query');
const flavor = document.querySelector('#flavor');
const count = document.querySelector('#count');
const recipes = [...document.querySelectorAll('article[data-flavor]')];
function filter() {
  const search = query.value.trim().toLowerCase();
  let matches = 0;
  for (const recipe of recipes) {
    const name = recipe.querySelector('h3').textContent.toLowerCase();
    recipe.hidden = !name.includes(search) || !!flavor.value && recipe.dataset.flavor !== flavor.value;
    if (!recipe.hidden) matches++;
  }
  count.textContent = matches ? matches + ' / ' + recipes.length : '无匹配';
}
query.addEventListener('input', filter);
flavor.addEventListener('change', filter);
filter();

const links = [...document.querySelectorAll('nav a')];
function highlight() {
  const current = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 95).pop() || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
addEventListener('scroll', highlight, { passive: true });
addEventListener('resize', highlight);
highlight();
