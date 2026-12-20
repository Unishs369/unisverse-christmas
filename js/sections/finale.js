// The final Christmas scene: share the site, copy its link, one more sprinkle of magic.
import { $, toast, burstFrom, confetti, bag, reducedMotion } from '../core/util.js';
import { wishReplies } from '../data/content.js';
import { sfx } from '../core/audio.js';
import { openShare, baseUrl } from '../core/share.js';

export function initFinale() {
  $('#share-btn').addEventListener('click', (e) => {
    burstFrom(e.currentTarget, 14);
    openShare({
      title: 'A little universe of happiness for you',
      heading: 'Send some happiness',
      gift: { kind: 'site' },
    });
  });
  $('#copy-link-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(baseUrl());
      sfx('chime');
      toast('Link copied!');
    } catch {
      openShare({ title: 'A little universe of happiness for you', heading: 'Copy the link', gift: { kind: 'site' } });
    }
  });
  $('#replay-snow').addEventListener('click', (e) => {
    confetti(90);
    burstFrom(e.currentTarget, 16);
    sfx('win');
  });

  // Make a wish: a little star rises from the box into the night sky and stays there.
  // The wish text is never stored or sent anywhere.
  const reply = bag(wishReplies);
  const form = $('#wish-form');
  const input = $('#wish-input');
  const sky = $('#finale-sky');
  const finale = $('#finale');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    const box = finale.getBoundingClientRect();
    const from = input.getBoundingClientRect();
    const tx = 8 + Math.random() * 84; // % across the sky
    const ty = 4 + Math.random() * 26; // % down the sky
    const star = document.createElement('i');
    star.className = 'wish-star';
    const x0 = from.left - box.left + from.width / 2;
    const y0 = from.top - box.top;
    star.style.left = x0 + 'px';
    star.style.top = y0 + 'px';
    finale.append(star);
    const settle = () => {
      star.remove();
      const keep = document.createElement('i');
      keep.className = 'twinkle wished';
      keep.style.cssText = `left:${tx}%;top:${ty}%;width:20px;height:20px;--d:0s;--t:2.6s`;
      sky.append(keep);
    };
    if (reducedMotion()) settle();
    else {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const skyBox = sky.getBoundingClientRect();
        const dx = skyBox.left - box.left + (skyBox.width * tx) / 100 - x0;
        const dy = skyBox.top - box.top + (skyBox.height * ty) / 100 - y0;
        star.style.transform = `translate(${dx}px, ${dy}px) scale(.8)`;
      }));
      setTimeout(settle, 1700);
    }
    input.value = '';
    $('#wish-reply').textContent = reply();
    sfx('sparkle');
    burstFrom(form, 10);
  });
}
