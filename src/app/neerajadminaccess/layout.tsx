import { requireAdmin } from '@/lib/auth/admin-guard';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Server-verified auth + ADMIN_ALLOWED_EMAIL + user_roles + MFA check before rendering any admin UI
  await requireAdmin();
  return <div className="min-h-screen bg-parchment-100 text-iron-900">{children}</div>;
}
