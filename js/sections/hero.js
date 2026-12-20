// Hero: the Enter Wonderland button and floating hearts.
import { $, pick, burstFrom, reducedMotion } from '../core/util.js';
import { sfx } from '../core/audio.js';

// Days until Christmas, counted on the visitor's own calendar.
export function countdownText(now = new Date()) {
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  if (now.getMonth() === 11 && now.getDate() === 25) return 'It is Christmas Day! Merry Christmas! 🎄';
  if (now.getMonth() === 11 && now.getDate() === 24) return 'It is Christmas Eve. Just one more sleep!';
  if (now.getMonth() === 11 && now.getDate() > 25) return 'Merry Christmas, and a very happy new year! ✨';
  if (now.getMonth() === 0 && now.getDate() <= 6) return 'Happy new year! The Christmas magic is still here. ✨';
  const days = Math.round((new Date(y, 11, 25) - today) / 86400000);
  return `${days} sleeps until Christmas`;
}

export function initHero() {
  $('#countdown').textContent = countdownText();

  const enter = $('#enter-btn');
  enter.addEventListener('click', () => {
    sfx('sparkle');
    burstFrom(enter, 14);
    $('#welcome').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    $('#welcome').focus({ preventScroll: true });
  });

  // Gentle floating hearts rising through the hero.
  const layer = $('#hearts');
  let heartTimer = null;
  const spawn = () => {
    if (document.hidden || reducedMotion()) return;
    const h = document.createElement('span');
    h.className = 'float-heart';
    h.textContent = '♥';
    h.style.left = 4 + Math.random() * 92 + '%';
    h.style.fontSize = 14 + Math.random() * 18 + 'px';
    h.style.animationDuration = 7 + Math.random() * 5 + 's';
    h.style.color = pick(['#ff8fb0', '#ffb3c8', '#f7a1c4', '#e86f95', '#c9b8ff']);
    h.addEventListener('animationend', () => h.remove());
    layer.append(h);
  };
  const heroObserver = new IntersectionObserver(([e]) => {
    clearInterval(heartTimer);
    if (e.isIntersecting) heartTimer = setInterval(spawn, 1300);
  });
  heroObserver.observe($('#home'));
}
