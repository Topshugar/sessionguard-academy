import { useEffect, useRef } from 'react';

interface CompletionCelebrationProps {
  triggerCount: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  shape: 'rect' | 'pill';
}

const EDITORIAL_PALETTE_LIGHT = [
  '#059669', // emerald-600
  '#10b981', // emerald-500
  '#34d399', // emerald-400
  '#0f172a', // slate-900
  '#475569', // slate-600
  '#94a3b8', // slate-400
  '#d97706', // subtle amber glint
];

const EDITORIAL_PALETTE_DARK = [
  '#10b981', // emerald-500
  '#34d399', // emerald-400
  '#6ee7b7', // emerald-300
  '#f8fafc', // slate-50
  '#cbd5e1', // slate-300
  '#94a3b8', // slate-400
  '#f59e0b', // subtle amber glint
];

export function CompletionCelebration({ triggerCount }: CompletionCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (triggerCount === 0) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    const palette = isDark ? EDITORIAL_PALETTE_DARK : EDITORIAL_PALETTE_LIGHT;

    const particles: Particle[] = [];
    const total = 72;

    for (let i = 0; i < total; i++) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? width * 0.22 : width * 0.78;
      const originY = height * 0.28 + (Math.random() - 0.5) * 40;
      const angle = fromLeft
        ? -Math.PI / 3 + (Math.random() - 0.5) * 0.9
        : (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.9;
      const speed = 5.5 + Math.random() * 6.5;

      particles.push({
        x: originX + (Math.random() - 0.5) * 32,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        width: 5 + Math.random() * 4,
        height: 3 + Math.random() * 4,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.16,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.04 + Math.random() * 0.04,
        opacity: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'pill',
      });
    }

    const startTime = performance.now();
    const duration = 2900;
    let rafId = 0;

    function handleResize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', handleResize);

    function draw(now: number) {
      if (!ctx) return;
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      const fadeProgress = Math.max(0, (elapsed - duration * 0.55) / (duration * 0.45));

      let alive = false;
      for (const p of particles) {
        p.swayPhase += p.swaySpeed;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.19; // gentle gravity
        p.x += p.vx + Math.sin(p.swayPhase) * 0.65;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.opacity = Math.max(0, 1 - fadeProgress);

        if (p.opacity > 0.02 && p.y < height + 30) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity * 0.9;
          ctx.fillStyle = p.color;

          if (p.shape === 'pill') {
            ctx.beginPath();
            ctx.roundRect(-p.width / 2, -p.height / 2, p.width, p.height, p.height / 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
          }
          ctx.restore();
        }
      }

      if (alive && elapsed < duration) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    }

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    />
  );
}
