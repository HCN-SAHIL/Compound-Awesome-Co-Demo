import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-static';
import { COLLECTOR_REVIEWS, CollectorReview } from '@/data/catalog';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isAllowedAdminEmail } from '@/lib/auth/admin-guard';

let memoryReviews: CollectorReview[] = [...COLLECTOR_REVIEWS];

async function verifyAdminApi() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false as const, status: 503, error: 'Authentication service not configured.' };

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return { ok: false as const, status: 401, error: 'Sign in required.' };
  if (!isAllowedAdminEmail(user.email)) {
    return { ok: false as const, status: 403, error: 'Access restricted to authorized admin email.' };
  }

  const { data: roleRow } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  if (!roleRow) return { ok: false as const, status: 403, error: 'Admin role required.' };
  return { ok: true as const, user };
}

export async function GET() {
  return NextResponse.json({ reviews: memoryReviews });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();
    const collector = String(body.collector ?? '').trim();
    const city = String(body.city ?? '').trim();
    const item = String(body.item ?? '').trim();
    const quote = String(body.quote ?? '').trim();
    const image = String(body.image ?? '').trim();

    if (!collector || !city || !item || !quote || !image) {
      return NextResponse.json({ error: 'All fields including a review photo are required.' }, { status: 400 });
    }
    if (image.length > 4_500_000) {
      return NextResponse.json({ error: 'Image is too large (max ~3 MB).' }, { status: 400 });
    }

    const created: CollectorReview = { id: `rev-${Date.now()}`, collector, city, item, quote, image };
    memoryReviews = [created, ...memoryReviews];
    return NextResponse.json({ review: created, reviews: memoryReviews }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid review payload.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();

    if (body.type === 'reorder' && Array.isArray(body.orderIds)) {
      const map = new Map(memoryReviews.map((r) => [r.id, r]));
      const reordered = body.orderIds.map((id: string) => map.get(id)).filter(Boolean) as CollectorReview[];
      const remaining = memoryReviews.filter((r) => !body.orderIds.includes(r.id));
      memoryReviews = [...reordered, ...remaining];
      return NextResponse.json({ reviews: memoryReviews });
    }

    const id = String(body.id || '');
    memoryReviews = memoryReviews.map((r) => {
      if (r.id !== id) return r;
      return {
        ...r,
        collector: body.collector ? String(body.collector).trim() : r.collector,
        city: body.city ? String(body.city).trim() : r.city,
        item: body.item ? String(body.item).trim() : r.item,
        quote: body.quote ? String(body.quote).trim() : r.quote,
        image: body.image ? String(body.image).trim() : r.image,
      };
    });
    return NextResponse.json({ reviews: memoryReviews });
  } catch {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Review id is required.' }, { status: 400 });

  memoryReviews = memoryReviews.filter((r) => r.id !== id);
  return NextResponse.json({ reviews: memoryReviews });
}
