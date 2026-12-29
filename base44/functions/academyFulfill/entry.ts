import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@14.21.0';
import { secrets } from 'base44:runtime';

// Called by the "Academy Payment Fulfillment" workflow. Re-checks the payment with Stripe
// before granting access, and removes access after a full refund.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { event_type, checkout_id, payment_id } = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));

    if (event_type === 'payment_refunded') {
      if (!payment_id) return Response.json({ ignored: 'no payment id' });
      const [order] = await db.AcademyOrder.filter({ payment_intent_id: payment_id });
      if (!order) return Response.json({ ignored: 'not an academy order' });
      const intent = await stripe.paymentIntents.retrieve(payment_id, { expand: ['latest_charge'] });
      if (!intent.latest_charge?.refunded) return Response.json({ ignored: 'partial refund keeps access' });
      const rows = await db.AcademyEnrollment.filter({ order_id: order.id });
      for (const row of rows) await db.AcademyEnrollment.update(row.id, { status: 'revoked' });
      await db.AcademyOrder.update(order.id, { status: 'refunded' });
      return Response.json({ revoked: rows.length });
    }

    if (!checkout_id) return Response.json({ ignored: 'no checkout id' });
    const [order] = await db.AcademyOrder.filter({ stripe_session_id: checkout_id });
    if (!order) return Response.json({ ignored: 'not an academy order' });
    if (order.status !== 'pending') return Response.json({ already: order.status });

    const session = await stripe.checkout.sessions.retrieve(checkout_id);
    if (session.metadata?.base44_test_checkout === 'true') return Response.json({ ignored: 'test checkout' });
    if (session.payment_status !== 'paid' || session.amount_total !== order.amount_cents || session.currency !== order.currency) {
      console.error('Academy payment mismatch for order', order.id);
      return Response.json({ error: 'Payment does not match the order' }, { status: 400 });
    }

    // A signed-in buyer keeps the course on their account even if they typed another email at checkout.
    const email = order.buyer_email || session.customer_details?.email?.toLowerCase();
    if (!email) return Response.json({ error: 'No buyer email' }, { status: 400 });

    const existing = await db.AcademyEnrollment.filter({ order_id: order.id });
    if (!existing.length) {
      const course = await db.AcademyCourse.get(order.course_id);
      await db.AcademyEnrollment.create({
        user_email: email, course_id: course.id, course_title: course.title, course_slug: course.slug,
        order_id: order.id, amount_cents: order.amount_cents, status: 'active',
      });
    }
    await db.AcademyOrder.update(order.id, { status: 'paid', buyer_email: email, payment_intent_id: session.payment_intent });
    return Response.json({ enrolled: true });
  } catch (error) {
    console.error('academyFulfill error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}