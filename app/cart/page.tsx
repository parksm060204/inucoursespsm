"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trash2, ShoppingCart, ClipboardList, CheckCircle2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { cartItems, removeFromCart, maxCredits, setMaxCredits, checkout } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [finalCredits, setFinalCredits] = useState(0);
  const [finalCoursesCount, setFinalCoursesCount] = useState(0);
  
  // Payment Info Modal states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentName, setPaymentName] = useState("");
  const [paymentEmail, setPaymentEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const handleOrderHistoryClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      router.push("/");
    }
  };
  
  const isCartEmpty = cartItems.length === 0;
  
  const totalCourses = cartItems.length;
  const totalCredits = cartItems.reduce((acc, item) => acc + (Number(item['학점']) || 0), 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + (Number(item['수강가격']) || 0), 0);

  // Trigger modal or redirect to login if not authenticated
  const handleCheckoutClick = () => {
    if (!user) {
      router.push("/");
      return;
    }
    
    // Auto-fill from localStorage (user convenience) or AuthContext
    const savedName = typeof window !== 'undefined' ? localStorage.getItem("paymentName") : "";
    const savedEmail = typeof window !== 'undefined' ? localStorage.getItem("paymentEmail") : "";
    
    const defaultName = savedName || user.user_metadata?.full_name || user.user_metadata?.name || "";
    const defaultEmail = savedEmail || user.email || "";
    
    setPaymentName(defaultName);
    setPaymentEmail(defaultEmail);
    setErrors({});
    setShowPaymentModal(true);
  };

  const submitPayment = async () => {
    const newErrors: { name?: string; email?: string } = {};
    
    if (!paymentName.trim()) {
      newErrors.name = "이름을 입력해주세요.";
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!paymentEmail.trim()) {
      newErrors.email = "이메일을 입력해주세요.";
    } else if (!emailRegex.test(paymentEmail)) {
      newErrors.email = "유효한 이메일 형식을 입력해주세요.";
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Save info to localStorage for next use
    if (typeof window !== 'undefined') {
      localStorage.setItem("paymentName", paymentName);
      localStorage.setItem("paymentEmail", paymentEmail);
    }
    
    // Validation passed, close modal and run Toss Payments checkout
    setShowPaymentModal(false);
    setIsCheckingOut(true);
    
    try {
      const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || "";
      if (!clientKey) {
        alert("결제 설정(Client Key)이 누락되었습니다.");
        setIsCheckingOut(false);
        return;
      }
      
      const { loadTossPayments } = await import("@tosspayments/tosspayments-sdk");
      const tossPayments = await loadTossPayments(clientKey);
      
      const customerKey = user?.id || "guest";
      const orderId = 'INU-' + Date.now();
      const orderName = '인천대학교 기초교육원 교양 교과목 결제';
      const successUrl = `${window.location.origin}/payment/success`;
      const failUrl = `${window.location.origin}/payment/fail`;
      
      const payment = tossPayments.payment({ customerKey });
      
      await payment.requestPayment({
        method: "CARD",
        amount: {
          currency: "KRW",
          value: totalPrice
        },
        orderId,
        orderName,
        successUrl,
        failUrl,
        customerName: paymentName,
        customerEmail: paymentEmail
      });
    } catch (err: any) {
      console.error("Toss Payments checkout failed:", err);
      alert("결제창 호출 중 오류가 발생했습니다.");
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="min-h-full p-8 text-zinc-800 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="p-3 bg-white/60 backdrop-blur-sm border border-white/50 rounded-2xl text-zinc-500 hover:text-zinc-900 hover:bg-white hover:shadow-sm transition-all"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-zinc-200">
              <ShoppingCart size={24} className="text-zinc-700" />
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">내 장바구니</h1>
          </div>
        </div>

        <Link
          href="/orders"
          onClick={handleOrderHistoryClick}
          className="flex items-center justify-center p-2.5 px-4 rounded-2xl bg-white/60 backdrop-blur-sm border border-zinc-200 hover:border-zinc-300 hover:bg-white shadow-sm hover:shadow transition-all duration-200 font-semibold text-sm text-zinc-700 hover:text-zinc-900"
        >
          <ClipboardList size={18} className="mr-2" />
          주문내역
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items List */}
        <div className="flex-1">
          <div className="bg-white/70 backdrop-blur-md border border-white/50 rounded-[2rem] shadow-sm overflow-hidden">
            {isCartEmpty ? (
              <div className="p-16 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                  <ShoppingCart size={40} className="text-zinc-400" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-2">장바구니가 비어 있습니다.</h3>
                <p className="text-zinc-500 mb-8">수강하고 싶은 과목을 장바구니에 담아보세요.</p>
                <Link href="/" className="px-6 py-3 bg-zinc-900 text-white rounded-xl font-semibold hover:bg-black transition-colors">
                  과목 찾아보기
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200/50 bg-zinc-50/50">
                      <th className="px-6 py-4 text-sm font-semibold text-zinc-500">교과목명</th>
                      <th className="px-6 py-4 text-sm font-semibold text-zinc-500">담당교수</th>
                      <th className="px-6 py-4 text-sm font-semibold text-zinc-500">시간표</th>
                      <th className="px-6 py-4 text-sm font-semibold text-zinc-500">학점</th>
                      <th className="px-6 py-4 text-sm font-semibold text-zinc-500 text-right">수강가격</th>
                      <th className="px-6 py-4 text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((item) => (
                      <tr key={item.id || item['순번']} className="border-b border-zinc-100 last:border-0 hover:bg-white/50 transition-colors">
                        <td className="px-6 py-5">
                          <span className="font-bold text-zinc-900 text-base">{item['교과목명']}</span>
                        </td>
                        <td className="px-6 py-5 text-sm text-zinc-600">{item['담당교수'] || '미정'}</td>
                        <td className="px-6 py-5 text-sm text-zinc-600">{item['시간표(교시)']}</td>
                        <td className="px-6 py-5 text-sm font-medium text-zinc-800">{item['학점']}학점</td>
                        <td className="px-6 py-5 text-base font-bold text-zinc-900 text-right">
                          {(Number(item['수강가격']) || 0).toLocaleString()}원
                        </td>
                        <td className="px-6 py-5 text-center text-zinc-400">
                          <button 
                            onClick={() => removeFromCart(item.id || item['순번'])}
                            className="p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors" 
                            aria-label="삭제"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white/80 backdrop-blur-md border border-white/50 rounded-[2rem] shadow-sm p-8 sticky top-8">
            <h2 className="text-xl font-bold text-zinc-900 mb-6">요약 정보</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-zinc-600">
                <label htmlFor="maxCredits" className="text-sm font-medium">최대 수강 학점</label>
                <select 
                  id="maxCredits"
                  value={maxCredits}
                  onChange={(e) => setMaxCredits(Number(e.target.value))}
                  className="bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-lg focus:ring-zinc-500 focus:border-zinc-500 block p-1.5 font-semibold"
                >
                  <option value={20}>20학점</option>
                  <option value={21}>21학점</option>
                  <option value={24}>24학점</option>
                </select>
              </div>
              <div className="h-px bg-zinc-200/50 w-full my-4"></div>
              
              <div className="flex justify-between items-center text-zinc-600">
                <span>담은 과목 수</span>
                <span className="font-semibold text-zinc-900">{totalCourses}개</span>
              </div>
              <div className="flex justify-between items-center text-zinc-600">
                <span>총 학점</span>
                <span className="font-semibold text-zinc-900">{totalCredits}학점</span>
              </div>
              <div className="h-px bg-zinc-200/50 w-full my-4"></div>
              <div className="flex justify-between items-end">
                <span className="font-semibold text-zinc-800">총 결제 금액</span>
                <span className="text-2xl font-bold text-zinc-900">{totalPrice.toLocaleString()}원</span>
              </div>
            </div>

            <button 
              onClick={handleCheckoutClick}
              disabled={isCartEmpty || isCheckingOut}
              className="w-full py-4 bg-[#1a1a1a] text-white rounded-xl font-semibold shadow-md hover:bg-black hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCheckingOut ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  처리 중...
                </>
              ) : (
                "수강신청 진행하기"
              )}
            </button>
            <p className="text-xs text-center text-zinc-400 mt-4">
              수강신청은 결제 완료 후 최종 확정됩니다.
            </p>
          </div>
        </div>
      </div>

      {/* Checkout Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => {
              setShowSuccessModal(false);
              router.push("/");
            }}
          ></div>
          
          <div className="relative bg-white/90 backdrop-blur-md border border-white/80 rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden flex flex-col p-8 py-10 animate-in fade-in zoom-in-95 duration-200 z-[60] items-center">
            <div className="mb-6 relative w-24 h-24">
              <Image 
                src="/Mascot.png" 
                alt="INU Mascot" 
                fill 
                sizes="96px"
                className="object-contain mix-blend-multiply"
                priority
              />
            </div>
            
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="text-emerald-500" size={32} />
            </div>

            <h3 className="text-2xl font-bold text-zinc-900 mb-2">수강신청 완료!</h3>
            <p className="text-zinc-500 mb-6 text-center text-sm leading-relaxed font-medium">
              성공적으로 수강신청이 완료되었습니다.<br />
              <span className="font-semibold text-zinc-700">총 {finalCoursesCount}개 과목 ({finalCredits}학점)</span>
            </p>

            <button 
              onClick={() => {
                setShowSuccessModal(false);
                router.push("/");
              }}
              className="w-full py-3.5 bg-zinc-900 text-white rounded-2xl font-semibold shadow-md hover:bg-black hover:shadow-lg transition-all"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* Payer Information Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => setShowPaymentModal(false)}
          ></div>
          
          {/* Modal Content */}
          <div className="relative bg-white/95 backdrop-blur-md border border-zinc-200/80 rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden flex flex-col p-8 py-8 animate-in fade-in zoom-in-95 duration-200 z-[60]">
            {/* Step Progress Bar */}
            <div className="flex items-center justify-center gap-2 mb-5 text-[11px] font-semibold text-zinc-400">
              <span className="text-zinc-500 font-bold">1. 장바구니 검토</span>
              <span>&gt;</span>
              <span className="text-zinc-950 font-bold underline decoration-2 decoration-zinc-950 underline-offset-4">2. 정보 입력</span>
              <span>&gt;</span>
              <span>3. 결제 승인</span>
            </div>

            <h3 className="text-2xl font-bold text-zinc-900 mb-4 text-center">결제자 정보 입력</h3>
            
            {/* Order Preview list */}
            <div className="mb-4 p-4 rounded-2xl bg-zinc-50/80 border border-zinc-200/50 max-h-[120px] overflow-y-auto custom-scrollbar space-y-2">
              <p className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase mb-1">신청 교과목 확인</p>
              {cartItems.map((item) => (
                <div key={item.id || item['순번']} className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-800 truncate max-w-[200px]">{item['교과목명']}</span>
                  <span className="text-zinc-500 font-semibold">{item['학점']}학점 / {(Number(item['수강가격']) || 0).toLocaleString()}원</span>
                </div>
              ))}
            </div>

            {/* Total Amount box */}
            <div className="mb-5 flex justify-between items-center px-4 py-3 rounded-2xl bg-zinc-900 text-white shadow-md">
              <span className="text-xs font-semibold tracking-wide">최종 결제 금액</span>
              <span className="text-lg font-bold">{totalPrice.toLocaleString()}원</span>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase">이름</label>
                <input 
                  type="text" 
                  value={paymentName}
                  onChange={(e) => {
                    setPaymentName(e.target.value);
                    if (errors.name) setErrors(prev => ({ ...prev, name: "" }));
                  }}
                  placeholder="이름을 입력해주세요"
                  className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:outline-none focus:ring-2 transition-all text-sm ${
                    errors.name ? 'border-red-500 focus:ring-red-200' : 'border-zinc-200 focus:ring-zinc-200 focus:border-zinc-400'
                  }`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs font-semibold mt-1.5">{errors.name}</p>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase">이메일</label>
                <input 
                  type="email" 
                  value={paymentEmail}
                  onChange={(e) => {
                    setPaymentEmail(e.target.value);
                    if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                  }}
                  placeholder="example@email.com"
                  className={`w-full px-4 py-2.5 rounded-xl border bg-white/50 focus:outline-none focus:ring-2 transition-all text-sm ${
                    errors.email ? 'border-red-500 focus:ring-red-200' : 'border-zinc-200 focus:ring-zinc-200 focus:border-zinc-400'
                  }`}
                />
                {errors.email && (
                  <p className="text-red-500 text-xs font-semibold mt-1.5">{errors.email}</p>
                )}
              </div>
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-semibold transition-all text-sm"
              >
                취소
              </button>
              <button 
                onClick={submitPayment}
                className="flex-1 py-3 bg-zinc-900 text-white hover:bg-black rounded-xl font-semibold shadow-md hover:shadow-lg transition-all text-sm"
              >
                결제하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
