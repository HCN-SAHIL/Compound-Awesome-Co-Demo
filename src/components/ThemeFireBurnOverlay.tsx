'use client';

import { useEffect, useRef } from 'react';

type BurnDirection = 'ltr' | 'rtl' | 'center' | 'corners' | 'bottom' | 'diagonal';

interface ThemeFireBurnOverlayProps {
  /** The theme we are burning AWAY from ('dark' = black burns away to reveal light; 'light' = white burns away to reveal dark) */
  fromTheme: 'dark' | 'light';
  onDone: () => void;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: number;
}

const DIRECTIONS: BurnDirection[] = ['ltr', 'rtl', 'center', 'corners', 'bottom', 'diagonal'];

/** Fast deterministic 2D value noise with random per-run seed */
function createSeededNoise(seed: number) {
  const hash = (ix: number, iy: number) => {
    const n = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  };

  const smoothNoise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);

    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);

    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  return (x: number, y: number) => {
    return (
      smoothNoise(x, y) * 0.55 +
      smoothNoise(x * 2.1, y * 2.1) * 0.3 +
      smoothNoise(x * 4.3, y * 4.3) * 0.15
    );
  };
}

export function ThemeFireBurnOverlay({ fromTheme, onDone }: ThemeFireBurnOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onDone();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onDone();
      return;
    }

    // Render at a crisp, fast offscreen resolution (~1/4 screen) then scale up smoothly
    const scale = 0.28;
    const w = Math.max(180, Math.floor(window.innerWidth * scale));
    const h = Math.max(120, Math.floor(window.innerHeight * scale));
    canvas.width = w;
    canvas.height = h;

    const seed = Math.random() * 1000;
    const fbm = createSeededNoise(seed);
    const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];

    // Generate 2-3 random ignition hotspots for extra unpredictability
    const hotspots = Array.from({ length: 3 }, () => ({
      x: 0.15 + Math.random() * 0.7,
      y: 0.15 + Math.random() * 0.7,
      weight: 0.2 + Math.random() * 0.25,
    }));

    // Precompute burn threshold map [0..1] per pixel
    const burnMap = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const nx = x / w;

        let base = 0;
        if (direction === 'ltr') {
          base = nx;
        } else if (direction === 'rtl') {
          base = 1 - nx;
        } else if (direction === 'bottom') {
          base = 1 - ny;
        } else if (direction === 'diagonal') {
          base = (nx + ny) * 0.5;
        } else if (direction === 'center') {
          const dx = nx - 0.5;
          const dy = (ny - 0.5) * (h / w);
          base = Math.min(1, Math.hypot(dx, dy) * 1.45);
        } else {
          // corners inward
          const dx = nx - 0.5;
          const dy = (ny - 0.5) * (h / w);
          base = 1 - Math.min(1, Math.hypot(dx, dy) * 1.45);
        }

        // Pull threshold down near random ignition hotspots
        for (const hs of hotspots) {
          const d = Math.hypot(nx - hs.x, ny - hs.y);
          base -= Math.max(0, 0.28 - d) * hs.weight * 1.8;
        }

        // Organic ragged fire turbulence
        const n = fbm(nx * 7.5, ny * 7.5);
        const fine = fbm(nx * 18 + 12, ny * 18 + 5);
        const threshold = base * 0.62 + n * 0.32 + fine * 0.14;
        burnMap[y * w + x] = Math.max(0.01, Math.min(0.99, threshold));
      }
    }

    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;

    // Outgoing theme RGB: dark (#0b0e17) or light (#fffdf4)
    const bgR = fromTheme === 'dark' ? 11 : 255;
    const bgG = fromTheme === 'dark' ? 14 : 253;
    const bgB = fromTheme === 'dark' ? 23 : 244;

    const embers: Ember[] = [];
    const durationMs = 1550;
    const startTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const t = Math.min((now - startTime) / durationMs, 1);
      // Slow organic burn curve
      const progress = -0.14 + t * 1.32;
      const flicker = Math.sin(now * 0.035) * 0.012 + Math.cos(now * 0.06) * 0.008;

      for (let i = 0; i < w * h; i++) {
        const thresh = burnMap[i];
        const diff = thresh - (progress + flicker);
        const p = i * 4;

        if (diff <= 0) {
          // Completely burned away -> reveal new theme underneath
          data[p] = 0;
          data[p + 1] = 0;
          data[p + 2] = 0;
          data[p + 3] = 0;
        } else if (diff < 0.025) {
          // Incandescent white-yellow flame core
          data[p] = 255;
          data[p + 1] = 244;
          data[p + 2] = 150;
          data[p + 3] = 245;

          // Spawn rising embers along the active flame edge
          if (Math.random() < 0.0045 && embers.length < 140) {
            const px = i % w;
            const py = Math.floor(i / w);
            embers.push({
              x: px,
              y: py,
              vx: (Math.random() - 0.5) * 0.9,
              vy: -0.7 - Math.random() * 1.4,
              size: 0.8 + Math.random() * 1.6,
              life: 0,
              maxLife: 18 + Math.random() * 24,
              hue: 15 + Math.random() * 35,
            });
          }
        } else if (diff < 0.055) {
          // Bright orange-gold fire tongue
          const k = (diff - 0.025) / 0.03;
          data[p] = 255;
          data[p + 1] = Math.round(185 - k * 110);
          data[p + 2] = Math.round(30 - k * 25);
          data[p + 3] = 245;
        } else if (diff < 0.09) {
          // Deep crimson / ember glow
          const k = (diff - 0.055) / 0.035;
          data[p] = Math.round(225 - k * 150);
          data[p + 1] = Math.round(35 - k * 25);
          data[p + 2] = 10;
          data[p + 3] = 250;
        } else if (diff < 0.125) {
          // Charred ash / scorched edge blending into outgoing theme
          const k = (diff - 0.09) / 0.035;
          data[p] = Math.round(28 * (1 - k) + bgR * k);
          data[p + 1] = Math.round(16 * (1 - k) + bgG * k);
          data[p + 2] = Math.round(14 * (1 - k) + bgB * k);
          data[p + 3] = 255;
        } else {
          // Unburned outgoing theme
          data[p] = bgR;
          data[p + 1] = bgG;
          data[p + 2] = bgB;
          data[p + 3] = 255;
        }
      }

      ctx.putImageData(imgData, 0, 0);

      // Draw glowing rising sparks/embers
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += e.vx + Math.sin(now * 0.02 + i) * 0.2;
        e.y += e.vy;
        e.life += 1;

        if (e.life >= e.maxLife) {
          embers.splice(i, 1);
          continue;
        }

        const alpha = 1 - e.life / e.maxLife;
        ctx.fillStyle = `hsla(${e.hue}, 100%, 62%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        onDone();
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [fromTheme, onDone]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 w-full h-full"
      style={{ imageRendering: 'auto' }}
    />
  );
}
