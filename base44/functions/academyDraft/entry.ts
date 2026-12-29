import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { courseLessons } from '../../shared/academyAccess.ts';
import { sourceNotesFor } from '../../shared/academySourceNotes.ts';

const RULES = `You write honest science courses for school students, university students and curious learners.
Rules you must follow:
- State what mainstream science holds first. Then describe the unconventional claim, who made it, what evidence was offered, and why it is or is not accepted.
- Never present free energy, over-unity, scalar weapons, psychokinesis, mind control or electromagnetic disease cures as real or validated. Treat them as historical claims to examine.
- Never give medical advice, treatment protocols, or instructions for building high-voltage, radiating or therapeutic devices.
- Never invent papers, authors, findings, quotes, statistics or page numbers. Cite only the numbered sources given, and only where the lesson discusses what they say. Never copy their wording beyond a few quoted words.
- Do not comment on the archive, the supplied sources or these rules. Write for the student about the subject.
- If a statement needs a source you were not given, still write it plainly but list it in claims_to_review.
- Write equations in fenced code blocks using plain text symbols. No LaTeX. No filler.`;

const str = { type: 'string' };
const list = { type: 'array', items: str };
const OUTLINE = {
  type: 'object',
  properties: {
    summary: str, description: str, objectives: list, audience: str, prerequisites: str, evidence_note: str,
    level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
    cover_style: { type: 'string', enum: ['wave', 'field', 'network', 'orbit', 'lattice'] },
    lessons: { type: 'array', items: { type: 'object', properties: { module: str, title: str, objective: str, minutes: { type: 'integer' } }, required: ['module', 'title', 'objective', 'minutes'] } },
  },
  required: ['summary', 'description', 'objectives', 'audience', 'prerequisites', 'evidence_note', 'level', 'lessons'],
};
const LESSON = {
  type: 'object',
  properties: {
    simplified: str, technical: str, advanced: str, applications: str, misconceptions: str, summary: str, claims_to_review: list,
    quiz: { type: 'array', items: { type: 'object', properties: { question: str, options: list, answer_index: { type: 'integer' }, explanation: str }, required: ['question', 'options', 'answer_index', 'explanation'] } },
  },
  required: ['simplified', 'technical', 'advanced', 'applications', 'misconceptions', 'summary', 'claims_to_review', 'quiz'],
};

// Admin only: drafts a course outline from an inventory item, or one lesson. Nothing is published.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { inventory_id, lesson_id } = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const missing = (e) => (e.status === 404 ? null : Promise.reject(e));

    if (lesson_id) {
      const lesson = await db.AcademyLesson.get(lesson_id).catch(missing);
      if (!lesson) return Response.json({ error: 'Lesson not found' }, { status: 404 });
      const course = await db.AcademyCourse.get(lesson.course_id);
      const item = course.inventory_id ? await db.AcademyInventory.get(course.inventory_id).catch(missing) : null;
      const siblings = await courseLessons(base44, course.id);
      const extra = sourceNotesFor(course.title);
      const labels = [item?.source, ...extra.map((n) => n.label)].filter(Boolean);
      const sources = labels.map((label, i) => {
        const notes = extra.find((n) => n.label === label)?.notes;
        return `[${i + 1}] ${label}${notes ? `. What it claims (claims, not facts): ${notes}` : ''}`;
      }).join('\n');
      const out = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `${RULES}\n\nCourse: ${course.title}\nCourse description: ${course.description}\nSources:\n${sources || 'none, so do not cite anything'}\nAll lessons: ${siblings.map((l) => l.title).join('; ')}\n\nWrite ONLY this lesson: "${lesson.title}"\nObjective: ${lesson.objective}\n\nsimplified: 300-450 words with everyday analogies. technical: 400-600 words with correct terms, equations and a worked example where relevant. advanced: 350-550 words on theory, assumptions, limits and the state of the evidence. All three must agree. applications and misconceptions: short markdown. quiz: 4 questions with 4 options each; answer_index starts at 0.`,
        response_json_schema: LESSON,
      });
      const gaps = ['simplified', 'technical', 'advanced', 'applications', 'misconceptions', 'summary'].filter((k) => !out[k]?.trim());
      if (gaps.length || out.quiz?.length !== 4) throw new Error('The AI returned an incomplete lesson. Please try again.');
      const saved = await db.AcademyLesson.update(lesson.id, {
        ...out, status: 'draft',
        citations: lesson.citations?.length ? lesson.citations : labels.map((label) => ({ label, url: '', kind: 'historical', verified: false })),
      });
      return Response.json({ lesson: saved });
    }

    if (!inventory_id) return Response.json({ error: 'inventory_id or lesson_id is required' }, { status: 400 });
    const item = await db.AcademyInventory.get(inventory_id).catch(missing);
    if (!item) return Response.json({ error: 'Item not found' }, { status: 404 });
    if (item.course_id) return Response.json({ error: 'A draft already exists for this item' }, { status: 409 });

    const { lessons, ...meta } = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `${RULES}\n\nPlan a course from this existing catalog item. Keep its subject.\nTitle: ${item.original_title}\nArchive source: ${item.source}\nExisting section titles: ${(item.module_titles || []).join('; ') || 'none'}\n\nReturn 6 to 12 lessons grouped into modules, beginning with the established science a learner needs. summary is one plain sentence under 25 words. evidence_note is 1-2 sentences telling a buyer how well supported the subject is.`,
      response_json_schema: OUTLINE,
    });
    const slug = item.original_title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
    const course = await db.AcademyCourse.create({
      ...meta, slug, title: item.original_title, subject: item.subject, price_cents: item.price_cents, inventory_id: item.id,
      status: 'draft', is_free: false, lesson_count: lessons.length, total_minutes: lessons.reduce((n, l) => n + (l.minutes || 0), 0),
    });
    await db.AcademyLesson.bulkCreate(lessons.map((l, i) => ({ ...l, course_id: course.id, position: i + 1, status: 'outline', is_preview: i === 0 })));
    await db.AcademyInventory.update(item.id, { course_id: course.id });
    return Response.json({ course });
  } catch (error) {
    console.error('academyDraft error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}