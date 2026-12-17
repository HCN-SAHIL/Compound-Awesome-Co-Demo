'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search } from 'lucide-react';
import {
  CRAFT_CATEGORIES,
  CRAFT_PRODUCTS,
  CraftCategory,
  FulfilmentType,
  MAKERS,
  ProductKind,
} from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';

export default function ShopPage() {
  const [category, setCategory] = useState<'All' | CraftCategory>('All');
  const [makerSlug, setMakerSlug] = useState<string>('all');
  const [kind, setKind] = useState<'all' | ProductKind>('all');
  const [fulfilment, setFulfilment] = useState<'all' | FulfilmentType>('all');
  const [query, setQuery] = useState('');
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const [pillStyle, setPillStyle] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const container = tabsRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>('[data-active="true"]');
    if (!activeBtn) return;
    setPillStyle({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
    });
  }, [category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CRAFT_PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (makerSlug !== 'all' && p.makerSlug !== makerSlug) return false;
      if (kind !== 'all' && p.kind !== kind) return false;
      if (fulfilment !== 'all' && p.fulfilment !== fulfilment) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q) &&
        !p.materialDefault.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, makerSlug, kind, fulfilment, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b-[3px] border-comic-ink">
        <div>
          <span className="guild-stamp">Workshop Catalogue</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-iron-900 mt-3">
            Pieces from the Bench
          </h1>
          <p className="text-sm text-iron-700 mt-2 max-w-xl">
            Browse physical pieces and instant digital patterns across five crafts, or{' '}
            <Link href="/commissions" className="text-rust-600 underline font-medium">
              commission a custom piece
            </Link>
            .
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-iron-700 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pieces, materials..."
            className="w-full bg-parchment-50 border-2 border-comic-ink pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-rust-600"
          />
        </div>
      </div>

      {/* Craft Category Tabs with Fluid Sliding Pill */}
      <div ref={tabsRef} className="relative flex flex-wrap gap-2">
        {pillStyle && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bg-brass-400 border-2 border-comic-ink shadow-[3px_3px_0px_0px_var(--comic-shadow)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: pillStyle.left,
              top: pillStyle.top,
              width: pillStyle.width,
              height: pillStyle.height,
            }}
          />
        )}
        <button
          data-active={category === 'All'}
          onClick={() => setCategory('All')}
          className={`relative z-10 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors ${
            category === 'All'
              ? 'border-transparent text-[#0D0F18] font-bold'
              : 'bg-parchment-50 text-iron-900 border-comic-ink hover:bg-parchment-200'
          }`}
        >
          All Crafts ({CRAFT_PRODUCTS.length})
        </button>
        {CRAFT_CATEGORIES.map((c) => {
          const active = category === c.name;
          return (
            <button
              key={c.name}
              data-active={active}
              onClick={() => setCategory(c.name)}
              className={`relative z-10 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                active
                  ? 'border-transparent text-[#0D0F18] font-bold'
                  : 'bg-parchment-50 text-iron-900 border-comic-ink hover:bg-parchment-200'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Secondary Filters: Maker, Physical/Digital, Ready-Made/Made-to-Order */}
      <div className="flex flex-wrap items-center gap-3 bg-parchment-200/60 border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] p-3 font-mono text-xs">
        <select
          value={makerSlug}
          onChange={(e) => setMakerSlug(e.target.value)}
          className="bg-parchment-50 border-2 border-comic-ink px-3 py-1.5 text-xs text-iron-900"
        >
          <option value="all">All Makers</option>
          {MAKERS.map((m) => (
            <option key={m.id} value={m.slug}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as 'all' | ProductKind)}
          className="bg-parchment-50 border-2 border-comic-ink px-3 py-1.5 text-xs text-iron-900"
        >
          <option value="all">Physical &amp; Digital</option>
          <option value="physical">Physical Shipped</option>
          <option value="digital">Digital Downloads</option>
        </select>

        <select
          value={fulfilment}
          onChange={(e) => setFulfilment(e.target.value as 'all' | FulfilmentType)}
          className="bg-parchment-50 border-2 border-comic-ink px-3 py-1.5 text-xs text-iron-900"
        >
          <option value="all">Ready-Made &amp; Custom</option>
          <option value="ready">Ready-Made (In Stock)</option>
          <option value="made_to_order">Made to Order</option>
        </select>

        <span className="ml-auto text-[11px] uppercase tracking-wider text-iron-700">
          Showing {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="stitched-panel text-center py-12 space-y-3">
          <p className="font-serif text-xl text-iron-900">No pieces match those bench filters.</p>
          <button
            onClick={() => {
              setCategory('All');
              setMakerSlug('all');
              setKind('all');
              setFulfilment('all');
              setQuery('');
            }}
            className="workshop-btn-secondary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product, idx) => (
            <div
              key={`${product.id}-${category}-${makerSlug}-${kind}-${fulfilment}-${query}`}
              className="catalog-stack-item"
              style={{ animationDelay: `${Math.min(idx * 65, 520)}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
