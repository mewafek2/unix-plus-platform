alter table public.sales_orders add column membership_plan_id uuid references public.membership_plans(id), add column membership_days integer, add column sales_rep_id uuid references auth.users(id), add column commission_percent numeric(5,2) not null default 0 check(commission_percent between 0 and 100);
alter table public.sales_orders alter column program_id drop not null;
alter table public.sales_orders add constraint order_product_type check(num_nonnulls(program_id,membership_plan_id)=1);
create or replace function private.price_order() returns trigger language plpgsql security definer set search_path='' as $$ declare p numeric; d numeric:=0; begin
if new.membership_plan_id is not null then select price,period_days into p,new.membership_days from public.membership_plans where id=new.membership_plan_id and active; if nullif(trim(new.discount_code),'') is not null then raise exception 'Membership discount unsupported'; end if;
else select price into p from public.program_prices where program_id=new.program_id;
if nullif(trim(new.discount_code),'') is not null then select percent into d from public.discount_offers where program_id=new.program_id and code=new.discount_code and active and starts_at<=now() and ends_at>now(); if d is null then raise exception 'Invalid discount'; end if; end if; end if;
if p is null or p<=0 then raise exception 'Set positive product price first'; end if;
if new.commission_percent>0 and not private.has_finance_role() then raise exception 'Finance approval required for commission'; end if;
if new.sales_rep_id is not null and not exists(select 1 from public.staff_roles where user_id=new.sales_rep_id and role='sales') then raise exception 'Invalid sales representative'; end if;
new.list_price:=p;new.total:=round(p*(1-d/100),2);return new;end $$;
create or replace function private.verify_payment() returns trigger language plpgsql security definer set search_path='' as $$ declare o public.sales_orders%rowtype; u uuid; paid numeric; start_date timestamptz; begin
if tg_op='INSERT' then if new.status<>'pending' then raise exception 'Payment must start pending'; end if; return new; end if;
if old.status=new.status then return new; end if;
if old.status<>'pending' then raise exception 'Final payment cannot be edited'; end if;
select * into o from public.sales_orders where id=new.order_id for update;
if new.status='verified' then
select coalesce(sum(amount),0)+new.amount into paid from public.sales_payments where order_id=o.id and status='verified' and id<>new.id;
if paid>o.total then raise exception 'Overpayment'; end if;
if paid=o.total then select user_id into u from public.crm_customers where id=o.customer_id; if u is null then raise exception 'Link customer account before final payment'; end if;
if o.membership_plan_id is not null then
perform pg_advisory_xact_lock(hashtextextended(u::text,0));
select greatest(now(),coalesce(max(ends_at),now())) into start_date from public.access_grants where user_id=u and kind='pro' and resource_id=o.membership_plan_id and revoked_at is null;
insert into public.access_grants(user_id,kind,resource_id,source_ref,starts_at,ends_at) values(u,'pro',o.membership_plan_id,'order:'||o.id::text,start_date,start_date+make_interval(days=>o.membership_days)) on conflict do nothing;
else insert into public.access_grants(user_id,kind,resource_id,source_ref,starts_at) values(u,'enrollment',o.program_id,'order:'||o.id::text,now()) on conflict do nothing; end if; end if; end if;
insert into public.finance_audit(actor_id,entity_id,action) values(auth.uid(),new.id,'payment:'||new.status);return new;end $$;
create view public.sales_commissions with (security_invoker=true) as select o.id,o.sales_rep_id,o.commission_percent,coalesce(sum(p.net_amount),0) net_collected,round(coalesce(sum(p.net_amount),0)*o.commission_percent/100,2) commission_due from public.sales_orders o left join public.payment_reconciliation p on p.order_id=o.id where o.sales_rep_id is not null group by o.id;
grant select on public.sales_commissions to authenticated;