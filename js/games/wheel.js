// Spin the Happiness Wheel: lands on a compliment, a wish, a positive thought or a little joy.
import { $, bag, burstFrom, reducedMotion } from '../core/util.js';
import { sfx } from '../core/audio.js';
import * as C from '../data/content.js';

const SEGMENTS = [
  { label: 'Smile', kind: 'A compliment for you', color: '#ffc4d6' },
  { label: 'Wish', kind: 'A Christmas wish', color: '#c9f0dd' },
  { label: 'Thought', kind: 'A happy thought', color: '#ddd3fb' },
  { label: 'Joy', kind: 'A little joy to try today', color: '#ffe7a8' },
  { label: 'Smile', kind: 'A compliment for you', color: '#ff9cba' },
  { label: 'Wish', kind: 'A Christmas wish', color: '#9fe3c6' },
  { label: 'Thought', kind: 'A happy thought', color: '#c3b4f5' },
  { label: 'Joy', kind: 'A little joy to try today', color: '#fff3d6' },
];

export function initWheel(root) {
  const svg = $('.wheel', root);
  const btn = $('.spin-btn', root);
  const kindEl = $('.wheel-kind', root);
  const textEl = $('.wheel-text', root);
  const spinsEl = $('[data-spins]', root);
  const pools = {
    Smile: bag(C.compliments),
    Wish: bag(C.wishes),
    Thought: bag(C.thoughts.map((t) => t.t)),
    Joy: bag(C.littleJoys),
  };
  const R = 140, cx = 150, cy = 150, n = SEGMENTS.length, step = 360 / n;
  const pt = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  svg.innerHTML = `<g class="wheel-rot">${SEGMENTS.map((s, i) => {
    const [x0, y0] = pt(i * step, R);
    const [x1, y1] = pt((i + 1) * step, R);
    return `<path d="M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${s.color}" stroke="#fff" stroke-width="3"/>
      <text x="${cx}" y="${cy - R * 0.64}" transform="rotate(${i * step + step / 2} ${cx} ${cy})" text-anchor="middle" dominant-baseline="middle">${s.label}</text>`;
  }).join('')}<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d43350" stroke-width="6"/>
  ${Array.from({ length: n }, (_, i) => { const [x, y] = pt(i * step, R); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4" fill="#f4c14f"/>`; }).join('')}
  </g><circle cx="${cx}" cy="${cy}" r="26" fill="#d43350"/><circle cx="${cx}" cy="${cy}" r="20" fill="#fff6e9"/><path d="M${cx} ${cy - 9} l2.6 5.4 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.9z" fill="#f4c14f"/>`;
  const rot = $('.wheel-rot', svg);
  let angle = 0, spinning = false, spins = 0;

  btn.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    btn.disabled = true;
    const k = Math.floor(Math.random() * n);
    const center = k * step + step / 2 + (Math.random() - 0.5) * step * 0.6;
    const target = (360 - center + 360) % 360;
    const extra = ((target - (angle % 360)) + 360) % 360;
    angle += 360 * 5 + extra;
    const dur = reducedMotion() ? 600 : 4200;
    rot.style.transition = `transform ${dur}ms cubic-bezier(.15,.7,.2,1)`;
    rot.style.transform = `rotate(${angle}deg)`;
    kindEl.textContent = 'Spinning…';
    textEl.textContent = '';
    // a few ticks that slow down with the wheel
    if (!reducedMotion()) [0, 120, 260, 420, 620, 860, 1150, 1500, 1950, 2500, 3150].forEach((t) => setTimeout(() => sfx('tick'), t));
    setTimeout(() => {
      const s = SEGMENTS[k];
      kindEl.textContent = s.kind;
      textEl.textContent = pools[s.label]();
      spins++;
      spinsEl.textContent = spins;
      spinning = false;
      btn.disabled = false;
      btn.textContent = 'Spin again';
      sfx('win');
      burstFrom(svg, 14);
    }, dur + 60);
  });
  return { stop() {} };
}
