import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { MAKERS, CRAFT_PRODUCTS } from '@/data/catalog';

export default function MakersPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
      <div className="border-b-[3px] border-comic-ink pb-6 space-y-2">
        <span className="guild-stamp">Craftsman</span>
        <h1 className="font-comic text-4xl sm:text-5xl text-iron-900 pt-1">
          Founder &amp; Partner Benches
        </h1>
        <p className="text-sm sm:text-base text-iron-700 max-w-2xl">
          Meet the Founder &amp; Craftsman at CACo. alongside our independent sculptors, finishers, and mechanical
          drafters. Open any profile to inspect their resume, cosplay showcase, wins, and bench pieces.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="https://www.instagram.com/neerav_skywalker_?bqrl=MTA1aTRxNGtocm16NQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="workshop-btn-primary"
          >
            Open Founder Instagram (@neerav_skywalker_) →
          </a>
          <a
            href="https://www.instagram.com/compound_awesome_co?evlk=MTY3Z2hwMDVqY3A5cA=="
            target="_blank"
            rel="noopener noreferrer"
            className="workshop-btn-secondary"
          >
            CACo. Official Instagram (@compound_awesome_co) →
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {MAKERS.map((maker) => {
          const count = CRAFT_PRODUCTS.filter((p) => p.makerSlug === maker.slug).length;
          return (
            <Link
              key={maker.id}
              href={`/makers/${maker.slug}`}
              className="workshop-card overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-parchment-200 border-b-[3px] border-comic-ink">
                <Image src={maker.portrait} alt={maker.name} width={800} height={600} sizes="(max-width: 768px) 100vw, 33vw" className="w-full h-full object-cover" />
                {maker.isOwner && (
                  <span className="absolute top-3 left-3 bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] shadow-[2px_2px_0px_0px_#0D0F18]">
                    Founder &amp; Craftsman at CACo.
                  </span>
                )}
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between bg-parchment-50">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="makers-mark">{maker.craftFocus}</span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-patina-600">
                      {maker.location}
                    </span>
                  </div>
                  <h2 className="font-comic text-2xl text-iron-900">{maker.name}</h2>
                  <p className="font-mono text-[11px] font-bold text-rust-600">{maker.title}</p>
                  <p className="text-sm text-iron-800 leading-relaxed pt-1">{maker.story}</p>
                </div>

                <div className="pt-4 border-t-2 border-dashed border-comic-ink/25 flex items-center justify-between font-mono text-xs font-bold text-rust-600">
                  <span>{count} {count === 1 ? 'Piece' : 'Pieces'} on the Bench</span>
                  <span>{maker.isOwner ? 'Open Resume & Showcase →' : 'View Bench →'}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
