import Image from 'next/image';
import Link from 'next/link';
import { createWhatsAppContactLink } from '@/lib/whatsapp';

const COMPANY_INSTAGRAM_URL =
  'https://www.instagram.com/compound_awesome_co?evlk=MTY3Z2hwMDVqY3A5cA==';

export function Footer() {
  const whatsappUrl = createWhatsAppContactLink();

  return (
    <footer className="bg-[#0D0F18] text-slate-100 border-t-4 border-brass-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-4">
            <Image src="/images/logo.png" alt="Compound Awesome Co." width={192} height={48} sizes="192px" className="h-12 w-auto object-contain" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-brass-400 border-l border-slate-700 pl-3">
              Awesomeness Formulated
            </p>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            An artisanal engineering &amp; fabrication workshop crafting weathered cosplay props, collector busts,
            desk hardware, and bespoke 3D-printed commissions. Every piece is sanded, primed, and patinated by hand.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D0F18]">
            <span className="bg-brass-400 border-2 border-black px-2.5 py-1 shadow-[2px_2px_0px_0px_#D90429]">Hand-Weathered</span>
            <span className="bg-brass-400 border-2 border-black px-2.5 py-1 shadow-[2px_2px_0px_0px_#D90429]">Small-Batch Forge</span>
            <span className="bg-brass-400 border-2 border-black px-2.5 py-1 shadow-[2px_2px_0px_0px_#D90429]">Ships Across India</span>
          </div>
          <div className="pt-2 flex flex-wrap gap-3 text-xs font-mono">
            <a
              href={COMPANY_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-rust-600 hover:bg-rust-700 text-white border-2 border-black px-3 py-1.5 font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_#FFD100]"
            >
              Instagram @compound_awesome_co →
            </a>
            <a
              href="mailto:compoundawesomeco.2025@gmail.com"
              className="bg-slate-800 hover:bg-slate-700 text-brass-400 border-2 border-brass-400 px-3 py-1.5 font-bold"
            >
              compoundawesomeco.2025@gmail.com
            </a>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-brass-400">Workshop</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link href="/" className="hover:text-brass-400 transition-colors">Home</Link></li>
            <li><Link href="/shop" className="hover:text-brass-400 transition-colors">Catalogue</Link></li>
            <li><Link href="/commissions" className="hover:text-brass-400 transition-colors">Request Custom Commission</Link></li>
            <li><Link href="/makers" className="hover:text-brass-400 transition-colors">Craftsman Profile</Link></li>
            <li><Link href="/definitions" className="hover:text-brass-400 transition-colors">Materials &amp; Finishes Guide</Link></li>
            <li><Link href="/checkout" className="hover:text-brass-400 transition-colors">Satchel &amp; Checkout</Link></li>
            <li><Link href="/admin" className="hover:text-brass-400 transition-colors">Forge Ledger (Admin)</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-brass-400">Direct Bench Line</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Scan or click to message the workshop directly on WhatsApp (+91 77382 60440) for custom sizing, prop timelines, or orders.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white p-2 border-[3px] border-brass-400 shadow-[4px_4px_0px_0px_#D90429] hover:scale-[1.02] transition-transform"
            title="Message Compound Awesome Co. on WhatsApp"
          >
            <Image
              src="/images/whatsapp-qr.jpg"
              alt="Compound Awesome Co. WhatsApp QR"
              width={96}
              height={96}
              sizes="96px"
              className="w-24 h-24 object-cover"
            />
          </a>
          <div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-emerald-500 hover:bg-emerald-600 text-[#0D0F18] border-2 border-black px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_#FFD100]"
            >
              Chat on WhatsApp →
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 px-4 text-center font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
        © {new Date().getFullYear()} Compound Awesome Co. · Crafted with Iron, Resin &amp; Patience
      </div>
    </footer>
  );
}
