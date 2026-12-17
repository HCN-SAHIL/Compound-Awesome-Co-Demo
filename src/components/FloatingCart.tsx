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
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {pulse && (
        <div
          key={lastAddedAt}
          className="cart-toast bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--comic-shadow)]"
        >
          ✓ Added to Cart!
        </div>
      )}

      <div
        className={`flex items-center gap-2 border-[3px] border-comic-ink bg-parchment-50 p-2 shadow-[5px_5px_0px_0px_var(--comic-shadow)] transition-transform duration-300 ${
          pulse ? 'cart-pop ring-4 ring-brass-400' : ''
        }`}
        role="region"
        aria-label="Floating Cart"
      >
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2.5 bg-brass-400 hover:bg-brass-300 text-[#0D0F18] border-2 border-[#0D0F18] px-3 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-colors"
      >
        <ShoppingBag className="w-4 h-4 text-rust-600" />
        <span>
          {totalItems} {totalItems === 1 ? 'Item' : 'Items'} · {formatPaise(subtotalPaise)}
        </span>
      </button>

      <a
        href={createWhatsAppOrderLink(items)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 bg-rust-600 hover:bg-rust-500 text-white border-2 border-[#0D0F18] px-3 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] transition-colors"
        title="Order cart items directly on WhatsApp"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
      </div>
    </div>
  );
}
