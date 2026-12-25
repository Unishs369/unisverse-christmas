// Full-screen fireworks and gold sparkle rain on one canvas.
// Replaces snow during the New Year season. Pauses when the tab is hidden.
import { reducedMotion } from '../core/util.js';

const COLORS = [
  '#f4c14f', '#ffe9a3', '#ff7aa2', '#ffb3c8',
  '#b9a9f2', '#9fe3c6', '#fff', '#ff9cba',
];

export function initFireworks(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, raf = 0, last = 0;
  const rockets = [];
  const particles = [];
  const sparkles = [];
  let spawnTimer = 0;
  let sparkleTimer = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.min(60, Math.round((w * h) / 30000));
    while (sparkles.length < target) sparkles.push(makeSparkle(true));
    sparkles.length = target;
  }

  function makeSparkle(anywhere) {
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -6,
      r: 0.6 + Math.random() * 1.4,
      vy: 20 + Math.random() * 25,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.5 + Math.random() * 0.6,
      a: 0.3 + Math.random() * 0.5,
      color: Math.random() > 0.6 ? '#ffe9a3' : '#f4c14f',
    };
  }

  function launchRocket() {
    rockets.push({
      x: w * (0.15 + Math.random() * 0.7),
      y: h,
      targetY: h * (0.1 + Math.random() * 0.3),
      vy: -(300 + Math.random() * 200),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      trail: [],
    });
  }

  function explode(x, y, color) {
    const count = 40 + Math.floor(Math.random() * 30);
    const type = Math.random();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 60 + Math.random() * 140;
      const c = type > 0.5 ? COLORS[Math.floor(Math.random() * COLORS.length)] : color;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.6 + Math.random() * 0.5,
        r: 1.5 + Math.random() * 2,
        color: c,
        gravity: 40 + Math.random() * 20,
      });
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    ctx.clearRect(0, 0, w, h);

    // Auto-launch rockets
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      launchRocket();
      if (Math.random() > 0.5) launchRocket();
      spawnTimer = 1.2 + Math.random() * 2.4;
    }

    // Rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt;
      r.trail.push({ x: r.x, y: r.y, a: 1 });
      if (r.trail.length > 8) r.trail.shift();
      for (const t of r.trail) {
        t.a -= dt * 3;
        if (t.a > 0) {
          ctx.globalAlpha = t.a * 0.6;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3, 0, Math.PI * 2);
      ctx.fill();
      if (r.y <= r.targetY) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    // Explosion particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= (1 - dt * 1.5);
      p.vy += p.gravity * dt;
      p.vy *= (1 - dt * 0.8);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gold sparkle rain (gentle background)
    for (const s of sparkles) {
      s.y += s.vy * dt;
      s.sway += s.swaySpeed * dt;
      s.x += Math.sin(s.sway) * 10 * dt;
      if (s.y > h + 10) Object.assign(s, makeSparkle(false));
      if (s.x > w + 5) s.x = -5;
      if (s.x < -5) s.x = w + 5;
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.color;
      // Draw as a small four-pointed star
      const sz = s.r;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - sz * 2);
      ctx.lineTo(s.x + sz * 0.6, s.y - sz * 0.6);
      ctx.lineTo(s.x + sz * 2, s.y);
      ctx.lineTo(s.x + sz * 0.6, s.y + sz * 0.6);
      ctx.lineTo(s.x, s.y + sz * 2);
      ctx.lineTo(s.x - sz * 0.6, s.y + sz * 0.6);
      ctx.lineTo(s.x - sz * 2, s.y);
      ctx.lineTo(s.x - sz * 0.6, s.y - sz * 0.6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || reducedMotion() || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => {
    stop();
    ctx.clearRect(0, 0, w, h);
    start();
  });
  resize();
  start();
}
