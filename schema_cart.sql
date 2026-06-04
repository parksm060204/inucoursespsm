-- Create the cart table
create table if not exists public.cart (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  course_id bigint not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Prevent the same user from adding the same course multiple times
  unique(user_id, course_id)
);

-- Note: We assume the `courses` table uses `bigint` for its primary key,
-- if it uses `uuid`, change `bigint` to `uuid references public.courses(id) on delete cascade`.
-- Assuming it uses integer/bigint based on typical mock setups without foreign keys explicitly defined.

-- Enable Row Level Security (RLS)
alter table public.cart enable row level security;

-- Create policies for cart
create policy "Users can view their own cart items" on public.cart
  for select using (auth.uid() = user_id);

create policy "Users can insert into their own cart" on public.cart
  for insert with check (auth.uid() = user_id);

create policy "Users can delete from their own cart" on public.cart
  for delete using (auth.uid() = user_id);
