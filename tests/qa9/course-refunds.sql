-- Disposable test DB with existing schema only. Not a live migration.
begin;
CREATE OR REPLACE FUNCTION private.record_refund()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ declare p public.sales_payments%rowtype; refunded numeric; due numeric; plan uuid; begin
select * into p from public.sales_payments where id=new.payment_id for update;
if p.status is distinct from 'verified' then raise exception 'Only verified payments may be refunded'; end if;
select total,membership_plan_id into strict due,plan from public.sales_orders where id=p.order_id for update;
select coalesce(sum(amount),0) into refunded from public.sales_refunds where payment_id=p.id;
if refunded+new.amount>p.amount then raise exception 'Refund exceeds payment'; end if;
if plan is not null or new.amount + (select coalesce(sum(r.amount),0) from public.sales_refunds r join public.sales_payments sp on sp.id=r.payment_id where sp.order_id=p.order_id) >= due then
update public.access_grants set revoked_at=now() where source_ref='order:'||p.order_id::text and revoked_at is null;
end if;
insert into public.finance_audit(actor_id,entity_id,action) values(auth.uid(),new.id,'refund:recorded');return new;end $function$;
create temporary table results(k text,v text) on commit drop;
do $qa$
declare u uuid:=gen_random_uuid(); c uuid; p uuid; o uuid; a uuid; b uuid; r text:=u::text; n numeric;
begin
insert into auth.users(id) values(u);
perform set_config('request.jwt.claim.sub',r,true);
insert into public.crm_customers(name,user_id) values('QA9',u) returning id into c;
insert into public.programs(title_ar,title_en,kind) values('اختبار','QA9','course') returning id into p;
insert into public.program_prices(program_id,price) values(p,1200);
insert into public.discount_offers(program_id,code,percent,starts_at,ends_at,active) values(p,r,15,now()-interval '1 hour',now()+interval '1 hour',true);
insert into public.sales_orders(customer_id,program_id,discount_code) values(c,p,r) returning id,total into o,n;
insert into results values('total',n);
insert into public.sales_payments(order_id,amount,method,reference) values(o,400,'cash',r) returning id into a;
update public.sales_payments set status='verified' where id=a;
insert into results select 'partial grants',count(*) from public.access_grants where user_id=u;
begin
insert into public.sales_payments(order_id,amount,method,reference) values(o,400,'cash',r);
exception when unique_violation then insert into results values('duplicate','blocked');end;
begin
insert into public.sales_payments(order_id,amount,method,reference) values(o,621,'cash',r||'x') returning id into b;
update public.sales_payments set status='verified' where id=b;
exception when raise_exception then insert into results values('excess',sqlerrm);end;
insert into public.sales_payments(order_id,amount,method,reference) values(o,620,'cash',r||'b') returning id into b;
update public.sales_payments set status='verified' where id=b;
insert into results select 'full grants',count(*) from public.access_grants where user_id=u and revoked_at is null;
insert into public.sales_refunds(payment_id,amount,reference,reason) values(b,120,r||'c','QA9');
insert into results select 'net',sum(net_amount) from public.payment_reconciliation where order_id=o;
insert into results select 'after partial refund',count(*) from public.access_grants where user_id=u and revoked_at is null;
insert into public.sales_refunds(payment_id,amount,reference,reason) values(b,500,r||'d','QA9'),(a,400,r||'e','QA9');
insert into results select 'final net',sum(net_amount) from public.payment_reconciliation where order_id=o;
insert into results select 'after full refund',count(*) from public.access_grants where user_id=u and revoked_at is null;
end $qa$;
do $ begin
if (select v from results where k='after partial refund') is distinct from '1'
 or (select v from results where k='after full refund') is distinct from '0'
then raise exception 'Course access mismatch';end if;end $;
select * from results;
rollback;