'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, Mail, Lock, KeyRound, RefreshCw, LogOut, AlertTriangle } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { getSiteUrl } from '@/lib/supabase/config';

type LoginMode = 'signin' | 'forgot' | 'update-password' | 'mfa-verify' | 'mfa-enroll';

const REASON_MESSAGES: Record<string, string> = {
  supabase_not_configured:
    'Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) are missing or malformed on this deployment.',
  allowlist_not_configured:
    'Server configuration missing: ADMIN_ALLOWED_EMAIL is not set in Vercel / environment variables.',
  unauthorized_email:
    'Your signed-in email is not listed in ADMIN_ALLOWED_EMAIL on the server.',
  role_table_missing:
    'Database table public.user_roles does not exist yet. Run the SQL migrations in supabase/migrations/ first.',
  missing_admin_role:
    'Your account authenticated in Supabase, but does not have a row with role = "admin" in public.user_roles.',
  auth_callback_failed:
    'Verification or recovery link expired or could not be exchanged. Please request a fresh link.',
};

function sanitizeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/neerajadminaccess';
  return raw;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNext(searchParams.get('next'));
  const urlError = searchParams.get('error');
  const urlMfa = searchParams.get('mfa');
  const urlMode = searchParams.get('mode');

  const initialMode: LoginMode =
    urlMode === 'update-password'
      ? 'update-password'
      : urlMfa === 'required'
        ? 'mfa-verify'
        : urlMfa === 'enroll'
          ? 'mfa-enroll'
          : 'signin';

  const [mode, setMode] = useState<LoginMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrSvgUri, setQrSvgUri] = useState<string | null>(null);
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState(false);

  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    urlError && REASON_MESSAGES[urlError] ? REASON_MESSAGES[urlError] : null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { client } = createSupabaseBrowserClient();
    if (!client) return;

    client.auth.getUser().then(({ data }) => {
      if (data.user?.email) {
        setSignedInEmail(data.user.email);
      }
    });
  }, []);

  const startMfaVerify = async () => {
    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      return;
    }
    const { data: factors, error: factorErr } = await client.auth.mfa.listFactors();
    if (factorErr) {
      setError(factorErr.message);
      return;
    }
    const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified');
    if (verifiedTotp) {
      setFactorId(verifiedTotp.id);
      setMode('mfa-verify');
    } else {
      setMode('mfa-enroll');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);
    setUnconfirmedEmail(false);

    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        const msg = authError.message.toLowerCase();
        if (msg.includes('email not confirmed')) {
          setUnconfirmedEmail(true);
          setError('Your email is not confirmed in Supabase Auth yet. Confirm it or resend the verification email below.');
        } else if (msg.includes('invalid login credentials')) {
          setError(
            'Invalid email or password for this Supabase project. Verify the user exists in Supabase → Authentication → Users.'
          );
        } else {
          setError(authError.message);
        }
        return;
      }

      setSignedInEmail(data.user?.email ?? email.trim());

      const { data: aal } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        setStatus('Password verified. Enter your 6-digit authenticator code to unlock admin console.');
        await startMfaVerify();
        return;
      }

      setStatus('Signed in! Verifying admin permissions...');
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    const origin = getSiteUrl();
    const { error: resendErr } = await client.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: origin ? { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}` } : undefined,
    });
    setLoading(false);
    if (resendErr) {
      setError(resendErr.message);
    } else {
      setStatus(`Confirmation email sent to ${email.trim()}.`);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    try {
      let targetFactorId = factorId;
      if (!targetFactorId) {
        const { data: factors } = await client.auth.mfa.listFactors();
        targetFactorId = factors?.totp?.find((f) => f.status === 'verified')?.id ?? factors?.totp?.[0]?.id ?? null;
      }
      if (!targetFactorId) {
        setError('No TOTP factor found. Enroll an authenticator app first.');
        setMode('mfa-enroll');
        return;
      }

      const { data: challenge, error: challengeErr } = await client.auth.mfa.challenge({
        factorId: targetFactorId,
      });
      if (challengeErr || !challenge) {
        setError(challengeErr?.message ?? 'Unable to create MFA challenge.');
        return;
      }

      const { error: verifyErr } = await client.auth.mfa.verify({
        factorId: targetFactorId,
        challengeId: challenge.id,
        code: totpCode.trim(),
      });
      if (verifyErr) {
        setError(verifyErr.message);
        return;
      }

      setStatus('MFA verified! Redirecting...');
      router.push(nextPath);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleStartEnrollMfa = async () => {
    setLoading(true);
    setError(null);
    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    const { data, error: enrollErr } = await client.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'CACo Admin Authenticator',
    });
    setLoading(false);

    if (enrollErr || !data) {
      setError(enrollErr?.message ?? 'Unable to start MFA enrollment.');
      return;
    }

    setFactorId(data.id);
    setQrSvgUri(data.totp.qr_code);
    setTotpSecret(data.totp.secret);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);

    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    const origin = getSiteUrl();
    if (!origin) {
      setError('Cannot determine site URL for password recovery redirect.');
      setLoading(false);
      return;
    }

    const { error: resetErr } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/login?mode=update-password')}`,
    });
    setLoading(false);

    if (resetErr) {
      setError(resetErr.message);
    } else {
      setStatus(`Password recovery link sent to ${email.trim()}. Check your inbox.`);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatus(null);

    const { client, error: cfgErr } = createSupabaseBrowserClient();
    if (!client) {
      setError(cfgErr);
      setLoading(false);
      return;
    }

    const { error: updateErr } = await client.auth.updateUser({ password: newPassword });
    setLoading(false);

    if (updateErr) {
      setError(updateErr.message);
    } else {
      setStatus('Password updated! You can now sign in.');
      setMode('signin');
    }
  };

  const handleSignOut = async () => {
    const { client } = createSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setSignedInEmail(null);
    setError(null);
    setStatus('Signed out.');
    setMode('signin');
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="workshop-card p-6 sm:p-8 bg-parchment-50 space-y-6">
        <div className="space-y-2 border-b-[3px] border-comic-ink pb-4">
          <span className="guild-stamp">
            <ShieldCheck className="w-3.5 h-3.5" /> Admin Access
          </span>
          <h1 className="font-comic text-3xl text-iron-900">
            {mode === 'forgot'
              ? 'Reset Admin Password'
              : mode === 'update-password'
                ? 'Set New Password'
                : mode === 'mfa-verify'
                  ? 'Verify 2FA Code'
                  : mode === 'mfa-enroll'
                    ? 'Enable Admin 2FA'
                    : 'Founder Sign-In'}
          </h1>
          <p className="text-xs text-iron-700 font-mono">
            Restricted to configured authorized administrators.
          </p>
        </div>

        {error && (
          <div className="bg-rust-600/10 border-2 border-rust-600 p-3 font-mono text-xs text-rust-800 space-y-2">
            <p className="flex items-start gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
            {urlError === 'missing_admin_role' && signedInEmail && (
              <pre className="bg-[#0D0F18] text-brass-400 p-2 text-[10px] overflow-x-auto border border-comic-ink">
                {`select public.bootstrap_initial_owner('${signedInEmail}');`}
              </pre>
            )}
            {unconfirmedEmail && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading}
                className="inline-flex items-center gap-1.5 bg-brass-400 text-[#0D0F18] border border-comic-ink px-2.5 py-1 text-[11px] font-bold uppercase"
              >
                <RefreshCw className="w-3 h-3" /> Resend Confirmation Email
              </button>
            )}
          </div>
        )}

        {status && (
          <div className="bg-brass-400 border-2 border-[#0D0F18] p-3 font-mono text-xs font-bold text-[#0D0F18]">
            {status}
          </div>
        )}

        {signedInEmail && (urlError === 'unauthorized_email' || urlError === 'missing_admin_role' || urlError === 'allowlist_not_configured') && (
          <div className="bg-parchment-200 border-2 border-comic-ink p-3 flex items-center justify-between gap-2 font-mono text-xs">
            <span className="truncate text-iron-900">Signed in as: {signedInEmail}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 bg-rust-600 text-white px-2.5 py-1 border border-comic-ink font-bold uppercase shrink-0"
            >
              <LogOut className="w-3 h-3" /> Sign Out
            </button>
          </div>
        )}

        {mode === 'signin' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-iron-800 mb-1">
                <Mail className="w-3.5 h-3.5 inline mr-1" /> Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm text-iron-900"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-iron-800 mb-1">
                <Lock className="w-3.5 h-3.5 inline mr-1" /> Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm text-iron-900"
              />
            </div>

            <button type="submit" disabled={loading} className="workshop-btn-primary w-full">
              {loading ? 'Verifying...' : 'Sign In'}
            </button>

            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStatus(null);
                  setMode('forgot');
                }}
                className="font-mono text-[11px] font-bold uppercase text-patina-600 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-iron-800 mb-1">
                <Mail className="w-3.5 h-3.5 inline mr-1" /> Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm text-iron-900"
              />
            </div>
            <button type="submit" disabled={loading} className="workshop-btn-primary w-full">
              {loading ? 'Sending...' : 'Send Recovery Link'}
            </button>
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="w-full font-mono text-xs font-bold uppercase text-iron-700 hover:text-rust-600"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {mode === 'update-password' && (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-iron-800 mb-1">
                <Lock className="w-3.5 h-3.5 inline mr-1" /> New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm text-iron-900"
              />
            </div>
            <button type="submit" disabled={loading} className="workshop-btn-primary w-full">
              {loading ? 'Updating...' : 'Save New Password'}
            </button>
          </form>
        )}

        {mode === 'mfa-verify' && (
          <form onSubmit={handleVerifyMfa} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-iron-800 mb-1">
                <KeyRound className="w-3.5 h-3.5 inline mr-1" /> 6-Digit Authenticator Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm font-mono tracking-widest text-iron-900"
              />
            </div>
            <button type="submit" disabled={loading} className="workshop-btn-primary w-full">
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full font-mono text-xs font-bold uppercase text-iron-700 hover:text-rust-600"
            >
              Switch Account
            </button>
          </form>
        )}

        {mode === 'mfa-enroll' && (
          <div className="space-y-4">
            {!qrSvgUri ? (
              <div className="space-y-3">
                <p className="text-xs text-iron-700">
                  REQUIRE_ADMIN_MFA is enabled. Enroll a TOTP authenticator app (Google Authenticator / 1Password) to continue.
                </p>
                <button
                  type="button"
                  onClick={handleStartEnrollMfa}
                  disabled={loading}
                  className="workshop-btn-primary w-full"
                >
                  {loading ? 'Generating QR...' : 'Generate Authenticator QR'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifyMfa} className="space-y-4">
                <div className="bg-white border-2 border-comic-ink p-3 flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrSvgUri} alt="Admin TOTP QR Code" className="w-40 h-40" />
                </div>
                {totpSecret && (
                  <p className="font-mono text-[10px] text-center break-all text-iron-700">
                    Secret: {totpSecret}
                  </p>
                )}
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-sm font-mono tracking-widest text-iron-900"
                />
                <button type="submit" disabled={loading} className="workshop-btn-primary w-full">
                  {loading ? 'Confirming...' : 'Confirm 2FA & Continue'}
                </button>
              </form>
            )}
          </div>
        )}

        <div className="pt-2 text-center">
          <Link href="/" className="font-mono text-xs font-bold uppercase text-iron-700 hover:text-rust-600">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-16">
          <div className="workshop-card p-8 bg-parchment-50 font-mono text-xs text-iron-700">
            Loading sign-in terminal...
          </div>
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
