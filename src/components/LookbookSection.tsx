'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ChevronDown, ChevronUp, Camera, Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface LookbookEntry {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  badge: string;
}

const LOOKBOOK_ENTRIES: LookbookEntry[] = [
  {
    id: 'lb-1',
    image: '/images/founder-batman-fog.jpg',
    title: 'GOTHAM IS WATCHING',
    subtitle: 'The Bat emerges from the fog for no reason — pure aura.',
    badge: '01 · DARK KNIGHT',
  },
  {
    id: 'lb-2',
    image: '/images/founder-superman-runway.jpg',
    title: 'WALK LIKE YOU OWN THE SKY',
    subtitle: 'Superman’s runway era has officially begun.',
    badge: '02 · MAN OF STEEL',
  },
  {
    id: 'lb-3',
    image: '/images/founder-batman-flare.jpg',
    title: 'LEGENDS DON’T NEED LIGHT',
    subtitle: 'Final shot. No filter needed (okay maybe a little).',
    badge: '03 · SILHOUETTE',
  },
  {
    id: 'lb-4',
    image: '/images/founder-superman-profile.jpg',
    title: 'HOPE LOOKS GOOD IN RED',
    subtitle: 'Raised chest crest relief & multi-panel tailoring.',
    badge: '04 · STUDIO PROFILE',
  },
  {
    id: 'lb-5',
    image: '/images/founder-anakin-force.jpg',
    title: 'ENTER THE CHOSEN ONE',
    subtitle: 'The crowd went quiet. The lightsaber did not.',
    badge: '05 · SKYWALKER',
  },
  {
    id: 'lb-6',
    image: '/images/founder-superman-roar.jpg',
    title: 'SHADOWS DON’T SLEEP',
    subtitle: 'Neither does he. He has a Comic Con to attend.',
    badge: '06 · KRYPTONITE',
  },
  {
    id: 'lb-7',
    image: '/images/founder-green-lantern.jpg',
    title: 'GREEN ENERGY, YELLOW DRIP',
    subtitle: 'That bat is not real. The confidence is.',
    badge: '07 · LANTERN CORPS',
  },
  {
    id: 'lb-8',
    image: '/images/founder-batman.jpg',
    title: 'THE NIGHT SHIFT',
    subtitle: 'Batman reporting for duty at 9 PM sharp.',
    badge: '08 · ARMOR BUILD',
  },
  {
    id: 'lb-9',
    image: '/images/founder-anakin.jpg',
    title: 'EVEN HEROES REST',
    subtitle: 'Custom buckle bracers & weathered Jedi silhouette.',
    badge: '09 · BRACERS & HILT',
  },
  {
    id: 'lb-10',
    image: '/images/founder-superman-kryptonite.jpg',
    title: 'FEAR IS MY ARMOR',
    subtitle: 'He did not blink once. Not even for the camera.',
    badge: '10 · STAGE LIGHT',
  },
  {
    id: 'lb-11',
    image: '/images/founder-portrait.jpg',
    title: 'SMOKE. SWEAT. SYMBOL.',
    subtitle: 'Cinematic for absolutely no reason. And we love it.',
    badge: '11 · MAIN STAGE',
  },
  {
    id: 'lb-12',
    image: '/images/founder-anakin-studio.jpg',
    title: 'CAPE. CONFIDENCE. CUE LIGHTS.',
    subtitle: 'Walked in like he owns the multiverse.',
    badge: '12 · STUDIO FRAME',
  },
];

export function LookbookSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeShot, setActiveShot] = useState<LookbookEntry | null>(null);

  const currentSlide = LOOKBOOK_ENTRIES[slideIdx];

  return (
    <section id="lookbook" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-parchment-50 border-[3px] border-comic-ink shadow-[8px_8px_0px_0px_var(--comic-shadow)] overflow-hidden">
        {/* Lookbook Header Bar with 1-Click Minimize / Drop-Down Toggle */}
        <div className="bg-[#0D0F18] text-white px-5 py-4 border-b-[3px] border-comic-ink flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-rust-600 text-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest border border-black">
                <Camera className="w-3 h-3 inline mr-1" /> Lookbook · Refinished Edition
              </span>
              <span className="bg-brass-400 text-[#0D0F18] px-2 py-0.5 font-mono text-[10px] font-bold uppercase border border-black">
                {LOOKBOOK_ENTRIES.length} Shots · Navi Mumbai Comic Con
              </span>
            </div>
            <h2 className="font-comic text-2xl sm:text-3xl tracking-wide text-brass-400">
              Dark Knight × Man of Steel × Skywalker — Full Lookbook
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="inline-flex items-center gap-2 bg-brass-400 hover:bg-rust-600 text-[#0D0F18] hover:text-white border-2 border-black px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_#D90429] transition-colors"
          >
            {isOpen ? (
              <>
                FOLD THE DRIP <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                DROP THE LOOKBOOK <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Collapsible Lookbook Carousel + Grid */}
        {isOpen ? (
          <div className="p-5 sm:p-7 comic-halftone space-y-6">
            {/* Featured Burn Carousel */}
            <div className="bg-[#0D0F18] border-[3px] border-comic-ink shadow-[6px_6px_0px_0px_#D90429] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 relative aspect-[4/3] overflow-hidden border-2 border-brass-400 bg-black">
                <Image
                  key={currentSlide.id}
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  width={700}
                  height={525}
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="w-full h-full object-cover carousel-burn"
                />
                <div
                  key={`lb-fx-${currentSlide.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 carousel-burn-ember"
                />
                <span className="absolute top-2.5 left-2.5 bg-brass-400 text-[#0D0F18] border border-black px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                  {currentSlide.badge}
                </span>
              </div>

              <div className="md:col-span-7 space-y-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brass-400">
                    Frame {slideIdx + 1} of {LOOKBOOK_ENTRIES.length}
                  </span>
                </div>

                <h3 className="font-comic text-3xl sm:text-4xl text-brass-400 tracking-wide">
                  {currentSlide.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{currentSlide.subtitle}</p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + LOOKBOOK_ENTRIES.length) % LOOKBOOK_ENTRIES.length)}
                    className="inline-flex items-center gap-1 border-2 border-brass-400 bg-slate-900 hover:bg-brass-400 hover:text-[#0D0F18] px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % LOOKBOOK_ENTRIES.length)}
                    className="inline-flex items-center gap-1 border-2 border-brass-400 bg-brass-400 text-[#0D0F18] hover:bg-rust-600 hover:text-white px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveShot(currentSlide)}
                    className="inline-flex items-center gap-1 border border-white/40 px-3 py-1.5 font-mono text-xs font-bold uppercase text-slate-200 hover:bg-white/10 transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Zoom
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {LOOKBOOK_ENTRIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveShot(item)}
                  className="group text-left bg-[#121520] text-white border-[2.5px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] hover:-translate-y-1 transition-all overflow-hidden flex flex-col"
                >
                  <div className="aspect-[3/4] w-full overflow-hidden relative border-b-[3px] border-brass-400 bg-black">
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={500}
                      height={667}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-brass-400 text-[#0D0F18] border border-black px-2 py-0.5 font-mono text-[9px] font-bold uppercase">
                      {item.badge}
                    </span>
                    <span className="absolute top-2.5 right-2.5 bg-black/75 text-white p-1.5 border border-white/30 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-3.5 space-y-1 flex-1">
                    <h3 className="font-comic text-lg tracking-wide text-brass-400 leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-snug">{item.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-5 py-3 bg-parchment-100 flex items-center justify-between text-xs font-mono text-iron-800">
            <span>Lookbook minimized — {LOOKBOOK_ENTRIES.length} convention &amp; studio shots tucked away.</span>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="font-bold uppercase text-rust-600 hover:underline"
            >
              Expand →
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeShot && (
        <div
          onClick={() => setActiveShot(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-[#121520] text-white border-[3px] border-comic-ink shadow-[8px_8px_0px_0px_#FFD100] overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0D0F18] border-b-2 border-brass-400">
              <span className="font-comic text-xl text-brass-400">{activeShot.title}</span>
              <button
                type="button"
                onClick={() => setActiveShot(null)}
                className="p-1 bg-rust-600 text-white border border-black"
                aria-label="Close lookbook preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex justify-center max-h-[72vh] overflow-hidden">
              <Image
                src={activeShot.image}
                alt={activeShot.title}
                width={900}
                height={1200}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-brass-400">{activeShot.badge}</p>
              <p className="text-xs text-slate-200">{activeShot.subtitle}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
