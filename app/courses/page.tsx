import { createClient } from '@/lib/supabase/server';
import CourseCard from '@/components/CourseCard';
import SearchBar from '@/components/SearchBar';
import { Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import LoginLink from '@/components/LoginLink';

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  const main = params.main as string;
  const sub = params.sub as string;
  const q = params.q as string;
  const searchType = params.type as string; // 'course' | 'professor'
  const page = parseInt(params.page as string) || 1;
  const limit = 24; // 4 items * 6 rows
  const offset = (page - 1) * limit;

  const supabase = await createClient();

  let query = supabase.from('courses').select('*', { count: 'exact' });

  if (main) {
    query = query.eq('이수구분', main);
  }
  if (sub) {
    query = query.eq('이수영역', sub);
  }

  if (q) {
    if (searchType === 'professor') {
      query = query.ilike('담당교수', `%${q}%`);
    } else {
      query = query.ilike('교과목명', `%${q}%`);
    }
  }

  query = query.order('교과목명').range(offset, offset + limit - 1);

  const { data: courses, count } = await query;
  const totalPages = count ? Math.ceil(count / limit) : 1;

  let title = sub ? `${main} > ${sub}` : (main || '전체 교과목');
  if (q) {
    title = `'${q}' 검색 결과`;
  }

  // Generate pagination pages
  const getPages = () => {
    let pages = [];
    const maxPagesToShow = 5;
    let start = Math.max(1, page - 2);
    let end = Math.min(totalPages, start + maxPagesToShow - 1);
    
    if (end - start < maxPagesToShow - 1) {
      start = Math.max(1, end - maxPagesToShow + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const createPageUrl = (p: number) => {
    const search = new URLSearchParams();
    if (main) search.set('main', main);
    if (sub) search.set('sub', sub);
    if (q) search.set('q', q);
    if (searchType) search.set('type', searchType);
    search.set('page', p.toString());
    return `/courses?${search.toString()}`;
  };

  return (
    <div className="font-sans custom-scrollbar min-h-full p-8 text-zinc-800">
      <LoginLink />
      <Suspense fallback={<div className="h-[108px] mb-10 bg-white/60 backdrop-blur-md rounded-2xl animate-pulse" />}>
        <SearchBar />
      </Suspense>
      
      <div className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-zinc-500 hover:text-zinc-900 transition-colors bg-white/60 p-2 rounded-full backdrop-blur-sm border border-white/50">
          <Home size={20} />
        </Link>
        <h1 className="text-3xl font-bold text-zinc-900">{title}</h1>
        <span className="text-zinc-500 font-medium ml-2">총 {count || 0}개 교과목</span>
      </div>

      {courses && courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {courses.map((course: any, idx: number) => (
            <CourseCard key={idx} course={course} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-white/40 backdrop-blur-sm border border-white/50 rounded-2xl">
          <p className="text-zinc-500 font-medium">등록된 교과목이 없습니다.</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pb-10">
          <Link 
            href={createPageUrl(Math.max(1, page - 1))}
            className={`p-2 rounded-xl border border-white/50 bg-white/60 backdrop-blur-sm transition-colors ${page === 1 ? 'opacity-50 pointer-events-none' : 'hover:bg-white hover:shadow-sm text-zinc-700'}`}
          >
            <ChevronLeft size={20} />
          </Link>
          
          {getPages().map(p => (
            <Link 
              key={p} 
              href={createPageUrl(p)}
              className={`w-10 h-10 flex items-center justify-center rounded-xl font-semibold transition-colors ${
                page === p 
                  ? 'bg-zinc-900 text-white shadow-md' 
                  : 'bg-white/60 backdrop-blur-sm border border-white/50 text-zinc-700 hover:bg-white hover:shadow-sm'
              }`}
            >
              {p}
            </Link>
          ))}
          
          <Link 
            href={createPageUrl(Math.min(totalPages, page + 1))}
            className={`p-2 rounded-xl border border-white/50 bg-white/60 backdrop-blur-sm transition-colors ${page === totalPages ? 'opacity-50 pointer-events-none' : 'hover:bg-white hover:shadow-sm text-zinc-700'}`}
          >
            <ChevronRight size={20} />
          </Link>
        </div>
      )}
    </div>
  );
}
