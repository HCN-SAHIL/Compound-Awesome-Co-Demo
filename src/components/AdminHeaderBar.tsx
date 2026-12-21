'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, ShieldCheck, Database } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export function AdminHeaderBar({
  email,
  aalLevel,
  dbPersistenceActive,
}: {
  email: string;
  aalLevel: string;
  dbPersistenceActive: boolean;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    const { client } = createSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="border-b-[3px] border-comic-ink pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <span className="makers-mark inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" /> {aalLevel.toUpperCase()} &amp; Email Verified · {email}
        </span>
        <h1 className="font-comic text-4xl sm:text-5xl text-iron-900 mt-2">
          Forge Operations &amp; Admin Control Panel
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 border-2 border-comic-ink px-3 py-1.5 font-mono text-[11px] font-bold uppercase ${
            dbPersistenceActive
              ? 'bg-emerald-300 text-[#0D0F18]'
              : 'bg-brass-400 text-[#0D0F18]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          {dbPersistenceActive ? 'Supabase DB Live' : 'Memory Fallback Mode'}
        </span>

        <Link href="/" className="workshop-btn-secondary text-sm py-2 px-4">
          View Storefront
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="inline-flex items-center gap-1.5 border-2 border-comic-ink bg-rust-600 hover:bg-rust-500 text-white px-3.5 py-2 font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_0px_var(--comic-shadow)] transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          {signingOut ? 'Signing Out...' : 'Sign Out'}
        </button>
      </div>
    </div>
  );
}
