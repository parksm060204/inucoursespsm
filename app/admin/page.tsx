import { createClient } from "@/lib/supabase/server";
import { Users, BookOpen, Receipt, TrendingUp } from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // 1. 통계: 총 누적 결제 수강료
  const { data: revenueData } = await supabase
    .from("orders")
    .select("total_price")
    .eq("status", "completed");
  const totalRevenue =
    revenueData?.reduce((acc, order) => acc + Number(order.total_price), 0) || 0;

  // 2. 통계: 총 수강 신청 건수
  const { count: totalOrders } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true });

  // 3. 통계: 등록된 전체 교과목
  const { count: totalCourses } = await supabase
    .from("courses")
    .select("id", { count: "exact", head: true });

  // 4. 통계: 가입 학생 수
  const { count: totalUsers } = await supabase
    .from("users")
    .select("id", { count: "exact", head: true });

  // 5. 최근 완료된 결제 내역 5건
  const { data: recentOrdersData } = await supabase
    .from("orders")
    .select("id, user_id, total_price, ordered_at")
    .eq("status", "completed")
    .order("ordered_at", { ascending: false })
    .limit(5);

  let recentOrders: any[] = [];
  if (recentOrdersData && recentOrdersData.length > 0) {
    const userIds = recentOrdersData.map((o) => o.user_id);
    const { data: usersData } = await supabase
      .from("users")
      .select("id, name")
      .in("id", userIds);

    const userMap =
      usersData?.reduce((acc, u) => {
        acc[u.id] = u.name;
        return acc;
      }, {} as Record<string, string>) || {};

    recentOrders = recentOrdersData.map((order) => ({
      ...order,
      userName: userMap[order.user_id] || "알 수 없음",
    }));
  }

  // 6. 인기 수강 교과목 TOP 5
  const { data: orderItems } = await supabase.from("order_items").select("course_name");

  const courseCounts =
    orderItems?.reduce((acc, item) => {
      acc[item.course_name] = (acc[item.course_name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

  const topCourses = Object.entries(courseCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-2xl font-bold text-white tracking-tight">대시보드 개요</h1>

      {/* Top 4 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-1">총 누적 수강료</p>
            <p className="text-2xl font-bold text-white">{totalRevenue.toLocaleString()}원</p>
          </div>
        </div>

        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
            <Receipt size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-1">총 수강 신청 건수</p>
            <p className="text-2xl font-bold text-white">{totalOrders || 0}건</p>
          </div>
        </div>

        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-1">등록된 전체 교과목</p>
            <p className="text-2xl font-bold text-white">{totalCourses || 0}개</p>
          </div>
        </div>

        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-400 mb-1">가입 학생 수</p>
            <p className="text-2xl font-bold text-white">{totalUsers || 0}명</p>
          </div>
        </div>
      </div>

      {/* Bottom 2 Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-6">최근 완료된 결제 내역</h2>
          <div className="space-y-4">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 bg-[#212121] rounded-xl border border-[#2a2a2a]"
                >
                  <div>
                    <p className="text-white font-medium mb-1">{order.userName}</p>
                    <p className="text-xs text-zinc-500">
                      {new Date(order.ordered_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-400 font-bold">{order.total_price.toLocaleString()}원</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-zinc-500 text-sm text-center py-4">결제 내역이 없습니다.</p>
            )}
          </div>
        </div>

        {/* Popular Courses */}
        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#2a2a2a] shadow-lg">
          <h2 className="text-lg font-semibold text-white mb-6">인기 수강 교과목 TOP 5</h2>
          <div className="space-y-4">
            {topCourses.length > 0 ? (
              topCourses.map(([courseName, count], index) => (
                <div
                  key={courseName}
                  className="flex items-center justify-between p-4 bg-[#212121] rounded-xl border border-[#2a2a2a]"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 rounded-full bg-[#2a2a2a] flex items-center justify-center text-zinc-400 font-bold text-sm">
                      {index + 1}
                    </div>
                    <p className="text-white font-medium line-clamp-1">{courseName}</p>
                  </div>
                  <div className="text-right">
                    <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs font-semibold">
                      {count}회 신청
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-zinc-500 text-sm text-center py-4">수강 신청 내역이 없습니다.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
