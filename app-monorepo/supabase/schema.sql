create table orders(id text primary key,table_no text,zone text,status text,payload jsonb,created_at timestamptz default now());
create table waiter_calls(id text primary key,table_no text,zone text,reason text,resolved boolean default false,created_at timestamptz default now());
create table loyalty(phone text primary key,points int default 0);
alter publication supabase_realtime add table orders,waiter_calls;
alter table orders enable row level security;alter table waiter_calls enable row level security;
create policy "demo_all" on orders for all using(true) with check(true);
create policy "demo_all" on waiter_calls for all using(true) with check(true);
