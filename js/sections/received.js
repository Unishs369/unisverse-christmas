// When someone opens a gift link (?flower=…, ?bouquet=…, ?from=…), show them what was sent.
import { $, confetti } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { cleanName } from '../core/share.js';
import { flowerSVG } from '../effects/art.js';
import { bouquetArt, flowerById } from './garden.js';
import { received } from '../data/content.js';

export function initReceived() {
  const q = new URLSearchParams(location.search);
  const from = cleanName(q.get('from'));
  const flower = flowerById(q.get('flower') || '');
  const bouquet = (q.get('bouquet') || '').split('.').filter((id) => flowerById(id)).slice(0, 12);

  if (from) {
    const ribbon = $('#from-ribbon');
    ribbon.textContent = received.siteRibbon(from);
    ribbon.hidden = false;
  }
  if (!flower && !bouquet.length) return;

  const dlg = $('#received');
  $('#received-from').textContent = received.from(from);
  if (flower) {
    const note = Math.min(Math.max(parseInt(q.get('note'), 10) || 0, 0), flower.msgs.length - 1);
    $('#received-art').innerHTML = `<div class="sp-flower big">${flowerSVG(flower.id)}</div>`;
    $('#received-title').textContent = received.flowerTitle(flower.name);
    $('#received-msg').textContent = flower.msgs[note];
  } else {
    $('#received-art').innerHTML = bouquetArt(bouquet);
    $('#received-title').textContent = received.bouquetTitle(bouquet.length);
    $('#received-msg').textContent = received.bouquetNote;
  }
  const close = () => dlg.close();
  $('#received-close').addEventListener('click', close);
  $('#received-open').addEventListener('click', close);
  $('#received-back').addEventListener('click', () => {
    close();
    $('#garden').scrollIntoView({ behavior: 'smooth' });
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  confetti(40);
  // Browsers only allow sound after the visitor's first tap, so the chime plays when they close it.
  dlg.addEventListener('close', () => sfx('chime'), { once: true });
}
