import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { z } from 'zod';
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  isSupabaseServiceConfigured,
} from '@/lib/supabase/server';
import { calculateServerOrderTotals } from '@/lib/pricing';
import { getRazorpayClient } from '@/lib/razorpay';
import { CRAFT_PRODUCTS } from '@/data/catalog';

const mockOrders = new Map<string, { id: string; order_number: string; total_paise: number }>();

const CheckoutSchema = z.object({
  idempotencyKey: z.string().min(8).max(128),
  paymentMethod: z.enum(['razorpay', 'cod']),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10).max(16),
  shippingAddress: z.object({
    recipientName: z.string().min(2),
    line1: z.string().min(3),
    city: z.string().min(2),
    state: z.string().min(2),
    postalCode: z.string().min(5).max(10),
  }),
  items: z.array(z.object({
    productId: z.string().uuid(),
    variantId: z.string().uuid().nullable().optional(),
    quantity: z.number().int().min(1).max(50),
  })).min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid checkout payload', details: parsed.error.flatten() }, { status: 400 });
    }

    // In-memory fallback when Supabase credentials are not configured in preview
    if (!isSupabaseServiceConfigured()) {
      const existing = mockOrders.get(parsed.data.idempotencyKey);
      if (existing) {
        return NextResponse.json({ order: existing, deduplicated: true });
      }

      const catalogMap = new Map(CRAFT_PRODUCTS.map((p) => [p.id, p]));
      const lines = parsed.data.items.map((item) => {
        const prod = catalogMap.get(item.productId);
        if (!prod) {
          throw new Error(`Product ${item.productId} is unavailable`);
        }
        return {
          productId: prod.id,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
          unitPricePaise: prod.pricePaise,
          gstRateBps: 1800,
          gstInclusive: true,
          sku: prod.sku,
          name: prod.name,
        };
      });

      const totals = calculateServerOrderTotals(lines);
      const orderNumber = `CAC-${Date.now().toString(36).toUpperCase()}`;
      const newOrder = {
        id: crypto.randomUUID(),
        order_number: orderNumber,
        total_paise: totals.totalPaise,
      };
      mockOrders.set(parsed.data.idempotencyKey, newOrder);

      if (parsed.data.paymentMethod === 'cod') {
        return NextResponse.json({ order: newOrder, paymentMethod: 'cod', mocked: true });
      }

      const hasRazorpay = Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
      if (hasRazorpay) {
        const rzp = getRazorpayClient();
        const rzpOrder = await rzp.orders.create({
          amount: totals.totalPaise,
          currency: 'INR',
          receipt: newOrder.order_number,
          notes: { order_id: newOrder.id },
        });
        return NextResponse.json({
          order: newOrder,
          razorpayOrderId: rzpOrder.id,
          amountPaise: totals.totalPaise,
          currency: 'INR',
          keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          mockedDb: true,
        });
      }

      return NextResponse.json({
        order: newOrder,
        razorpayOrderId: `order_mock_${Date.now().toString(36)}`,
        amountPaise: totals.totalPaise,
        currency: 'INR',
        keyId: 'rzp_test_mock',
        mocked: true,
      });
    }

    const userClient = await createSupabaseServerClient();
    const user = userClient ? (await userClient.auth.getUser()).data.user : null;
    const adminDb = createSupabaseServiceClient();

    // Idempotency check: prevent duplicate order creation
    const { data: existingOrder } = await adminDb
      .from('orders')
      .select('id, order_number, total_paise')
      .eq('idempotency_key', parsed.data.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      return NextResponse.json({ order: existingOrder, deduplicated: true });
    }

    // Fetch authoritative prices & stock from PostgreSQL (never trust client prices)
    const productIds = parsed.data.items.map((i) => i.productId);
    const { data: dbProducts, error: prodErr } = await adminDb
      .from('products')
      .select('id, sku, name, selling_price_paise, gst_rate_bps, gst_inclusive, stock_qty, reserved_qty, status')
      .in('id', productIds);

    if (prodErr || !dbProducts?.length) {
      return NextResponse.json({ error: 'Unable to load products for checkout' }, { status: 400 });
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const lines = parsed.data.items.map((item) => {
      const prod = productMap.get(item.productId);
      if (!prod || prod.status !== 'published') {
        throw new Error(`Product ${item.productId} is unavailable`);
      }
      const available = prod.stock_qty - prod.reserved_qty;
      if (available < item.quantity) {
        throw new Error(`Insufficient stock for ${prod.name}`);
      }
      return {
        productId: prod.id,
        variantId: item.variantId ?? null,
        quantity: item.quantity,
        unitPricePaise: prod.selling_price_paise,
        gstRateBps: prod.gst_rate_bps,
        gstInclusive: prod.gst_inclusive,
        sku: prod.sku,
        name: prod.name,
      };
    });

    const totals = calculateServerOrderTotals(lines);
    const orderNumber = `CAC-${Date.now().toString(36).toUpperCase()}`;

    const { data: newOrder, error: orderErr } = await adminDb
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        customer_email: parsed.data.customerEmail,
        customer_phone: parsed.data.customerPhone,
        shipping_address: parsed.data.shippingAddress,
        payment_method: parsed.data.paymentMethod,
        payment_status: 'pending',
        order_status: parsed.data.paymentMethod === 'cod' ? 'confirmed' : 'pending_payment',
        subtotal_paise: totals.subtotalPaise,
        discount_paise: totals.discountPaise,
        tax_paise: totals.taxPaise,
        shipping_paise: totals.shippingPaise,
        total_paise: totals.totalPaise,
        idempotency_key: parsed.data.idempotencyKey,
      })
      .select()
      .single();

    if (orderErr || !newOrder) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    await adminDb.from('order_items').insert(
      lines.map((l) => ({
        order_id: newOrder.id,
        product_id: l.productId,
        variant_id: l.variantId,
        sku_snapshot: l.sku,
        name_snapshot: l.name,
        unit_price_paise: l.unitPricePaise,
        gst_rate_bps: l.gstRateBps,
        quantity: l.quantity,
        line_total_paise: l.unitPricePaise * l.quantity,
      }))
    );

    if (parsed.data.paymentMethod === 'cod') {
      return NextResponse.json({ order: newOrder, paymentMethod: 'cod' });
    }

    const rzp = getRazorpayClient();
    const rzpOrder = await rzp.orders.create({
      amount: totals.totalPaise,
      currency: 'INR',
      receipt: newOrder.order_number,
      notes: { order_id: newOrder.id },
    });

    await adminDb.from('payments').insert({
      order_id: newOrder.id,
      provider: 'razorpay',
      provider_order_id: rzpOrder.id,
      amount_paise: totals.totalPaise,
      status: 'created',
    });

    return NextResponse.json({
      order: newOrder,
      razorpayOrderId: rzpOrder.id,
      amountPaise: totals.totalPaise,
      currency: 'INR',
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Checkout error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
