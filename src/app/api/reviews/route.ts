import { NextRequest, NextResponse } from 'next/server';
import { COLLECTOR_REVIEWS, CollectorReview } from '@/data/catalog';
import { verifyAdminApi } from '@/lib/auth/admin-guard';
import { createSupabaseServiceClient, isSupabaseServiceConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

let memoryReviews: CollectorReview[] = [...COLLECTOR_REVIEWS];

interface DbReviewRow {
  id: string;
  reviewer_name: string;
  reviewer_handle: string | null;
  title: string | null;
  body: string;
  media_url: string | null;
}

function mapDbRowToReview(row: DbReviewRow): CollectorReview {
  return {
    id: row.id,
    collector: row.reviewer_name,
    city: row.reviewer_handle || 'India',
    item: row.title || 'Custom Build',
    quote: row.body,
    image: row.media_url || '/images/review-pratham.jpg',
  };
}

export async function GET() {
  if (isSupabaseServiceConfigured()) {
    try {
      const adminDb = createSupabaseServiceClient();
      const { data, error } = await adminDb
        .from('reviews')
        .select('id, reviewer_name, reviewer_handle, title, body, media_url')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return NextResponse.json({ reviews: data.map(mapDbRowToReview), source: 'supabase' });
      }
    } catch {
      // Fall back to static/memory reviews if table not created or empty
    }
  }

  return NextResponse.json({ reviews: memoryReviews, source: 'memory' });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error, reason: auth.reason }, { status: auth.status });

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

    if (isSupabaseServiceConfigured()) {
      try {
        const adminDb = createSupabaseServiceClient();
        const { data: inserted, error: insertErr } = await adminDb
          .from('reviews')
          .insert({
            user_id: auth.user.id,
            reviewer_name: collector,
            reviewer_handle: city,
            rating: 5,
            title: item,
            body: quote,
            media_url: image,
            is_published: true,
          })
          .select('id, reviewer_name, reviewer_handle, title, body, media_url')
          .single();

        if (!insertErr && inserted) {
          const { data: allRows } = await adminDb
            .from('reviews')
            .select('id, reviewer_name, reviewer_handle, title, body, media_url')
            .eq('is_published', true)
            .order('created_at', { ascending: false });

          if (allRows) {
            return NextResponse.json(
              { review: mapDbRowToReview(inserted), reviews: allRows.map(mapDbRowToReview) },
              { status: 201 }
            );
          }
        }
      } catch {
        // Fallback to memory below
      }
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
  if (!auth.ok) return NextResponse.json({ error: auth.error, reason: auth.reason }, { status: auth.status });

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
    if (isSupabaseServiceConfigured() && /^[0-9a-f-]{36}$/i.test(id)) {
      try {
        const adminDb = createSupabaseServiceClient();
        await adminDb
          .from('reviews')
          .update({
            reviewer_name: body.collector ? String(body.collector).trim() : undefined,
            reviewer_handle: body.city ? String(body.city).trim() : undefined,
            title: body.item ? String(body.item).trim() : undefined,
            body: body.quote ? String(body.quote).trim() : undefined,
            media_url: body.image ? String(body.image).trim() : undefined,
          })
          .eq('id', id);
      } catch {
        // Fallback to memory
      }
    }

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
  if (!auth.ok) return NextResponse.json({ error: auth.error, reason: auth.reason }, { status: auth.status });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Review id is required.' }, { status: 400 });

  if (isSupabaseServiceConfigured() && /^[0-9a-f-]{36}$/i.test(id)) {
    try {
      const adminDb = createSupabaseServiceClient();
      await adminDb.from('reviews').delete().eq('id', id);
    } catch {
      // Fallback to memory
    }
  }

  memoryReviews = memoryReviews.filter((r) => r.id !== id);
  return NextResponse.json({ reviews: memoryReviews });
}
