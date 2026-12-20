// The little flower garden: messages, a bouquet, and sending flowers to friends.
import { $, $$, bag, store, toast, burstFrom } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { share } from '../core/share.js';
import { flowerSVG } from '../effects/art.js';
import { flowers } from '../data/content.js';

export function initGarden() {
  const bed = $('#flowerbed');
  bed.innerHTML = flowers.map((f, i) => `
    <button class="flower" type="button" data-id="${f.id}" style="--i:${i}" aria-label="${f.name}: open its message">
      <span class="sway">${flowerSVG(f.id)}</span>
      <span class="fname">${f.name}</span>
    </button>`).join('');

  const panel = $('#flower-note');
  const msgBags = Object.fromEntries(flowers.map((f) => [f.id, bag(f.msgs)]));
  let current = null;
  let bouquet = store.get('bouquet', []).filter((id) => msgBags[id]);
  const vase = $('#bouquet-flowers');
  const bcount = $('#bouquet-count');
  const sentCount = $('#sent-count');
  let sent = store.get('sent', 0);

  const renderBouquet = () => {
    vase.innerHTML = bouquet.length
      ? bouquet.map((id, i) => `<span class="mini" style="--r:${((i % 7) - 3) * 9}deg">${flowerSVG(id)}</span>`).join('')
      : '<span class="empty">Your bouquet is waiting for its first flower.</span>';
    bcount.textContent = bouquet.length;
    sentCount.textContent = sent;
    $('#bouquet-clear').disabled = !bouquet.length;
    $('#bouquet-share').disabled = !bouquet.length;
  };

  const open = (id, btn) => {
    const f = flowers.find((x) => x.id === id);
    current = { ...f, msg: msgBags[id]() };
    $$('.flower', bed).forEach((b) => b.classList.toggle('picked', b === btn));
    $('#note-art').innerHTML = flowerSVG(id);
    $('#note-name').textContent = f.name;
    $('#note-meaning').textContent = f.meaning;
    $('#note-msg').textContent = current.msg;
    panel.classList.remove('pop');
    void panel.offsetWidth;
    panel.classList.add('pop');
    panel.hidden = false;
    $('#note-collect').disabled = false;
    $('#note-send').disabled = false;
    sfx('sparkle');
    burstFrom(btn, 8);
  };

  bed.addEventListener('click', (e) => {
    const btn = e.target.closest('.flower');
    if (btn) open(btn.dataset.id, btn);
  });

  $('#note-collect').addEventListener('click', (e) => {
    if (!current) return;
    if (bouquet.length >= 24) bouquet.shift();
    bouquet.push(current.id);
    store.set('bouquet', bouquet);
    renderBouquet();
    sfx('match');
    burstFrom(e.currentTarget, 8);
    toast(`${current.name} added to your bouquet`);
  });

  $('#note-send').addEventListener('click', async () => {
    if (!current) return;
    const ok = await share({
      title: `A ${current.name.toLowerCase()} for you`,
      text: `I'm sending you a little ${current.name.toLowerCase()} from Unisverse: "${current.msg}"`,
    });
    if (ok) {
      sent++;
      store.set('sent', sent);
      renderBouquet();
    }
  });

  $('#bouquet-share').addEventListener('click', async () => {
    const names = [...new Set(bouquet)].map((id) => flowers.find((f) => f.id === id).name.toLowerCase());
    const ok = await share({
      title: 'A bouquet for you',
      text: `I picked a bouquet of ${bouquet.length} flower${bouquet.length > 1 ? 's' : ''} for you in Unisverse (${names.join(', ')}). May your day bloom beautifully!`,
    });
    if (ok) {
      sent++;
      store.set('sent', sent);
      renderBouquet();
    }
  });

  $('#bouquet-clear').addEventListener('click', () => {
    bouquet = [];
    store.set('bouquet', bouquet);
    renderBouquet();
    sfx('soft');
    toast('Bouquet cleared. The garden is happy to grow more!');
  });

  renderBouquet();
}
