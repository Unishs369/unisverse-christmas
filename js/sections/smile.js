// The Smile-o-matic compliment machine.
import { $, bag, store, burstFrom, reducedMotion } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { compliments } from '../data/content.js';

export function initSmile() {
  const next = bag(compliments);
  const ticket = $('#ticket');
  const text = $('#ticket-text');
  const machine = $('#machine');
  const counter = $('#smile-count');
  let smiles = Math.max(0, Number(store.get('smiles', 0)) || 0);
  counter.textContent = smiles;
  let busy = false;
  $('#smile-btn').addEventListener('click', async (e) => {
    if (busy) return;
    busy = true;
    burstFrom(e.currentTarget, 10);
    sfx('pop');
    machine.classList.add('working');
    ticket.classList.remove('out');
    await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 450));
    text.textContent = next();
    ticket.classList.add('out');
    machine.classList.remove('working');
    smiles++;
    store.set('smiles', smiles);
    counter.textContent = smiles;
    busy = false;
  });
}
