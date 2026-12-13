import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ds } from '../design/colors';

const COLORS = [ds.purple400, ds.purple600, ds.magenta400, ds.teal400, ds.orange400, ds.green600];

/**
 * A small confetti pop around a point on screen, or around the edges of a box (x, y is its centre)
 * such as the button that was pressed.
 * Draws on a full-screen canvas that ignores the mouse, then calls onDone and goes away.
 */
export function Confetti({ x, y, width = 0, height = 0, onDone, count = 48, duration = 1100, spread = 1 }: { x: number; y: number; width?: number; height?: number; onDone: () => void; count?: number; duration?: number; spread?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const size = () => { canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    window.addEventListener('resize', size);

    const parts = Array.from({ length: count }, () => {
      // Start at a random spot on the box's outline (or a small ring round the point) and drift outwards
      let sx = x, sy = y, dx: number, dy: number;
      if (width || height) {
        const d = Math.random() * 2 * (width + height);
        const left = x - width / 2, top = y - height / 2;
        if (d < width) { sx = left + d; sy = top; dx = 0; dy = -1; }
        else if (d < width + height) { sx = left + width; sy = top + (d - width); dx = 1; dy = 0; }
        else if (d < 2 * width + height) { sx = left + (d - width - height); sy = top + height; dx = 0; dy = 1; }
        else { sx = left; sy = top + (d - 2 * width - height); dx = -1; dy = 0; }
        dx += (Math.random() - 0.5) * 1.2; dy += (Math.random() - 0.5) * 1.2;
      } else {
        const a = Math.random() * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a); sx = x + dx * 6; sy = y + dy * 6;
      }
      const speed = (1.2 + Math.random() * 2) * spread;
      return {
        x: sx, y: sy, vx: dx * speed, vy: dy * speed - 0.6,
        w: 3 + Math.random() * 3, h: 2 + Math.random() * 2, rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 0.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)], round: Math.random() < 0.3,
      };
    });

    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const fade = t > duration - 450 ? Math.max(0, (duration - t) / 450) : 1;
      for (const p of parts) {
        p.vy += 0.06; p.vx *= 0.94; p.vy *= 0.94;
        p.x += p.vx; p.y += p.vy; p.rot += p.spin;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h * 0.8, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1);
        ctx.restore();
      }
      if (t < duration) raf = requestAnimationFrame(frame);
      else done.current();
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, [x, y, width, height, count, duration, spread]);

  return createPortal(
    <canvas ref={ref} aria-hidden style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 10000 }} />,
    document.body,
  );
}

export const prefersReducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
