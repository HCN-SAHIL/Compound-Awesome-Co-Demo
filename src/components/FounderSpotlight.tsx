'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Sparkles, Pause, Play, Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

export interface SpotlightShot {
  id: string;
  image: string;
  title: string;
  tag: string;
  caption: string;
}

const FOUNDER_SHOTS: SpotlightShot[] = [
  {
    id: 'superman',
    image: '/images/founder-portrait.jpg',
    title: 'Superman — Comic Con Floor Build',
    tag: 'Founder · Suit & Crest',
    caption: 'Custom sculpted chest emblem, textured paneling, and tailored cape built for live convention wear.',
  },
  {
    id: 'green-lantern',
    image: '/images/founder-green-lantern.jpg',
    title: 'Green Lantern — Navi Mumbai Comic Con',
    tag: 'Founder · Power Bat & Ring',
    caption: '3D-printed translucent emerald power bat, sculpted chest crest, and weathered armor plates.',
  },
  {
    id: 'anakin',
    image: '/images/founder-anakin.jpg',
    title: 'Anakin Skywalker — Comic Con India',
    tag: 'Founder · Lightsaber & Bracers',
    caption: 'Machined-look lightsaber hilt, custom buckle bracers, and screen-accurate Jedi silhouette.',
  },
  {
    id: 'batman',
    image: '/images/founder-batman.jpg',
    title: 'Armored Dark Knight — Studio Smoke Shoot',
    tag: 'Founder · Cowl & Armor',
    caption: 'Hand-sanded cowl and articulated chestplate finished in matte tactical gunmetal.',
  },
  {
    id: 'kryptonite',
    image: '/images/founder-superman-kryptonite.jpg',
    title: 'Kryptonite Variant — Studio Character Shoot',
    tag: 'Founder · Dramatic Lighting',
    caption: 'High-relief emblem and reinforced seam lines tested under studio lighting.',
  },
  {
    id: 'anakin-studio',
    image: '/images/founder-anakin-studio.jpg',
    title: 'Anakin — Studio Action Frame',
    tag: 'Founder · Saber & Gauntlets',
    caption: 'Custom leather-textured gauntlets and illuminated hilt craftsmanship.',
  },
  {
    id: 'batman-fog',
    image: '/images/founder-batman-fog.jpg',
    title: 'Dark Knight — Gotham Fog Shoot',
    tag: 'Founder · Cowl & Silhouette',
    caption: 'Full-body armored silhouette shot in atmospheric convention fog.',
  },
  {
    id: 'superman-runway',
    image: '/images/founder-superman-runway.jpg',
    title: 'Superman — Convention Runway Walk',
    tag: 'Founder · Stage Showcase',
    caption: 'Sculpted crest and tailored suit tested live on the Comic Con runway.',
  },
  {
    id: 'batman-flare',
    image: '/images/founder-batman-flare.jpg',
    title: 'Dark Knight — Silhouette Lens Flare',
    tag: 'Founder · Cowl Profile',
    caption: 'Crisp cowl geometry and armored shoulder silhouette under backlight.',
  },
  {
    id: 'superman-profile',
    image: '/images/founder-superman-profile.jpg',
    title: 'Man of Steel — Studio Side Profile',
    tag: 'Founder · Relief Crest Detail',
    caption: 'Close-up of raised chest crest relief and multi-panel seam tailoring.',
  },
  {
    id: 'anakin-force',
    image: '/images/founder-anakin-force.jpg',
    title: 'Anakin Skywalker — Force Reach',
    tag: 'Founder · Saber & Bracers',
    caption: 'Red-black studio frame showcasing articulated glove and bracer detailing.',
  },
  {
    id: 'superman-roar',
    image: '/images/founder-superman-roar.jpg',
    title: 'Kryptonite Variant — Stage Roar',
    tag: 'Founder · Character Lighting',
    caption: 'Dramatic green studio lighting highlighting suit paneling and sculpted belt.',
  },
  {
    id: 'client-cosplay',
    image: '/images/caleb-cosplay.jpg',
    title: 'Masked Cosplayer — Client Commission',
    tag: 'Cosplay Client Build',
    caption: 'Prop commissioned from Compound Awesome Co. and worn on the convention floor.',
  },
];

export function FounderSpotlight() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxShot, setLightboxShot] = useState<SpotlightShot | null>(null);

  const selectSlide = (nextIdx: number) => {
    setActiveIdx((current) => {
      setPrevIdx(current);
      return nextIdx;
    });
  };

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => {
        setPrevIdx(prev);
        return (prev + 1) % FOUNDER_SHOTS.length;
      });
    }, 3800);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const active = FOUNDER_SHOTS[activeIdx];
  const previous = FOUNDER_SHOTS[prevIdx];

  return (
    <div className="mt-10 bg-parchment-50 border-[3px] border-comic-ink shadow-[8px_8px_0px_0px_var(--comic-shadow)] overflow-hidden">
      {/* Designer Top Bar */}
      <div className="bg-[#0D0F18] text-white px-5 py-3.5 border-b-[3px] border-comic-ink flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="bg-brass-400 text-[#0D0F18] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest border border-black comic-badge-pulse">
            <Sparkles className="w-3 h-3 inline mr-1" /> Founder Portfolio
          </span>
          <span className="font-comic text-xl sm:text-2xl tracking-wider text-brass-400">
            Neerav · Founder &amp; Craftsman at CACo.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-brass-400 border border-brass-400/60 px-2.5 py-1 font-mono text-[10px] font-bold uppercase"
          >
            {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {autoPlay ? 'CHILL, PAUSE IT' : 'LET HIM COOK'}
          </button>
          <a
            href="https://www.instagram.com/neerav_skywalker_?bqrl=MTA1aTRxNGtocm16NQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="bg-rust-600 hover:bg-rust-500 text-white px-3 py-1 font-mono text-[10px] font-bold uppercase border border-black"
          >
            @neerav_skywalker_ →
          </a>
        </div>
      </div>

      {/* Main Spotlight Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-5 items-center comic-halftone">
        {/* Featured Animated Stage */}
        <div className="lg:col-span-5">
          <div
            onClick={() => setLightboxShot(active)}
            className="group relative cursor-pointer border-[3px] border-comic-ink bg-[#0D0F18] shadow-[5px_5px_0px_0px_#D90429] overflow-hidden"
          >
            <div className="aspect-[4/3] max-h-72 overflow-hidden relative">
              {previous.id !== active.id && (
                <Image
                  src={previous.image}
                  alt={previous.title}
                  width={700}
                  height={930}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <Image
                key={active.id}
                src={active.image}
                alt={active.title}
                width={700}
                height={930}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="relative w-full h-full object-cover carousel-burn"
              />
              <div
                key={`fx-${active.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 carousel-burn-ember"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <span className="absolute top-3 left-3 bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase shadow-[2px_2px_0px_0px_#0D0F18]">
                {active.tag}
              </span>
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAutoPlay(false);
                    selectSlide((activeIdx - 1 + FOUNDER_SHOTS.length) % FOUNDER_SHOTS.length);
                  }}
                  aria-label="Previous slide"
                  className="bg-black/75 hover:bg-brass-400 hover:text-[#0D0F18] text-white p-1.5 border border-white/40 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAutoPlay(false);
                    selectSlide((activeIdx + 1) % FOUNDER_SHOTS.length);
                  }}
                  aria-label="Next slide"
                  className="bg-black/75 hover:bg-brass-400 hover:text-[#0D0F18] text-white p-1.5 border border-white/40 transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <span className="bg-black/70 text-white p-1.5 border border-white/40 opacity-80 group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-4 text-white space-y-1">
                <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-brass-400">{active.title}</h3>
                <p className="text-xs text-slate-200 leading-relaxed">{active.caption}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Flowing Interactive Portfolio Cards + Controls */}
        <div className="lg:col-span-7 space-y-5 overflow-hidden">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-rust-600">
              Live Convention &amp; Studio Proof
            </p>
            <h4 className="font-comic text-3xl sm:text-4xl text-iron-900">
              Built, Worn &amp; Tested on Stage
            </h4>
            <p className="text-sm text-iron-800 max-w-xl">
              Every suit, lightsaber hilt, power bat, and weathered armor plate is engineered to survive real convention floors—not just sit on a shelf. Click any frame to inspect it up close.
            </p>
          </div>

          {/* Flowing Marquee Strip 1 */}
          <div className="overflow-hidden py-2">
            <div
              className="flex gap-4 pr-4 w-max comic-marquee hover:[animation-play-state:paused]"
              style={!autoPlay ? { animationPlayState: 'paused' } : undefined}
            >
              {[...FOUNDER_SHOTS, ...FOUNDER_SHOTS].map((shot, i) => {
                const realIdx = i % FOUNDER_SHOTS.length;
                const isSelected = realIdx === activeIdx;
                return (
                  <button
                    key={`${shot.id}-${i}`}
                    type="button"
                    onClick={() => {
                      selectSlide(realIdx);
                      setAutoPlay(false);
                    }}
                    className={`w-36 sm:w-40 shrink-0 text-left border-[2.5px] border-comic-ink bg-parchment-50 overflow-hidden transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 ${
                      isSelected
                        ? 'shadow-[5px_5px_0px_0px_#D90429] -translate-y-1 scale-[1.03]'
                        : 'shadow-[3px_3px_0px_0px_var(--comic-shadow)] ' + (i % 2 === 0 ? '-rotate-1' : 'rotate-1')
                    }`}
                  >
                    <div className="aspect-[3/4] overflow-hidden border-b-2 border-comic-ink">
                      <Image
                        src={shot.image}
                        alt={shot.title}
                        width={300}
                        height={400}
                        sizes="160px"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2">
                      <p className="font-mono text-[9px] font-bold uppercase text-patina-600 truncate">{shot.tag}</p>
                      <p className="font-comic text-sm text-iron-900 truncate">{shot.title}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dot / Thumbnail Quick Selector */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {FOUNDER_SHOTS.map((shot, idx) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setAutoPlay(false);
                }}
                className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase border-2 border-comic-ink transition-colors ${
                  idx === activeIdx
                    ? 'bg-brass-400 text-[#0D0F18] shadow-[2px_2px_0px_0px_var(--comic-shadow)]'
                    : 'bg-parchment-100 text-iron-800 hover:bg-parchment-200'
                }`}
              >
                {String(idx + 1).padStart(2, '0')} · {shot.title.split('—')[0].trim()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxShot && (
        <div
          onClick={() => setLightboxShot(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-parchment-50 border-[3px] border-comic-ink shadow-[8px_8px_0px_0px_#FFD100] overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0D0F18] text-white border-b-2 border-comic-ink">
              <span className="font-comic text-xl text-brass-400">{lightboxShot.title}</span>
              <button
                type="button"
                onClick={() => setLightboxShot(null)}
                className="p-1 bg-rust-600 text-white border border-black"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex justify-center max-h-[70vh] overflow-hidden">
              <Image
                src={lightboxShot.image}
                alt={lightboxShot.title}
                width={900}
                height={1200}
                className="w-auto max-h-[70vh] object-contain"
              />
            </div>
            <div className="p-4 text-sm text-iron-800 font-sans">{lightboxShot.caption}</div>
          </div>
        </div>
      )}
    </div>
  );
}
