// VA-11 Hall-A: 24 menu recipes, one secret mix, and four bottled drinks.
// Formulas checked against the licensed crossover (pp. 16–18), excluding its extra drink Smash:
// https://rtalsoriangames.com/wp-content/uploads/2024/04/RTG-CPR-DLC-MixingDrinksChangingLivesv1.1.pdf#page=16
// https://steamcommunity.com/sharedfiles/filedetails/?id=1327548326
// https://va-11hall-a.neocities.org/va-11%20hall-a/pages/Drinktionary
//
// Parts: ADE / BRO / DEL / FLA / KAR. Only fixed parts count toward serving size.
// Up to 10 fixed parts can be doubled. Optional KAR can fill any remaining space up to 20.
function recipe(name, parts, flavor, options = {}) {
  return { name, parts, flavor, optional: false, ice: false, aged: false, blend: false, ...options };
}

function bottle(name) {
  return recipe(name, [0, 0, 0, 0, 0], 'bottled', { special: true });
}

export const drinks = [
  recipe('Bad Touch',       [0, 2, 2, 2, 4], 'sour',   { ice: true }),
  recipe('Beer',            [1, 2, 1, 2, 4], 'bubbly'),
  recipe('Bleeding Jane',   [0, 1, 3, 3, 0], 'spicy',  { blend: true }),
  recipe('Bloom Light',     [4, 0, 1, 2, 3], 'spicy',  { aged: true, ice: true }),
  recipe('Blue Fairy',      [4, 0, 0, 1, 0], 'sweet',  { aged: true, optional: true }),
  recipe('Brandtini',       [6, 0, 3, 0, 1], 'sweet',  { aged: true }),
  recipe('Cobalt Velvet',   [2, 0, 0, 3, 5], 'bubbly', { ice: true }),
  recipe('Crevice Spike',   [0, 0, 2, 4, 0], 'sour',   { blend: true, optional: true }),
  recipe('Fluffy Dream',    [3, 0, 3, 0, 0], 'sour',   { aged: true, optional: true }),
  recipe('Fringe Weaver',   [1, 0, 0, 0, 9], 'bubbly', { aged: true }),
  recipe('Frothy Water',    [1, 1, 1, 1, 0], 'bubbly', { aged: true }),
  recipe('Grizzly Temple',  [3, 3, 3, 0, 1], 'bitter', { blend: true }),
  recipe('Gut Punch',       [0, 5, 0, 1, 0], 'bitter', { aged: true, optional: true }),
  recipe('Marsblast',       [0, 6, 1, 4, 2], 'spicy',  { blend: true }),
  recipe('Mercuryblast',    [1, 1, 3, 3, 2], 'sour',   { ice: true, blend: true }),
  recipe('Moonblast',       [6, 0, 1, 1, 2], 'sweet',  { ice: true, blend: true }),
  recipe('Piano Man',       [2, 3, 5, 5, 3], 'sour',   { ice: true }),
  recipe('Piano Woman',     [5, 5, 2, 3, 3], 'sweet',  { aged: true }),
  recipe('Pile Driver',     [0, 3, 0, 3, 4], 'bitter'),
  recipe('Sparkle Star',    [2, 0, 1, 0, 0], 'sweet',  { aged: true, optional: true }),
  recipe('Sugar Rush',      [2, 0, 1, 0, 0], 'sweet',  { optional: true }),
  recipe('Sunshine Cloud',  [2, 2, 0, 0, 0], 'bitter', { ice: true, blend: true, optional: true }),
  recipe('Suplex',          [0, 4, 0, 3, 3], 'bitter', { ice: true }),
  recipe('Zen Star',        [4, 4, 4, 4, 4], 'sour',   { ice: true }),
  recipe('Flaming Moai',    [1, 1, 2, 3, 5], 'sour',   { secret: true }),
  bottle('A Fedora'),
  bottle('Mulan Tea'),
  bottle('Rum'),
  bottle('Absinthe'),
];
