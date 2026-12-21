import { createServerClient, type SetAllCookies } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase/config';

interface RequestWindow {
  count: number;
  resetAt: number;
  blockedUntil: number;
}

const windows = new Map<string, RequestWindow>();

function getClientKey(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim();
  return ip || request.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  if (windows.size > 10000) {
    for (const [storedKey, storedWindow] of windows) {
      if (storedWindow.resetAt <= now && storedWindow.blockedUntil <= now) {
        windows.delete(storedKey);
      }
    }
  }

  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs, blockedUntil: 0 });
    return false;
  }

  if (current.blockedUntil > now) {
    return true;
  }

  current.count += 1;
  if (current.count > limit) {
    current.blockedUntil = now + windowMs;
    return true;
  }

  return false;
}

function applySecurityHeaders(response: NextResponse) {
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
}

export async function proxy(request: NextRequest) {
  const key = getClientKey(request);
  const limited = request.nextUrl.pathname.startsWith('/api/')
    ? isRateLimited(`api:${key}`, 120, 60 * 1000)
    : false;

  if (limited) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before trying again.' },
      {
        status: 429,
        headers: {
          'Retry-After': '600',
          'X-Content-Type-Options': 'nosniff',
        },
      }
    );
  }

  let response = NextResponse.next({ request });

  const cfg = getSupabaseConfig();
  if (cfg.ok) {
    const supabase = createServerClient(cfg.url, cfg.anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet: Parameters<SetAllCookies>[0]) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    // Refresh the Supabase auth session so Server Components (/admin) receive valid cookies
    await supabase.auth.getUser().catch(() => {});
  }

  applySecurityHeaders(response);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
};
