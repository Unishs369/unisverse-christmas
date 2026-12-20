// Catch the Falling Stars: move the sleigh to catch stars and hearts for 30 seconds.
import { $, store, toast } from '../core/util.js';
import { sfx } from '../core/audio.js';

const ROUND = 30;
const TYPES = [
  { kind: 'star', pts: 1, color: '#f4c14f', chance: 0.72, r: 13 },
  { kind: 'heart', pts: 2, color: '#ff7aa2', chance: 0.2, r: 13 },
  { kind: 'big', pts: 5, color: '#ffffff', chance: 0.08, r: 17 },
];

function starPath(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
}

function heartPath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  ctx.closePath();
}

export function initStars(root) {
  const canvas = $('canvas', root);
  const ctx = canvas.getContext('2d');
  const overlay = $('.stars-overlay', root);
  const overlayTitle = $('.stars-overlay h4', root);
  const overlayText = $('.stars-overlay p', root);
  const startBtn = $('.stars-start', root);
  const scoreEl = $('[data-score]', root);
  const timeEl = $('[data-time]', root);
  const bestEl = $('[data-best]', root);

  let w = 0, h = 0, dpr = 1;
  let items = [], pops = [], score = 0, left = ROUND, running = false, raf = 0, last = 0, spawnIn = 0;
  const player = { x: 0, tx: 0, w: 84, keys: 0 };

  const showBest = () => { bestEl.textContent = store.get('starsBest', 0); };

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    player.w = Math.max(70, Math.min(110, w * 0.16));
    if (!player.x) player.x = player.tx = w / 2;
    player.x = Math.min(Math.max(player.x, player.w / 2), w - player.w / 2);
    player.tx = player.x;
    if (!running) draw();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  function spawn() {
    let roll = Math.random();
    const t = TYPES.find((x) => (roll -= x.chance) < 0) || TYPES[0];
    const speedUp = 1 + (ROUND - left) / ROUND;
    items.push({ ...t, x: 20 + Math.random() * (w - 40), y: -20, vy: (90 + Math.random() * 70) * speedUp, rot: 0, vr: (Math.random() - 0.5) * 3 });
  }

  function drawSleigh() {
    const px = player.x, py = h - 30, pw = player.w;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(px, h - 8, pw * 0.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    // runners
    ctx.strokeStyle = '#f4c14f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px - pw * 0.5, py + 16); ctx.lineTo(px + pw * 0.42, py + 16); ctx.quadraticCurveTo(px + pw * 0.58, py + 16, px + pw * 0.56, py + 4); ctx.stroke();
    // body
    ctx.fillStyle = '#d43350';
    ctx.beginPath();
    ctx.moveTo(px - pw * 0.48, py - 14);
    ctx.lineTo(px + pw * 0.3, py - 14);
    ctx.quadraticCurveTo(px + pw * 0.52, py - 14, px + pw * 0.48, py + 10);
    ctx.lineTo(px - pw * 0.42, py + 10);
    ctx.quadraticCurveTo(px - pw * 0.52, py + 10, px - pw * 0.48, py - 14);
    ctx.fill();
    ctx.fillStyle = '#ff6f87';
    ctx.fillRect(px - pw * 0.44, py - 14, pw * 0.74, 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px - pw * 0.15, py - 2, 4, 0, Math.PI * 2); ctx.arc(px + pw * 0.12, py - 2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw() {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#163b33');
    g.addColorStop(1, '#2c5a4c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // snowy ground
    ctx.fillStyle = '#f6f0f4';
    ctx.beginPath(); ctx.moveTo(0, h - 14); ctx.quadraticCurveTo(w / 2, h - 30, w, h - 14); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    for (const it of items) {
      ctx.fillStyle = it.color;
      if (it.kind === 'heart') heartPath(ctx, it.x, it.y, it.r);
      else starPath(ctx, it.x, it.y, it.r, it.rot);
      ctx.fill();
      if (it.kind === 'big') { ctx.strokeStyle = '#f4c14f'; ctx.lineWidth = 2.5; ctx.stroke(); }
    }
    ctx.font = '800 18px Nunito, system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const p of pops) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillText(`+${p.pts}`, p.x, p.y);
    }
    ctx.globalAlpha = 1;
    drawSleigh();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    left -= dt;
    if (left <= 0) return end();
    timeEl.textContent = Math.ceil(left) + 's';
    if (player.keys) player.tx += player.keys * 520 * dt;
    player.tx = Math.min(Math.max(player.tx, player.w / 2), w - player.w / 2);
    player.x += (player.tx - player.x) * Math.min(1, dt * 14);
    spawnIn -= dt;
    if (spawnIn <= 0) { spawn(); spawnIn = 0.62 - 0.3 * ((ROUND - left) / ROUND); }
    const catchY = h - 46;
    for (const it of items) {
      it.y += it.vy * dt;
      it.rot += it.vr * dt;
      if (!it.done && it.y + it.r >= catchY && it.y - it.r <= catchY + 20 && Math.abs(it.x - player.x) < player.w / 2 + it.r * 0.6) {
        it.done = true;
        score += it.pts;
        scoreEl.textContent = score;
        pops.push({ x: it.x, y: catchY - 10, pts: it.pts, life: 1, color: it.kind === 'heart' ? '#ff9cba' : '#ffe08a' });
        sfx('catch');
      }
    }
    items = items.filter((it) => !it.done && it.y < h + 30);
    for (const p of pops) { p.y -= 40 * dt; p.life -= dt * 1.4; }
    pops = pops.filter((p) => p.life > 0);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    items = []; pops = []; score = 0; left = ROUND; spawnIn = 0;
    scoreEl.textContent = 0;
    timeEl.textContent = ROUND + 's';
    overlay.hidden = true;
    running = true;
    canvas.focus({ preventScroll: true });
    last = performance.now();
    sfx('chime');
    raf = requestAnimationFrame(frame);
  }

  function end() {
    running = false;
    cancelAnimationFrame(raf);
    timeEl.textContent = '0s';
    items = [];
    draw();
    const best = store.get('starsBest', 0);
    const record = score > best;
    if (record) store.set('starsBest', score);
    showBest();
    overlayTitle.textContent = record && score > 0 ? 'A new best score!' : "Time's up!";
    overlayText.textContent = `You caught ${score} point${score === 1 ? '' : 's'} of starlight.`;
    startBtn.textContent = 'Play again';
    overlay.hidden = false;
    sfx('win');
    if (record && score > 0) toast(`New best: ${score} stars!`);
  }

  function pause() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    overlayTitle.textContent = 'Paused';
    overlayText.textContent = `Score so far: ${score}. Ready to keep catching?`;
    startBtn.textContent = 'Resume';
    overlay.hidden = false;
    startBtn.dataset.resume = '1';
  }

  function resume() {
    overlay.hidden = true;
    running = true;
    delete startBtn.dataset.resume;
    canvas.focus({ preventScroll: true });
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const toX = (e) => e.clientX - canvas.getBoundingClientRect().left;
  canvas.addEventListener('pointermove', (e) => { player.tx = toX(e); });
  canvas.addEventListener('pointerdown', (e) => { player.tx = toX(e); });
  canvas.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) { player.keys = -1; e.preventDefault(); }
    if (['ArrowRight', 'd', 'D'].includes(e.key)) { player.keys = 1; e.preventDefault(); }
  });
  canvas.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(e.key)) player.keys = 0;
  });
  startBtn.addEventListener('click', () => (startBtn.dataset.resume ? resume() : start()));
  $('[data-replay]', root).addEventListener('click', () => { cancelAnimationFrame(raf); start(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  showBest();
  return { stop: pause };
}
