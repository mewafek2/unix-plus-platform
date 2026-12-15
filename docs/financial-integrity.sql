alter table public.sales_orders add column discount_code text, add column list_price numeric(12,2);
create table public.finance_audit(id uuid primary key default gen_random_uuid(),actor_id uuid,entity_id uuid not null,action text not null,created_at timestamptz not null default now());
alter table public.finance_audit enable row level security;
grant select on public.finance_audit to authenticated;
create policy manager_audit_read on public.finance_audit for select to authenticated using(private.is_global_manager());
create function private.price_order() returns trigger language plpgsql security definer set search_path='' as $$ declare p numeric; d numeric:=0; begin
select price into p from public.program_prices where program_id=new.program_id;
if p is null then raise exception 'Set program price first'; end if;
if nullif(trim(new.discount_code),'') is not null then select percent into d from public.discount_offers where program_id=new.program_id and code=new.discount_code and active and starts_at<=now() and ends_at>now(); if d is null then raise exception 'Invalid discount'; end if; end if;
new.list_price:=p;new.total:=round(p*(1-d/100),2);return new;end $$;
create trigger price_order before insert on public.sales_orders for each row execute function private.price_order();
create function private.verify_payment() returns trigger language plpgsql security definer set search_path='' as $$ declare o public.sales_orders%rowtype; u uuid; paid numeric; begin
if tg_op='INSERT' then if new.status<>'pending' then raise exception 'Payment must start pending'; end if; return new; end if;
if old.status=new.status then return new; end if;
if old.status<>'pending' then raise exception 'Final payment cannot be edited'; end if;
select * into o from public.sales_orders where id=new.order_id for update;
if new.status='verified' then
select coalesce(sum(amount),0)+new.amount into paid from public.sales_payments where order_id=o.id and status='verified' and id<>new.id;
if paid>o.total then raise exception 'Overpayment'; end if;
if paid=o.total then select user_id into u from public.crm_customers where id=o.customer_id; if u is null then raise exception 'Link customer account before final payment'; end if;
insert into public.access_grants(user_id,kind,resource_id,source_ref,starts_at) values(u,'enrollment',o.program_id,'order:'||o.id::text,now()) on conflict do nothing; end if;
end if;
insert into public.finance_audit(actor_id,entity_id,action) values(auth.uid(),new.id,'payment:'||new.status);return new;end $$;
create trigger verify_payment before insert or update of status on public.sales_payments for each row execute function private.verify_payment();
revoke all on function private.price_order(),private.verify_payment() from public,anon,authenticated;
create table public.sales_installments(id uuid primary key default gen_random_uuid(),order_id uuid not null references public.sales_orders(id),due_date date not null,amount numeric(12,2) not null check(amount>0));
alter table public.sales_installments enable row level security;
grant select,insert on public.sales_installments to authenticated;
create policy manager_installments on public.sales_installments for all to authenticated using(private.is_global_manager()) with check(private.is_global_manager());
create view public.order_balances with (security_invoker=true) as select o.id,o.customer_id,o.total,coalesce(sum(p.amount) filter(where p.status='verified'),0) as paid,o.total-coalesce(sum(p.amount) filter(where p.status='verified'),0) as outstanding from public.sales_orders o left join public.sales_payments p on p.order_id=o.id group by o.id;
grant select on public.order_balances to authenticated;