// Greeting cards carousel, gift boxes and the big surprise.
import { $, $$, bag, pick, burstFrom, confetti, reducedMotion } from '../core/util.js';
import { currentSeason } from '../core/season.js';
import { sfx } from '../core/audio.js';
import { greetingCards, giftMessages, surprises, wishes, nyGreetingCards, nySurprises, nyWishes } from '../data/content.js';

const GIFT_STYLES = [
  ['#d43350', '#f4c14f'], ['#7fd4b0', '#e2557a'], ['#b9a9f2', '#ffffff'],
  ['#ff9cba', '#7a68c0'], ['#f4c14f', '#d43350'], ['#ffffff', '#3f9d78'],
];

export function initGifts() {
  const isNY = currentSeason() === 'newyear';
  const activeCards = isNY ? nyGreetingCards : greetingCards;
  const activeSurprises = isNY ? nySurprises : surprises;
  const activeWishes = isNY ? nyWishes : wishes;

  if (isNY) {
    const kicker = $('#gifts .kicker');
    const title = $('#gifts-title');
    const intro = $('#gifts .intro');
    const surpriseBtn = $('#surprise-btn');
    if (kicker) kicker.textContent = 'New Year wishes and surprises';
    if (title) title.textContent = 'New Year cards and gifts, all for you';
    if (intro) intro.textContent = 'Flip through the cards, then unwrap the presents. Each one hides a little New Year surprise.';
    if (surpriseBtn) surpriseBtn.textContent = 'Open Your New Year Surprise';
  }

  // Cards carousel
  const track = $('#cards');
  track.innerHTML = activeCards.map((c, i) => `
    <article class="gcard v-${c.v}" aria-roledescription="card" aria-label="Card ${i + 1} of ${activeCards.length}">
      <div class="gcard-deco" aria-hidden="true"></div>
      <h3>${c.title}</h3>
      <p>${c.text}</p>
      <span class="gsig">with love, Unisverse</span>
    </article>`).join('');
  const cards = $$('.gcard', track);
  const nearest = () => {
    const x = track.scrollLeft;
    let best = 0;
    cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - track.offsetLeft - x) < Math.abs(cards[best].offsetLeft - track.offsetLeft - x)) best = i; });
    return best;
  };
  const go = (d) => {
    const i = Math.max(0, Math.min(cards.length - 1, nearest() + d));
    track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth' });
    sfx('flip');
  };
  $('#cards-prev').addEventListener('click', () => go(-1));
  $('#cards-next').addEventListener('click', () => go(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  // Gift boxes
  const nextGift = bag(giftMessages);
  const grid = $('#gift-grid');
  grid.innerHTML = GIFT_STYLES.map(([box, ribbon], i) => `
    <div class="gift-tile">
      <button class="gift" type="button" style="--box:${box};--ribbon:${ribbon};--i:${i}" aria-label="Open gift ${i + 1}" aria-expanded="false">
        <span class="lid"><span class="bow"></span></span>
        <span class="box"></span>
      </button>
      <p class="gift-msg" aria-live="polite"></p>
      <button class="rewrap" type="button" hidden>Wrap it again</button>
    </div>`).join('');
  let opened = 0;
  const openedEl = $('#gifts-opened');
  grid.addEventListener('click', (e) => {
    const gift = e.target.closest('.gift');
    const rewrap = e.target.closest('.rewrap');
    const tile = e.target.closest('.gift-tile');
    if (gift && !gift.classList.contains('open')) {
      gift.classList.add('open');
      gift.setAttribute('aria-expanded', 'true');
      gift.setAttribute('aria-label', `Gift ${[...grid.children].indexOf(tile) + 1}, opened`);
      $('.gift-msg', tile).textContent = nextGift();
      $('.rewrap', tile).hidden = false;
      opened++;
      openedEl.textContent = opened;
      sfx('pop');
      burstFrom(gift, 12);
    } else if (rewrap) {
      const g = $('.gift', tile);
      g.classList.remove('open');
      g.setAttribute('aria-expanded', 'false');
      g.setAttribute('aria-label', `Open gift ${[...grid.children].indexOf(tile) + 1}`);
      $('.gift-msg', tile).textContent = '';
      rewrap.hidden = true;
      sfx('flip');
      g.focus();
    }
  });

  // The big surprise
  const dlg = $('#surprise');
  const nextSurprise = bag(activeSurprises);
  const showSurprise = () => {
    $('#surprise-text').textContent = nextSurprise();
    $('#surprise-wish').textContent = pick(activeWishes);
    const big = $('#big-gift');
    big.classList.remove('open');
    void big.offsetWidth;
    big.classList.add('open');
    confetti();
    sfx('win');
  };
  $('#surprise-btn').addEventListener('click', () => {
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    showSurprise();
  });
  $('#surprise-again').addEventListener('click', showSurprise);
  $('#surprise-close').addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
