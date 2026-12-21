import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Hammer } from 'lucide-react';
import { CRAFT_CATEGORIES, CRAFT_PRODUCTS, MAKERS } from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';
import { LookbookSection } from '@/components/LookbookSection';
import { DropEventBanner } from '@/components/DropEventBanner';
import { HeroPanels } from '@/components/HeroPanels';
import { FullFrameImage } from '@/components/FullFrameImage';

export default function HomePage() {
  const featured = CRAFT_PRODUCTS.filter((p) => p.featured).slice(0, 3);

  return (
    <div>
      <DropEventBanner />
      {/* HERO: Superhero Comic-Panel Spread */}
      <section className="relative border-b-[3px] border-comic-ink bg-parchment-100 comic-halftone overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="guild-stamp">
              <Hammer className="w-3.5 h-3.5" /> Issue #01 · Engineering, Art &amp; Props
            </span>

            <h1 className="font-comic text-5xl sm:text-6xl lg:text-[68px] text-iron-900 leading-[1.0] tracking-wide">
              Raw Filament, <br />
              <span className="text-rust-600 drop-shadow-[3px_3px_0px_#FFD100]">Iron-Weathered</span> Soul.
            </h1>

            <p className="text-base sm:text-lg text-iron-800 bg-parchment-50 border-[3px] border-comic-ink p-4 shadow-[5px_5px_0px_0px_var(--comic-shadow)] leading-relaxed max-w-xl">
              Step into a working workshop. We craft ready-made collectibles, battle-scarred cosplay props,
              downloadable maker patterns, and bespoke commissions—built by our bench and partner artisans.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/shop" className="workshop-btn-primary">
                Browse the Bench <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/commissions" className="workshop-btn-secondary">
                Commission a Piece
              </Link>
              <Link
                href="/definitions"
                className="inline-flex items-center justify-center gap-2 border-[3px] border-comic-ink bg-parchment-50 px-5 py-3 font-comic text-lg tracking-wider uppercase text-iron-900 shadow-[4px_4px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-150"
              >
                Materials &amp; Finishes Guide <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            <div className="pt-5 border-t-[3px] border-comic-ink grid grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-parchment-50 border-[2.5px] border-comic-ink p-2.5 shadow-[3px_3px_0px_0px_var(--comic-shadow)]">
                <p className="text-iron-900 font-bold text-sm sm:text-base">Physical &amp; STL</p>
                <p className="text-patina-600 font-bold uppercase tracking-wider text-[10px]">Shipped &amp; Digital</p>
              </div>
              <div className="bg-parchment-50 border-[2.5px] border-comic-ink p-2.5 shadow-[3px_3px_0px_0px_var(--comic-shadow)]">
                <p className="text-iron-900 font-bold text-sm sm:text-base">Hand-Patina</p>
                <p className="text-patina-600 font-bold uppercase tracking-wider text-[10px]">Iron, Brass &amp; Soot</p>
              </div>
              <div className="bg-parchment-50 border-[2.5px] border-comic-ink p-2.5 shadow-[3px_3px_0px_0px_var(--comic-shadow)]">
                <p className="text-iron-900 font-bold text-sm sm:text-base">Guild Makers</p>
                <p className="text-patina-600 font-bold uppercase tracking-wider text-[10px]">Multi-Bench Craft</p>
              </div>
            </div>
          </div>

          {/* 3-Panel Comic Page Spread (Editable via Admin Portal) */}
          <HeroPanels />
        </div>
      </section>

      {/* THE FIVE CRAFTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6">
        <div className="pb-5 border-b-[3px] border-comic-ink flex items-end justify-between">
          <div>
            <span className="guild-stamp">
              Five Disciplines
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl text-iron-900 mt-2">
              Explore by Craft
            </h2>
          </div>
          <Link href="/shop" className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2">
            Full Catalogue →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-6">
          {CRAFT_CATEGORIES.map((c, idx) => (
            <Link
              key={c.name}
              href="/shop"
              className="workshop-card p-4 flex flex-col justify-between gap-2"
            >
              <span className="inline-block w-fit bg-brass-400 border-2 border-[#0D0F18] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0D0F18] uppercase tracking-[0.14em]">
                Panel 0{idx + 1}
              </span>
              <h3 className="font-comic text-2xl text-iron-900">{c.name}</h3>
              <p className="text-xs text-iron-700 leading-relaxed">{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED SPECIMENS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b-[3px] border-comic-ink">
          <div>
            <span className="makers-mark">
              From the Workbench
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl text-iron-900 mt-2">Featured Pieces</h2>
          </div>
          <Link
            href="/shop"
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2"
          >
            View All {CRAFT_PRODUCTS.length} Works →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-8">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* COMMISSION CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-[#0055CC] text-white border-[3px] border-comic-ink shadow-[8px_8px_0px_0px_var(--comic-shadow)] p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-block bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] shadow-[2px_2px_0px_0px_#0D0F18]">
              Bespoke Made-to-Order Commissions
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl text-white tracking-wide">
              Have a Custom Prop, Bust, or Mechanical Part in Mind?
            </h2>
            <p className="text-sm text-white/90 leading-relaxed max-w-2xl">
              Send your idea, reference photos, or .STL/.STEP file. We quote material &amp; weathering, take a
              deposit, share bench progress photos, and ship only after your approval.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              href="/commissions"
              className="workshop-btn-secondary"
            >
              Request a Commission <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CRAFTSMAN & PORTFOLIO PREVIEW (compact) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b-[3px] border-comic-ink">
          <div>
            <span className="guild-stamp">Craftsman</span>
            <h2 className="font-comic text-3xl sm:text-4xl text-iron-900 mt-2">Founder &amp; Client Portfolio</h2>
          </div>
          <Link href="/makers" className="workshop-btn-secondary text-sm py-2 px-4">
            View Craftsman &amp; Full Portfolio <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6">
          {MAKERS.map((m) => (
            <Link key={m.id} href={`/makers/${m.slug}`} className="workshop-card p-4 flex gap-4 items-center">
              <Image
                src={m.portrait}
                alt={m.name}
                width={120}
                height={120}
                sizes="64px"
                className="w-16 h-16 object-cover border-[2.5px] border-comic-ink shrink-0 shadow-[3px_3px_0px_0px_var(--comic-shadow)]"
              />
              <div className="min-w-0">
                <span className="makers-mark">{m.craftFocus}</span>
                <h3 className="font-comic text-xl text-iron-900 truncate">{m.name}</h3>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-patina-600">{m.location}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          {[
            { src: '/images/iron-man-mk1.jpg', label: 'Mk. I Iron-Oxide Helm' },
            { src: '/images/batarang-kit.jpg', label: 'Armory Batarang Kit' },
            { src: '/images/custom-showcase.jpg', label: 'Bespoke Forge Work' },
            { src: '/images/founder-batman.jpg', label: 'Convention Props' },
          ].map((photo) => (
            <Link
              key={photo.label}
              href="/makers"
              className="workshop-card group overflow-hidden p-2 bg-parchment-50"
            >
              <div className="relative aspect-[4/3] overflow-hidden border-2 border-comic-ink">
                <FullFrameImage
                  src={photo.src}
                  alt={photo.label}
                  width={400}
                  height={300}
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="pt-2 px-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-iron-900 truncate">
                {photo.label}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* COLLAPSIBLE SLIDESHOW / LOOKBOOK DROPDOWN */}
      <LookbookSection />
    </div>
  );
}
