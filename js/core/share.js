// Sharing: one share panel for the whole site.
// It builds a gift link (the friend sees the flower or bouquet when they open it),
// a friendly message, and offers the phone's share menu, chat apps, email and copy buttons.
import { $, store, toast } from './util.js';
import { currentSeason } from './season.js';
import { sfx } from './audio.js';
import { SITE_URL } from '../config.js';
import { shareTexts, nyShareTexts } from '../data/content.js';

const framed = (() => {
  try { return window.top !== window.self; } catch { return true; }
})();

// The site's own address, without any gift details.
export function baseUrl() {
  if ((framed || location.protocol === 'file:') && SITE_URL) return SITE_URL;
  return location.origin + location.pathname;
}

export const cleanName = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);

// gift = { kind: 'site' } | { kind: 'flower', id, name, note } | { kind: 'bouquet', ids: [], count }
function giftUrl(gift, from) {
  const p = new URLSearchParams();
  if (gift.kind === 'flower') { p.set('flower', gift.id); p.set('note', String(gift.note)); }
  if (gift.kind === 'bouquet') p.set('bouquet', gift.ids.join('.'));
  if (from) p.set('from', from);
  const q = p.toString();
  return baseUrl() + (q ? '?' + q : '');
}

function message(gift, from) {
  const texts = currentSeason() === 'newyear' ? nyShareTexts : shareTexts;
  const t = texts[gift.kind](gift);
  return from ? `${t}\n\nWith love, ${from}` : t;
}

let current = null;
// Counts one share per opening of the panel, however many buttons are pressed.
const done = () => { if (current && !current.counted) { current.counted = true; current.onShared?.(); } };
const dlg = () => $('#share-dlg');

function refresh() {
  const from = cleanName($('#share-from').value);
  const url = giftUrl(current.gift, from);
  const text = message(current.gift, from);
  const full = `${text}\n\n${url}`;
  current.url = url;
  current.text = text;
  current.full = full;
  $('#share-link').value = url;
  $('#share-msg').textContent = text;
  const e = encodeURIComponent;
  $('#share-wa').href = `https://wa.me/?text=${e(full)}`;
  $('#share-tg').href = `https://t.me/share/url?url=${e(url)}&text=${e(text)}`;
  $('#share-fb').href = `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`;
  $('#share-x').href = `https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`;
  $('#share-mail').href = `mailto:?subject=${e(current.title)}&body=${e(full)}`;
}

async function copy(value, okMsg, field) {
  try {
    await navigator.clipboard.writeText(value);
    sfx('chime');
    toast(okMsg);
    done();
  } catch {
    if (field) { field.focus(); field.select(); }
    toast('Copying was blocked here. The text is selected, so copy it with Ctrl+C or a long press.');
  }
}

// Open the share panel. preview is trusted HTML built by the site (flower drawings).
export function openShare({ title, heading, preview = '', gift, onShared }) {
  current = { title, gift, onShared };
  $('#share-title').textContent = heading || title;
  $('#share-preview').innerHTML = preview;
  $('#share-preview').hidden = !preview;
  $('#share-from').value = store.get('fromName', '');
  $('#share-native').hidden = !navigator.share;
  refresh();
  const d = dlg();
  if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
  sfx('sparkle');
}

export function initShare() {
  const d = dlg();
  $('#share-from').addEventListener('input', () => {
    store.set('fromName', cleanName($('#share-from').value));
    refresh();
  });
  $('#share-close').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  $('#share-copy-link').addEventListener('click', () => copy(current.url, 'Link copied. Paste it in a chat or in your browser.', $('#share-link')));
  $('#share-copy-msg').addEventListener('click', () => copy(current.full, 'Message and link copied. Paste it in a chat.', $('#share-link')));
  $('#share-native').addEventListener('click', async () => {
    try {
      await navigator.share({ title: current.title, text: current.text, url: current.url });
      sfx('chime');
      done();
    } catch (err) {
      if (err && err.name !== 'AbortError') toast('Sharing is not available here. Use one of the buttons below.');
    }
  });
  d.addEventListener('click', (e) => {
    if (e.target.closest('.sbtn')) done();
  });
}
