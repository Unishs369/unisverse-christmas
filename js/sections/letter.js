// A little message for you: the envelope and the letter.
import { $, burstFrom, reducedMotion } from '../core/util.js';
import { currentSeason } from '../core/season.js';
import { sfx } from '../core/audio.js';
import { letter, nyLetter } from '../data/content.js';

export function initLetter() {
  const activeLetter = currentSeason() === 'newyear' ? nyLetter : letter;
  const body = $('#letter-body');
  body.innerHTML = activeLetter.map((p, i) => (i === 0 ? `<p class="salute">${p}</p>` : `<p>${p}</p>`)).join('');
  const env = $('#envelope');
  const paper = $('#letter');
  const toggle = (open) => {
    env.classList.toggle('open', open);
    env.setAttribute('aria-expanded', String(open));
    env.setAttribute('aria-label', open ? 'Envelope opened. Your letter is below.' : 'Open the envelope');
    $('#env-hint').textContent = open ? 'Your letter is open below' : 'Tap the envelope to open it';
    paper.hidden = !open;
    $('#letter-close').hidden = !open;
    if (open) {
      sfx('sparkle');
      burstFrom(env, 12);
      setTimeout(() => paper.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' }), reducedMotion() ? 0 : 900);
    } else sfx('soft');
  };
  env.addEventListener('click', () => toggle(!env.classList.contains('open')));
  $('#letter-close').addEventListener('click', () => {
    toggle(false);
    env.focus();
  });
}
