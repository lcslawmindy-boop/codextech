import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { currentUser, isEnrolled, courseLessons } from '../../shared/academyAccess.ts';

// Public: returns a course and its curriculum. Lesson bodies are returned only for
// free/preview lessons, enrolled students and admins.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { slug, lesson_id } = await req.json().catch(() => ({}));
    if (typeof slug !== 'string' || !slug) return Response.json({ error: 'slug is required' }, { status: 400 });

    const user = await currentUser(base44);
    const isAdmin = user?.role === 'admin';
    const [course] = await base44.asServiceRole.entities.AcademyCourse.filter({ slug });
    const enrolled = course ? await isEnrolled(base44, user, course.id) : false;
    if (!course || (course.status !== 'published' && !isAdmin && !enrolled)) {
      return Response.json({ error: 'Course not found' }, { status: 404 });
    }

    const all = await courseLessons(base44, course.id);
    const visible = isAdmin ? all : all.filter((l) => l.status === 'approved');
    const canOpen = (l) => isAdmin || enrolled || course.is_free === true || l.is_preview === true;

    const lessons = visible.map((l) => ({
      id: l.id, module: l.module, title: l.title, minutes: l.minutes, objective: l.objective,
      is_preview: l.is_preview === true, locked: !canOpen(l),
    }));

    let lesson = null;
    if (lesson_id) {
      const found = visible.find((l) => l.id === lesson_id);
      if (!found) return Response.json({ error: 'Lesson not found' }, { status: 404 });
      if (!canOpen(found)) return Response.json({ error: 'Enroll to open this lesson' }, { status: 403 });
      const { claims_to_review: _internal, created_by: _a, created_by_id: _b, ...open } = found;
      lesson = open;
    }

    const { inventory_id: _inv, created_by: _c, created_by_id: _d, ...publicCourse } = course;
    return Response.json({ course: publicCourse, lessons, lesson, enrolled, signed_in: !!user });
  } catch (error) {
    console.error('academyContent error:', error.message);
    return Response.json({ error: 'Could not load this course' }, { status: 500 });
  }
}