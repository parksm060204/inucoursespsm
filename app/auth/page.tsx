"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

export default function AuthPage() {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="font-sans min-h-full flex flex-col items-center justify-center p-8 text-zinc-800 relative">
      <Link 
        href="/" 
        className="absolute top-8 left-8 p-3 bg-white/60 backdrop-blur-sm border border-white/50 rounded-2xl text-zinc-500 hover:text-zinc-900 hover:bg-white hover:shadow-sm transition-all"
      >
        <ArrowLeft size={20} />
      </Link>

      <div className="w-full max-w-sm bg-white/70 backdrop-blur-md border border-white/50 p-10 py-12 rounded-[2rem] shadow-sm flex flex-col items-center">
        <div className="mb-6 relative w-32 h-32">
          <Image 
            src="/Mascot.png" 
            alt="INU Mascot" 
            fill 
            sizes="128px"
            className="object-contain mix-blend-multiply"
            priority
          />
        </div>
        
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">시작하기</h1>
        <p className="text-zinc-500 mb-10 text-center text-sm leading-relaxed">
          INU Courses에 로그인하고<br/>수강신청과 시간표를 관리해보세요.
        </p>

        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 font-semibold py-3.5 px-6 rounded-2xl transition-colors shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          )}
          {loading ? "연결 중..." : "Google 계정으로 로그인"}
        </button>
      </div>
    </div>
  );
}
