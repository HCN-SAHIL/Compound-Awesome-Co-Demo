import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseConfig } from './config';

export function createSupabaseBrowserClient() {
  const cfg = getSupabaseConfig();
  if (!cfg.ok) {
    return { client: null, error: cfg.reason };
  }
  return {
    client: createBrowserClient(cfg.url, cfg.anonKey),
    error: null,
  };
}
