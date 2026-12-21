'use client';

import Image from 'next/image';
import { useState } from 'react';
import Link from 'next/link';
import { Check, ShoppingBag, Ruler, Scale, Clock, Download, Hammer } from 'lucide-react';
import { CraftProduct, MAKERS, formatPaise } from '@/data/catalog';
import { createWhatsAppOrderLink } from '@/lib/whatsapp';
import { useCart } from './CartProvider';
import { ModelPreviewSlot } from './ModelPreviewSlot';
import { FullFrameImage } from './FullFrameImage';

export function ProductDetailClient({ product }: { product: CraftProduct }) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [finish, setFinish] = useState(product.finishes[0]);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const maker = MAKERS.find((m) => m.slug === product.makerSlug);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Gallery + 3D-later slot */}
      <div className="lg:col-span-7 space-y-4">
        <div className="workshop-card p-3 bg-parchment-50">
          <div className="aspect-[4/3] bg-[#0D0F18] overflow-hidden border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)]">
            <FullFrameImage
              src={product.images[activeImage]}
              alt={product.name}
              width={1000}
              height={750}
              sizes="(max-width: 1024px) 100vw, 58vw"
            />
          </div>
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={img}
                onClick={() => setActiveImage(idx)}
                className={`w-20 h-20 border-2 overflow-hidden shrink-0 ${
                  activeImage === idx ? 'border-rust-600' : 'border-parchment-300 opacity-75 hover:opacity-100'
                }`}
              >
                <Image src={img} alt={`${product.name} angle ${idx + 1}`} width={160} height={160} sizes="80px" className="w-full h-full object-contain bg-[#0D0F18]" />
              </button>
            ))}
          </div>
        )}

        {product.videoUrl && (
          <div className="workshop-card p-3 bg-parchment-50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-rust-600">
                Workbench Reel · @compound_awesome_co
              </span>
              <span className="font-mono text-[10px] uppercase text-iron-700">Live Wear Test</span>
            </div>
            <div className="border-[3px] border-comic-ink bg-black overflow-hidden shadow-[4px_4px_0px_0px_var(--comic-shadow)]">
              <video
                src={product.videoUrl}
                poster={product.images[0]}
                controls
                playsInline
                muted
                loop
                className="w-full max-h-[420px] object-contain mx-auto"
              />
            </div>
          </div>
        )}

        <ModelPreviewSlot title={product.name} dimensionsMm={product.dimensionsMm} />
      </div>

      {/* Specification & Purchase */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-2 border-b-[3px] border-comic-ink pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="makers-mark">{product.category}</span>
            <span className="makers-mark">{product.editionLabel}</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-iron-900 pt-1">{product.name}</h1>
          <div className="flex items-baseline gap-3 pt-2">
            <span className="font-mono text-2xl font-bold text-iron-900">
              {formatPaise(product.pricePaise)}
            </span>
            {product.compareAtPaise && (
              <span className="font-mono text-sm text-iron-700/60 line-through">
                {formatPaise(product.compareAtPaise)}
              </span>
            )}
            <span className="font-mono text-[11px] text-patina-600 uppercase tracking-wider">
              {product.kind === 'digital' ? 'Instant Digital Download' : 'Incl. 18% GST'}
            </span>
          </div>
        </div>

        <p className="text-sm text-iron-800 leading-relaxed">{product.story}</p>

        {/* Option / Finish selector */}
        <div className="space-y-2.5">
          <label className="block font-mono text-xs uppercase tracking-[0.16em] text-iron-900">
            {product.kind === 'digital' ? 'License Option' : 'Select Finish / Option'}
          </label>
          <div className="flex flex-wrap gap-2">
            {product.finishes.map((f) => {
              const selected = finish === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFinish(f)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 border font-mono text-xs transition-all ${
                    selected
                      ? 'bg-brass-400 text-[#0D0F18] border-comic-ink font-bold shadow-[3px_3px_0px_0px_var(--comic-shadow)]'
                      : 'bg-parchment-50 text-iron-900 border-comic-ink hover:bg-parchment-200'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-brass-300" />}
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Qty + Add to cart */}
        <div className="flex items-center gap-4 pt-1">
          {product.kind === 'physical' && (
            <div className="inline-flex items-center border-2 border-comic-ink bg-parchment-50">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3.5 py-3 font-mono text-sm hover:bg-parchment-200"
              >
                −
              </button>
              <span className="px-4 font-mono text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                className="px-3.5 py-3 font-mono text-sm hover:bg-parchment-200"
              >
                +
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              addItem(
                {
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  sku: product.sku,
                  finish,
                  unitPricePaise: product.pricePaise,
                  image: product.images[0],
                },
                qty
              );
              setJustAdded(true);
              window.setTimeout(() => setJustAdded(false), 1100);
            }}
            className={`workshop-btn-primary flex-1 ${
              justAdded ? '!bg-emerald-400 !text-[#0D0F18] cart-pop' : ''
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Added to Cart!
              </>
            ) : (
              <>
                {product.kind === 'digital' ? <Download className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                Add to Cart
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/commissions"
            className="workshop-btn-secondary w-full text-center"
          >
            <Hammer className="w-4 h-4" /> Ask for a Custom Version
          </Link>
          <a
            href={createWhatsAppOrderLink([
              {
                name: product.name,
                sku: product.sku,
                slug: product.slug,
                finish,
                quantity: qty,
                unitPricePaise: product.pricePaise,
              },
            ])}
            target="_blank"
            rel="noopener noreferrer"
            className="workshop-btn-secondary w-full text-center"
          >
            Order on WhatsApp →
          </a>
        </div>

        {/* Maker Card */}
        {maker && (
          <Link
            href={`/makers/${maker.slug}`}
            className="flex items-center gap-4 bg-parchment-200/70 border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] p-4 hover:border-brass-500 transition-colors"
          >
            <Image
              src={maker.portrait}
              alt={maker.name}
              width={112}
              height={112}
              sizes="56px"
              className="w-14 h-14 object-cover border-2 border-comic-ink shrink-0"
            />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-600">
                Crafted By · {maker.location}
              </p>
              <p className="font-serif font-bold text-iron-900 truncate">{maker.name}</p>
              <p className="text-xs text-iron-700 truncate">{maker.title}</p>
            </div>
          </Link>
        )}

        {/* Workshop Spec Sheet */}
        <div className="bg-parchment-50 border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] p-4 space-y-2.5 font-mono text-xs">
          <p className="uppercase tracking-[0.16em] text-brass-600 text-[10px]">Specimen Ledger</p>
          <div className="flex items-center justify-between text-iron-800">
            <span className="flex items-center gap-2"><Ruler className="w-3.5 h-3.5 text-rust-600" /> Dimensions</span>
            <span>{product.dimensionsMm}</span>
          </div>
          {product.kind === 'physical' && (
            <div className="flex items-center justify-between text-iron-800">
              <span className="flex items-center gap-2"><Scale className="w-3.5 h-3.5 text-rust-600" /> Weight</span>
              <span>~{product.weightGrams} g</span>
            </div>
          )}
          <div className="flex items-center justify-between text-iron-800">
            <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-rust-600" /> Build / Delivery</span>
            <span>{product.leadTimeDays}</span>
          </div>
          <div className="pt-2 border-t-2 border-comic-ink/30 text-[11px] text-iron-700">
            Material: {product.materialDefault}
          </div>
        </div>
      </div>
    </div>
  );
}
