"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardList, Calendar, User, Award, X, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MOCK_COURSES } from "@/constants/mockCourses";

interface OrdersClientProps {
  initialOrders: any[];
}

export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const supabase = createClient();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            결제완료
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
            결제 대기 중
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
            <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
            신청 취소
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-50 text-zinc-700 border border-zinc-200">
            {status}
          </span>
        );
    }
  };

  // Fetch full details of course when clicked
  const handleCourseClick = async (courseId: number, itemSnapshot: any) => {
    setIsModalLoading(true);
    // Show snapshot immediately as placeholder
    setSelectedCourse({
      '교과목명': itemSnapshot.course_name,
      '담당교수': itemSnapshot.professor,
      '학점': itemSnapshot.credits,
      '수강가격': itemSnapshot.price,
      isLoading: true
    });

    try {
      // 1. Try to fetch from courses table in Supabase
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('순번', courseId)
        .maybeSingle();

      if (!error && data) {
        setSelectedCourse(data);
      } else {
        // 2. Fallback to MOCK_COURSES
        const allMockCourses = Object.values(MOCK_COURSES).flat();
        const mockCourse = allMockCourses.find((c: any) => (c.id || c['순번']) === courseId);
        if (mockCourse) {
          setSelectedCourse(mockCourse);
        } else {
          // Keep snapshot if not found
          setSelectedCourse({
            '교과목명': itemSnapshot.course_name,
            '담당교수': itemSnapshot.professor || '미정',
            '학점': itemSnapshot.credits,
            '수강가격': itemSnapshot.price,
            '학수번호': '-',
            '이수구분': '-',
            '이수영역': '-',
            '강의실': '-',
            '시간표(교시)': '-',
            '정원': '-',
            '성적평가': '-'
          });
        }
      }
    } catch (err) {
      console.error("Error loading course details:", err);
    } finally {
      setIsModalLoading(false);
    }
  };

  // Perform 수강 취소
  const handleCancelOrder = async () => {
    if (!cancelTargetId) return;

    setIsCancelling(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', cancelTargetId);

      if (error) {
        console.error("Error cancelling order:", error.message);
        alert("주문 취소 처리 중 오류가 발생했습니다. RLS 권한을 확인해주세요.");
      } else {
        // Update local state
        setOrders(prev => prev.map(o => o.id === cancelTargetId ? { ...o, status: 'cancelled' } : o));
      }
    } catch (err) {
      console.error("Failed to cancel order:", err);
      alert("주문 취소 처리 중 오류가 발생했습니다.");
    } finally {
      setIsCancelling(false);
      setCancelTargetId(null);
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
    { key: '교과목명(영문)', label: '교과목명(영문)' },
    { key: '강의실', label: '강의실' },
    { key: '시간표(교시)', label: '시간표(교시)' },
    { key: '시간표(시간)', label: '시간표(시간)' },
    { key: '교시유형', label: '교시유형' },
    { key: '단가', label: '단가', isPrice: true },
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
    <div className="max-w-4xl mx-auto">
      {orders.length === 0 ? (
        <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-[2rem] shadow-sm p-16 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
            <ClipboardList size={40} className="text-zinc-400" />
          </div>
          <h3 className="text-xl font-bold text-zinc-900 mb-2">아직 수강 신청 내역이 없습니다.</h3>
          <p className="text-zinc-500 mb-8 font-medium">수강하고 싶은 과목을 장바구니에 담아 수강신청을 완료해보세요.</p>
          <Link href="/" className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-black transition-colors">
            교과목 둘러보기
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => {
            const isCancelled = order.status === 'cancelled';
            return (
              <div 
                key={order.id}
                className={`bg-white/70 backdrop-blur-md border border-white/50 rounded-[2rem] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden relative ${
                  isCancelled ? "opacity-65" : ""
                }`}
              >
                {/* Cancel overlay or visual cues */}
                {isCancelled && (
                  <div className="absolute inset-0 bg-zinc-100/10 pointer-events-none z-0"></div>
                )}

                {/* Order Summary Header */}
                <div className="p-6 sm:p-8 bg-zinc-50/50 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-zinc-400">주문 번호: {order.id.slice(0, 8).toUpperCase()}</span>
                      {getStatusBadge(order.status)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium">
                      <Calendar size={16} />
                      <span>{formatDate(order.ordered_at)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 pt-2 sm:pt-0">
                    <div className="text-right">
                      <p className="text-xs text-zinc-400 font-semibold mb-0.5">총 신청학점</p>
                      <p className={`text-base font-bold text-zinc-900 ${isCancelled ? "line-through text-zinc-400" : ""}`}>
                        {order.total_credits}학점
                      </p>
                    </div>
                    <div className="w-px h-8 bg-zinc-200"></div>
                    <div className="text-right">
                      <p className="text-xs text-zinc-400 font-semibold mb-0.5">총 결제금액</p>
                      <p className={`text-lg font-bold text-zinc-900 ${isCancelled ? "line-through text-zinc-400" : ""}`}>
                        {(Number(order.total_price) || 0).toLocaleString()}원
                      </p>
                    </div>
                    
                    {/* 수강 취소 button */}
                    {!isCancelled && (
                      <button
                        onClick={() => setCancelTargetId(order.id)}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors ml-2"
                      >
                        수강 취소
                      </button>
                    )}
                  </div>
                </div>

                {/* Order Items List */}
                <div className="divide-y divide-zinc-100 relative z-10">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/30 transition-colors">
                      <div className="space-y-2">
                        <button
                          onClick={() => handleCourseClick(Number(item.course_id), item)}
                          className={`font-bold text-left text-zinc-900 text-lg leading-tight hover:text-zinc-600 hover:underline transition-all ${
                            isCancelled ? "line-through text-zinc-400" : ""
                          }`}
                        >
                          {item.course_name}
                        </button>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500 font-medium">
                          <span className="flex items-center gap-1.5">
                            <User size={14} className="text-zinc-400" />
                            {item.professor || '담당교수 미정'}
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-300"></span>
                          <span className="flex items-center gap-1.5">
                            <Award size={14} className="text-zinc-400" />
                            {item.credits}학점
                          </span>
                        </div>
                      </div>
                      <div className={`text-right font-bold text-zinc-900 text-base ${isCancelled ? "line-through text-zinc-400" : ""}`}>
                        {(Number(item.price) || 0).toLocaleString()}원
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Cancellation */}
      {cancelTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setCancelTargetId(null)}></div>
          <div className="relative bg-white border border-zinc-200 rounded-3xl shadow-2xl w-full max-w-sm p-6 overflow-hidden flex flex-col items-center text-center animate-in zoom-in-95 duration-200 z-[60]">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
              <AlertCircle size={24} />
            </div>
            <h3 className="text-xl font-bold text-zinc-900 mb-2">수강 신청 취소</h3>
            <p className="text-sm text-zinc-500 mb-6 font-medium leading-relaxed">
              정말 수강 신청을 취소하시겠습니까?<br />
              취소 후에는 복구가 불가능할 수 있습니다.
            </p>
            <div className="flex w-full gap-3">
              <button
                onClick={() => setCancelTargetId(null)}
                disabled={isCancelling}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-semibold transition-colors text-sm"
              >
                이전으로
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition-colors text-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isCancelling ? "처리 중..." : "취소하기"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedCourse(null)}></div>
          
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-5 border-b border-zinc-100">
              <div>
                <h2 className="text-xl font-bold text-zinc-900">{selectedCourse['교과목명']}</h2>
                <p className="text-sm text-zinc-500">{selectedCourse['학수번호'] || '학수번호 없음'}</p>
              </div>
              <button 
                onClick={() => setSelectedCourse(null)}
                className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              {selectedCourse.isLoading ? (
                <div className="flex flex-col items-center justify-center py-10 space-y-3">
                  <div className="w-8 h-8 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-zinc-500 font-semibold">교과목 상세 정보를 불러오는 중입니다...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div className="flex flex-col border-b border-zinc-50 pb-2">
                    <span className="text-xs font-semibold text-zinc-500 mb-1">교과목명</span>
                    <span className="text-sm font-medium text-zinc-900">{selectedCourse['교과목명']}</span>
                  </div>
                  <div className="flex flex-col border-b border-zinc-50 pb-2">
                    <span className="text-xs font-semibold text-zinc-500 mb-1">담당교수</span>
                    <span className="text-sm font-medium text-zinc-900">{selectedCourse['담당교수'] || '-'}</span>
                  </div>
                  <div className="flex flex-col border-b border-zinc-50 pb-2">
                    <span className="text-xs font-semibold text-zinc-500 mb-1">학점</span>
                    <span className="text-sm font-medium text-zinc-900">{selectedCourse['학점']}학점</span>
                  </div>
                  <div className="flex flex-col border-b border-zinc-50 pb-2">
                    <span className="text-xs font-semibold text-zinc-500 mb-1">수강가격</span>
                    <span className="text-sm font-medium text-zinc-900">{formatPrice(selectedCourse['수강가격'])}</span>
                  </div>

                  {modalFields.map((field, idx) => {
                    const value = selectedCourse[field.key];
                    if (value === undefined) return null;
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
              )}
            </div>
            
            <div className="p-5 bg-zinc-50 border-t border-zinc-100 flex justify-end">
              <button 
                onClick={() => setSelectedCourse(null)}
                className="px-5 py-2.5 bg-zinc-950 hover:bg-black text-white rounded-lg text-sm font-medium transition-colors"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
