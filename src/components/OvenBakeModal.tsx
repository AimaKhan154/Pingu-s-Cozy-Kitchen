import { useEffect, useRef, useState } from 'react';
import { Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { Recipe } from '../game/data';

export type BakeResult = 'golden' | 'soft' | 'toasty';
export type GarnishKind = 'none' | 'sugar' | 'cinnamon' | 'honey' | 'sprinkles';

interface OvenBakeModalProps {
  recipe: Recipe;
  exactOrder: boolean;
  onPull: (result: BakeResult) => void;
  onServe: (result: BakeResult, garnish: GarnishKind) => void;
}

const GARNISHES: Array<{ id: GarnishKind; label: string; color: string; dot: string }> = [
  { id: 'sugar', label: 'Snow Sugar', color: 'bg-[#fffdf8] border-[#dccbb5]', dot: '#ffffff' },
  { id: 'cinnamon', label: 'Cinnamon', color: 'bg-[#f4e0cf] border-[#c4926c]', dot: '#9e5c31' },
  { id: 'honey', label: 'Honey', color: 'bg-[#fdf0cf] border-[#d8a245]', dot: '#e3a12f' },
  { id: 'sprinkles', label: 'Winter Stars', color: 'bg-[#fbe9e9] border-[#d69696]', dot: '#cf6b73' },
];

function getPastryShape(name: string): 'cookies' | 'cupcake' | 'cake' | 'tart' | 'brownie' | 'custard' {
  const lower = name.toLowerCase();
  if (lower.includes('cookie') || lower.includes('shortbread') || lower.includes('biscuit') || lower.includes('truffle')) {
    return 'cookies';
  }
  if (lower.includes('cupcake') || lower.includes('muffin')) return 'cupcake';
  if (lower.includes('tart') || lower.includes('crepe')) return 'tart';
  if (lower.includes('brownie')) return 'brownie';
  if (lower.includes('custard') || lower.includes('buttercream')) return 'custard';
  return 'cake';
}

function mixHex(a: [number, number, number], b: [number, number, number], t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * c);
  const g = Math.round(a[1] + (b[1] - a[1]) * c);
  const bl = Math.round(a[2] + (b[2] - a[2]) * c);
  return `rgb(${r},${g},${bl})`;
}

export function OvenBakeModal({ recipe, exactOrder, onPull, onServe }: OvenBakeModalProps) {
  const [progress, setProgress] = useState(0); // 0..1
  const [pulled, setPulled] = useState<BakeResult | null>(null);
  const [garnish, setGarnish] = useState<GarnishKind>('none');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const pulledRef = useRef<BakeResult | null>(null);
  const garnishRef = useRef<GarnishKind>('none');

  progressRef.current = progress;
  pulledRef.current = pulled;
  garnishRef.current = garnish;

  const inGolden = progress >= 0.5 && progress <= 0.84;

  // Bake progress timer (~3.2s to reach 100% — golden sweet spot lasts > 1 full second!)
  useEffect(() => {
    if (pulled !== null) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const next = Math.min(1, progressRef.current + dt * 0.29);
      progressRef.current = next;
      setProgress(next);
      if (next >= 1) {
        setPulled('toasty');
        onPull('toasty');
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onPull, pulled]);

  // Live hearth oven canvas showing pastry rising, browning, steam & finishing garnish
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = 320;
    const H = 160;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const shape = getPastryShape(recipe.name);
    const hasCocoa = recipe.ing.includes('cocoa') || recipe.ing.includes('choco');
    const hasStrawb = recipe.ing.includes('strawb');
    const hasMango = recipe.ing.includes('mango');
    const hasChocoChips = recipe.ing.includes('choco');
    const hasBoba = recipe.ing.includes('boba');

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const p = progressRef.current;
      const isPulled = pulledRef.current !== null;
      const curGarnish = garnishRef.current;

      ctx.clearRect(0, 0, W, H);

      // Oven interior backdrop (warm brick hearth glow or cozy cooling board after pull)
      if (!isPulled) {
        const bg = ctx.createRadialGradient(W / 2, H * 0.72, 16, W / 2, H * 0.55, 190);
        bg.addColorStop(0, '#ffcf7a');
        bg.addColorStop(0.55, '#a85327');
        bg.addColorStop(1, '#4a2312');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Pulsing warm hearth ember glow
        const pulse = 0.25 + Math.sin(t * 5) * 0.1 + p * 0.22;
        ctx.fillStyle = `rgba(255, 160, 52, ${pulse})`;
        ctx.fillRect(0, H - 30, W, 30);

        // Subtle curved brick arch shading
        ctx.strokeStyle = 'rgba(255,220,160,0.16)';
        ctx.lineWidth = 3;
        ctx.strokeRect(8, 8, W - 16, H - 16);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#fcf3e4');
        bg.addColorStop(1, '#e6d2b5');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }

      // Cast-iron baking tray / cream serving platter
      const trayY = 122;
      ctx.fillStyle = isPulled ? '#fffaf1' : '#3a2d28';
      ctx.strokeStyle = isPulled ? '#cbb08d' : '#241a16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(42, trayY, W - 84, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Dough -> Golden -> Toasty color interpolation
      const rawRgb: [number, number, number] = hasCocoa ? [146, 102, 74] : [245, 229, 196];
      const goldRgb: [number, number, number] = hasCocoa ? [104, 58, 36] : [214, 152, 74];
      const toastRgb: [number, number, number] = hasCocoa ? [68, 36, 24] : [154, 92, 42];
      const crustColor =
        p <= 0.72
          ? mixHex(rawRgb, goldRgb, p / 0.72)
          : mixHex(goldRgb, toastRgb, (p - 0.72) / 0.28);

      const rise = 0.72 + Math.min(1, p * 1.15) * 0.34;

      // Soft pastry shadow on tray
      ctx.fillStyle = 'rgba(48, 28, 14, 0.22)';
      ctx.beginPath();
      ctx.ellipse(W / 2, trayY + 2, 86, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw pastry silhouette rising & browning!
      ctx.save();
      ctx.translate(W / 2, trayY);
      ctx.scale(1, rise);

      if (shape === 'cookies') {
        for (const ox of [-58, 0, 58]) {
          ctx.beginPath();
          ctx.ellipse(ox, -12, 27, 14, 0, 0, Math.PI * 2);
          ctx.fillStyle = crustColor;
          ctx.fill();
          ctx.strokeStyle = 'rgba(92,50,22,0.45)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (hasChocoChips) {
            ctx.fillStyle = '#3d2214';
            ctx.beginPath();
            ctx.arc(ox - 9, -14, 3.2, 0, Math.PI * 2);
            ctx.arc(ox + 8, -11, 3, 0, Math.PI * 2);
            ctx.arc(ox + 1, -18, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (shape === 'cupcake') {
        for (const ox of [-52, 52, 0]) {
          // Liner
          ctx.fillStyle = '#f2e0c4';
          ctx.beginPath();
          ctx.moveTo(ox - 20, 0);
          ctx.lineTo(ox - 24, -26);
          ctx.lineTo(ox + 24, -26);
          ctx.lineTo(ox + 20, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#b9966f';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          // Puff dome
          ctx.fillStyle = crustColor;
          ctx.beginPath();
          ctx.arc(ox, -28, 25, Math.PI, 0);
          ctx.fill();
          if (hasStrawb) {
            ctx.fillStyle = '#df6876';
            ctx.beginPath();
            ctx.arc(ox, -50, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          if (hasBoba) {
            ctx.fillStyle = '#3a2216';
            ctx.beginPath();
            ctx.arc(ox - 8, -36, 3.5, 0, Math.PI * 2);
            ctx.arc(ox + 7, -33, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (shape === 'tart') {
        ctx.fillStyle = '#d4a362';
        ctx.beginPath();
        ctx.moveTo(-74, -24);
        ctx.lineTo(-60, 0);
        ctx.lineTo(60, 0);
        ctx.lineTo(74, -24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = hasMango ? '#f4b942' : hasStrawb ? '#e36b78' : crustColor;
        ctx.beginPath();
        ctx.ellipse(0, -24, 68, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 'brownie') {
        ctx.fillStyle = crustColor;
        ctx.beginPath();
        ctx.roundRect(-72, -38, 144, 38, 8);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54,28,16,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -38);
        ctx.lineTo(0, 0);
        ctx.moveTo(-72, -19);
        ctx.lineTo(72, -19);
        ctx.strokeStyle = 'rgba(255,245,230,0.22)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (shape === 'custard') {
        ctx.fillStyle = '#fff5e4';
        ctx.strokeStyle = '#c4a882';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-62, -28, 124, 28, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = crustColor;
        ctx.beginPath();
        ctx.ellipse(0, -28, 56, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cozy winter sponge cake / cheesecake
        ctx.fillStyle = crustColor;
        ctx.beginPath();
        ctx.roundRect(-68, -46, 136, 46, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(92,52,24,0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Cream frosted crown when nearly baked
        ctx.fillStyle = hasCocoa ? '#f6ead6' : '#fffdf8';
        ctx.beginPath();
        ctx.ellipse(0, -45, 62, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        if (hasStrawb) {
          for (const sx of [-26, 0, 26]) {
            ctx.fillStyle = '#df5c6b';
            ctx.beginPath();
            ctx.arc(sx, -52, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Garnish visuals!
      if (curGarnish === 'sugar') {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        for (let i = 0; i < 24; i++) {
          const gx = ((i * 37) % 120) - 60;
          const gy = -24 - ((i * 19) % 28);
          ctx.beginPath();
          ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (curGarnish === 'cinnamon') {
        ctx.fillStyle = 'rgba(138,76,38,0.8)';
        for (let i = 0; i < 24; i++) {
          const gx = ((i * 29) % 116) - 58;
          const gy = -22 - ((i * 17) % 26);
          ctx.fillRect(gx, gy, 2.6, 2.6);
        }
      } else if (curGarnish === 'honey') {
        ctx.strokeStyle = '#e5a428';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-48, -32);
        ctx.bezierCurveTo(-24, -46, 0, -20, 24, -44);
        ctx.bezierCurveTo(38, -50, 48, -28, 52, -34);
        ctx.stroke();
      } else if (curGarnish === 'sprinkles') {
        const cols = ['#df6a74', '#5fa47c', '#e6ad42', '#709bc7'];
        for (let i = 0; i < 18; i++) {
          const gx = ((i * 31) % 110) - 55;
          const gy = -26 - ((i * 23) % 24);
          ctx.fillStyle = cols[i % cols.length];
          ctx.fillRect(gx, gy, 5, 2.4);
        }
      }
      ctx.restore();

      // Gentle rising steam curls
      if (p > 0.25) {
        ctx.strokeStyle = isPulled ? 'rgba(166,136,102,0.32)' : 'rgba(255,244,224,0.45)';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        for (let s = 0; s < 3; s++) {
          const sx = W / 2 - 42 + s * 42;
          const sy = 62 - ((t * 22 + s * 18) % 34);
          ctx.beginPath();
          ctx.moveTo(sx, sy + 18);
          ctx.quadraticCurveTo(sx + Math.sin(t * 3 + s) * 8, sy + 9, sx, sy);
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [recipe]);

  const handlePull = () => {
    if (pulled !== null) return;
    const res: BakeResult = inGolden ? 'golden' : progress < 0.5 ? 'soft' : 'toasty';
    setPulled(res);
    onPull(res);
  };

  // Space / Enter shortcut inside oven modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (pulled === null) handlePull();
        else onServe(pulled, garnish);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4a321d]/45 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Baking ${recipe.name}`}
    >
      <div className="cozy-card flex w-full max-w-md flex-col items-center rounded-[2rem] p-5 text-center sm:p-6">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#a85535]">
          <Flame className="h-4 w-4 text-[#d67a3e]" />
          <span>{pulled ? 'Fresh Out of the Oven!' : 'Cozy Brick Hearth Oven · Timers Paused'}</span>
        </div>

        <h2 className="font-display mt-1 text-2xl font-bold text-[#4a3525] sm:text-3xl">
          {recipe.name}
        </h2>

        {exactOrder && (
          <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#e4f2e8] px-2.5 py-0.5 text-[11px] font-bold text-[#2f6e4a]">
            <Sparkles className="h-3 w-3" /> Neat Order Bonus (+15%)
          </div>
        )}

        {/* Oven glass window frame */}
        <div className="mt-3 w-full overflow-hidden rounded-2xl border-4 border-[#9c7853] bg-[#3b2214] shadow-[inset_0_4px_12px_rgba(0,0,0,0.4),0_8px_20px_rgba(80,50,24,0.25)]">
          <canvas ref={canvasRef} className="block h-[156px] w-full sm:h-[168px]" />
        </div>

        {pulled === null ? (
          <>
            {/* Sweet-Spot Temperature Progress Meter */}
            <div className="mt-4 w-full">
              <div className="mb-1 flex justify-between text-[11px] font-bold text-[#7a5d43]">
                <span>Soft</span>
                <span className="text-[#b86f16]">Golden Zone (+50%)</span>
                <span>Toasty</span>
              </div>
              <div className="relative h-5 w-full overflow-hidden rounded-full border-2 border-[#b99b77] bg-[#efe1cc] shadow-inner">
                {/* Golden zone highlight band (50% - 84%) */}
                <div
                  className="absolute inset-y-0 bg-gradient-to-r from-[#f2cb72] via-[#ebad47] to-[#f2cb72]"
                  style={{ left: '50%', width: '34%' }}
                />
                {/* Live progress fill marker */}
                <div
                  className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-full bg-[#4a3525] shadow"
                  style={{ left: `${Math.min(100, progress * 100)}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handlePull}
              className={`font-display mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 text-lg font-bold transition-all active:scale-[0.98] ${
                inGolden
                  ? 'anim-oven-glow border-[#3c7854] bg-gradient-to-b from-[#64a87e] to-[#46845e] text-white'
                  : 'border-[#9e4c30] bg-gradient-to-b from-[#d97b59] to-[#be5f3e] text-[#fffaf2] shadow-[0_4px_0_#8e4026]'
              }`}
            >
              <UtensilsCrossed className="h-5 w-5" />
              <span>{inGolden ? 'Pull Now — GOLDEN!' : 'Pull from Oven!'}</span>
            </button>
          </>
        ) : (
          <>
            <div
              className={`mt-3 rounded-xl px-3.5 py-1.5 text-sm font-bold ${
                pulled === 'golden'
                  ? 'bg-[#fdf1d6] text-[#9c5a0e] ring-1 ring-[#e2a94d]'
                  : pulled === 'soft'
                    ? 'bg-[#e6f1f8] text-[#2f5e7d]'
                    : 'bg-[#f8e6db] text-[#8a4526]'
              }`}
            >
              {pulled === 'golden'
                ? '✨ Perfect Golden Bake! (+50% pts)'
                : pulled === 'soft'
                  ? 'Soft & Gooey Bake! (+10% cozy bonus)'
                  : 'Extra Toasty & Warm!'}
            </div>

            {/* Optional 1-tap Finishing Garnish (+10 pts) */}
            <div className="mt-3 w-full">
              <div className="mb-1.5 text-[11px] font-bold text-[#7c5e43]">
                Optional finishing touch (+10 pts)
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {GARNISHES.map((g) => {
                  const active = garnish === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGarnish(active ? 'none' : g.id)}
                      className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold text-[#4a3525] transition-all ${
                        active
                          ? 'border-[#c86b4a] bg-[#faeadb] ring-2 ring-[#d98a64]/50'
                          : `${g.color} hover:brightness-97`
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: g.dot }}
                      />
                      <span className="truncate">{g.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onServe(pulled, garnish)}
              className="font-display mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#3c7854] bg-gradient-to-b from-[#64a87e] to-[#46845e] text-lg font-bold text-white shadow-[0_4px_0_#316244] transition-all hover:brightness-105 active:translate-y-0.5"
            >
              <Sparkles className="h-5 w-5" />
              <span>Serve Warm!</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
