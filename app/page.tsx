import CourseCard from "@/components/CourseCard";
import SearchBar from "@/components/SearchBar";
import { Suspense } from "react";
import { MOCK_COURSES } from "@/constants/mockCourses";
import { Plus } from "lucide-react";
import Link from "next/link";
import LoginLink from "@/components/LoginLink";

export default function Home() {
  return (
    <div className="font-sans custom-scrollbar min-h-full p-8 text-zinc-800">
      <LoginLink />
      <Suspense fallback={<div className="h-[108px] mb-10 bg-white/60 backdrop-blur-md rounded-2xl animate-pulse" />}>
        <SearchBar />
      </Suspense>

      {/* Course Sections */}
      <div className="space-y-12 pb-10">
        <section>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">학문의 기초</h2>
            <Link href="/courses?main=기초교양&sub=학문의기초" className="text-zinc-400 hover:text-zinc-900 transition-colors p-1 bg-zinc-100 hover:bg-zinc-200 rounded-full">
              <Plus size={20} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {MOCK_COURSES["기초교양"]?.map((course: any, idx: number) => (
              <CourseCard key={idx} course={course} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">핵심교양</h2>
            <Link href="/courses?main=핵심교양" className="text-zinc-400 hover:text-zinc-900 transition-colors p-1 bg-zinc-100 hover:bg-zinc-200 rounded-full">
              <Plus size={20} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {MOCK_COURSES["핵심교양"]?.map((course: any, idx: number) => (
              <CourseCard key={idx} course={course} />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">심화교양</h2>
            <Link href="/courses?main=심화교양" className="text-zinc-400 hover:text-zinc-900 transition-colors p-1 bg-zinc-100 hover:bg-zinc-200 rounded-full">
              <Plus size={20} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {MOCK_COURSES["심화교양"]?.map((course: any, idx: number) => (
              <CourseCard key={idx} course={course} />
            ))}
          </div>
        </section>
      </div>

    </div>
  );
}
