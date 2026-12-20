// Illustration helpers: flowers, fairy lights, twinkling stars, tree bulbs.

const petals = (n, cx, cy, rx, ry, dist, fill, rot0 = 0, extra = '') =>
  Array.from({ length: n }, (_, i) => {
    const a = rot0 + (360 / n) * i;
    return `<ellipse cx="${cx}" cy="${cy - dist}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${a} ${cx} ${cy})" ${extra}/>`;
  }).join('');

const STEM = `<path d="M50 168 C47 140 54 110 50 72" stroke="#4f9e6f" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M50 128 C36 122 28 110 29 100 C41 101 50 112 50 128Z" fill="#6cc08b"/>
<path d="M51 145 C64 140 73 128 72 119 C60 121 52 131 51 145Z" fill="#5bb27e"/>`;

const HEADS = {
  rose: () => `${STEM}
    <path d="M38 76 Q50 86 62 76 L58 70 L42 70Z" fill="#5bb27e"/>
    ${petals(5, 50, 52, 13, 15, 11, '#f7a8c4')}
    <circle cx="50" cy="52" r="16" fill="#ef7aa0"/>
    <path d="M50 52 m-2 0 a4 4 0 1 1 6 3 a8 8 0 1 1 -12 -8 a12 12 0 1 1 18 13" stroke="#d24f7d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M38 46 q4 -6 10 -7" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  tulip: () => `${STEM}
    <path d="M31 36 Q28 74 50 78 Q72 74 69 36 L60 50 L50 30 L40 50Z" fill="#ff7f9f"/>
    <path d="M50 30 L60 50 Q62 66 50 78 Q40 66 40 50Z" fill="#ff99b4"/>
    <path d="M60 50 L69 36 Q72 70 52 78 Q64 66 60 50Z" fill="#e8607f"/>
    <path d="M36 44 q0 14 6 22" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  daisy: () => `${STEM}
    ${petals(12, 50, 52, 5.5, 14, 15, '#ffffff', 0, 'stroke="#eadbe6" stroke-width="1"')}
    <circle cx="50" cy="52" r="9" fill="#ffcf3f"/><circle cx="47" cy="49" r="3" fill="#ffe89a"/>`,
  sunflower: () => `${STEM}
    ${petals(16, 50, 50, 6, 14, 20, '#f5b72a', 11)}
    ${petals(16, 50, 50, 6, 14, 19, '#ffd24a')}
    <circle cx="50" cy="50" r="14" fill="#7a4b2a"/>
    ${[[-5, -4], [4, -6], [6, 3], [-3, 5], [0, 0], [-7, 2], [3, 8]].map(([x, y]) => `<circle cx="${50 + x}" cy="${50 + y}" r="1.6" fill="#a8703f"/>`).join('')}`,
  cherry: () => `
    <path d="M50 168 C52 140 46 118 54 96 C60 80 52 66 62 46" stroke="#8a5a44" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M53 104 C42 96 36 86 34 70" stroke="#8a5a44" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M56 88 q10 -2 16 -10" stroke="#8a5a44" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${[[34, 62], [62, 42], [73, 74], [50, 120]].map(([x, y]) => `${petals(5, x, y, 6.5, 8.5, 7, '#ffc4d8')}<circle cx="${x}" cy="${y}" r="3" fill="#e8638f"/>`).join('')}
    <path d="M56 136 C66 132 72 124 71 116 C61 118 56 126 56 136Z" fill="#7cc79a"/>`,
  lavender: () => `<path d="M50 168 C49 130 51 100 50 28" stroke="#5aa577" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M50 150 C38 140 34 126 36 116 C46 122 50 134 50 150Z" fill="#6cc08b"/>
    ${Array.from({ length: 11 }, (_, i) => {
      const y = 26 + i * 6.2;
      const s = i % 2 ? 1 : -1;
      const c = ['#9b85d6', '#b49ce8', '#8a72c8'][i % 3];
      return `<ellipse cx="${50 + s * 5}" cy="${y}" rx="4.6" ry="6.4" fill="${c}" transform="rotate(${s * 22} ${50 + s * 5} ${y})"/>`;
    }).join('')}
    <ellipse cx="50" cy="22" rx="4" ry="5.5" fill="#b49ce8"/>`,
  poinsettia: () => `${STEM}
    ${petals(6, 50, 52, 9, 13, 26, '#3f9d6c', 30)}
    ${petals(8, 50, 52, 7.5, 18, 15, '#e23d4d')}
    ${petals(8, 50, 52, 6, 13, 12, '#c62a3e', 22.5)}
    ${[[0, 0], [-3, -3], [3, -2], [2, 3], [-2, 3]].map(([x, y]) => `<circle cx="${50 + x}" cy="${52 + y}" r="2" fill="#ffd24a"/>`).join('')}`,
  forget: () => `<path d="M50 168 C48 140 52 110 50 80 M50 96 C42 82 38 70 38 54 M50 90 C58 78 62 64 60 46 M50 104 C60 96 66 86 67 70" stroke="#4f9e6f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M50 132 C36 126 30 114 31 104 C42 106 50 116 50 132Z" fill="#6cc08b"/>
    ${[[38, 48], [60, 40], [50, 66], [67, 64], [32, 66], [48, 34], [72, 48]].map(([x, y]) => `${petals(5, x, y, 4.6, 5.2, 4.6, '#7fb3f5')}<circle cx="${x}" cy="${y}" r="2.4" fill="#ffe066"/>`).join('')}`,
};

export function flowerSVG(id, cls = '') {
  if (!Object.hasOwn(HEADS, id)) return '';
  return `<svg class="${cls}" viewBox="0 0 100 170" aria-hidden="true" focusable="false">${HEADS[id]()}</svg>`;
}

// A sagging string of fairy lights across a container.
export function stringLights(el) {
  const W = Math.max(320, Math.round(el.clientWidth || 1000)), H = 70;
  const count = Math.max(6, Math.round(W / 62));
  const colors = ['#ff6f91', '#f4c14f', '#7fd4b0', '#b9a9f2', '#ff9cba', '#ffffff'];
  const sags = W < 700 ? 2 : 3;
  const p = el.id || "sl";
  let wire = `M0 8`;
  const seg = W / sags;
  for (let i = 0; i < sags; i++) wire += ` Q${seg * i + seg / 2} ${H - 18} ${seg * (i + 1)} 8`;
  const bulbs = Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) / count) * W;
    const s = Math.floor(x / seg);
    const t = (x - s * seg) / seg;
    const y = 8 + 2 * t * (1 - t) * (H - 26) + 2;
    const c = colors[i % colors.length];
    const d = ((i * 0.37) % 2).toFixed(2);
    return `<g class="bulb" style="--d:${d}s"><circle cx="${x}" cy="${y + 9}" r="15" fill="url(#${p}g${i % colors.length})" class="halo"/><rect x="${x - 3}" y="${y - 2}" width="6" height="6" rx="1.5" fill="#6d6170"/><ellipse cx="${x}" cy="${y + 9}" rx="5" ry="7.5" fill="${c}"/></g>`;
  }).join('');
  const defs = colors.map((c, i) => `<radialGradient id="${p}g${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H + 10}" aria-hidden="true"><defs>${defs}</defs><path d="${wire}" stroke="#7b6a7f" stroke-width="2" fill="none"/>${bulbs}</svg>`;
}

// Scatter little twinkling stars in an element.
export function sky(el, count = 24) {
  el.innerHTML = Array.from({ length: count }, () => {
    const s = 6 + Math.random() * 12;
    return `<i class="twinkle" style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;--d:${(Math.random() * 3).toFixed(2)}s;--t:${(2.5 + Math.random() * 3).toFixed(2)}s"></i>`;
  }).join('');
}

// Fairy-light bulbs along the tree garlands (quadratic curves).
export function treeBulbs(g, garlands) {
  const colors = ['#ff6f91', '#f4c14f', '#ffffff', '#9fe3c6', '#c9b8ff'];
  let k = 0;
  g.innerHTML = garlands.map(([x0, y0, cx, cy, x1, y1, n]) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1;
      const c = colors[k % colors.length];
      const d = ((k++ * 0.43) % 2.4).toFixed(2);
      return `<g class="bulb" style="--d:${d}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${c}" opacity=".35" class="halo"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${c}"/></g>`;
    }).join('')
  ).join('');
}
