import { createClient } from "@/lib/supabase/server";
import OrderTable from "./OrderTable";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; search?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

  const page = Number(params.page) || 1;
  const search = params.search || "";
  const pageSize = 15;

  let query = supabase
    .from("orders")
    .select("*, order_items(*)", { count: "exact" });

  if (search) {
    // 1. Search users by email
    const { data: usersData } = await supabase
      .from("users")
      .select("id")
      .ilike("email", `%${search}%`);
    
    const userIds = usersData?.map((u) => u.id) || [];
    
    // 2. Filter orders
    if (userIds.length > 0) {
      query = query.or(`toss_order_id.ilike.%${search}%,user_id.in.(${userIds.join(",")})`);
    } else {
      query = query.ilike("toss_order_id", `%${search}%`);
    }
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data: orders, count, error } = await query
    .order("ordered_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching orders:", error);
  }

  // Fetch emails for these orders
  let orderDataWithEmail: any[] = [];
  if (orders && orders.length > 0) {
    const userIdsToFetch = Array.from(new Set(orders.map((o) => o.user_id)));
    const { data: usersData } = await supabase
      .from("users")
      .select("id, email")
      .in("id", userIdsToFetch);

    const userMap = usersData?.reduce((acc, u) => {
      acc[u.id] = u.email;
      return acc;
    }, {} as Record<string, string>) || {};

    orderDataWithEmail = orders.map((order) => ({
      ...order,
      userEmail: userMap[order.user_id] || "알 수 없음",
    }));
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">결제/수강 내역 관리</h1>
          <p className="text-zinc-400 text-sm font-medium mt-1">총 {count || 0}건의 결제 내역</p>
        </div>
      </div>

      <OrderTable
        orders={orderDataWithEmail}
        totalCount={count || 0}
        currentPage={page}
        pageSize={pageSize}
        currentSearch={search}
      />
    </div>
  );
}
