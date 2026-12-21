'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { CraftProduct, MAKERS, formatPaise } from '@/data/catalog';
import { useCart } from './CartProvider';
import { FullFrameImage } from './FullFrameImage';

export function ProductCard({ product }: { product: CraftProduct }) {
  const maker = MAKERS.find((m) => m.slug === product.makerSlug);
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  return (
    <Link href={`/shop/${product.slug}`} className="workshop-card group flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-[#0D0F18] overflow-hidden border-b-[3px] border-comic-ink">
        <FullFrameImage
          src={product.images[0]}
          alt={product.name}
          width={800}
          height={600}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="group-hover:scale-[1.03] transition-transform duration-300 ease-out"
        />
        {/* Comic Caption Box Badge */}
        <span className="absolute top-3 left-3 z-20 bg-brass-400 border-2 border-[#0D0F18] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0D0F18] shadow-[2px_2px_0px_0px_#0D0F18]">
          {product.category}
        </span>
        <span className="absolute bottom-3 right-3 z-20 bg-[#0055CC] text-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] border-2 border-[#0D0F18] shadow-[2px_2px_0px_0px_#0D0F18]">
          {product.kind === 'digital' ? 'Digital File' : product.fulfilment === 'ready' ? 'Ready-Made' : 'Made to Order'}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 bg-parchment-50">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-patina-600">
            <span>{product.sku}</span>
            <span className="text-iron-700">{product.editionLabel}</span>
          </div>
          <h3 className="font-comic text-2xl tracking-wide text-iron-900 mt-1.5 group-hover:text-rust-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-iron-700 mt-1.5 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="pt-3 border-t-2 border-dashed border-comic-ink/25 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-bold text-iron-900">
                {formatPaise(product.pricePaise)}
              </span>
              {product.compareAtPaise && (
                <span className="font-mono text-xs text-iron-700/60 line-through">
                  {formatPaise(product.compareAtPaise)}
                </span>
              )}
            </div>
            {maker && (
              <p className="font-mono text-[10px] font-bold text-iron-700 mt-0.5 truncate">
                By {maker.name}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addItem(
                {
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  sku: product.sku,
                  finish: 'Standard',
                  unitPricePaise: product.pricePaise,
                  image: product.images[0],
                },
                1,
              );
              setJustAdded(true);
              window.setTimeout(() => setJustAdded(false), 1100);
            }}
            className={`shrink-0 whitespace-nowrap font-comic text-base tracking-wider uppercase border-2 border-comic-ink px-3 py-1 shadow-[2px_2px_0px_0px_var(--comic-shadow)] transition-colors inline-flex items-center gap-1 ${
              justAdded
                ? 'bg-emerald-400 text-[#0D0F18] cart-pop'
                : 'bg-rust-600 text-white hover:bg-rust-500'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Added!
              </>
            ) : (
              'Add to Cart'
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
