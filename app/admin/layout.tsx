import AdminSidebar from "./AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#121212] text-zinc-300 font-sans">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-y-auto custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
