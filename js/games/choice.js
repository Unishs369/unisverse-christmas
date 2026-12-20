// Shared engine for the two multiple-choice games: Guess the Christmas Emoji and the Christmas Quiz.
import { $, shuffle, store, burstFrom } from '../core/util.js';
import { sfx } from '../core/audio.js';

/**
 * @param root      the game panel
 * @param key       storage key for the best score
 * @param rounds    how many questions per game
 * @param makeSet   () => array of { prompt, promptClass, options: string[], answer: index, fact? }
 */
export function choiceGame(root, { key, rounds, makeSet, endLine }) {
  const prompt = $('.cg-prompt', root);
  const opts = $('.cg-options', root);
  const feedback = $('.cg-feedback', root);
  const nextBtn = $('.cg-next', root);
  const scoreEl = $('[data-score]', root);
  const roundEl = $('[data-round]', root);
  const bestEl = $('[data-best]', root);
  const bar = $('.cg-progress i', root);
  let set, i, score, answered;

  const showBest = () => { const b = store.get(key, null); bestEl.textContent = b == null ? 'none yet' : `${b} / ${rounds}`; };

  function start() {
    set = makeSet().slice(0, rounds);
    i = 0; score = 0;
    scoreEl.textContent = 0;
    showBest();
    show();
  }

  function show() {
    answered = false;
    const q = set[i];
    roundEl.textContent = `${i + 1} / ${set.length}`;
    bar.style.width = `${(i / set.length) * 100}%`;
    prompt.className = 'cg-prompt ' + (q.promptClass || '');
    prompt.textContent = q.prompt;
    feedback.textContent = '';
    feedback.className = 'cg-feedback';
    nextBtn.hidden = true;
    opts.innerHTML = q.options.map((o, k) => `<button type="button" class="cg-opt" data-k="${k}">${o}</button>`).join('');
  }

  opts.addEventListener('click', (e) => {
    const btn = e.target.closest('.cg-opt');
    if (!btn || answered) return;
    answered = true;
    const q = set[i];
    const k = +btn.dataset.k;
    const buttons = [...opts.children];
    buttons.forEach((b) => (b.disabled = true));
    buttons[q.answer].classList.add('right');
    if (k === q.answer) {
      score++;
      scoreEl.textContent = score;
      feedback.textContent = 'Yes! ' + (q.fact || 'You got it.');
      feedback.classList.add('good');
      sfx('match');
      burstFrom(btn, 8);
    } else {
      btn.classList.add('wrong');
      feedback.textContent = `It was "${q.options[q.answer]}". ` + (q.fact || '');
      sfx('soft');
    }
    nextBtn.textContent = i + 1 < set.length ? 'Next' : 'See my score';
    nextBtn.hidden = false;
    nextBtn.focus();
  });

  nextBtn.addEventListener('click', () => {
    i++;
    if (i < set.length) { show(); sfx('flip'); return; }
    bar.style.width = '100%';
    const best = store.get(key, null);
    const record = best == null || score > best;
    if (record) store.set(key, score);
    showBest();
    prompt.className = 'cg-prompt done';
    prompt.textContent = `${score} / ${set.length}`;
    opts.innerHTML = '';
    feedback.className = 'cg-feedback good';
    feedback.textContent = endLine(score, set.length) + (record && score > 0 ? ' New best score!' : '');
    nextBtn.hidden = true;
    sfx('win');
  });

  $('[data-replay]', root).addEventListener('click', () => { start(); sfx('chime'); });
  start();
}

export const options = (answer, pool, n = 4) => {
  const others = shuffle(pool.filter((p) => p !== answer)).slice(0, n - 1);
  const all = shuffle([answer, ...others]);
  return { options: all, answer: all.indexOf(answer) };
};
