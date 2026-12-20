// Small shared helpers.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Returns a function that hands out items in random order without repeats
// until every item has been seen once.
export function bag(items) {
  let pool = [];
  let last;
  return () => {
    if (!pool.length) {
      pool = shuffle(items);
      if (pool.length > 1 && pool[0] === last) pool.push(pool.shift());
    }
    last = pool.shift();
    return last;
  };
}

export const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('unisverse:' + key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem('unisverse:' + key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  },
};

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// A little burst of hearts and sparkles at a point on screen.
const BURST = ['♥', '✦', '♥', '❄', '✧', '♥'];
const BURST_COLORS = ['#ff7aa2', '#f4c14f', '#ff9cba', '#9fd8c1', '#b9a9f2', '#d43350'];
export function burst(x, y, count = 10) {
  if (reducedMotion()) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'burst';
    s.textContent = BURST[i % BURST.length];
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const d = 50 + Math.random() * 60;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.color = BURST_COLORS[i % BURST_COLORS.length];
    s.style.setProperty('--dx', Math.cos(a) * d + 'px');
    s.style.setProperty('--dy', Math.sin(a) * d - 30 + 'px');
    s.style.fontSize = 12 + Math.random() * 12 + 'px';
    s.addEventListener('animationend', () => s.remove());
    frag.append(s);
  }
  document.body.append(frag);
}

export function burstFrom(el, count) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, count);
}

export function confetti(count = 70) {
  if (reducedMotion()) return;
  const colors = ['#ff7aa2', '#f4c14f', '#9fd8c1', '#b9a9f2', '#d43350', '#ffffff'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--x', (Math.random() - 0.5) * 200 + 'px');
    c.style.setProperty('--r', Math.random() * 720 + 'deg');
    c.style.animationDuration = 2.2 + Math.random() * 1.8 + 's';
    c.style.animationDelay = Math.random() * 0.4 + 's';
    c.addEventListener('animationend', () => c.remove());
    frag.append(c);
  }
  document.body.append(frag);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
