'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, Copy, Gift, RotateCw, Sparkles, X } from 'lucide-react';

export interface PromoWheelSegment {
  label: string;
  rewardTitle: string;
  code: string;
  color: string;
  textColor: string;
}

/**
 * Configurable promotional wheel slices.
 * Initial 5–10% discounts and perks are example drop offers, not a permanent storewide discount.
 */
export const DEFAULT_WHEEL_SEGMENTS: PromoWheelSegment[] = [
  {
    label: '5% OFF',
    rewardTitle: '5% Off Example Drop Code',
    code: 'FORGE5',
    color: '#FFD100',
    textColor: '#0D0F18',
  },
  {
    label: 'FREE DELIVERY',
    rewardTitle: 'Free Workshop Delivery',
    code: 'FREESHIP',
    color: '#D90429',
    textColor: '#FFFFFF',
  },
  {
    label: '8% OFF',
    rewardTitle: '8% Off Example Drop Code',
    code: 'FORGE8',
    color: '#0055CC',
    textColor: '#FFFFFF',
  },
  {
    label: 'FREE PATINA',
    rewardTitle: 'Complimentary Weathering Touch-Up',
    code: 'PATINAUP',
    color: '#FFF4C7',
    textColor: '#0D0F18',
  },
  {
    label: '10% OFF',
    rewardTitle: '10% Off Example Drop Code',
    code: 'FORGE10',
    color: '#EF233C',
    textColor: '#FFFFFF',
  },
  {
    label: 'BONUS CHARM',
    rewardTitle: 'Free Mini Keychain on Order',
    code: 'MINIDROP',
    color: '#FFE875',
    textColor: '#0D0F18',
  },
];

const STORAGE_DISMISSED_KEY = 'cac_promo_wheel_dismissed';
const STORAGE_WON_KEY = 'cac_promo_wheel_won';

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

/** Smooth quintic ease-out for realistic wheel friction deceleration */
function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5);
}

export function PromoWheelPopup({
  segments = DEFAULT_WHEEL_SEGMENTS,
  enabled = true,
  autoOpenDelayMs = 2500,
}: {
  segments?: PromoWheelSegment[];
  enabled?: boolean;
  autoOpenDelayMs?: number;
}) {
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [pointerTick, setPointerTick] = useState(0);
  const [wonSegment, setWonSegment] = useState<PromoWheelSegment | null>(null);
  const [copied, setCopied] = useState(false);

  const rafRef = useRef<number | null>(null);
  const rotationRef = useRef(0);
  const tickTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    queueMicrotask(() => {
      const savedWin = localStorage.getItem(STORAGE_WON_KEY);
      if (savedWin) {
        try {
          setWonSegment(JSON.parse(savedWin) as PromoWheelSegment);
        } catch {
          localStorage.removeItem(STORAGE_WON_KEY);
        }
      }
    });

    const dismissed = localStorage.getItem(STORAGE_DISMISSED_KEY);
    if (dismissed) return;

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, autoOpenDelayMs);

    return () => window.clearTimeout(timer);
  }, [enabled, autoOpenDelayMs]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (tickTimeoutRef.current) window.clearTimeout(tickTimeoutRef.current);
    };
  }, []);

  if (!enabled || segments.length === 0) return null;

  const sliceAngle = 360 / segments.length;

  const handleClose = () => {
    setOpen(false);
    localStorage.setItem(STORAGE_DISMISSED_KEY, '1');
  };

  const handleSpin = () => {
    if (spinning || wonSegment) return;

    setSpinning(true);
    const winningIndex = Math.floor(Math.random() * segments.length);
    const segmentCenter = winningIndex * sliceAngle + sliceAngle / 2;
    // Small natural jitter inside the winning slice (±30% of half-slice)
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.5;
    const desiredMod = (360 - ((segmentCenter + jitter) % 360) + 360) % 360;

    const startRot = rotationRef.current;
    const currentMod = ((startRot % 360) + 360) % 360;
    const deltaToTarget = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 6 * 360;
    const totalDelta = extraSpins + deltaToTarget;

    const duration = 4600;
    const startTime = performance.now();
    let lastPegIndex = Math.floor(startRot / sliceAngle);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuint(progress);
      const currentRot = startRot + totalDelta * eased;

      rotationRef.current = currentRot;
      setRotation(currentRot);

      // Trigger realistic pointer flapper deflection whenever a rim peg passes top (0deg)
      const currentPegIndex = Math.floor(currentRot / sliceAngle);
      if (currentPegIndex !== lastPegIndex) {
        lastPegIndex = currentPegIndex;
        const speedFactor = Math.max(0.35, 1 - progress);
        setPointerTick(-22 * speedFactor);
        if (tickTimeoutRef.current) window.clearTimeout(tickTimeoutRef.current);
        tickTimeoutRef.current = window.setTimeout(() => {
          setPointerTick(0);
        }, 70);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setPointerTick(0);
        setSpinning(false);
        const winner = segments[winningIndex];
        setWonSegment(winner);
        localStorage.setItem(STORAGE_WON_KEY, JSON.stringify(winner));
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  };

  const handleCopy = async () => {
    if (!wonSegment) return;
    try {
      await navigator.clipboard.writeText(wonSegment.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {/* Bottom-Left Floating Stack: Superman Founder Icon + Coupon/Spin Launcher */}
      {!open && (
        <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-40 flex flex-col items-start gap-2">
          <Link
            href="/makers/compound-awesome-forge"
            aria-label="Open Founder Resume and Portfolio"
            title="Founder Resume & Portfolio"
            className="group relative inline-flex items-center"
          >
            <span className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full border-[3px] border-comic-ink bg-[#0055CC] shadow-[3px_3px_0px_0px_var(--comic-shadow)] overflow-hidden transition-all duration-200 group-hover:scale-110 group-hover:-translate-y-1 group-hover:rotate-3 group-hover:shadow-[5px_5px_0px_0px_#D90429]">
              <Image
                src="/images/founder-portrait.jpg"
                alt="Founder Superman Showcase"
                width={64}
                height={64}
                sizes="44px"
                className="w-full h-full object-cover"
              />
            </span>
            <span className="hidden sm:block absolute left-13 top-1/2 -translate-y-1/2 opacity-0 -translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 bg-[#0D0F18] text-brass-400 border-2 border-comic-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--comic-shadow)] whitespace-nowrap">
              Founder Portfolio &amp; Resume →
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 border-[3px] border-comic-ink bg-brass-400 px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#0D0F18] shadow-[3px_3px_0px_0px_var(--comic-shadow)] sm:shadow-[4px_4px_0px_0px_var(--comic-shadow)] hover:bg-brass-300 hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all whitespace-nowrap"
            aria-label="Open Spin the Wheel promotion"
          >
            <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rust-600 shrink-0" />
            <span>{wonSegment ? `Code: ${wonSegment.code}` : 'Spin & Save'}</span>
          </button>
        </div>
      )}

      {/* Modal Overlay */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-wheel-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
        >
          <div className="relative w-full max-w-sm border-[3px] border-comic-ink bg-parchment-50 p-4 sm:p-5 shadow-[6px_6px_0px_0px_var(--comic-shadow)] comic-halftone">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close promotional popup"
              className="absolute right-3 top-3 border-2 border-comic-ink bg-parchment-200 p-1.5 text-iron-900 shadow-[2px_2px_0px_0px_var(--comic-shadow)] hover:bg-rust-600 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <span className="guild-stamp text-[10px] py-0.5 px-2">
                <Sparkles className="w-3 h-3" /> Drop Promo
              </span>
              <h2 id="promo-wheel-title" className="font-comic text-2xl sm:text-3xl text-iron-900 tracking-wide">
                Spin the Forge Wheel
              </h2>
              <p className="text-xs text-iron-700 max-w-xs mx-auto">
                Spin for <strong className="text-iron-900">free delivery</strong>, bench perks, or{' '}
                <strong className="text-iron-900">5%–10% off</strong>.
              </p>
            </div>

            {/* Wheel Container */}
            <div className="relative mx-auto my-4 w-48 h-48 flex items-center justify-center select-none">
              {/* Spring-Loaded Top Flapper Pointer */}
              <div
                aria-hidden="true"
                className="absolute -top-4 left-1/2 z-20 origin-[50%_4px] transition-transform duration-75 ease-out"
                style={{ transform: `translateX(-50%) rotate(${pointerTick}deg)` }}
              >
                <div className="w-4 h-4 mx-auto rounded-full bg-[#0D0F18] border-2 border-[#FFD100]" />
                <div className="-mt-1.5 mx-auto w-0 h-0 border-l-[11px] border-r-[11px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#D90429] drop-shadow-[0_2px_0_#0D0F18]" />
              </div>

              {/* Outer Bezel */}
              <div
                className="w-full h-full rounded-full border-[5px] border-[#0D0F18] shadow-[6px_6px_0px_0px_var(--comic-shadow)] overflow-hidden bg-[#0D0F18] will-change-transform"
                style={{
                  transform: `rotate(${rotation}deg)`,
                }}
              >
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  {segments.map((seg, idx) => {
                    const startAngle = idx * sliceAngle;
                    const endAngle = startAngle + sliceAngle;
                    const midAngle = startAngle + sliceAngle / 2;
                    const labelPos = polarToCartesian(100, 100, 60, midAngle);
                    const pegPos = polarToCartesian(100, 100, 94, startAngle);

                    return (
                      <g key={seg.code + idx}>
                        <path
                          d={describeSlice(100, 100, 97, startAngle, endAngle)}
                          fill={seg.color}
                          stroke="#0D0F18"
                          strokeWidth="2.5"
                        />
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={seg.textColor}
                          fontSize="8.2"
                          fontWeight="800"
                          fontFamily="var(--font-mono), monospace"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle - 90}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {seg.label}
                        </text>
                        {/* Metallic Rim Peg */}
                        <circle
                          cx={pegPos.x}
                          cy={pegPos.y}
                          r="3.2"
                          fill="#FFD100"
                          stroke="#0D0F18"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                  {/* Center Brass Hub */}
                  <circle cx="100" cy="100" r="17" fill="#0D0F18" stroke="#FFD100" strokeWidth="3.5" />
                  <circle cx="100" cy="100" r="6" fill="#FFD100" />
                </svg>
              </div>
            </div>

            {/* Action / Result Area */}
            {wonSegment ? (
              <div className="bg-parchment-200 border-[3px] border-comic-ink p-4 text-center space-y-3 shadow-[4px_4px_0px_0px_var(--comic-shadow)]">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-patina-600">
                  Unlocked: {wonSegment.rewardTitle}!
                </p>
                <div className="flex items-center justify-center gap-2">
                  <span className="bg-parchment-50 border-2 border-comic-ink px-4 py-1.5 font-mono text-base font-bold tracking-widest text-iron-900">
                    {wonSegment.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 border-2 border-comic-ink bg-brass-400 px-3 py-1.5 font-mono text-xs font-bold uppercase text-[#0D0F18] hover:bg-brass-300 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="pt-1">
                  <Link
                    href="/shop"
                    onClick={handleClose}
                    className="workshop-btn-primary w-full justify-center text-base py-2.5"
                  >
                    Apply in Catalogue →
                  </Link>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSpin}
                disabled={spinning}
                className="workshop-btn-primary w-full justify-center disabled:opacity-60"
              >
                <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
                {spinning ? 'Spinning the Forge...' : 'Spin the Wheel'}
              </button>
            )}

            <p className="mt-3 text-center font-mono text-[10px] text-iron-700">
              * Example 5%–10% discounts &amp; perks — configurable per drop, not a permanent storewide offer.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
