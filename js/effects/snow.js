// Full-screen snowfall on one canvas. Pauses when the tab is hidden.
import { reducedMotion } from '../core/util.js';

export function initSnow(canvas) {
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let w = 0, h = 0, dpr = 1, raf = 0, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.min(150, Math.round((w * h) / 9000));
    while (flakes.length < target) flakes.push(make(true));
    flakes.length = target;
  }

  function make(anywhere) {
    const r = 0.8 + Math.random() * 2.8;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r,
      vy: 18 + r * 14 + Math.random() * 10,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.4 + Math.random() * 0.8,
      a: 0.45 + Math.random() * 0.5,
    };
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(176,140,196,0.38)'; // keeps flakes visible on pale pastel grounds
    ctx.lineWidth = 0.7;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.sway += f.swaySpeed * dt;
      f.x += Math.sin(f.sway) * 12 * dt;
      if (f.y > h + 10) Object.assign(f, make(false));
      if (f.x > w + 5) f.x = -5;
      if (f.x < -5) f.x = w + 5;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      if (f.r > 1.6) ctx.stroke();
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

  const onResize = () => resize();
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => {
    stop();
    ctx.clearRect(0, 0, w, h);
    start();
  });
  resize();
  start();
}
