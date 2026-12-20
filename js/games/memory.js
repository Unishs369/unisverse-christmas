// Christmas Memory: match the 8 pairs in as few moves as possible.
import { $, shuffle, store, burstFrom, toast } from '../core/util.js';
import { sfx } from '../core/audio.js';

const CARDS = [
  ['🎄', 'Christmas tree'], ['🎁', 'gift'], ['⛄', 'snowman'], ['🔔', 'bell'],
  ['⭐', 'star'], ['🦌', 'reindeer'], ['🧦', 'stocking'], ['🍪', 'cookie'],
];

export function initMemory(root) {
  const board = $('.mem-board', root);
  const movesEl = $('[data-moves]', root);
  const pairsEl = $('[data-pairs]', root);
  const timeEl = $('[data-time]', root);
  const bestEl = $('[data-best]', root);
  const status = $('.game-status', root);
  let deck, first, lock, moves, pairs, seconds, clock;

  const showBest = () => { const b = store.get('memoryBest', null); bestEl.textContent = b ? `${b} moves` : 'none yet'; };

  function deal() {
    clearInterval(clock);
    clock = null;
    deck = shuffle([...CARDS, ...CARDS]);
    first = null; lock = false; moves = 0; pairs = 0; seconds = 0;
    movesEl.textContent = 0; pairsEl.textContent = '0 / 8'; timeEl.textContent = '0s';
    status.textContent = 'Flip two cards to find a matching pair.';
    board.innerHTML = deck.map(([e], i) => `
      <button class="mcard" type="button" data-i="${i}" aria-label="Card ${i + 1}, face down">
        <span class="mc-in"><span class="mc-back" aria-hidden="true">❄</span><span class="mc-front" aria-hidden="true">${e}</span></span>
      </button>`).join('');
    showBest();
  }

  board.addEventListener('click', (ev) => {
    const card = ev.target.closest('.mcard');
    if (!card || lock || card.classList.contains('up')) return;
    if (!clock) clock = setInterval(() => { seconds++; timeEl.textContent = seconds + 's'; }, 1000);
    const i = +card.dataset.i;
    card.classList.add('up');
    card.setAttribute('aria-label', `Card ${i + 1}, ${deck[i][1]}`);
    sfx('flip');
    if (!first) { first = card; return; }
    moves++;
    movesEl.textContent = moves;
    const a = deck[+first.dataset.i][0];
    const b = deck[i][0];
    if (a === b) {
      first.classList.add('matched');
      card.classList.add('matched');
      first.setAttribute('aria-label', `Card ${+first.dataset.i + 1}, ${deck[i][1]}, matched`);
      card.setAttribute('aria-label', `Card ${i + 1}, ${deck[i][1]}, matched`);
      first = null;
      pairs++;
      pairsEl.textContent = `${pairs} / 8`;
      sfx('match');
      burstFrom(card, 6);
      status.textContent = `A pair of ${deck[i][1]}s!`;
      if (pairs === 8) win();
    } else {
      lock = true;
      const prev = first;
      first = null;
      status.textContent = 'Not quite. Try again!';
      setTimeout(() => {
        [prev, card].forEach((c) => {
          c.classList.remove('up');
          c.setAttribute('aria-label', `Card ${+c.dataset.i + 1}, face down`);
        });
        lock = false;
      }, 850);
    }
  });

  function win() {
    clearInterval(clock);
    const best = store.get('memoryBest', null);
    const record = !best || moves < best;
    if (record) store.set('memoryBest', moves);
    showBest();
    sfx('win');
    status.textContent = `You matched them all in ${moves} moves and ${seconds}s!${record ? ' A new best score!' : ''}`;
    toast(record ? 'New best score in Memory!' : 'All pairs found. Wonderful!');
  }

  $('[data-replay]', root).addEventListener('click', () => { deal(); sfx('chime'); });
  deal();
  return { stop() {} };
}
