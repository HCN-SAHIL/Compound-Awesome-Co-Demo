'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward } from 'lucide-react';

const SESSION_KEY = 'cac_intro_seen_v1';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

export function PrintIntroPreloader({ durationMs = 5000 }: { durationMs?: number }) {
  const clampedDuration = Math.min(5000, Math.max(1000, durationMs));
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [telemetry, setTelemetry] = useState({
    nozzleTemp: 215,
    bedTemp: 60,
    layer: 1,
    totalLayers: 180,
    status: 'SLICING' as 'SLICING' | 'PRINTING' | 'READY',
    progressPct: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDev = process.env.NODE_ENV === 'development';

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage issues
    }
    setExiting(true);
    window.setTimeout(() => {
      setVisible(false);
      setExiting(false);
    }, 450);
  }, []);

  const replayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setExiting(false);
    setVisible(true);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const params = new URLSearchParams(window.location.search);
    const forceIntro = params.get('intro') === '1';

    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      seen = false;
    }

    if (!seen || forceIntro) {
      queueMicrotask(() => setVisible(true));
    }

    if (isDev) {
      (window as unknown as { __CAC_REPLAY_INTRO?: () => void }).__CAC_REPLAY_INTRO = replayIntro;
    }

    const handleReplayEvent = () => replayIntro();
    window.addEventListener('cac:replay-intro', handleReplayEvent);
    return () => window.removeEventListener('cac:replay-intro', handleReplayEvent);
  }, [isDev, replayIntro]);

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    const canvas = canvasRef.current;
    if (!canvas) return () => window.removeEventListener('keydown', onKeyDown);
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => window.removeEventListener('keydown', onKeyDown);

    const statueImg = new window.Image();
    statueImg.src = '/images/superman-bust.jpg';

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : 420;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const startTime = performance.now();
    let rafId = 0;
    let lastHudUpdate = 0;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / clampedDuration, 1);
      // Smoothstep gives the print a gradual start and finish instead of a linear rush.
      const easedT = t * t * (3 - 2 * t);

      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : window.innerWidth;
      const h = parent ? parent.clientHeight : 420;

      ctx.clearRect(0, 0, w, h);

      // 1) Dark workshop chamber backdrop + subtle radial spotlight
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, 30, w * 0.5, h * 0.52, Math.max(w, h) * 0.65);
      bgGrad.addColorStop(0, '#161b2c');
      bgGrad.addColorStop(0.55, '#0b0e17');
      bgGrad.addColorStop(1, '#06070c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural blueprint grid
      ctx.strokeStyle = 'rgba(255, 209, 0, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // 2) Vertical Z-axis lead screws on chamber sides
      const railMargin = Math.max(24, w * 0.1);
      [railMargin - 12, w - railMargin + 12].forEach((rx) => {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx - 3, 18, 6, h - 36);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        for (let ty = 22; ty < h - 22; ty += 6) {
          ctx.beginPath();
          ctx.moveTo(rx - 3, ty);
          ctx.lineTo(rx + 3, ty + 2);
          ctx.stroke();
        }
      });

      // 3) Statue placement geometry (single centerpiece Superman bust)
      const imgReady = statueImg.complete && statueImg.naturalWidth > 0;
      const maxStatueH = h * 0.76;
      const aspect = imgReady ? statueImg.naturalWidth / statueImg.naturalHeight : 0.62;
      const statueH = maxStatueH;
      const statueW = Math.min(w * 0.72, statueH * aspect);
      const sx = (w - statueW) * 0.5;
      const sy = h * 0.1;
      const bottomY = sy + statueH;

      // 4) Perspective Heated PEI Build Plate underneath the bust pedestal
      const plateTopY = bottomY - 12;
      const plateBottomY = bottomY + 26;
      const plateHalfTop = Math.max(statueW * 0.85, 130);
      const plateHalfBot = Math.max(statueW * 1.12, 175);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - plateHalfTop, plateTopY);
      ctx.lineTo(w * 0.5 + plateHalfTop, plateTopY);
      ctx.lineTo(w * 0.5 + plateHalfBot, plateBottomY);
      ctx.lineTo(w * 0.5 - plateHalfBot, plateBottomY);
      ctx.closePath();

      const bedGrad = ctx.createLinearGradient(0, plateTopY, 0, plateBottomY);
      bedGrad.addColorStop(0, '#1e2436');
      bedGrad.addColorStop(1, '#0d101a');
      ctx.fillStyle = bedGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 209, 0, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Perspective build plate grid lines
      ctx.strokeStyle = 'rgba(255, 209, 0, 0.18)';
      ctx.lineWidth = 1;
      for (let g = 1; g < 8; g++) {
        const f = g / 8;
        const tx = w * 0.5 - plateHalfTop + f * (plateHalfTop * 2);
        const bx = w * 0.5 - plateHalfBot + f * (plateHalfBot * 2);
        ctx.beginPath();
        ctx.moveTo(tx, plateTopY);
        ctx.lineTo(bx, plateBottomY);
        ctx.stroke();
      }
      ctx.restore();

      // Print reveal progress (0 -> 1 from pedestal bottom up to crown)
      const printProgress = Math.min(1, Math.max(0.03, easedT * 1.04));
      const scanY = bottomY - statueH * printProgress;

      // Crop out top "SUPERMAN" banner text from the raw photo (top ~9%) by shifting source rect cleanly
      const srcX = 0;
      const srcY = imgReady ? statueImg.naturalHeight * 0.08 : 0;
      const srcW = imgReady ? statueImg.naturalWidth : 100;
      const srcH = imgReady ? statueImg.naturalHeight * 0.9 : 100;

      if (imgReady) {
        // 5) Unprinted upper portion: faint holographic blueprint slicer ghost
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, statueW, Math.max(0, scanY - sy));
        ctx.clip();
        ctx.globalAlpha = 0.2;
        ctx.filter = 'grayscale(100%) contrast(150%) brightness(1.3)';
        ctx.drawImage(statueImg, srcX, srcY, srcW, srcH, sx, sy, statueW, statueH);
        ctx.filter = 'none';

        // Slicer horizontal wireframe scanlines over unprinted area
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
        ctx.lineWidth = 1;
        for (let wy = sy; wy < scanY; wy += 6) {
          ctx.beginPath();
          ctx.moveTo(sx, wy);
          ctx.lineTo(sx + statueW, wy);
          ctx.stroke();
        }
        ctx.restore();

        // 6) Printed lower portion: real 3D-printed Superman statue revealed layer-by-layer
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, scanY, statueW, bottomY - scanY + 2);
        ctx.clip();
        ctx.drawImage(statueImg, srcX, srcY, srcW, srcH, sx, sy, statueW, statueH);

        // Subtle warm directional rim light near the freshly extruded layer
        const rimGrad = ctx.createLinearGradient(0, scanY, 0, scanY + 34);
        rimGrad.addColorStop(0, 'rgba(255, 180, 40, 0.38)');
        rimGrad.addColorStop(1, 'rgba(255, 180, 40, 0)');
        ctx.fillStyle = rimGrad;
        ctx.fillRect(sx, scanY, statueW, 34);

        // Crisp FDM layer-slice highlight right at scanY
        ctx.fillStyle = 'rgba(217, 4, 41, 0.85)';
        ctx.fillRect(sx, scanY, statueW, 2.5);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.95)';
        ctx.fillRect(sx, scanY, statueW, 1.2);
        ctx.restore();

        // Vignette mask around statue edges so it blends seamlessly into dark chamber
        const edgeFade = ctx.createRadialGradient(
          w * 0.5,
          sy + statueH * 0.5,
          statueW * 0.32,
          w * 0.5,
          sy + statueH * 0.5,
          statueW * 0.62
        );
        edgeFade.addColorStop(0, 'rgba(11, 14, 23, 0)');
        edgeFade.addColorStop(1, 'rgba(11, 14, 23, 0.88)');
        ctx.fillStyle = edgeFade;
        ctx.fillRect(sx - 4, sy - 4, statueW + 8, statueH + 8);
      }

      // 7) Realistic Moving CoreXY Gantry Rail + Hot-End Extruder Head
      if (printProgress < 0.995) {
        // Taper horizontal travel width roughly to bust silhouette (narrower at head, wider at shoulders)
        const heightRatio = printProgress;
        const widthFactor =
          heightRatio > 0.68 ? 0.32 : heightRatio > 0.3 ? 0.72 : 0.45;
        const travelSpan = statueW * widthFactor;
        const nozzleX = w * 0.5 + Math.sin(now * 0.009) * travelSpan * 0.5;
        const nozzleY = scanY;

        // Brushed aluminum X-gantry bar
        const railGrad = ctx.createLinearGradient(0, nozzleY - 28, 0, nozzleY - 18);
        railGrad.addColorStop(0, '#475569');
        railGrad.addColorStop(0.5, '#94a3b8');
        railGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = railGrad;
        ctx.fillRect(railMargin - 10, nozzleY - 28, w - (railMargin - 10) * 2, 10);

        // Curved PTFE / Filament feed tube from top of chamber to extruder
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0);
        ctx.quadraticCurveTo(w * 0.5 + (nozzleX - w * 0.5) * 0.2, nozzleY * 0.45, nozzleX, nozzleY - 38);
        ctx.strokeStyle = 'rgba(255, 209, 0, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Extruder Carriage + Cooling Shroud
        ctx.fillStyle = '#0D0F18';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(nozzleX - 16, nozzleY - 40, 32, 24);
        ctx.strokeRect(nozzleX - 16, nozzleY - 40, 32, 24);

        // Cooling fan intake accent
        ctx.beginPath();
        ctx.arc(nozzleX, nozzleY - 28, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.strokeStyle = '#FFD100';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Heater block + Brass Nozzle Cone
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(nozzleX - 6, nozzleY - 16, 12, 7);
        ctx.beginPath();
        ctx.moveTo(nozzleX - 4, nozzleY - 9);
        ctx.lineTo(nozzleX + 4, nozzleY - 9);
        ctx.lineTo(nozzleX, nozzleY);
        ctx.closePath();
        ctx.fillStyle = '#FFD100';
        ctx.fill();

        // Hot-End Thermal Glow
        const glow = ctx.createRadialGradient(nozzleX, nozzleY, 1, nozzleX, nozzleY, 28);
        glow.addColorStop(0, 'rgba(255, 252, 210, 1)');
        glow.addColorStop(0.25, 'rgba(255, 209, 0, 0.85)');
        glow.addColorStop(0.55, 'rgba(217, 4, 41, 0.45)');
        glow.addColorStop(1, 'rgba(217, 4, 41, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(nozzleX, nozzleY, 28, 0, Math.PI * 2);
        ctx.fill();

        // Spawn subtle thermal cooling embers/sparks
        if (Math.random() < 0.45 && sparks.length < 35) {
          sparks.push({
            x: nozzleX + (Math.random() - 0.5) * 6,
            y: nozzleY,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -0.6 - Math.random() * 1.6,
            r: 0.9 + Math.random() * 1.3,
            life: 0,
            maxLife: 16 + Math.random() * 18,
          });
        }
      }

      // Draw & update thermal sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life += 1;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = `rgba(255, 209, 0, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (now - lastHudUpdate > 55) {
        lastHudUpdate = now;
        const layer = Math.max(1, Math.min(180, Math.round(easedT * 180)));
        const status: 'SLICING' | 'PRINTING' | 'READY' =
          easedT < 0.1 ? 'SLICING' : easedT < 0.94 ? 'PRINTING' : 'READY';
        setTelemetry({
          nozzleTemp: easedT < 0.95 ? 214 + Math.round(Math.sin(now * 0.02) + 1) : 210,
          bedTemp: 60,
          layer,
          totalLayers: 180,
          status,
          progressPct: Math.round(easedT * 100),
        });
      }

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        window.setTimeout(dismiss, 360);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, clampedDuration, dismiss]);

  if (!visible) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compound Awesome Co. 3D Printing Workshop Intro"
      className={`fixed inset-0 z-[60] bg-[#0D0F18] text-white flex flex-col justify-between p-4 sm:p-6 transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Top HUD Bar + Skip Button */}
      <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 border-b-2 border-brass-400/40 pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="bg-brass-400 text-[#0D0F18] border-2 border-black px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest">
            CACo. FORGE CHAMBER
          </span>
          <span className="font-mono text-xs text-slate-300 uppercase tracking-wider">
            METROPOLIS HERITAGE BUST{' // '}MATTE IVORY PLA+
          </span>
        </div>

        <button
          type="button"
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 border-2 border-brass-400 bg-rust-600 hover:bg-rust-500 text-white px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_#FFD100] transition-colors"
        >
          Skip Intro <FastForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Single Realistic Superman Statue Print Chamber */}
      <div className="max-w-7xl w-full mx-auto flex-1 my-4 relative border-[3px] border-brass-400/70 bg-[#080A11] shadow-[8px_8px_0px_0px_#D90429] overflow-hidden min-h-[320px]">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Bottom Live Telemetry Readout */}
      <div className="max-w-7xl w-full mx-auto space-y-2.5 border-t-2 border-brass-400/40 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-brass-400 font-bold">NOZZLE: {telemetry.nozzleTemp}°C</span>
            <span className="text-sky-300 font-bold">BED: {telemetry.bedTemp}°C</span>
            <span className="text-slate-200 font-bold">
              LAYER {String(telemetry.layer).padStart(3, '0')}/{telemetry.totalLayers}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-2 py-0.5 border border-black font-bold uppercase ${
                telemetry.status === 'READY'
                  ? 'bg-emerald-400 text-[#0D0F18]'
                  : telemetry.status === 'PRINTING'
                    ? 'bg-brass-400 text-[#0D0F18]'
                    : 'bg-rust-600 text-white'
              }`}
            >
              STATUS: {telemetry.status}
            </span>
            <span className="text-brass-400 font-bold">{telemetry.progressPct}%</span>
          </div>
        </div>

        <div className="w-full h-2.5 bg-slate-900 border border-brass-400/60 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#D90429] via-[#FFD100] to-[#0055CC] transition-[width] duration-75"
            style={{ width: `${telemetry.progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
