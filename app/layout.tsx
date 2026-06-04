import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import LoginModal from "@/components/LoginModal";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "INU courses Market",
  description: "INU courses Market",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${montserrat.variable} h-full antialiased`}
    >
      <body className="h-screen flex bg-grain font-sans overflow-hidden">
        <AuthProvider>
          <CartProvider>
            <Sidebar />
            <main className="flex-1 h-full overflow-y-auto relative z-10 custom-scrollbar">
              {children}
            </main>
            <LoginModal />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
