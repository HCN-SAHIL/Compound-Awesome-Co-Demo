import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-static';
import { CRAFT_PRODUCTS, CraftProduct, MAKERS, MakerProfile } from '@/data/catalog';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isAllowedAdminEmail } from '@/lib/auth/admin-guard';

let memoryProducts: CraftProduct[] = [...CRAFT_PRODUCTS];
let memoryMakers: MakerProfile[] = [...MAKERS];

async function verifyAdminApi() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false as const, status: 503, error: 'Authentication service not configured.' };
  }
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
  return { ok: true as const };
}

export async function GET() {
  return NextResponse.json({ products: memoryProducts, makers: memoryMakers });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();
    if (body.type === 'product') {
      const priceRupees = Number(body.priceRupees);
      if (!body.name || !body.category || !Number.isFinite(priceRupees) || priceRupees <= 0 || !body.image) {
        return NextResponse.json({ error: 'Name, category, positive price, and product photo are required.' }, { status: 400 });
      }
      const slug = String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const created: CraftProduct = {
        id: `prod-${Date.now()}`,
        sku: String(body.sku || `CAC-${Date.now().toString().slice(-4)}`),
        slug: `${slug}-${Date.now().toString().slice(-3)}`,
        name: String(body.name).trim(),
        category: body.category,
        makerSlug: 'compound-awesome-forge',
        kind: body.kind === 'digital' ? 'digital' : 'physical',
        fulfilment: body.fulfilment === 'ready' ? 'ready' : 'made_to_order',
        editionLabel: String(body.editionLabel || 'Studio Edition'),
        shortDescription: String(body.shortDescription || '').trim(),
        story: String(body.shortDescription || '').trim(),
        pricePaise: Math.round(priceRupees * 100),
        dimensionsMm: String(body.dimensionsMm || 'Custom'),
        weightGrams: Number(body.weightGrams || 300),
        materialDefault: String(body.materialDefault || 'PETG / Resin'),
        finishes: ['Weathered Iron', 'Brushed Gunmetal'],
        images: [String(body.image)],
        featured: true,
        leadTimeDays: body.fulfilment === 'ready' ? '2–3 days' : '7–10 days',
      };
      memoryProducts = [created, ...memoryProducts];
      return NextResponse.json({ products: memoryProducts }, { status: 201 });
    }
    return NextResponse.json({ error: 'Unsupported action type.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();

    if (body.type === 'product_update') {
      const id = String(body.id || '');
      const priceRupees = Number(body.priceRupees);
      memoryProducts = memoryProducts.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          name: body.name ? String(body.name).trim() : p.name,
          category: body.category || p.category,
          shortDescription: body.shortDescription !== undefined ? String(body.shortDescription).trim() : p.shortDescription,
          story: body.shortDescription !== undefined ? String(body.shortDescription).trim() : p.story,
          pricePaise: Number.isFinite(priceRupees) && priceRupees > 0 ? Math.round(priceRupees * 100) : p.pricePaise,
          fulfilment: body.fulfilment === 'ready' || body.fulfilment === 'made_to_order' ? body.fulfilment : p.fulfilment,
          images: body.image ? [String(body.image), ...p.images.slice(1)] : p.images,
        };
      });
      return NextResponse.json({ products: memoryProducts });
    }

    if (body.type === 'product_reorder' && Array.isArray(body.orderIds)) {
      const map = new Map(memoryProducts.map((p) => [p.id, p]));
      const reordered = body.orderIds.map((id: string) => map.get(id)).filter(Boolean) as CraftProduct[];
      const remaining = memoryProducts.filter((p) => !body.orderIds.includes(p.id));
      memoryProducts = [...reordered, ...remaining];
      return NextResponse.json({ products: memoryProducts });
    }

    if (body.type === 'maker_update') {
      const slug = String(body.slug || 'compound-awesome-forge');
      memoryMakers = memoryMakers.map((m) => {
        if (m.slug !== slug) return m;
        return {
          ...m,
          name: body.name ? String(body.name).trim() : m.name,
          title: body.title ? String(body.title).trim() : m.title,
          location: body.location ? String(body.location).trim() : m.location,
          story: body.story ? String(body.story).trim() : m.story,
          externalProfileUrl: body.externalProfileUrl !== undefined ? String(body.externalProfileUrl).trim() : m.externalProfileUrl,
          portrait: body.portrait ? String(body.portrait) : m.portrait,
          cosplayShowcase: Array.isArray(body.cosplayShowcase) ? body.cosplayShowcase : m.cosplayShowcase,
          wins: Array.isArray(body.wins) ? body.wins : m.wins,
        };
      });
      return NextResponse.json({ makers: memoryMakers });
    }

    return NextResponse.json({ error: 'Unsupported patch type.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Invalid patch payload.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminApi();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Product id is required.' }, { status: 400 });

  memoryProducts = memoryProducts.filter((p) => p.id !== id);
  return NextResponse.json({ products: memoryProducts });
}
