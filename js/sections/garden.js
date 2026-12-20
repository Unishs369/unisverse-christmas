// The little flower garden: each flower has a message. Visitors can send one flower,
// or pick several into a bouquet and send the whole bouquet. The friend sees it when they open the link.
import { $, $$, store, toast, burstFrom, reducedMotion } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { openShare } from '../core/share.js';
import { flowerSVG } from '../effects/art.js';
import { flowers } from '../data/content.js';

const MAX = 12;
const byId = new Map(flowers.map((f) => [f.id, f]));
const isFlower = (id) => typeof id === 'string' && byId.has(id);

export const bouquetArt = (ids) =>
  `<div class="vase"><div class="bouquet-flowers">${ids.map((id, i) => `<span class="mini" style="--r:${((i % 7) - 3) * 8}deg">${flowerSVG(id)}</span>`).join('')}</div><div class="basket" aria-hidden="true"></div></div>`;

export function initGarden() {
  const bed = $('#flowerbed');
  bed.innerHTML = flowers.map((f, i) => `
    <button class="flower" type="button" data-id="${f.id}" style="--i:${i}" aria-label="${f.name}: read its message">
      <span class="sway">${flowerSVG(f.id)}</span>
      <span class="fname">${f.name}</span>
    </button>`).join('');

  const panel = $('#flower-note');
  const addBtn = $('#note-collect');
  const sendBtn = $('#note-send');
  const noteIdx = Object.fromEntries(flowers.map((f) => [f.id, 0]));
  let current = null;
  const saved = store.get('bouquet', []);
  let bouquet = (Array.isArray(saved) ? saved : []).filter(isFlower).slice(-MAX);
  let sent = Math.max(0, Number(store.get('sent', 0)) || 0);

  const renderBouquet = (popLast = false) => {
    const box = $('#bouquet-flowers');
    box.innerHTML = bouquet.length
      ? bouquet.map((id, i) => `<span class="mini${popLast && i === bouquet.length - 1 ? ' new' : ''}" style="--r:${((i % 7) - 3) * 8}deg">${flowerSVG(id)}</span>`).join('')
      : '<span class="empty">Empty for now. Tap a flower, then "Add to bouquet".</span>';
    $('#bouquet-count').textContent = `${bouquet.length} / ${MAX}`;
    $('#sent-count').textContent = sent;
    $('#bouquet-clear').disabled = !bouquet.length;
    $('#bouquet-share').disabled = !bouquet.length;
    addBtn.textContent = bouquet.length ? `Add to bouquet (${bouquet.length})` : 'Add to bouquet';
  };

  const markSent = () => {
    sent++;
    store.set('sent', sent);
    renderBouquet();
  };

  const open = (id, btn) => {
    const f = byId.get(id);
    const note = noteIdx[id];
    noteIdx[id] = (note + 1) % f.msgs.length; // next tap shows its other message
    current = { ...f, note, msg: f.msgs[note] };
    $$('.flower', bed).forEach((b) => b.classList.toggle('picked', b === btn));
    $('#note-art').innerHTML = flowerSVG(id);
    $('#note-name').textContent = f.name;
    $('#note-meaning').textContent = f.meaning;
    $('#note-msg').textContent = current.msg;
    panel.classList.remove('pop');
    void panel.offsetWidth;
    panel.classList.add('pop');
    addBtn.disabled = false;
    sendBtn.disabled = false;
    sfx('sparkle');
    burstFrom(btn, 8);
  };

  // A small copy of the flower flies from the message card into the basket.
  const fly = () => {
    if (reducedMotion()) return;
    const from = $('#note-art').getBoundingClientRect();
    const to = $('.bouquet .basket').getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'flying';
    el.innerHTML = flowerSVG(current.id);
    el.style.left = from.left + from.width / 2 - 30 + 'px';
    el.style.top = from.top + 'px';
    document.body.append(el);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top - from.top - 60;
    requestAnimationFrame(() => { el.style.transform = `translate(${dx}px, ${dy}px) scale(.6) rotate(12deg)`; el.style.opacity = '0.2'; });
    setTimeout(() => el.remove(), 800);
  };

  bed.addEventListener('click', (e) => {
    const btn = e.target.closest('.flower');
    if (btn) open(btn.dataset.id, btn);
  });

  addBtn.addEventListener('click', (e) => {
    if (!current) return;
    if (bouquet.length >= MAX) {
      toast(`Your bouquet is full with ${MAX} flowers. Send it, or start a new one.`);
      return;
    }
    bouquet.push(current.id);
    store.set('bouquet', bouquet);
    fly();
    setTimeout(() => renderBouquet(true), reducedMotion() ? 0 : 600);
    sfx('match');
    burstFrom(e.currentTarget, 6);
    toast(`${current.name} added. Your bouquet has ${bouquet.length} flower${bouquet.length === 1 ? '' : 's'}.`);
  });

  sendBtn.addEventListener('click', () => {
    if (!current) return;
    openShare({
      title: `A ${current.name.toLowerCase()} for you`,
      heading: `Send this ${current.name.toLowerCase()}`,
      preview: `<div class="sp-flower">${flowerSVG(current.id)}</div><p class="sp-note">Your friend will see this ${current.name.toLowerCase()} with its message: “${current.msg.replace(/[<>&]/g, '')}”</p>`,
      gift: { kind: 'flower', id: current.id, name: current.name, note: current.note },
      onShared: markSent,
    });
  });

  $('#bouquet-share').addEventListener('click', () => {
    if (!bouquet.length) return;
    openShare({
      title: 'A bouquet for you',
      heading: 'Send your bouquet',
      preview: `${bouquetArt(bouquet)}<p class="sp-note">Your friend will see this bouquet of ${bouquet.length} flower${bouquet.length === 1 ? '' : 's'} when they open the link.</p>`,
      gift: { kind: 'bouquet', ids: [...bouquet], count: bouquet.length },
      onShared: markSent,
    });
  });

  $('#bouquet-clear').addEventListener('click', () => {
    bouquet = [];
    store.set('bouquet', bouquet);
    renderBouquet();
    sfx('soft');
    toast('Bouquet emptied. Pick some new flowers!');
  });

  renderBouquet();
}

// Used by the gift-link view.
export const flowerById = (id) => (isFlower(id) ? byId.get(id) : undefined);
