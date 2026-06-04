"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertCourse, deleteCourse } from "./actions";
import { Plus, Edit2, Trash2, Search, X, ChevronLeft, ChevronRight } from "lucide-react";

const modalFields = [
  { key: "이수구분", label: "이수구분", type: "text" },
  { key: "이수영역", label: "이수영역", type: "text" },
  { key: "학수번호", label: "학수번호", type: "text" },
  { key: "교과목명", label: "교과목명", type: "text" },
  { key: "교과목명(영문)", label: "교과목명(영문)", type: "text" },
  { key: "담당교수", label: "담당교수", type: "text" },
  { key: "강의실", label: "강의실", type: "text" },
  { key: "시간표(교시)", label: "시간표(교시)", type: "text" },
  { key: "시간표(시간)", label: "시간표(시간)", type: "text" },
  { key: "교시유형", label: "교시유형", type: "text" },
  { key: "수강가격", label: "수강가격", type: "number" },
  { key: "단가", label: "단가", type: "number" },
  { key: "학점", label: "학점", type: "number" },
  { key: "시수", label: "시수", type: "number" },
  { key: "이론", label: "이론", type: "number" },
  { key: "실습", label: "실습", type: "number" },
  { key: "정원", label: "정원", type: "number" },
  { key: "수업구분", label: "수업구분", type: "text" },
  { key: "수업유형", label: "수업유형", type: "text" },
  { key: "성적평가", label: "성적평가", type: "text" },
  { key: "원어강의", label: "원어강의", type: "text" },
];

export default function CourseTable({
  courses,
  totalCount,
  currentPage,
  pageSize,
  currentSearch,
  currentCategory,
}: {
  courses: any[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  currentSearch: string;
  currentCategory: string;
}) {
  const router = useRouter();
  const totalPages = Math.ceil(totalCount / pageSize);

  const [search, setSearch] = useState(currentSearch);
  const [category, setCategory] = useState(currentCategory);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    params.set("page", "1");
    router.push(`/admin/courses?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    params.set("page", newPage.toString());
    router.push(`/admin/courses?${params.toString()}`);
  };

  const openModal = (course?: any) => {
    if (course) {
      setEditingCourse(course);
      setFormData(course);
    } else {
      setEditingCourse(null);
      setFormData({});
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCourse(null);
    setFormData({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await upsertCourse(formData);
      closeModal();
      alert("저장되었습니다.");
    } catch (err: any) {
      alert("오류가 발생했습니다: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (confirm("정말 삭제하시겠습니까? 관련 장바구니나 신청 내역에 영향을 줄 수 있습니다.")) {
      try {
        await deleteCourse(id);
        alert("삭제되었습니다.");
      } catch (err: any) {
        alert("오류가 발생했습니다: " + err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#1a1a1a] p-5 rounded-2xl border border-[#2a2a2a] shadow-lg">
        <form onSubmit={handleSearch} className="flex gap-3 w-full md:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-[#2a2a2a] text-white border border-[#3a3a3a] px-4 py-2 rounded-xl outline-none focus:border-blue-500 transition-colors"
          >
            <option value="">이수구분 전체</option>
            <option value="기초교양">기초교양</option>
            <option value="핵심교양">핵심교양</option>
            <option value="심화교양">심화교양</option>
          </select>

          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="교과목명 또는 교수명"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#2a2a2a] text-white border border-[#3a3a3a] pl-10 pr-4 py-2 rounded-xl outline-none focus:border-blue-500 transition-colors"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={16} />
          </div>

          <button
            type="submit"
            className="bg-zinc-100 text-zinc-900 px-4 py-2 rounded-xl font-medium hover:bg-white transition-colors"
          >
            검색
          </button>
        </form>

        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors whitespace-nowrap"
        >
          <Plus size={18} /> 새 교과목 등록
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="text-xs text-zinc-500 uppercase bg-[#212121] border-b border-[#2a2a2a]">
              <tr>
                <th className="px-6 py-4 font-medium">이수구분/영역</th>
                <th className="px-6 py-4 font-medium">교과목명</th>
                <th className="px-6 py-4 font-medium">담당교수</th>
                <th className="px-6 py-4 font-medium text-center">학점</th>
                <th className="px-6 py-4 font-medium text-center">정원</th>
                <th className="px-6 py-4 font-medium text-right">수강가격</th>
                <th className="px-6 py-4 font-medium text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a2a]">
              {courses.map((course) => {
                const courseId = course.id || course["순번"];
                return (
                <tr key={courseId} className="hover:bg-[#212121] transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-white font-medium">{course["이수구분"]}</div>
                    <div className="text-xs text-zinc-500">{course["이수영역"]}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-white font-medium line-clamp-1" title={course["교과목명"]}>
                      {course["교과목명"]}
                    </div>
                    <div className="text-xs text-zinc-500">{course["학수번호"]}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-zinc-300">
                    {course["담당교수"] || "미정"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-zinc-300">
                    {course["학점"]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-zinc-300">
                    {course["정원"]}명
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-white font-medium">
                    {Number(course["수강가격"] || 0).toLocaleString()}원
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openModal(course)}
                        className="p-1.5 text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                        title="수정"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(courseId)}
                        className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        title="삭제"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )})}
              {courses.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-zinc-500">
                    검색 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 0 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 text-zinc-400 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl hover:bg-[#2a2a2a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          
          <div className="flex gap-1">
            {Array.from({ length: totalPages }).map((_, i) => {
              const pageNum = i + 1;
              // 너무 많으면 줄여서 표시하는 로직 간소화
              if (
                pageNum === 1 || 
                pageNum === totalPages || 
                (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
              ) {
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                      currentPage === pageNum
                        ? "bg-blue-600 text-white"
                        : "bg-[#1a1a1a] text-zinc-400 border border-[#2a2a2a] hover:bg-[#2a2a2a] hover:text-white"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              }
              if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                return <span key={pageNum} className="px-1 text-zinc-600">...</span>;
              }
              return null;
            })}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 text-zinc-400 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl hover:bg-[#2a2a2a] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col border border-[#2a2a2a] animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a]">
              <h2 className="text-xl font-bold text-white">
                {editingCourse ? "교과목 수정" : "새 교과목 등록"}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 text-zinc-400 hover:text-white hover:bg-[#2a2a2a] rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <form id="course-form" onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modalFields.map((field) => (
                  <div key={field.key} className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-400">{field.label}</label>
                    <input
                      type={field.type}
                      value={formData[field.key] || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [field.key]: field.type === "number" ? Number(e.target.value) : e.target.value,
                        })
                      }
                      className="bg-[#2a2a2a] text-white border border-[#3a3a3a] px-3 py-2 rounded-lg outline-none focus:border-blue-500 transition-colors w-full text-sm"
                      required={["이수구분", "교과목명", "수강가격", "학점"].includes(field.key)}
                    />
                  </div>
                ))}
              </form>
            </div>

            <div className="p-5 border-t border-[#2a2a2a] bg-[#1f1f1f] flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={closeModal}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:bg-[#2a2a2a] transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                form="course-form"
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
              >
                {isSaving ? "저장 중..." : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
