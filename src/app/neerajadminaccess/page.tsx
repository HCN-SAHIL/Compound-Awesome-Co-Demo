import Link from 'next/link';
import { AdminCatalogManager } from '@/components/AdminCatalogManager';
import { AdminReviewsManager } from '@/components/AdminReviewsManager';
import { AdminPanelsManager } from '@/components/AdminPanelsManager';
import { AdminHeaderBar } from '@/components/AdminHeaderBar';
import { requireAdmin } from '@/lib/auth/admin-guard';
import { isSupabaseServiceConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const PORTAL_LINKS = [
  { href: '/', label: 'Home Storefront', desc: 'Hero panels, crafts, featured items' },
  { href: '/shop', label: 'Catalogue', desc: 'All products & filters' },
  { href: '/commissions', label: 'Commissions', desc: 'Custom quote & STL request form' },
  { href: '/makers', label: 'Craftsman Directory', desc: 'Founder & partner benches' },
  { href: '/makers/compound-awesome-forge', label: 'Founder Resume & Portfolio', desc: 'Bio, wins, cosplay showcase' },
  { href: '/workshop', label: 'The Workshop', desc: 'Story & weathering process' },
  { href: '/definitions', label: 'Definitions & Materials Guide', desc: 'PLA, PETG, Resin, TPU index' },
  { href: '/checkout', label: 'Checkout / Cart', desc: 'WhatsApp direct order view' },
  { href: '/account', label: 'Customer Account Portal', desc: 'Orders & downloads view' },
  { href: '/maker', label: 'Maker Desk Portal', desc: 'Partner maker view' },
];

export default async function AdminForgePage() {
  const { user, aal } = await requireAdmin();
  const dbPersistenceActive = isSupabaseServiceConfigured();

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      <AdminHeaderBar
        email={user.email ?? 'admin'}
        aalLevel={aal?.currentLevel ?? 'aal1'}
        dbPersistenceActive={dbPersistenceActive}
      />

      {/* Quick Access to Every Portal on the Site */}
      <section className="space-y-4">
        <div className="border-b-[3px] border-comic-ink pb-3">
          <span className="makers-mark">Full Site Access</span>
          <h2 className="font-comic text-3xl text-iron-900 mt-2">
            All Website Portals
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PORTAL_LINKS.map((portal) => (
            <Link
              key={portal.href}
              href={portal.href}
              className="workshop-card p-3.5 bg-parchment-50 hover:bg-brass-400 hover:text-[#0D0F18] transition-colors space-y-1"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-wider">{portal.label} →</p>
              <p className="text-[11px] opacity-80 leading-snug">{portal.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
        <div className="stitched-panel space-y-2">
          <p className="text-patina-600 font-bold uppercase tracking-wider">Production Pipeline</p>
          <p className="text-iron-900 text-sm">
            confirmed → printing → post_processing → quality_check → packed → shipped
          </p>
        </div>
        <div className="stitched-panel space-y-2">
          <p className="text-patina-600 font-bold uppercase tracking-wider">Reviews &amp; Photos Lock</p>
          <p className="text-iron-900 text-sm">
            Normal customers cannot write reviews or upload photos. All `/api/reviews` and `/api/catalog` writes require verified admin auth.
          </p>
        </div>
        <div className="stitched-panel space-y-2">
          <p className="text-patina-600 font-bold uppercase tracking-wider">Custom Quote Queue</p>
          <p className="text-iron-900 text-sm">
            Review uploaded `.stl` / `.obj` / `.3mf` / `.step` meshes from `quote-uploads`.
          </p>
        </div>
      </div>

      <AdminPanelsManager />
      <AdminCatalogManager />
      <AdminReviewsManager />
    </div>
  );
}
