import { useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Progress is saved per signed-in user. Guests can still read, but nothing is stored.
export function useAcademyProgress(course, lessonTotal) {
  const client = useQueryClient();
  const queue = useRef(Promise.resolve());
  const key = ["academy-progress", course?.id];
  const { data: record, isFetched } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const me = await base44.auth.me().catch((e) => (e.status === 401 || e.status === 403 ? null : Promise.reject(e)));
      if (!me) return null;
      const page = await base44.entities.AcademyProgress.filter({ course_id: course.id, created_by_id: me.id }, { limit: 1 });
      return page.items[0] || { course_id: course.id, completed_lesson_ids: [], notes: {} };
    },
    enabled: !!course?.id,
    refetchOnWindowFocus: false,
  });

  // Saves run one at a time so two quick clicks can't create two records.
  const save = (changes) => {
    client.setQueryData(key, (old) => ({ ...old, ...changes }));
    const run = async () => {
      const id = client.getQueryData(key)?.id;
      const info = { course_title: course.title, course_slug: course.slug, lesson_total: lessonTotal };
      if (id) return base44.entities.AcademyProgress.update(id, { ...changes, ...info });
      const created = await base44.entities.AcademyProgress.create({ course_id: course.id, completed_lesson_ids: [], notes: {}, ...changes, ...info });
      client.setQueryData(key, (old) => ({ ...old, id: created.id }));
    };
    queue.current = queue.current.catch(() => {}).then(run);
    return queue.current;
  };

  return { record, ready: isFetched, signedIn: !!record, save };
}