import { useEffect, useRef } from 'react';

interface Flake {
  x: number;
  y: number;
  r: number;
  sp: number;
  dr: number;
  alpha: number;
  warm: boolean;
}

export function AmbientLayer() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes: Flake[] = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: i % 5 === 0 ? 2.2 : 1 + Math.random() * 1.6,
      sp: i % 5 === 0 ? 10 + Math.random() * 14 : 18 + Math.random() * 26,
      dr: -8 + Math.random() * 16,
      alpha: 0.25 + Math.random() * 0.45,
      warm: i % 6 === 0,
    }));

    let raf = 0;
    let last = performance.now();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const f of flakes) {
        if (!reduced) {
          f.y += f.sp * dt;
          f.x += f.dr * dt + Math.sin(now * 0.0008 + f.y * 0.01) * 0.18;
          if (f.y > canvas.height + 8) {
            f.y = -8;
            f.x = Math.random() * canvas.width;
          }
          if (f.x < -10) f.x = canvas.width + 10;
          if (f.x > canvas.width + 10) f.x = -10;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.warm
          ? `rgba(255, 214, 132, ${f.alpha * 0.72})`
          : `rgba(255, 255, 255, ${Math.min(0.92, f.alpha + 0.25)})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 z-[5]"
      aria-hidden="true"
    />
  );
}
