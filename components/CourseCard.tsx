"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";

export default function CourseCard({ course }: { course: any }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();
  const { user, setShowLoginModal } = useAuth();
  const { addToCart, removeFromCart, isInCart, loading: cartLoading } = useCart();

  const courseId = course.id || course['순번'];
  const inCart = isInCart(courseId);

  const handleCartAction = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    if (inCart) {
      removeFromCart(courseId);
    } else {
      addToCart(course);
    }
  };

  const formatPrice = (price: any) => {
    if (!price && price !== 0) return "무료";
    return Number(price).toLocaleString() + "원";
  };

  const modalFields = [
    { key: '이수구분', label: '이수구분' },
    { key: '이수영역', label: '이수영역' },
    { key: '학수번호', label: '학수번호' },
    { key: '교과목명', label: '교과목명' },
    { key: '교과목명(영문)', label: '교과목명(영문)' },
    { key: '담당교수', label: '담당교수' },
    { key: '강의실', label: '강의실' },
    { key: '시간표(교시)', label: '시간표(교시)' },
    { key: '시간표(시간)', label: '시간표(시간)' },
    { key: '교시유형', label: '교시유형' },
    { key: '수강가격', label: '수강가격', isPrice: true },
    { key: '단가', label: '단가', isPrice: true },
    { key: '학점', label: '학점' },
    { key: '시수', label: '시수' },
    { key: '이론', label: '이론' },
    { key: '실습', label: '실습' },
    { key: '정원', label: '정원' },
    { key: '수업구분', label: '수업구분' },
    { key: '수업유형', label: '수업유형' },
    { key: '성적평가', label: '성적평가' },
    { key: '원어강의', label: '원어강의' },
  ];

  return (
    <>
      <div className="bg-white/60 backdrop-blur-md border border-white/50 rounded-2xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">
        <div className="p-5 flex-1 relative z-10">
          <div className="flex justify-between items-start mb-2">
            <span className="text-zinc-500 text-sm font-medium">{course['이수영역']}</span>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="text-xs border border-zinc-200/50 bg-white/50 hover:bg-white text-zinc-600 px-3 py-1 rounded-md font-medium transition-colors backdrop-blur-sm"
            >
              자세히
            </button>
          </div>
          
          <h3 className="text-2xl font-bold text-zinc-900 mb-2 line-clamp-2 leading-snug h-[60px]" title={course['교과목명']}>
            {course['교과목명']}
          </h3>
          
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200/50 bg-white/60 text-xs font-semibold text-zinc-700 mb-6 backdrop-blur-sm">
            <div className="w-2 h-2 rounded-full bg-amber-400"></div>
            {course['학점']}학점
          </div>
          
          <div className="space-y-3 pt-4 border-t border-zinc-200/50">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">담당교수</span>
              <span className="font-semibold text-zinc-900">{course['담당교수'] || '미정'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">시간표</span>
              <span className="font-semibold text-zinc-900 truncate max-w-[120px]" title={course['시간표(교시)']}>{course['시간표(교시)'] || '미정'}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">정원</span>
              <span className="font-semibold text-zinc-900">{course['정원']}명</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-500">성적평가</span>
              <span className="font-semibold text-zinc-900">{course['성적평가']}</span>
            </div>
            
            {/* 수강가격 */}
            <div className="flex justify-between items-center pt-3 border-t border-zinc-200/50">
              <span className="text-zinc-600 text-sm font-medium">수강가격</span>
              <span className="font-bold text-zinc-900 text-base">{formatPrice(course['수강가격'])}</span>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-transparent border-t border-zinc-200/50 relative z-10">
          <button 
            onClick={handleCartAction}
            className={`w-full backdrop-blur-md py-3 rounded-xl font-medium text-sm transition-all duration-300 shadow-md hover:shadow-lg ${
              inCart 
                ? "bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200" 
                : "bg-zinc-900/90 text-white hover:bg-black"
            }`}
          >
            {inCart ? "장바구니 빼기" : "장바구니 담기"}
          </button>
        </div>
        
        {/* Subtle gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-0"></div>
      </div>

      {/* Modal / Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => setIsModalOpen(false)}
          ></div>
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-5 border-b border-zinc-100">
              <div>
                <h2 className="text-xl font-bold text-zinc-900">{course['교과목명']}</h2>
                <p className="text-sm text-zinc-500">{course['학수번호']}</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {modalFields.map((field, idx) => {
                  const value = course[field.key];
                  const displayValue = field.isPrice 
                    ? formatPrice(value) 
                    : (value === null || value === '' ? '-' : String(value));
                    
                  return (
                    <div key={idx} className="flex flex-col border-b border-zinc-50 pb-2">
                      <span className="text-xs font-semibold text-zinc-500 mb-1">{field.label}</span>
                      <span className="text-sm font-medium text-zinc-900">{displayValue}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="p-5 bg-zinc-50 border-t border-zinc-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-200 transition-colors"
              >
                닫기
              </button>
              <button 
                onClick={handleCartAction}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  inCart
                    ? "bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200"
                    : "bg-[#1a1a1a] text-white hover:bg-black"
                }`}
              >
                {inCart ? "장바구니 빼기" : "장바구니 담기"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
