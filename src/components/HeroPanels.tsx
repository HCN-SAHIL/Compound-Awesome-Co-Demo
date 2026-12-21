'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { DEFAULT_HERO_PANELS, type HeroPanel } from '@/data/hero-panels';

export function HeroPanels() {
  const [panels, setPanels] = useState<HeroPanel[]>(DEFAULT_HERO_PANELS);

  useEffect(() => {
    let active = true;
    fetch('/api/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.panels) && data.panels.length === 3) {
          setPanels(data.panels);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [p1, p2, p3] = panels;

  return (
    <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-stretch">
      <div className="col-span-7 workshop-card comic-float p-2.5 relative flex flex-col justify-between">
        <div className="relative overflow-hidden border-2 border-comic-ink flex-1">
          <Image
            src={p1.image}
            alt={p1.title}
            width={700}
            height={700}
            sizes="(max-width: 1024px) 58vw, 360px"
            className="w-full h-72 sm:h-80 object-cover"
          />
          <span className="absolute top-2 left-2 bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_#0D0F18]">
            {p1.label}
          </span>
        </div>
        <div className="pt-2.5 pb-1 px-1 flex justify-between items-center font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-iron-900">
          <span className="truncate">{p1.title}</span>
          <span className="bg-rust-600 text-white px-2 py-0.5 border border-comic-ink shrink-0">{p1.badge}</span>
        </div>
      </div>

      <div className="col-span-5 flex flex-col gap-4">
        <div className="workshop-card comic-float-delayed p-2 flex-1 flex flex-col justify-between">
          <div className="relative overflow-hidden border-2 border-comic-ink">
            <Image
              src={p2.image}
              alt={p2.title}
              width={500}
              height={400}
              sizes="(max-width: 1024px) 42vw, 260px"
              className="w-full h-32 sm:h-36 object-cover"
            />
            <span className="absolute top-2 left-2 bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
              {p2.label}
            </span>
          </div>
          <p className="pt-2 px-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-iron-900 truncate">
            {p2.title}
          </p>
        </div>

        <div className="workshop-card p-2 flex-1 flex flex-col justify-between">
          <div className="relative overflow-hidden border-2 border-comic-ink">
            <Image
              src={p3.image}
              alt={p3.title}
              width={500}
              height={400}
              sizes="(max-width: 1024px) 42vw, 260px"
              className="w-full h-32 sm:h-36 object-cover"
            />
            <span className="absolute top-2 left-2 bg-[#0055CC] text-white border-2 border-[#0D0F18] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
              {p3.label}
            </span>
          </div>
          <p className="pt-2 px-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-iron-900 truncate">
            {p3.title}
          </p>
        </div>
      </div>
    </div>
  );
}
