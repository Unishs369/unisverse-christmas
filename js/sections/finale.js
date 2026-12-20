// The final Christmas scene: share, copy link and one more sprinkle of magic.
import { $, toast, burstFrom, confetti } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { share, shareUrl } from '../core/share.js';

export function initFinale() {
  $('#share-btn').addEventListener('click', (e) => {
    burstFrom(e.currentTarget, 14);
    share();
  });
  $('#copy-link-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      sfx('chime');
      toast('Link copied!');
    } catch {
      $('#copy-field').value = shareUrl();
      $('#copy-fallback').hidden = false;
      $('#copy-field').select();
    }
  });
  $('#replay-snow').addEventListener('click', (e) => {
    confetti(90);
    burstFrom(e.currentTarget, 16);
    sfx('win');
  });
}
