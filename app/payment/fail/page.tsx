"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [showToast, setShowToast] = useState(false);

  const code = searchParams.get("code") || "UNKNOWN_ERROR";
  const message = searchParams.get("message") || "알 수 없는 에러가 발생했습니다.";
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    // Show the slide-down toast notification
    setShowToast(true);

    // After 3 seconds, hide the toast and redirect back to the cart
    const timer = setTimeout(() => {
      setShowToast(false);
      router.push("/cart");
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 relative">
      {/* Slide-Down Red Toast Notification */}
      <div 
        className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl shadow-xl transition-all duration-500 ease-out transform ${
          showToast ? "translate-y-0 opacity-100" : "-translate-y-24 opacity-0"
        }`}
        style={{ width: "90%", maxWidth: "480px" }}
      >
        <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
        <div className="text-left">
          <p className="text-sm font-bold text-red-800">결제에 실패했습니다</p>
          <p className="text-xs text-red-600 mt-0.5 line-clamp-2">{message}</p>
        </div>
      </div>

      {/* Main Spinner and Message */}
      <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-[2.5rem] shadow-sm p-10 max-w-sm w-full flex flex-col items-center">
        <Loader2 className="w-10 h-10 text-zinc-700 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-zinc-900 mb-1.5">장바구니 이동 중</h2>
        <p className="text-sm text-zinc-500 font-medium leading-relaxed">
          잠시 후 장바구니로 돌아갑니다...
        </p>
        {orderId && (
          <p className="text-[10px] text-zinc-400 mt-4 font-mono font-medium">
            주문번호: {orderId}
          </p>
        )}
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <div className="min-h-full p-8 text-zinc-800 animate-in fade-in duration-300">
      <div className="max-w-md mx-auto mt-10">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white/70 backdrop-blur-md border border-white/50 rounded-[2.5rem] p-10">
            <Loader2 className="w-10 h-10 text-zinc-800 animate-spin mb-4" />
            <p className="text-sm text-zinc-500 font-medium">페이지 데이터를 불러오는 중...</p>
          </div>
        }>
          <PaymentFailContent />
        </Suspense>
      </div>
    </div>
  );
}
