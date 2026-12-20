// The Fun Corner: tabbed panel holding the five mini-games.
import { $, $$, shuffle } from '../core/util.js';
import { sfx } from '../core/audio.js';
import { initMemory } from './memory.js';
import { initStars } from './stars.js';
import { initWheel } from './wheel.js';
import { choiceGame, options } from './choice.js';
import { emojiPuzzles, quiz } from '../data/content.js';

export function initGames() {
  const games = {
    memory: initMemory($('#g-memory')),
    stars: initStars($('#g-stars')),
    wheel: initWheel($('#g-wheel')),
  };

  choiceGame($('#g-emoji'), {
    key: 'emojiBest',
    rounds: 8,
    makeSet: () => shuffle(emojiPuzzles).map((p) => ({
      prompt: p.e,
      promptClass: 'emoji',
      ...options(p.a, emojiPuzzles.map((x) => x.a)),
    })),
    endLine: (s, n) => (s === n ? 'Perfect! You speak fluent Christmas emoji.' : s >= n / 2 ? 'Lovely guessing! You know your Christmas.' : 'Every guess was a little bit of fun. Play again?'),
  });

  choiceGame($('#g-quiz'), {
    key: 'quizBest',
    rounds: 8,
    makeSet: () => shuffle(quiz).map((q) => {
      const o = options(q.o[q.a], q.o);
      return { prompt: q.q, promptClass: 'question', ...o, fact: q.f };
    }),
    endLine: (s, n) => (s === n ? 'A perfect score. You are a true Christmas expert!' : s >= n / 2 ? 'Wonderful! You clearly love this season.' : 'Now you know some new Christmas facts. Try again?'),
  });

  const tabs = $$('[role="tab"]', $('#game-tabs'));
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (tab.dataset.game !== 'stars') games.stars.stop();
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(t); sfx('flip'); });
    t.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j != null) { e.preventDefault(); select(tabs[j], true); }
    });
  });
}
