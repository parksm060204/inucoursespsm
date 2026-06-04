"use client";

import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [main, setMain] = useState(searchParams?.get("main") || "");
  const [sub, setSub] = useState(searchParams?.get("sub") || "");
  const [searchType, setSearchType] = useState(searchParams?.get("type") || "course"); // 'course' or 'professor'
  const [query, setQuery] = useState(searchParams?.get("q") || "");

  useEffect(() => {
    setMain(searchParams?.get("main") || "");
    setSub(searchParams?.get("sub") || "");
    setSearchType(searchParams?.get("type") || "course");
    setQuery(searchParams?.get("q") || "");
  }, [searchParams]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (main) params.set("main", main);
    if (sub) params.set("sub", sub);
    if (query) {
      params.set("q", query);
      params.set("type", searchType);
    }
    
    router.push(`/courses?${params.toString()}`);
  };

  return (
    <div className="bg-white/60 backdrop-blur-md p-6 rounded-2xl border border-white/50 shadow-sm mb-10 flex gap-4 items-end flex-wrap">
      <div className="flex-1 min-w-[120px]">
        <label className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">이수구분</label>
        <select 
          value={main} 
          onChange={e => setMain(e.target.value)} 
          className="w-full bg-white/50 border border-white/50 text-zinc-800 text-sm rounded-xl focus:ring-black focus:border-black block p-3 outline-none backdrop-blur-sm transition-colors hover:bg-white/70"
        >
          <option value="">전체</option>
          <option value="기초교양">기초교양</option>
          <option value="핵심교양">핵심교양</option>
          <option value="심화교양">심화교양</option>
        </select>
      </div>
      <div className="flex-1 min-w-[120px]">
        <label className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">이수영역</label>
        <select 
          value={sub} 
          onChange={e => setSub(e.target.value)} 
          className="w-full bg-white/50 border border-white/50 text-zinc-800 text-sm rounded-xl focus:ring-black focus:border-black block p-3 outline-none backdrop-blur-sm transition-colors hover:bg-white/70"
        >
          <option value="">전체</option>
          <option value="학문의기초">학문의기초</option>
          <option value="인문">인문</option>
          <option value="사회">사회</option>
          <option value="과학기술">과학기술</option>
          <option value="예술체육">예술체육</option>
          <option value="외국어">외국어</option>
        </select>
      </div>
      <div className="w-[130px]">
        <label className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">검색 대상</label>
        <select 
          value={searchType} 
          onChange={e => setSearchType(e.target.value)} 
          className="w-full bg-white/50 border border-white/50 text-zinc-800 text-sm rounded-xl focus:ring-black focus:border-black block p-3 outline-none backdrop-blur-sm transition-colors hover:bg-white/70"
        >
          <option value="course">교과목명</option>
          <option value="professor">담당교수</option>
        </select>
      </div>
      <div className="flex-[2] min-w-[200px]">
        <label className="block text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wide">검색어</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search size={18} className="text-zinc-400" />
          </div>
          <input 
            type="text" 
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            className="bg-white/50 border border-white/50 text-zinc-900 text-sm rounded-xl focus:ring-black focus:border-black block w-full pl-10 p-3 outline-none transition-colors hover:bg-white/70 backdrop-blur-sm" 
            placeholder={searchType === 'course' ? "교과목명을 입력하세요..." : "교수명을 입력하세요..."} 
          />
        </div>
      </div>
      <button 
        onClick={handleSearch} 
        className="bg-zinc-900/90 text-white hover:bg-black backdrop-blur-md font-medium rounded-xl text-sm px-8 py-3 transition-colors h-[46px] shadow-sm hover:shadow-md"
      >
        검색
      </button>
    </div>
  );
}
