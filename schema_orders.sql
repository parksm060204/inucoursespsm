-- Create public.orders table
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  ordered_at timestamp with time zone default now() not null,
  total_credits integer not null, -- int4 (총 신청 학점)
  total_price bigint not null,    -- int8 (총 수강가격)
  status text default 'pending' not null, -- completed, pending, cancelled
  toss_payment_key text,
  toss_order_id text
);

-- Create public.order_items table
create table if not exists public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  course_id bigint not null,                                           -- int8 (courses 테이블의 순번 또는 ID)
  course_name text not null,       -- 주문 시점 교과목명 스냅샷
  professor text,                  -- 주문 시점 교수명 스냅샷
  credits integer not null,        -- 주문 시점 학점 스냅샷 (int4)
  price bigint not null            -- 주문 시점 수강가격 스냅샷 (int8)
);

-- Enable Row Level Security (RLS) for orders
alter table public.orders enable row level security;

-- Create policies for orders (SELECT / INSERT allowed, UPDATE / DELETE denied by default)
create policy "Users can view their own orders" on public.orders
  for select using (auth.uid() = user_id);

create policy "Users can insert their own orders" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own orders" on public.orders
  for update using (auth.uid() = user_id);

-- Enable Row Level Security (RLS) for order_items
alter table public.order_items enable row level security;

-- Create policies for order_items (SELECT / INSERT allowed, UPDATE / DELETE denied by default)
create policy "Users can view their own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

create policy "Users can insert their own order items" on public.order_items
  for insert with check (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );
