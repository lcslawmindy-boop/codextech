import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@14.21.0';
import { secrets } from 'base44:runtime';
import { currentUser, isEnrolled, courseLessons } from '../../shared/academyAccess.ts';

// Public: starts checkout. The buyer names a course; the price always comes from the course record.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const appUrl = req.headers.get('X-Base44-App-Url');
    if (!appUrl) return Response.json({ error: 'Checkout is unavailable right now' }, { status: 500 });

    const { slug } = await req.json().catch(() => ({}));
    if (typeof slug !== 'string' || !slug) return Response.json({ error: 'slug is required' }, { status: 400 });

    const db = base44.asServiceRole.entities;
    const [course] = await db.AcademyCourse.filter({ slug, status: 'published' });
    if (!course) return Response.json({ error: 'Course not found' }, { status: 404 });
    if (course.is_free || !(course.price_cents >= 50)) return Response.json({ error: 'This course is not for sale' }, { status: 400 });

    const lessons = await courseLessons(base44, course.id);
    if (!lessons.length || lessons.some((l) => l.status !== 'approved')) {
      return Response.json({ error: 'This course is not ready for enrollment yet' }, { status: 400 });
    }

    const user = await currentUser(base44);
    if (await isEnrolled(base44, user, course.id)) {
      return Response.json({ error: 'You already own this course. Open it from My Courses.' }, { status: 409 });
    }

    const order = await db.AcademyOrder.create({
      course_id: course.id, amount_cents: course.price_cents, currency: 'usd', status: 'pending',
      ...(user ? { buyer_user_id: user.id, buyer_email: user.email.toLowerCase() } : {}),
    });

    const origin = new URL(appUrl).origin;
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{
        quantity: 1,
        price_data: { currency: 'usd', unit_amount: course.price_cents, product_data: { name: course.title } },
      }],
      ...(user ? { customer_email: user.email } : {}),
      success_url: `${origin}/academy/my-courses?purchase=1`,
      cancel_url: `${origin}/academy/course/${course.slug}`,
      metadata: { base44_app_id: secrets.get('BASE44_APP_ID'), academy_order_id: order.id },
    });
    await db.AcademyOrder.update(order.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('academyCheckout error:', error.message);
    return Response.json({ error: 'Checkout could not start. Please try again later.' }, { status: 500 });
  }
}