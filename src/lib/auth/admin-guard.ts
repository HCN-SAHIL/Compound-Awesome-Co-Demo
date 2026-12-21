import { redirect } from 'next/navigation';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';

export type AdminDenialReason =
  | 'supabase_not_configured'
  | 'unauthenticated'
  | 'allowlist_not_configured'
  | 'unauthorized_email'
  | 'role_table_missing'
  | 'missing_admin_role'
  | 'mfa_required'
  | 'mfa_enroll_required';

export function isAllowlistConfigured(): boolean {
  return Boolean(process.env.ADMIN_ALLOWED_EMAIL?.trim());
}

export function isAllowedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const raw = process.env.ADMIN_ALLOWED_EMAIL?.trim();
  if (!raw) return false;

  const allowed = raw
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return allowed.includes(email.trim().toLowerCase());
}

export async function checkAdminAccess(options?: { requireMfa?: boolean }) {
  if (!isSupabaseConfigured()) {
    return { ok: false as const, reason: 'supabase_not_configured' as AdminDenialReason, status: 503 };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false as const, reason: 'supabase_not_configured' as AdminDenialReason, status: 503 };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { ok: false as const, reason: 'unauthenticated' as AdminDenialReason, status: 401 };
  }

  if (!isAllowlistConfigured()) {
    return { ok: false as const, reason: 'allowlist_not_configured' as AdminDenialReason, status: 403, email: user.email };
  }

  if (!isAllowedAdminEmail(user.email)) {
    return { ok: false as const, reason: 'unauthorized_email' as AdminDenialReason, status: 403, email: user.email };
  }

  const { data: roleRow, error: roleError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  if (roleError) {
    const code = (roleError as { code?: string }).code;
    if (code === '42P01' || roleError.message.toLowerCase().includes('user_roles')) {
      return { ok: false as const, reason: 'role_table_missing' as AdminDenialReason, status: 500, email: user.email };
    }
    return { ok: false as const, reason: 'missing_admin_role' as AdminDenialReason, status: 403, email: user.email };
  }

  if (!roleRow) {
    return { ok: false as const, reason: 'missing_admin_role' as AdminDenialReason, status: 403, email: user.email };
  }

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const strictMfa = options?.requireMfa ?? process.env.REQUIRE_ADMIN_MFA === 'true';

  if (aal) {
    if (aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      return { ok: false as const, reason: 'mfa_required' as AdminDenialReason, status: 403, email: user.email };
    }
    if (strictMfa && aal.currentLevel !== 'aal2') {
      return { ok: false as const, reason: 'mfa_enroll_required' as AdminDenialReason, status: 403, email: user.email };
    }
  }

  return { ok: true as const, user, supabase, aal };
}

export async function requireAdmin(options?: { requireMfa?: boolean }) {
  const result = await checkAdminAccess(options);

  if (result.ok) {
    return { user: result.user, supabase: result.supabase, aal: result.aal };
  }

  if (result.reason === 'mfa_required') {
    redirect('/login?mfa=required&next=/neerajadminaccess');
  }
  if (result.reason === 'mfa_enroll_required') {
    redirect('/login?mfa=enroll&next=/neerajadminaccess');
  }
  if (result.reason === 'unauthenticated') {
    redirect('/login?next=/neerajadminaccess');
  }

  redirect(`/login?next=/neerajadminaccess&error=${encodeURIComponent(result.reason)}`);
}

const API_ERROR_MESSAGES: Record<AdminDenialReason, string> = {
  supabase_not_configured: 'Supabase environment variables are not configured on this server.',
  unauthenticated: 'Sign in required. Your session may have expired.',
  allowlist_not_configured: 'ADMIN_ALLOWED_EMAIL is not configured on the server.',
  unauthorized_email: 'Access restricted to configured authorized admin emails.',
  role_table_missing: 'Database schema missing: run Supabase migrations to create public.user_roles.',
  missing_admin_role: 'Signed-in user does not have an admin row in public.user_roles.',
  mfa_required: 'Multi-factor authentication (AAL2) verification is required.',
  mfa_enroll_required: 'Admin MFA enrollment (TOTP) is required before performing admin actions.',
};

export async function verifyAdminApi(options?: { requireMfa?: boolean }) {
  const result = await checkAdminAccess(options);
  if (!result.ok) {
    return {
      ok: false as const,
      status: result.status,
      reason: result.reason,
      error: API_ERROR_MESSAGES[result.reason],
    };
  }
  return result;
}
