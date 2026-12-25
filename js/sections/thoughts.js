// Positive thoughts: a new uplifting thought on every click.
import { $, bag, burstFrom } from '../core/util.js';
import { currentSeason } from '../core/season.js';
import { sfx } from '../core/audio.js';
import { thoughts, nyThoughts } from '../data/content.js';

export function initThoughts() {
  const allThoughts = currentSeason() === 'newyear' ? [...thoughts, ...nyThoughts] : thoughts;
  const next = bag(allThoughts.slice(1));
  const text = $('#thought-text');
  const cat = $('#thought-cat');
  const count = $('#thought-count');
  const card = $('#thought-card');
  let n = 1;
  $('#thought-total').textContent = allThoughts.length;
  $('#thought-btn').addEventListener('click', (e) => {
    const t = next();
    n++;
    card.classList.remove('pop');
    void card.offsetWidth; // restart the animation
    card.classList.add('pop');
    text.textContent = t.t;
    cat.textContent = t.c;
    count.textContent = n;
    sfx('chime');
    burstFrom(e.currentTarget, 8);
  });
}
