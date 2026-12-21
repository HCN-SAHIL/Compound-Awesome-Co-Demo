export type SupabaseConfigResult =
  | { ok: true; url: string; anonKey: string }
  | { ok: false; reason: string };

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSupabaseConfig(): SupabaseConfigResult {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

  if (!url || !anonKey) {
    return {
      ok: false,
      reason: 'NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.',
    };
  }

  if (!isValidHttpUrl(url)) {
    return {
      ok: false,
      reason: 'NEXT_PUBLIC_SUPABASE_URL is malformed (must start with https:// or http://).',
    };
  }

  return { ok: true, url, anonKey };
}

/**
 * Resolves the canonical site URL without falling back to localhost in production.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit && isValidHttpUrl(explicit)) {
    return explicit.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/$/, '');
  }

  const prodDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodDomain) {
    return `https://${prodDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  }

  const previewUrl = process.env.VERCEL_URL?.trim();
  if (previewUrl) {
    return `https://${previewUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  }

  return '';
}
