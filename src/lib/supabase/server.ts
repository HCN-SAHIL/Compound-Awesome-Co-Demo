import { createServerClient } from '@supabase/ssr';
import type { SetAllCookies } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabaseConfig } from './config';

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().ok;
}

export function isSupabaseServiceConfigured(): boolean {
  const cfg = getSupabaseConfig();
  return Boolean(cfg.ok && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

export async function createSupabaseServerClient() {
  const cfg = getSupabaseConfig();
  if (!cfg.ok) {
    return null;
  }
  const cookieStore = await cookies();
  return createServerClient(cfg.url, cfg.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet: Parameters<SetAllCookies>[0]) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Safe no-op in Server Components; session cookies are refreshed in src/proxy.ts
        }
      },
    },
  });
}

export function createSupabaseServiceClient() {
  const cfg = getSupabaseConfig();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!cfg.ok || !serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY or valid NEXT_PUBLIC_SUPABASE_URL is missing.');
  }
  return createClient(cfg.url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
