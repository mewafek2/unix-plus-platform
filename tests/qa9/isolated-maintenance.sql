-- Disposable database only. Do not run against production.
begin;
create table public.maintenance_events (
 id bigint generated always as identity primary key,
 actor_id uuid not null default auth.uid(),
 created_at timestamptz not null default clock_timestamp(),
 name text not null check(name in ('Identity','Catalog','Feature flags','Finance','orders','approvals')),
 ok boolean not null,
 ms integer check(ms>=0),
 priority text generated always as (case when name in ('orders','approvals') then 'control' when ok then 'info' when name in ('Identity','Finance') then 'critical' else 'warning' end) stored
);
alter table public.maintenance_events enable row level security;
revoke all on public.maintenance_events from public,anon,authenticated;
grant select,insert(name,ok,ms) on public.maintenance_events to authenticated;
create policy manager_history on public.maintenance_events for select to authenticated using ((select private.is_global_manager()));
create policy manager_log on public.maintenance_events for insert to authenticated with check ((select private.is_global_manager()) and actor_id=(select auth.uid()));
create index maintenance_latest on public.maintenance_events(name,id desc);
create function private.phase9_gate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_argv[0]='approvals' then
   if new.status is distinct from 'verified' or old.status='verified' then return new; end if;
 end if;
 if (select not ok from public.maintenance_events where name=tg_argv[0] order by id desc limit 1) then
   raise exception 'Operation paused by management';
 end if;
 return new;
end $$;
revoke all on function private.phase9_gate() from public,anon,authenticated;
create trigger emergency_orders before insert on public.sales_orders for each row execute function private.phase9_gate('orders');
create trigger emergency_approvals before update of status on public.sales_payments for each row execute function private.phase9_gate('approvals');
do $$
declare u uuid:=gen_random_uuid(); o uuid; a uuid; p uuid; c uuid;
begin
insert into auth.users(id) values(u);
insert into public.staff_roles(user_id,role) values(u,'admin');
perform set_config('request.jwt.claim.sub',u::text,true);
insert into public.crm_customers(name,user_id) values('QA9',u) returning id into c;
insert into public.programs(title_ar,title_en,kind) values('QA','QA','course') returning id into p;
insert into public.program_prices(program_id,price) values(p,100);
set local role authenticated;
insert into public.maintenance_events(name,ok,ms) values('Identity',false,5),('orders',false,null);
if not exists(select from public.maintenance_events where actor_id=u and priority='critical') then raise exception 'missing audit';end if;
reset role;
begin
insert into public.sales_orders(customer_id,program_id) values(c,p);
raise exception 'orders gate failed';
exception when raise_exception then if sqlerrm <> 'Operation paused by management' then raise; end if;end;
insert into public.maintenance_events(name,ok) values('orders',true),('approvals',false);
insert into public.sales_orders(customer_id,program_id) values(c,p) returning id into o;
insert into public.sales_payments(order_id,amount,method,reference) values(o,50,'cash',u::text) returning id into a;
begin
update public.sales_payments set status='verified' where id=a;
raise exception 'approval gate failed';
exception when raise_exception then if sqlerrm <> 'Operation paused by management' then raise; end if;end;
insert into public.maintenance_events(name,ok) values('approvals',true);
update public.sales_payments set status='verified' where id=a;
end $$;
select 'ok' gates;rollback;