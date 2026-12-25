// Hero: the Enter Wonderland button and floating particles.
import { $, pick, burstFrom, reducedMotion } from '../core/util.js';
import { currentSeason } from '../core/season.js';
import { sfx } from '../core/audio.js';

export function countdownText(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const today = new Date(y, m, d);
  const season = currentSeason(now);

  if (season === 'newyear') {
    if (m === 0 && d === 1) return 'Happy New Year 2027! 🎆';
    if (m === 0) return 'Happy New Year! The magic continues. ✨';
    // Dec 26–30: countdown to midnight
    if (m === 11 && d === 31) return 'Tonight is the night! Happy New Year\u2019s Eve! 🎆';
    const nyYear = y + 1;
    const daysLeft = Math.round((new Date(nyYear, 0, 1) - today) / 86400000);
    return `${daysLeft} day${daysLeft === 1 ? '' : 's'} until ${nyYear}! 🎆`;
  }

  if (m === 11 && d === 25) return 'It is Christmas Day! Merry Christmas! 🎄';
  if (m === 11 && d === 24) return 'It is Christmas Eve. Just one more sleep!';
  if (m === 11 && d > 25) return 'Merry Christmas, and a very happy new year! ✨';
  if (m === 0 && d <= 6) return 'Happy new year! The Christmas magic is still here. ✨';
  const days = Math.round((new Date(y, 11, 25) - today) / 86400000);
  return `${days} sleeps until Christmas`;
}

export function initHero() {
  const season = currentSeason();
  const isNY = season === 'newyear';

  $('#countdown').textContent = countdownText();

  if (isNY) {
    const merry = $('.merry');
    const title = $('#hero-title');
    if (merry) merry.textContent = 'Happy New Year 2027';
    if (title) title.textContent = 'Welcome to Your Sparkling New Year Wonderland!';
    const lead = $('.lead');
    if (lead) lead.textContent = 'A little place filled with fireworks, warm wishes, golden dreams and new beginnings.';
    const enter = $('#enter-btn');
    if (enter) {
      enter.innerHTML = '';
      enter.append(document.createTextNode('Enter Wonderland '));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M12 4v13m0 0l-5-5m5 5l5-5');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '2.4');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      svg.append(path);
      enter.append(svg);
    }
  }

  const enter = $('#enter-btn');
  enter.addEventListener('click', () => {
    sfx('sparkle');
    burstFrom(enter, 14);
    $('#welcome').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    $('#welcome').focus({ preventScroll: true });
  });

  // Floating particles: hearts for Christmas, sparkle stars for New Year.
  const layer = $('#hearts');
  let heartTimer = null;
  const spawn = () => {
    if (document.hidden || reducedMotion()) return;
    const h = document.createElement('span');
    h.className = 'float-heart';
    if (isNY) {
      h.textContent = pick(['✦', '✧', '★', '⭐', '✨']);
      h.style.color = pick(['#f4c14f', '#ffe9a3', '#ffb3c8', '#b9a9f2', '#fff']);
    } else {
      h.textContent = '♥';
      h.style.color = pick(['#ff8fb0', '#ffb3c8', '#f7a1c4', '#e86f95', '#c9b8ff']);
    }
    h.style.left = 4 + Math.random() * 92 + '%';
    h.style.fontSize = 14 + Math.random() * 18 + 'px';
    h.style.animationDuration = 7 + Math.random() * 5 + 's';
    h.addEventListener('animationend', () => h.remove());
    layer.append(h);
  };
  const heroObserver = new IntersectionObserver(([e]) => {
    clearInterval(heartTimer);
    if (e.isIntersecting) heartTimer = setInterval(spawn, 1300);
  });
  heroObserver.observe($('#home'));
}
