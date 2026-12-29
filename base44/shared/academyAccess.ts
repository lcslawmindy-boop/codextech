// Signed-out visitors are allowed in the public academy, so auth failures mean "guest".
export async function currentUser(base44) {
  return await base44.auth.me().catch((e) => (e.status === 401 || e.status === 403 ? null : Promise.reject(e)));
}

export async function isEnrolled(base44, user, courseId) {
  if (!user?.email) return false;
  const rows = await base44.asServiceRole.entities.AcademyEnrollment.filter({
    user_email: user.email.toLowerCase(), course_id: courseId, status: 'active',
  });
  return rows.length > 0;
}

export async function courseLessons(base44, courseId) {
  const page = await base44.asServiceRole.entities.AcademyLesson.filter({ course_id: courseId }, { sort: 'position', limit: 200 });
  return page.items;
}