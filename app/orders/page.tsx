import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import LoginLink from '@/components/LoginLink';
import OrdersClient from '@/components/OrdersClient';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/');
  }

  // Fetch user's orders and their items
  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('user_id', user.id)
    .order('ordered_at', { ascending: false });

  if (error) {
    console.error('Error fetching orders:', error.message);
  }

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
              <ClipboardList size={24} className="text-zinc-700" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">나의 수강 신청 / 주문 내역</h1>
              <p className="text-sm text-zinc-500 font-medium">최근 신청한 내역을 확인할 수 있습니다.</p>
            </div>
          </div>
        </div>
        <LoginLink />
      </div>

      {/* Main Content (Interactive Client Component) */}
      <OrdersClient initialOrders={orders || []} />
    </div>
  );
}
