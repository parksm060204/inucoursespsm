"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Receipt, Home } from "lucide-react";

const ADMIN_MENU = [
  { name: "대시보드 홈", path: "/admin", icon: LayoutDashboard },
  { name: "교과목 관리", path: "/admin/courses", icon: BookOpen },
  { name: "결제/수강 내역", path: "/admin/orders", icon: Receipt },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-[#1a1a1a] h-screen p-4 flex flex-col border-r border-[#2a2a2a] shadow-xl shrink-0">
      <div className="flex items-center px-4 pb-6 pt-4 border-b border-[#2a2a2a] mb-6">
        <span className="font-bold text-white tracking-wide text-lg">INU 관리자</span>
      </div>

      <nav className="flex-1 space-y-2">
        {ADMIN_MENU.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "bg-blue-600/10 text-blue-500 font-medium"
                  : "text-zinc-400 hover:bg-[#2a2a2a] hover:text-white"
              }`}
            >
              <Icon size={18} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-[#2a2a2a]">
        <Link
          href="/"
          className="flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-zinc-400 hover:bg-[#2a2a2a] hover:text-white"
        >
          <Home size={18} />
          <span>메인 화면으로 이동</span>
        </Link>
      </div>
    </div>
  );
}
