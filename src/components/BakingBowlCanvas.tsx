import { useEffect, useRef } from 'react';
import { IMAP, lc, rgb, rgba, type PourKind, type RGB } from '../game/data';

export interface PourEvent {
  id: number;
  short: string;
  kind: PourKind;
}

interface BakingBowlCanvasProps {
  bowl: string[];
  isMixed: boolean;
  isMixing: boolean;
  isBaking: boolean;
  pourEvent: PourEvent | null;
  bowlShake: boolean;
  isReady: boolean;
  hasMismatch: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: RGB;
  kind: 'dust' | 'granule' | 'drop' | 'chip' | 'butter' | 'egg_white' | 'egg_yolk' | 'steam';
  rot: number;
  vrot: number;
  settled?: boolean;
  targetY?: number;
}

interface Ripple {
  r: number;
  maxR: number;
  alpha: number;
  color: RGB;
}

interface SettledItem {
  short: string;
  x: number;
  y: number;
  rot: number;
  scale: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function computeBatterColor(bowl: string[]): RGB {
  if (bowl.length === 0) return [242, 232, 214];
  let r = 0;
  let g = 0;
  let b = 0;
  for (const s of bowl) {
    const c = IMAP[s]?.color ?? [242, 232, 214];
    r += c[0];
    g += c[1];
    b += c[2];
  }
  return [Math.round(r / bowl.length), Math.round(g / bowl.length), Math.round(b / bowl.length)];
}

export function BakingBowlCanvas({
  bowl,
  isMixed,
  isMixing,
  isBaking,
  pourEvent,
  bowlShake,
  isReady,
  hasMismatch,
}: BakingBowlCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ bowl, isMixed, isMixing, isBaking, isReady, hasMismatch });
  propsRef.current = { bowl, isMixed, isMixing, isBaking, isReady, hasMismatch };

  const simRef = useRef({
    particles: [] as Particle[],
    ripples: [] as Ripple[],
    pourActive: null as null | { short: string; kind: PourKind; t: number; dur: number; spawnedYolk: boolean },
    whiskAngle: 0,
    steamTimer: 0,
    lastPourId: 0,
    settledCache: [] as SettledItem[],
    settledKey: '',
  });

  // Trigger a fresh realistic pouring sequence whenever pourEvent.id changes
  useEffect(() => {
    if (!pourEvent || pourEvent.id === simRef.current.lastPourId) return;
    simRef.current.lastPourId = pourEvent.id;
    const dur =
      pourEvent.kind === 'egg'
        ? 0.95
        : pourEvent.kind === 'liquid'
          ? 0.72
          : pourEvent.kind === 'powder'
            ? 0.74
            : 0.62;
    simRef.current.pourActive = {
      short: pourEvent.short,
      kind: pourEvent.kind,
      t: 0,
      dur,
      spawnedYolk: false,
    };
  }, [pourEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 340;
    const H = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = W / 2;
    const cy = H * 0.61;
    const rx = 104;
    const ry = 54;

    let raf = 0;
    let lastTs = performance.now();

    const rebuildSettled = (items: string[]): SettledItem[] => {
      const out: SettledItem[] = [];
      items.forEach((short, layerIdx) => {
        const count =
          short === 'flour' || short === 'cocoa' || short === 'sugar'
            ? 0
            : short === 'milk' || short === 'cream' || short === 'vanilla' || short === 'honey'
              ? 0
              : short === 'egg'
                ? 1
                : short === 'butter' || short === 'cheese'
                  ? 2
                  : 5;

        for (let i = 0; i < count; i++) {
          const seed = layerIdx * 31 + i * 17 + short.charCodeAt(0);
          const ang = seededRand(seed) * Math.PI * 2;
          const dist = Math.sqrt(seededRand(seed + 5)) * 0.68;
          out.push({
            short,
            x: cx + Math.cos(ang) * (rx * 0.78) * dist,
            y: cy - 6 + Math.sin(ang) * (ry * 0.68) * dist,
            rot: (seededRand(seed + 9) - 0.5) * 0.9,
            scale: 0.85 + seededRand(seed + 13) * 0.3,
          });
        }
      });
      return out;
    };

    const drawSettledChip = (item: SettledItem) => {
      const col = IMAP[item.short]?.color ?? [104, 63, 42];
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rot);
      ctx.scale(item.scale, item.scale);

      if (item.short === 'egg') {
        // Egg white puddle
        ctx.beginPath();
        ctx.ellipse(0, 2, 26, 15, 0.15, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 252, 240, 0.88)';
        ctx.fill();
        // Glossy golden yolk
        ctx.beginPath();
        ctx.arc(2, 0, 12.5, 0, Math.PI * 2);
        const yg = ctx.createRadialGradient(-3, -4, 2, 2, 0, 13);
        yg.addColorStop(0, '#ffe48a');
        yg.addColorStop(0.55, '#f6a821');
        yg.addColorStop(1, '#cf7708');
        ctx.fillStyle = yg;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-2, -4, 4, 2.2, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fill();
      } else if (item.short === 'butter' || item.short === 'cheese') {
        ctx.fillStyle = item.short === 'butter' ? '#f6cf65' : '#f7ebd1';
        ctx.strokeStyle = item.short === 'butter' ? '#b38221' : '#b79e79';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-13, -8, 26, 16, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(-10, -5, 14, 4);
      } else if (item.short === 'choco') {
        // Classic teardrop chocolate chip
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.bezierCurveTo(6, -1, 8, 5, 0, 7);
        ctx.bezierCurveTo(-8, 5, -6, -1, 0, -8);
        ctx.fillStyle = '#4e2b1a';
        ctx.fill();
        ctx.strokeStyle = '#2d160c';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-2, 0, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,220,190,0.35)';
        ctx.fill();
      } else if (item.short === 'strawb') {
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#e05a68';
        ctx.fill();
        ctx.strokeStyle = '#9c323e';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fde6a6';
        ctx.beginPath();
        ctx.arc(-3, -2, 1, 0, Math.PI * 2);
        ctx.arc(3, 1, 1, 0, Math.PI * 2);
        ctx.arc(0, 3, 1, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.short === 'mango') {
        ctx.fillStyle = '#f5b841';
        ctx.strokeStyle = '#b97b14';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-8, -6, 16, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,248,200,0.55)';
        ctx.fillRect(-5, -3.5, 8, 3);
      } else if (item.short === 'boba') {
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 6.5);
        bg.addColorStop(0, '#784c35');
        bg.addColorStop(1, '#2d180e');
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-2.2, -2.2, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,245,230,0.55)';
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = rgb(col);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawVessel = (short: string, kind: PourKind, progress: number) => {
      // Smoothly descend, tilt to pour, then lift away
      const enter = Math.min(1, progress / 0.22);
      const exit = progress > 0.78 ? (progress - 0.78) / 0.22 : 0;
      const alpha = Math.max(0, Math.min(1, enter * (1 - exit)));
      const tilt = Math.sin(Math.min(1, progress) * Math.PI) * 0.78;
      const vx = cx + 62 - Math.sin(Math.min(1, progress) * Math.PI) * 28;
      const vy = 42 - (1 - enter) * 26 - exit * 28;
      const col = IMAP[short]?.color ?? [246, 238, 224];

      ctx.save();
      ctx.globalAlpha = alpha;

      if (kind === 'egg') {
        // Two cracking shell halves separating above bowl
        const crack = Math.max(0, Math.min(1, (progress - 0.2) / 0.35));
        const sep = crack * 18;
        ctx.save();
        ctx.translate(cx - sep, 56 - exit * 20);
        ctx.rotate(-crack * 0.55);
        ctx.fillStyle = '#f8edda';
        ctx.strokeStyle = '#9a714d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, Math.PI * 0.5, Math.PI * 1.5);
        ctx.lineTo(4, -7);
        ctx.lineTo(-2, -1);
        ctx.lineTo(5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(cx + sep, 56 - exit * 20);
        ctx.rotate(crack * 0.55);
        ctx.fillStyle = '#f8edda';
        ctx.strokeStyle = '#9a714d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 16, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.lineTo(-4, 7);
        ctx.lineTo(2, 1);
        ctx.lineTo(-5, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (kind === 'liquid') {
        // Glossy pouring ribbon stream
        if (progress > 0.14 && progress < 0.85) {
          const streamW = 9 + Math.sin(progress * 26) * 2;
          const sg = ctx.createLinearGradient(cx - streamW, 0, cx + streamW, 0);
          sg.addColorStop(0, rgba(lc(col, [255, 255, 255], 0.3), 0.75));
          sg.addColorStop(0.4, rgba([255, 255, 255], 0.92));
          sg.addColorStop(1, rgba(col, 0.95));
          ctx.beginPath();
          ctx.moveTo(vx - 16, vy + 10);
          ctx.quadraticCurveTo(cx + 8, vy + 36, cx + Math.sin(progress * 18) * 3, cy - 6);
          ctx.strokeStyle = sg;
          ctx.lineWidth = streamW;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        // Ceramic milk pitcher
        ctx.translate(vx, vy);
        ctx.rotate(-tilt);
        ctx.fillStyle = short === 'milk' || short === 'cream' ? '#fffaf0' : rgb(col);
        ctx.strokeStyle = '#7c5d41';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-20, -24, 38, 44, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e7d5bc';
        ctx.fillRect(-16, -24, 30, 8);
      } else if (kind === 'powder' || kind === 'granule') {
        // Tilted paper sack / glass jar
        ctx.translate(vx, vy);
        ctx.rotate(-tilt);
        ctx.fillStyle = kind === 'granule' ? '#fffdf8' : short === 'cocoa' ? '#8c5a3f' : '#f1e4cf';
        ctx.strokeStyle = '#7c5a3b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-18, -22, 36, 40, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c89b6e';
        ctx.fillRect(-14, -14, 28, 8);
      } else {
        // Wooden scoop / spoon for solids & butter
        ctx.translate(vx, vy);
        ctx.rotate(-tilt * 0.85);
        ctx.fillStyle = '#c99b66';
        ctx.strokeStyle = '#7a522a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-8, 0, 18, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(6, -3.5, 28, 7);
      }

      ctx.restore();
    };

    const drawWhisk = (angle: number) => {
      const wx = cx + Math.cos(angle) * 34;
      const wy = cy - 10 + Math.sin(angle) * 14;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(-0.35 + Math.sin(angle) * 0.25);

      // Wire loops
      ctx.strokeStyle = '#9aa5b1';
      ctx.lineWidth = 2;
      for (const rxLoop of [5, 10, 14]) {
        ctx.beginPath();
        ctx.ellipse(0, -14, rxLoop, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Wooden handle
      ctx.fillStyle = '#b9834e';
      ctx.strokeStyle = '#6f451f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-5, -78, 10, 44, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const frame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const sim = simRef.current;
      const props = propsRef.current;

      // Sync settled items cleanly whenever bowl changes
      const bowlKey = props.bowl.join(',');
      if (bowlKey !== sim.settledKey) {
        if (props.bowl.length === 0) {
          sim.pourActive = null;
          sim.ripples = [];
        }
        sim.settledKey = bowlKey;
        sim.settledCache = rebuildSettled(props.bowl);
      }

      // Emit realistic pour particles
      if (sim.pourActive) {
        const pa = sim.pourActive;
        pa.t += dt;
        const p = pa.t / pa.dur;
        const col = IMAP[pa.short]?.color ?? [246, 238, 224];

        if (pa.kind === 'powder' && p > 0.14 && p < 0.84) {
          for (let i = 0; i < 6; i++) {
            sim.particles.push({
              x: cx + (Math.random() - 0.5) * 16,
              y: 54 + Math.random() * 14,
              vx: (Math.random() - 0.5) * 42,
              vy: 150 + Math.random() * 75,
              r: 2 + Math.random() * 3.5,
              life: 0,
              maxLife: 0.65 + Math.random() * 0.35,
              color: col,
              kind: 'dust',
              rot: 0,
              vrot: 0,
              targetY: cy - 8 + (Math.random() - 0.5) * 28,
            });
          }
        } else if (pa.kind === 'granule' && p > 0.14 && p < 0.84) {
          for (let i = 0; i < 8; i++) {
            sim.particles.push({
              x: cx + (Math.random() - 0.5) * 14,
              y: 52 + Math.random() * 8,
              vx: (Math.random() - 0.5) * 58,
              vy: 190 + Math.random() * 90,
              r: 1.5 + Math.random() * 1.8,
              life: 0,
              maxLife: 0.62,
              color: [255, 252, 242],
              kind: 'granule',
              rot: 0,
              vrot: 0,
              targetY: cy - 6 + (Math.random() - 0.5) * 26,
            });
          }
        } else if (pa.kind === 'liquid' && p > 0.18 && p < 0.82) {
          if (Math.random() < 0.45) {
            sim.particles.push({
              x: cx + (Math.random() - 0.5) * 20,
              y: cy - 8,
              vx: (Math.random() - 0.5) * 90,
              vy: -65 - Math.random() * 45,
              r: 2.5 + Math.random() * 2.5,
              life: 0,
              maxLife: 0.42,
              color: col,
              kind: 'drop',
              rot: 0,
              vrot: 0,
            });
          }
          if (Math.random() < 0.18) {
            sim.ripples.push({ r: 6, maxR: 54, alpha: 0.65, color: lc(col, [255, 255, 255], 0.45) });
          }
        } else if (pa.kind === 'egg' && p > 0.34 && !pa.spawnedYolk) {
          pa.spawnedYolk = true;
          sim.particles.push({
            x: cx,
            y: 62,
            vx: 0,
            vy: 150,
            r: 12,
            life: 0,
            maxLife: 0.6,
            color: [248, 185, 56],
            kind: 'egg_yolk',
            rot: 0,
            vrot: 0,
            targetY: cy - 6,
          });
          for (let i = 0; i < 6; i++) {
            sim.particles.push({
              x: cx + (Math.random() - 0.5) * 14,
              y: 68,
              vx: (Math.random() - 0.5) * 28,
              vy: 120 + Math.random() * 40,
              r: 6 + Math.random() * 4,
              life: 0,
              maxLife: 0.52,
              color: [255, 252, 240],
              kind: 'egg_white',
              rot: 0,
              vrot: 0,
              targetY: cy - 4,
            });
          }
        } else if ((pa.kind === 'butter' || pa.kind === 'solid') && p > 0.15 && p < 0.72) {
          if (Math.random() < (pa.kind === 'butter' ? 0.12 : 0.34)) {
            sim.particles.push({
              x: cx + (Math.random() - 0.5) * 38,
              y: 52,
              vx: (Math.random() - 0.5) * 44,
              vy: 130 + Math.random() * 60,
              r: pa.kind === 'butter' ? 11 : 7,
              life: 0,
              maxLife: 0.65,
              color: col,
              kind: pa.kind === 'butter' ? 'butter' : 'chip',
              rot: Math.random() * Math.PI,
              vrot: (Math.random() - 0.5) * 6,
              targetY: cy - 8 + (Math.random() - 0.5) * 24,
            });
          }
        }

        if (pa.t >= pa.dur) {
          sim.pourActive = null;
        }
      }

      // Gentle steam curls while bowl has content or is baking
      if (props.bowl.length > 0 && (props.isMixed || props.isBaking || props.bowl.includes('milk'))) {
        sim.steamTimer -= dt;
        if (sim.steamTimer <= 0) {
          sim.steamTimer = props.isBaking ? 0.12 : 0.38;
          sim.particles.push({
            x: cx + (Math.random() - 0.5) * 76,
            y: cy - 26,
            vx: 8 + Math.random() * 10,
            vy: -26 - Math.random() * 18,
            r: 8 + Math.random() * 9,
            life: 0,
            maxLife: 1.5,
            color: [255, 252, 245],
            kind: 'steam',
            rot: 0,
            vrot: 0,
          });
        }
      }

      if (props.isMixing) {
        sim.whiskAngle += dt * 13;
      }

      // Update particles & ripples
      for (const p of sim.particles) {
        p.life += dt;
        p.rot += p.vrot * dt;
        if (p.kind === 'steam') {
          p.x += Math.sin(p.life * 3) * 14 * dt + p.vx * 0.2 * dt;
          p.y += p.vy * dt;
          p.r += 10 * dt;
          continue;
        }
        if (p.kind === 'drop') {
          p.vy += 320 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          continue;
        }
        if (p.targetY !== undefined && p.y >= p.targetY) {
          p.y = p.targetY;
          p.vy *= -0.22;
          p.vx *= 0.45;
          if (!p.settled) {
            p.settled = true;
            if (p.kind === 'dust') {
              // Billowing flour dust puff on landing!
              p.r *= 1.8;
              p.vx = (Math.random() - 0.5) * 58;
              p.vy = -18 - Math.random() * 20;
            } else if (p.kind === 'egg_yolk') {
              sim.ripples.push({ r: 8, maxR: 56, alpha: 0.72, color: [255, 224, 140] });
            } else if (p.kind === 'butter' || p.kind === 'chip') {
              sim.ripples.push({ r: 4, maxR: 28, alpha: 0.45, color: [255, 250, 238] });
            }
          }
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 260 * dt;
        }
      }
      sim.particles = sim.particles.filter((p) => p.life < p.maxLife);

      for (const rp of sim.ripples) {
        rp.r += 90 * dt;
        rp.alpha -= 1.2 * dt;
      }
      sim.ripples = sim.ripples.filter((rp) => rp.alpha > 0);

      // ── DRAW ──
      ctx.clearRect(0, 0, W, H);

      // Warm table shadow under bowl
      ctx.beginPath();
      ctx.ellipse(cx, cy + 54, rx + 12, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(72, 46, 24, 0.24)';
      ctx.fill();

      // Ceramic bowl outer body (warm speckled cream & sage-gold rim)
      const rimGlow = props.isBaking
        ? 'rgba(244, 158, 66, 0.65)'
        : props.isReady
          ? 'rgba(79, 143, 107, 0.58)'
          : props.hasMismatch
            ? 'rgba(208, 86, 86, 0.5)'
            : null;
      if (rimGlow) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 6, rx + 14, ry + 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = rimGlow;
        ctx.fill();
      }

      const outerGrad = ctx.createLinearGradient(cx - rx, cy - 20, cx + rx, cy + 68);
      outerGrad.addColorStop(0, '#fffaf0');
      outerGrad.addColorStop(0.55, '#eadbc2');
      outerGrad.addColorStop(1, '#c9b08e');
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy - 6);
      ctx.bezierCurveTo(cx - rx + 6, cy + 84, cx + rx - 6, cy + 84, cx + rx, cy - 6);
      ctx.closePath();
      ctx.fillStyle = outerGrad;
      ctx.fill();
      ctx.strokeStyle = '#9f825e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cute decorative cozy stripe band around outer bowl
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - rx + 4, cy + 16);
      ctx.quadraticCurveTo(cx, cy + 44, cx + rx - 4, cy + 16);
      ctx.strokeStyle = '#c86b4a';
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.55;
      ctx.stroke();
      ctx.restore();

      // Rim ellipse
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fdf7ec';
      ctx.fill();
      ctx.strokeStyle = '#b49872';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Inner ceramic basin (clipped for visible ingredient accumulation!)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 6, rx - 8, ry - 7, 0, 0, Math.PI * 2);
      ctx.clip();

      const innerGrad = ctx.createRadialGradient(cx, cy - 22, 10, cx, cy, rx);
      innerGrad.addColorStop(0, '#efe3cf');
      innerGrad.addColorStop(0.72, '#dfd0b8');
      innerGrad.addColorStop(1, '#c1ab8c');
      ctx.fillStyle = innerGrad;
      ctx.fillRect(cx - rx, cy - ry - 10, rx * 2, ry * 2 + 20);

      // Visible accumulated layers inside the bowl!
      if (props.bowl.length > 0) {
        const fillRatio = Math.min(1, props.bowl.length / 4.2);
        const fillY = cy + 28 - fillRatio * 34;

        if (props.isMixed || props.isBaking) {
          // Smooth silky swirled batter (turns golden brown when baking!)
          const blended = props.isBaking
            ? lc(computeBatterColor(props.bowl), [212, 146, 72], 0.48)
            : computeBatterColor(props.bowl);
          const bg = ctx.createRadialGradient(cx - 18, fillY - 12, 8, cx, cy, rx);
          bg.addColorStop(0, rgb(lc(blended, [255, 250, 240], 0.28)));
          bg.addColorStop(0.7, rgb(blended));
          bg.addColorStop(1, rgb(lc(blended, [92, 62, 38], 0.35)));
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.ellipse(cx, fillY + 26, rx - 4, ry + 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cream swirl ribbons
          ctx.strokeStyle = rgba(lc(blended, [255, 252, 242], 0.55), 0.7);
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          for (let s = 0; s < 3; s++) {
            const a0 = sim.whiskAngle + s * 2.1;
            ctx.beginPath();
            ctx.arc(cx, fillY + 10, 22 + s * 16, a0, a0 + 1.5);
            ctx.stroke();
          }
        } else {
          // Layered real textures for every poured ingredient
          props.bowl.forEach((short, idx) => {
            const ing = IMAP[short];
            if (!ing) return;
            const layerY = cy + 30 - (idx + 1) * 8.5;
            if (short === 'flour' || short === 'cocoa' || short === 'sugar') {
              // Soft powdery mound with speckles
              ctx.beginPath();
              ctx.ellipse(cx, layerY + 22, rx - 10, 38, 0, 0, Math.PI * 2);
              const mg = ctx.createRadialGradient(cx - 16, layerY - 4, 6, cx, layerY + 18, rx);
              mg.addColorStop(0, rgb(lc(ing.color, [255, 255, 255], 0.35)));
              mg.addColorStop(1, rgb(lc(ing.color, [120, 92, 68], 0.2)));
              ctx.fillStyle = mg;
              ctx.fill();
              // Texture speckles
              for (let d = 0; d < 18; d++) {
                const sd = idx * 41 + d * 13;
                const sx = cx + (seededRand(sd) - 0.5) * 140;
                const sy = layerY + (seededRand(sd + 3) - 0.5) * 32;
                ctx.fillStyle =
                  short === 'sugar'
                    ? 'rgba(255,255,255,0.9)'
                    : short === 'cocoa'
                      ? 'rgba(72,40,26,0.35)'
                      : 'rgba(196,174,146,0.45)';
                ctx.fillRect(sx, sy, short === 'sugar' ? 2.4 : 2, short === 'sugar' ? 2.4 : 2);
              }
            } else if (short === 'milk' || short === 'cream' || short === 'vanilla' || short === 'honey') {
              // Glossy rising liquid pool
              ctx.beginPath();
              ctx.ellipse(cx, layerY + 24, rx - 6, 40, 0, 0, Math.PI * 2);
              ctx.fillStyle = rgba(ing.color, short === 'vanilla' ? 0.55 : 0.9);
              ctx.fill();
              // Soft glossy reflection
              ctx.beginPath();
              ctx.ellipse(cx - 26, layerY + 8, 28, 8, -0.15, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(255,255,255,0.48)';
              ctx.fill();
            }
          });

          // Draw tactile solid toppings (egg yolks, butter pats, choco chips, berries, mango, boba)
          for (const item of sim.settledCache) {
            drawSettledChip(item);
          }
        }

        // Expanding ripples
        for (const rp of sim.ripples) {
          ctx.beginPath();
          ctx.ellipse(cx, cy - 4, rp.r, rp.r * 0.5, 0, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(rp.color, rp.alpha);
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        ctx.font = '600 13px "Fredoka", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#8b7355';
        ctx.fillText('Tap any ingredient', cx, cy - 12);
        ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillStyle = '#a08868';
        ctx.fillText('to pour into the bowl', cx, cy + 8);
      }

      // Inner warm glow during baking
      if (props.isBaking) {
        ctx.fillStyle = 'rgba(255, 168, 72, 0.28)';
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore(); // end basin clip

      // Draw active pouring vessel above bowl
      if (sim.pourActive) {
        drawVessel(sim.pourActive.short, sim.pourActive.kind, sim.pourActive.t / sim.pourActive.dur);
      }

      // Draw flying particles & dust clouds on top of bowl rim
      for (const p of sim.particles) {
        const lifeRatio = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, lifeRatio * (p.kind === 'steam' ? 0.42 : 0.92));
        if (p.kind === 'dust' || p.kind === 'steam' || p.kind === 'egg_white') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = rgb(p.color);
          ctx.fill();
          if (p.kind === 'dust') {
            ctx.strokeStyle = 'rgba(155, 130, 102, 0.25)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        } else if (p.kind === 'granule') {
          ctx.fillStyle = '#fffdf8';
          ctx.strokeStyle = 'rgba(182, 150, 108, 0.55)';
          ctx.lineWidth = 0.7;
          ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
          ctx.strokeRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
        } else if (p.kind === 'egg_yolk') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = '#f8b938';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x - 3, p.y - 3, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.fill();
        } else if (p.kind === 'butter') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = '#f6cf65';
          ctx.strokeStyle = '#b48224';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(-p.r, -p.r * 0.65, p.r * 2, p.r * 1.3, 3);
          ctx.fill();
          ctx.stroke();
        } else if (p.kind === 'chip') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = rgb(p.color);
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.72, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = rgb(p.color);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw animated wire whisk when mixing
      if (props.isMixing) {
        drawWhisk(sim.whiskAngle);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={`relative flex items-center justify-center ${bowlShake ? 'anim-shake' : ''}`}>
      <canvas
        ref={canvasRef}
        className="h-[148px] w-[201px] sm:h-[182px] sm:w-[248px] lg:h-[212px] lg:w-[288px]"
        aria-label={
          bowl.length === 0
            ? 'Empty ceramic mixing bowl'
            : `Mixing bowl containing ${bowl.map((s) => IMAP[s]?.name ?? s).join(', ')}${isMixed ? ', smoothly mixed' : ''}`
        }
      />
    </div>
  );
}
