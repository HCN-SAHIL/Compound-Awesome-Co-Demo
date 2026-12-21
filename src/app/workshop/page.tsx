import Image from 'next/image';
import Link from 'next/link';
import { Hammer, Flame, Wrench, ArrowRight, ArrowLeft } from 'lucide-react';
import { ReviewsSection } from '@/components/ReviewsSection';

export default function WorkshopPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
      <div className="border-b-[3px] border-comic-ink pb-6 space-y-3">
        <span className="guild-stamp">
          <Hammer className="w-3.5 h-3.5" /> The Workshop Story
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-iron-900 leading-tight">
          Built Like a Forge, <br />
          Not a Software Store.
        </h1>
        <p className="text-base text-iron-800 max-w-2xl leading-relaxed">
          Compound Awesome Co. started at a single workbench with a pair of calipers, sandpaper, burnt-umber oil
          washes, and a stubborn refusal to ship raw, shiny plastic.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="workshop-card p-2.5 bg-parchment-50">
          <Image
            src="/images/custom-showcase.jpg"
            alt="Inside Compound Awesome Co. workshop"
            width={405}
            height={720}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="w-full h-auto object-contain border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)]"
          />
        </div>
        <div className="space-y-4 text-sm sm:text-base text-iron-800 leading-relaxed">
          <h2 className="font-serif text-2xl font-bold text-iron-900">Why We Weather Everything</h2>
          <p>
            Whether it is a Cave-Forge helmet, an engineering desk clamp, or a scale freighter hull, objects feel
            alive when they carry weight, grain, and history.
          </p>
          <p>
            We combine structural 3D printing (PETG, carbon-filled composites, and 8K resin) with brass heat-set
            inserts, automotive filler-primers, graphite dry-brushing, and matte UV sealants.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stitched-panel space-y-2">
          <Wrench className="w-5 h-5 text-rust-600" />
          <h3 className="font-serif text-lg font-bold text-iron-900">1. Mechanical Rigor</h3>
          <p className="text-xs text-iron-700 leading-relaxed">
            Thick walls, gyroid infill, and brass threaded inserts where parts meet real tension.
          </p>
        </div>
        <div className="stitched-panel space-y-2">
          <Flame className="w-5 h-5 text-rust-600" />
          <h3 className="font-serif text-lg font-bold text-iron-900">2. Patina &amp; Rust</h3>
          <p className="text-xs text-iron-700 leading-relaxed">
            Multi-stage acrylics, iron-oxide pigments, and oil washes rubbed into every recessed seam.
          </p>
        </div>
        <div className="stitched-panel space-y-2">
          <Hammer className="w-5 h-5 text-rust-600" />
          <h3 className="font-serif text-lg font-bold text-iron-900">3. Open to Makers</h3>
          <p className="text-xs text-iron-700 leading-relaxed">
            We host both our own builds and pieces from trusted independent sculptors and engineers.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="border-b-[3px] border-comic-ink pb-3">
          <span className="guild-stamp">Bench Reels</span>
          <h2 className="font-comic text-3xl text-iron-900 mt-2">
            Live Workshop &amp; Finishing Clips
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { src: '/videos/bench-reel-1.mp4', title: 'Bench Build Reel 01' },
            { src: '/videos/bench-reel-2.mp4', title: 'Bench Build Reel 02' },
            { src: '/videos/bench-reel-3.mp4', title: 'Bench Build Reel 03' },
          ].map((reel) => (
            <div
              key={reel.src}
              className="workshop-card overflow-hidden bg-parchment-50 flex flex-col"
            >
              <video
                src={reel.src}
                controls
                playsInline
                muted
                preload="metadata"
                className="w-full aspect-[9/14] object-cover bg-black border-b-[3px] border-comic-ink"
              />
              <p className="p-3 font-mono text-xs font-bold uppercase tracking-wider text-iron-900">
                {reel.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      <ReviewsSection />

      <div className="flex flex-wrap gap-4">
        <Link href="/shop" className="workshop-btn-primary">
          Explore the Bench <ArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/commissions" className="workshop-btn-secondary">
          Commission a Custom Piece
        </Link>
      </div>
    </div>
  );
}
