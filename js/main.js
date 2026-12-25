// Unisverse: entry point. Each part starts on its own so one problem can't stop the rest.
import { $ } from './core/util.js';
import { currentSeason } from './core/season.js';
import { initSnow } from './effects/snow.js';
import { initFireworks } from './effects/fireworks.js';
import { stringLights, sky, treeBulbs } from './effects/art.js';
import { initNav } from './sections/nav.js';
import { initHero } from './sections/hero.js';
import { initThoughts } from './sections/thoughts.js';
import { initSmile } from './sections/smile.js';
import { initGarden } from './sections/garden.js';
import { initGifts } from './sections/gifts.js';
import { initLetter } from './sections/letter.js';
import { initFinale } from './sections/finale.js';
import { initGames } from './games/index.js';
import { initShare } from './core/share.js';
import { initReceived } from './sections/received.js';

const season = currentSeason();
document.documentElement.dataset.season = season;

const safely = (name, fn) => {
  try { fn(); } catch (err) { console.error(`[Unisverse] ${name} failed`, err); }
};

safely('effects', () => {
  const canvas = $('#snow');
  if (season === 'newyear') initFireworks(canvas);
  else initSnow(canvas);
});
safely('art', () => {
  const lights = ['#hero-lights', '#finale-lights'].map((s) => $(s));
  const draw = () => lights.forEach((el) => stringLights(el));
  draw();
  let t;
  const lightsObserver = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 150); });
  lightsObserver.observe(document.body);
  sky($('#hero-sky'), 26);
  sky($('#finale-sky'), 40);
  const garlands = [
    [168, 160, 200, 176, 233, 150, 4],
    [134, 226, 200, 252, 264, 214, 6],
    [112, 300, 205, 334, 290, 290, 7],
    [90, 380, 200, 414, 312, 372, 8],
  ];
  treeBulbs($('#tree-bulbs'), garlands);
  treeBulbs($('#finale-bulbs'), garlands);
});
safely('nav', initNav);
safely('hero', initHero);
safely('season-labels', () => {
  if (season !== 'newyear') return;
  const welcomeTitle = document.querySelector('#welcome-title');
  if (welcomeTitle) welcomeTitle.textContent = 'Welcome to Unisverse ✨';
  const bigText = document.querySelector('.big-text');
  if (bigText) bigText.textContent = 'A little universe created with love, where happiness blooms, fireworks light up the sky, golden dreams sparkle, and every new beginning brings a smile.';
});
safely('thoughts', initThoughts);
safely('smile', initSmile);
safely('garden', initGarden);
safely('gifts', initGifts);
safely('games', initGames);
safely('letter', initLetter);
safely('finale', initFinale);
safely('share', initShare);
safely('received', initReceived);
$('#year').textContent = season === 'newyear' ? '2026–2027' : new Date().getFullYear();
