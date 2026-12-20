// Native share where supported, copy-to-clipboard otherwise.
import { $, toast } from './util.js';
import { sfx } from './audio.js';
import { SITE_URL, SHARE_TEXT } from '../config.js';

const framed = (() => {
  try { return window.top !== window.self; } catch { return true; }
})();

export function shareUrl() {
  if ((framed || location.protocol === 'file:') && SITE_URL) return SITE_URL;
  return location.href.split('#')[0];
}

// Native share where it works, copy-to-clipboard otherwise. Resolves true when shared or copied.
export async function share({ title = 'Unisverse', text = SHARE_TEXT } = {}) {
  const url = shareUrl();
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      sfx('chime');
      return true;
    } catch (err) {
      if (err && err.name === 'AbortError') return false; // the visitor closed the share sheet
    }
  }
  const full = `${text}\n${url}`;
  try {
    await navigator.clipboard.writeText(full);
    sfx('chime');
    toast('Copied! Paste it to a friend to send some happiness.');
    return true;
  } catch {
    const box = $('#copy-fallback');
    $('#copy-field').value = full;
    box.hidden = false;
    $('#copy-field').select();
    toast('Select the text below and copy it to share.');
    return false;
  }
}
