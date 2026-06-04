"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

export default function OrderTable({
  orders,
  totalCount,
  currentPage,
  pageSize,
  currentSearch,
}: {
  orders: any[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  currentSearch: string;
}) {
  const router = useRouter();
  const totalPages = Math.ceil(totalCount / pageSize);

  const [search, setSearch] = useState(currentSearch);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", "1");
    router.push(`/admin/orders?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("page", newPage.toString());
    router.push(`/admin/orders?${params.toString()}`);
  };

  const toggleRow = (orderId: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case "completed":
        return <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full text-xs font-semibold border border-emerald-500/20">결제완료</span>;
      case "pending":
        return <span className="bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-500/20">대기중</span>;
      case "cancelled":
        return <span className="bg-red-500/10 text-red-400 px-2.5 py-1 rounded-full text-xs font-semibold border border-red-500/20">취소됨</span>;
      default:
        return <span className="bg-zinc-500/10 text-zinc-400 px-2.5 py-1 rounded-full text-xs font-semibold border border-zinc-500/20">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#1a1a1a] p-5 rounded-2xl border border-[#2a2a2a] shadow-lg">
        <form onSubmit={handleSearch} className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <input
              type="text"
              placeholder="학생 이메일 또는 토스 주문번호 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#2a2a2a] text-white border border-[#3a3a3a] pl-10 pr-4 py-2 rounded-xl outline-none focus:border-blue-500 transition-colors text-sm"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-500" size={16} />
          </div>

          <button
            type="submit"
            className="bg-zinc-100 text-zinc-900 px-4 py-2 rounded-xl font-medium hover:bg-white transition-colors text-sm"
          >
            검색
          </button>
        </form>

        <a
          href="https://app.tosspayments.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-[#0064FF]/10 text-[#0064FF] border border-[#0064FF]/30 hover:bg-[#0064FF]/20 px-4 py-2 rounded-xl font-medium transition-colors whitespace-nowrap text-sm"
        >
          <ExternalLink size={16} /> 토스 상점 관리자
        </a>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="text-xs text-zinc-500 uppercase bg-[#212121] border-b border-[#2a2a2a]">
              <tr>
                <th className="px-6 py-4 font-medium"></th>
                <th className="px-6 py-4 font-medium">주문 일시</th>
                <th className="px-6 py-4 font-medium">학생 이메일</th>
                <th className="px-6 py-4 font-medium">주문번호(Toss)</th>
                <th className="px-6 py-4 font-medium text-center">신청 학점</th>
                <th className="px-6 py-4 font-medium text-right">결제 금액</th>
                <th className="px-6 py-4 font-medium text-center">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a2a]">
              {orders.map((order) => {
                const isExpanded = expandedRows[order.id];
                return (
                  <React.Fragment key={order.id}>
                    {/* Main Row */}
                    <tr 
                      onClick={() => toggleRow(order.id)}
                      className="hover:bg-[#212121] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-4 text-center text-zinc-500">
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-white">{new Date(order.ordered_at).toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-zinc-300">{order.userEmail}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-zinc-400 text-xs font-mono">{order.toss_order_id || "-"}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-zinc-300">
                        {order.total_credits}학점
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-white font-bold">
                        {Number(order.total_price).toLocaleString()}원
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {formatStatus(order.status)}
                      </td>
                    </tr>

                    {/* Accordion Detail Row */}
                    {isExpanded && (
                      <tr className="bg-[#121212]">
                        <td colSpan={7} className="p-0 border-t-0">
                          <div className="p-6 border-l-4 border-blue-500 bg-[#161616]">
                            <h4 className="text-sm font-semibold text-white mb-4">상세 수강 내역</h4>
                            {order.order_items && order.order_items.length > 0 ? (
                              <div className="overflow-hidden rounded-xl border border-[#2a2a2a]">
                                <table className="w-full text-left text-sm">
                                  <thead className="bg-[#212121] text-xs text-zinc-500 uppercase">
                                    <tr>
                                      <th className="px-4 py-3 font-medium">교과목명</th>
                                      <th className="px-4 py-3 font-medium">담당교수</th>
                                      <th className="px-4 py-3 font-medium text-center">학점</th>
                                      <th className="px-4 py-3 font-medium text-right">가격</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[#2a2a2a] bg-[#1a1a1a]">
                                    {order.order_items.map((item: any) => (
                                      <tr key={item.id} className="hover:bg-[#212121]">
                                        <td className="px-4 py-3 text-white font-medium">{item.course_name}</td>
                                        <td className="px-4 py-3 text-zinc-400">{item.professor || "-"}</td>
                                        <td className="px-4 py-3 text-center text-zinc-400">{item.credits}</td>
                                        <td className="px-4 py-3 text-right text-zinc-300">{Number(item.price).toLocaleString()}원</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p className="text-zinc-500 text-sm">상세 내역이 존재하지 않습니다.</p>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {orders.length === 0 && (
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
    </div>
  );
}
