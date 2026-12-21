'use client';

import { useEffect, useState } from 'react';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from './CartProvider';
import { formatPaise } from '@/data/catalog';
import { createWhatsAppOrderLink } from '@/lib/whatsapp';

export function FloatingCart() {
  const { items, totalItems, subtotalPaise, isOpen, setIsOpen, lastAddedAt } = useCart();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!lastAddedAt) return;
    queueMicrotask(() => setPulse(true));
    const timer = window.setTimeout(() => setPulse(false), 1300);
    return () => window.clearTimeout(timer);
  }, [lastAddedAt]);

  if (totalItems === 0 || isOpen) return null;

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2">
      {pulse && (
        <div
          key={lastAddedAt}
          className="cart-toast bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2.5 py-1 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--comic-shadow)]"
        >
          ✓ Added to Cart!
        </div>
      )}

      <div
        className={`flex items-center gap-1.5 sm:gap-2 border-[3px] border-comic-ink bg-parchment-50 p-1.5 sm:p-2 shadow-[4px_4px_0px_0px_var(--comic-shadow)] sm:shadow-[5px_5px_0px_0px_var(--comic-shadow)] transition-transform duration-300 ${
          pulse ? 'cart-pop ring-4 ring-brass-400' : ''
        }`}
        role="region"
        aria-label="Floating Cart"
      >
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-1.5 sm:gap-2.5 bg-brass-400 hover:bg-brass-300 text-[#0D0F18] border-2 border-[#0D0F18] px-2 py-1.5 sm:px-3 sm:py-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] transition-colors whitespace-nowrap"
        >
          <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rust-600 shrink-0" />
          <span>
            {totalItems}
            <span className="hidden sm:inline"> {totalItems === 1 ? 'Item' : 'Items'}</span> ·{' '}
            {formatPaise(subtotalPaise)}
          </span>
        </button>

        <a
          href={createWhatsAppOrderLink(items)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-rust-600 hover:bg-rust-500 text-white border-2 border-[#0D0F18] px-2 py-1.5 sm:px-3 sm:py-2 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.1em] transition-colors shrink-0"
          title="Order cart items directly on WhatsApp"
        >
          <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
