import { createClient } from "@/lib/supabase/server";
import CourseTable from "./CourseTable";

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string; category?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

  const page = Number(params.page) || 1;
  const search = params.search || "";
  const category = params.category || "";
  const pageSize = 15;

  let query = supabase
    .from("courses")
    .select("*", { count: "exact" });

  if (search) {
    // textSearch or ilike. Since we have multiple columns, let's use or.
    query = query.or(`교과목명.ilike.%${search}%,담당교수.ilike.%${search}%`);
  }

  if (category) {
    query = query.eq("이수구분", category);
  }

  // Pagination
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: courses, count, error } = await query
    .range(from, to);

  if (error) {
    console.error("Error fetching courses:", error.message, error.details, error.hint);
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-tight">교과목 관리</h1>
        <p className="text-zinc-400 text-sm font-medium">총 {count || 0}개</p>
      </div>

      <CourseTable
        courses={courses || []}
        totalCount={count || 0}
        currentPage={page}
        pageSize={pageSize}
        currentSearch={search}
        currentCategory={category}
      />
    </div>
  );
}
