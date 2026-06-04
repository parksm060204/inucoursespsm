"use client";

import { useState } from "react";
import { MENU_DATA } from "@/constants/menu";
import { ChevronDown, ChevronRight, X, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Sidebar() {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    "기초교양": true,
    "심화교양": true,
    "핵심교양": true,
  });
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const router = useRouter();

  const toggleSection = (main: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [main]: !prev[main],
    }));
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 추후 실제 비밀번호 검증 로직으로 대체 가능
    if (adminPassword === "admin1234") {
      document.cookie = "admin_access=true; path=/";
      router.push("/admin");
    } else {
      alert("비밀번호가 일치하지 않습니다.");
    }
    setShowAdminModal(false);
    setAdminPassword("");
  };

  return (
    <div className="w-60 bg-[#1a1a1a] text-zinc-300 h-screen p-4 flex flex-col font-sans rounded-r-3xl border-r border-[#2a2a2a] shadow-xl shrink-0">
      <div className="flex items-center gap-3 px-3 pb-6 pt-2 border-b border-[#2a2a2a] mb-4">
        <Link 
          href="/" 
          className="p-1.5 bg-[#2a2a2a] text-zinc-400 hover:text-white rounded-lg hover:bg-[#3a3a3a] transition-colors"
          title="홈으로 이동"
        >
          <Home size={18} />
        </Link>
        <span className="font-semibold text-white tracking-wide">INU 기초교육원</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
        {MENU_DATA.map((group) => (
          <div key={group.main} className="border-b border-[#2a2a2a] last:border-0 pb-3 mb-3">
            <button
              onClick={() => toggleSection(group.main)}
              className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#2a2a2a] rounded-xl transition-all duration-200"
            >
              <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{group.main}</span>
              {openSections[group.main] ? (
                <ChevronDown size={14} className="text-zinc-600" />
              ) : (
                <ChevronRight size={14} className="text-zinc-600" />
              )}
            </button>
            
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openSections[group.main] ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="space-y-1 pl-1">
                {group.subs.map((sub) => (
                  <Link
                    key={sub}
                    href={`/courses?main=${encodeURIComponent(group.main)}&sub=${encodeURIComponent(sub)}`}
                    className="w-full flex items-center px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-[#2a2a2a] rounded-xl transition-all duration-200"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-4 flex justify-center">
        <button
          onClick={() => setShowAdminModal(true)}
          className="text-[10px] text-zinc-500/30 hover:text-zinc-500/80 transition-colors duration-200"
        >
          관리자
        </button>
      </div>

      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] p-6 rounded-2xl w-80 shadow-2xl border border-[#2a2a2a] relative">
            <button 
              onClick={() => setShowAdminModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white"
            >
              <X size={16} />
            </button>
            <h3 className="text-white font-medium mb-4 text-sm">관리자 접근</h3>
            <form onSubmit={handleAdminSubmit}>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="비밀번호를 입력하세요"
                className="w-full bg-[#2a2a2a] text-white px-3 py-2 rounded-xl text-sm outline-none border border-transparent focus:border-zinc-500 mb-4 transition-all"
                autoFocus
              />
              <button
                type="submit"
                className="w-full bg-white text-black py-2 rounded-xl text-sm font-medium hover:bg-zinc-200 transition-colors"
              >
                확인
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
