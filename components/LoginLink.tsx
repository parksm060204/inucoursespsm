"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, ClipboardList, Home, LayoutDashboard } from "lucide-react";

export default function LoginLink() {
  const { user, isAdmin, loading, signOut, setShowLoginModal } = useAuth();
  const { cartItems } = useCart();
  const pathname = usePathname();

  const handleOrderHistoryClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setShowLoginModal(true);
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setShowLoginModal(true);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-end items-center gap-3 mb-4">
        <div className="w-24 h-10 bg-zinc-100 animate-pulse rounded-2xl" />
        <div className="w-24 h-10 bg-zinc-100 animate-pulse rounded-2xl" />
        <div className="w-20 h-10 bg-zinc-100 animate-pulse rounded-2xl" />
      </div>
    );
  }

  const linkClass = (isActive: boolean) => 
    isActive
      ? "flex items-center justify-center p-2.5 px-4 rounded-2xl bg-zinc-900 text-white border border-zinc-900 shadow-sm transition-all duration-200 font-semibold text-sm"
      : "flex items-center justify-center p-2.5 px-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-zinc-200 hover:border-zinc-300 hover:bg-white shadow-sm hover:shadow transition-all duration-200 font-semibold text-sm text-zinc-700 hover:text-zinc-900";

  return (
    <div className="flex justify-end items-center gap-3 mb-4">

      <Link
        href="/orders"
        onClick={handleOrderHistoryClick}
        className={linkClass(pathname === "/orders")}
      >
        <ClipboardList size={18} className="mr-2" />
        주문내역
      </Link>

      <Link
        href="/cart"
        onClick={handleCartClick}
        className={linkClass(pathname === "/cart")}
      >
        <ShoppingCart size={18} className="mr-2" />
        장바구니
        {cartItems.length > 0 && (
          <span className={`ml-1.5 px-2 py-0.5 text-xs font-bold rounded-full ${
            pathname === "/cart" ? "bg-white text-zinc-900" : "bg-zinc-950 text-white"
          }`}>
            {cartItems.length}
          </span>
        )}
      </Link>
      
      {user ? (
        <div className="relative group z-50">
          <button className="flex items-center gap-3 p-2 pr-4 rounded-full bg-white/60 backdrop-blur-sm border border-zinc-200 hover:border-zinc-300 hover:bg-white shadow-sm hover:shadow transition-all duration-200">
            {user.user_metadata?.avatar_url || user.user_metadata?.picture ? (
              <img
                src={user.user_metadata.avatar_url || user.user_metadata.picture}
                alt={user.user_metadata?.full_name || "Profile"}
                className="w-9 h-9 rounded-full object-cover bg-zinc-100"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-zinc-800 text-white flex items-center justify-center font-bold text-sm">
                {(user.user_metadata?.full_name || user.email || "?")[0].toUpperCase()}
              </div>
            )}
            <span className="text-sm font-semibold text-zinc-700 truncate max-w-[120px]">
              {user.user_metadata?.full_name || user.user_metadata?.name || "사용자"}
            </span>
          </button>

          {/* Popover Dropdown shown on hover */}
          <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-zinc-200/80 rounded-2xl shadow-lg py-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
            <div className="px-5 py-3 border-b border-zinc-100">
              <p className="text-sm font-bold text-zinc-900 truncate mb-1">
                {user.user_metadata?.full_name || user.user_metadata?.name || "사용자"}
              </p>
              <p className="text-xs text-zinc-500 truncate">{user.email}</p>
            </div>
            <div className="p-2 space-y-1">
              {isAdmin && (
                <>
                  <Link
                    href="/admin"
                    className="w-full text-left px-4 py-2 rounded-xl text-sm text-blue-600 hover:bg-blue-50 transition-colors font-semibold flex items-center gap-2"
                  >
                    <LayoutDashboard size={16} className="text-blue-500" />
                    관리자 대시보드
                  </Link>
                  <div className="h-px bg-zinc-100 my-1"></div>
                </>
              )}
              <Link
                href="/cart"
                onClick={handleCartClick}
                className="w-full text-left px-4 py-2 rounded-xl text-sm text-zinc-700 hover:bg-zinc-50 transition-colors font-semibold flex items-center gap-2"
              >
                <ShoppingCart size={16} className="text-zinc-400" />
                마이 장바구니
              </Link>
              <Link
                href="/orders"
                onClick={handleOrderHistoryClick}
                className="w-full text-left px-4 py-2 rounded-xl text-sm text-zinc-700 hover:bg-zinc-50 transition-colors font-semibold flex items-center gap-2"
              >
                <ClipboardList size={16} className="text-zinc-400" />
                주문 내역
              </Link>
              <div className="h-px bg-zinc-100 my-1"></div>
              <button
                onClick={signOut}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors font-semibold flex items-center gap-2"
              >
                로그아웃 (Sign Out)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowLoginModal(true)}
          className="font-semibold text-sm text-zinc-700 hover:text-zinc-900 transition-colors bg-white px-6 py-2.5 rounded-2xl border border-zinc-200 shadow-sm hover:shadow"
        >
          로그인
        </button>
      )}
    </div>
  );
}
