import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Published courses only. Admins can also read drafts, so the filter is explicit.
export function useAcademyCourses(filters = {}) {
  const query = useInfiniteQuery({
    queryKey: ["academy-courses", filters],
    queryFn: ({ pageParam }) => base44.entities.AcademyCourse.filter(
      { status: "published", ...filters },
      { sort: "-created_date", limit: 12, ...(pageParam ? { cursor: pageParam } : {}) },
    ),
    initialPageParam: null,
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  return { ...query, courses: query.data?.pages.flatMap((p) => p.items) || [] };
}

export function useAcademyCourse(slug, lessonId) {
  return useQuery({
    queryKey: ["academy-course", slug, lessonId || null],
    queryFn: async () => {
      try {
        const { data } = await base44.functions.invoke("academyContent", lessonId ? { slug, lesson_id: lessonId } : { slug });
        return data;
      } catch (e) {
        if (e.response?.status === 404) return { missing: true };
        throw e;
      }
    },
    enabled: !!slug,
  });
}