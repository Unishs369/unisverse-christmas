import { currentSeason } from './core/season.js';

// Public address of the live site. It is used only when the page is shown inside
// another page (an embed or preview frame), where the browser's own address is not
// the real one. Everywhere else the share link is simply the address the page was opened at,
// so the site works unchanged on GitHub Pages, Netlify or Vercel.
export const SITE_URL = 'https://unishs369.github.io/unisverse-christmas/';

export const SHARE_TEXT = currentSeason() === 'newyear'
  ? 'Happy New Year 2027! A little gift for you from Unisverse ✨ A Little Universe of Happiness, created with love by Unish Shrestha ❤️'
  : 'A little Christmas gift for you from Unisverse ✨ A Little Universe of Happiness, created with love by Unish Shrestha ❤️';
