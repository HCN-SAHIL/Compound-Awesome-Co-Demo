import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { createSupabaseServiceClient } from '@/lib/supabase/server';
import { getRazorpayClient, verifyRazorpayWebhookSignature } from '@/lib/razorpay';

export async function POST(request: Request) {
  const signature = request.headers.get('x-razorpay-signature');
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'Missing webhook signature or secret' }, { status: 400 });
  }

  const rawBody = await request.text();
  if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const paymentEntity = event?.payload?.payment?.entity;
  if (!paymentEntity?.id || !paymentEntity?.order_id) {
    return NextResponse.json({ received: true, ignored: true });
  }

  // Zero-trust: treat webhook strictly as a trigger and re-fetch payment from Razorpay API
  const rzp = getRazorpayClient();
  const livePayment = await rzp.payments.fetch(paymentEntity.id);
  const adminDb = createSupabaseServiceClient();

  const { data: paymentRow } = await adminDb
    .from('payments')
    .select('id, order_id, amount_paise, status')
    .eq('provider_order_id', livePayment.order_id)
    .maybeSingle();

  if (!paymentRow) {
    return NextResponse.json({ error: 'Unknown provider order' }, { status: 404 });
  }

  if (paymentRow.status === 'captured') {
    return NextResponse.json({ received: true, deduplicated: true });
  }

  if (livePayment.status === 'captured' && livePayment.amount === paymentRow.amount_paise) {
    await adminDb
      .from('payments')
      .update({
        provider_payment_id: livePayment.id,
        status: 'captured',
        fee_paise: livePayment.fee ?? 0,
        verified_at: new Date().toISOString(),
        raw_metadata: livePayment as unknown as Record<string, unknown>,
      })
      .eq('id', paymentRow.id);

    await adminDb
      .from('orders')
      .update({ payment_status: 'paid', order_status: 'confirmed', updated_at: new Date().toISOString() })
      .eq('id', paymentRow.order_id);

    await adminDb.from('order_events').insert({
      order_id: paymentRow.order_id,
      status: 'confirmed',
      message: `Payment ${livePayment.id} verified via Razorpay API.`,
    });
  }

  return NextResponse.json({ received: true, verifiedStatus: livePayment.status });
}
