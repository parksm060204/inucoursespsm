"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { cartItems, clearCart } = useCart();
  const supabase = createClient();

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const hasCalledConfirm = useRef(false);

  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");

  useEffect(() => {
    // Only proceed if user and all parameters are loaded
    if (!user || !paymentKey || !orderId || !amount) {
      if (!paymentKey || !orderId || !amount) {
        setStatus("error");
        setErrorMessage("잘못된 결제 정보 요청입니다.");
      }
      return;
    }

    if (hasCalledConfirm.current) return;
    hasCalledConfirm.current = true;

    const confirmAndRegisterOrder = async () => {
      try {
        // 1. Request Toss Payments API confirm via our backend
        const confirmRes = await fetch("/api/payment/confirm", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
          }),
        });

        if (!confirmRes.ok) {
          const errData = await confirmRes.json().catch(() => ({}));
          throw new Error(errData.message || "결제 승인 API 호출 실패");
        }

        // 2. Compute total credits from CartContext
        const totalCredits = cartItems.reduce(
          (acc, item) => acc + (Number(item["학점"]) || 0),
          0
        );

        // 3. Create order master record in public.orders
        const { data: orderData, error: orderError } = await supabase
          .from("orders")
          .insert({
            user_id: user.id,
            total_credits: totalCredits,
            total_price: Number(amount),
            status: "completed",
            toss_payment_key: paymentKey,
            toss_order_id: orderId,
          })
          .select()
          .single();

        if (orderError || !orderData) {
          console.error("Supabase order insert error:", orderError?.message || orderError, "Code:", orderError?.code);
          throw new Error(`주문 데이터 저장에 실패했습니다. (사유: ${orderError?.message || "알 수 없음"})`);
        }

        // 4. Create order items snapshots in public.order_items
        const orderItems = cartItems.map((item) => ({
          order_id: orderData.id,
          course_id: Number(item.id || item["순번"]),
          course_name: item["교과목명"],
          professor: item["담당교수"] || null,
          credits: Number(item["학점"]) || 0,
          price: Number(item["수강가격"]) || 0,
        }));

        const { error: itemsError } = await supabase
          .from("order_items")
          .insert(orderItems);

        if (itemsError) {
          console.error("Supabase order_items insert error:", itemsError);
          throw new Error("주문 세부 정보 저장에 실패했습니다.");
        }

        // 5. Delete user's cart in Database
        const { error: cartDeleteError } = await supabase
          .from("cart")
          .delete()
          .eq("user_id", user.id);

        if (cartDeleteError) {
          console.error("Cart clear error:", cartDeleteError.message);
        }

        // 6. Clear local CartContext state
        clearCart();

        // 7. Show success feedback and trigger redirect
        setStatus("success");
        
        setTimeout(() => {
          router.push("/orders");
        }, 1500);

      } catch (err: any) {
        console.error("Order processing failed:", err);
        setStatus("error");
        setErrorMessage(err.message || "주문 처리 중 오류 발생");
      }
    };

    confirmAndRegisterOrder();
  }, [user, paymentKey, orderId, amount]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <Loader2 className="w-12 h-12 text-zinc-800 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-zinc-900 mb-1">결제를 처리하고 있습니다...</h2>
        <p className="text-sm text-zinc-500 font-medium">잠시만 기다려 주시기 바랍니다.</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4 border border-red-200">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900 mb-2">결제 승인 실패</h2>
        <p className="text-sm text-zinc-600 font-semibold mb-6 max-w-sm">
          결제 처리에 실패했습니다. 기초교육원으로 문의해주세요.
        </p>
        {errorMessage && (
          <p className="text-xs text-zinc-400 font-mono mb-6 bg-zinc-100 p-2.5 rounded-lg max-w-md break-all">
            사유: {errorMessage}
          </p>
        )}
        <button
          onClick={() => router.push("/cart")}
          className="px-6 py-3 bg-zinc-900 text-white hover:bg-black rounded-xl font-semibold transition-colors text-sm shadow-md"
        >
          장바구니로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-in fade-in duration-300">
      <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-4 border border-emerald-200">
        <CheckCircle2 className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-zinc-900 mb-1">수강 신청 완료!</h2>
      <p className="text-sm text-zinc-500 font-medium mb-6">성공적으로 결제가 승인되었습니다.</p>
      <p className="text-xs text-zinc-400 font-medium animate-pulse">잠시 후 수강신청 내역 페이지로 이동합니다...</p>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-full p-8 text-zinc-800 animate-in fade-in duration-300">
      <div className="max-w-md mx-auto bg-white/70 backdrop-blur-md border border-white/50 rounded-[2.5rem] shadow-sm p-8 mt-10">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="w-10 h-10 text-zinc-800 animate-spin mb-4" />
            <p className="text-sm text-zinc-500 font-medium">페이지 데이터를 불러오는 중...</p>
          </div>
        }>
          <PaymentSuccessContent />
        </Suspense>
      </div>
    </div>
  );
}
