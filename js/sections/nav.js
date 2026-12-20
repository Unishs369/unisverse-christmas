// Navigation, sound toggles and the back-to-top button.
import { $, $$, toast, reducedMotion } from '../core/util.js';
import { sfx, setSfx, isSfxOn, setMusic, isMusicOn } from '../core/audio.js';

export function initNav() {
  const links = $$('.nav-links a');
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const navObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.removeAttribute('aria-current'));
      const a = byId.get(e.target.id);
      if (a) {
        a.setAttribute('aria-current', 'true');
        const row = a.parentElement;
        if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: a.offsetLeft - row.clientWidth / 2 + a.offsetWidth / 2 });
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach((s) => navObserver.observe(s));

  const top = $('#to-top');
  const onScroll = () => top.classList.toggle('show', scrollY > 700);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    $('#home').focus({ preventScroll: true });
  });

  const music = $('#music-btn');
  const sound = $('#sfx-btn');
  const syncButtons = () => {
    music.setAttribute('aria-pressed', String(isMusicOn()));
    music.querySelector('.lbl').textContent = isMusicOn() ? 'Music on' : 'Music off';
    sound.setAttribute('aria-pressed', String(isSfxOn()));
    sound.querySelector('.lbl').textContent = isSfxOn() ? 'Sounds on' : 'Sounds off';
  };
  music.addEventListener('click', () => {
    const on = setMusic(!isMusicOn());
    syncButtons();
    toast(on ? 'Playing a soft music-box "Silent Night"' : 'Music paused');
  });
  sound.addEventListener('click', () => {
    setSfx(!isSfxOn());
    syncButtons();
    sfx('chime');
    toast(isSfxOn() ? 'Sound effects on' : 'Sound effects muted');
  });
  syncButtons();
}
