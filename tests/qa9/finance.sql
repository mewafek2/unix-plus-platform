begin;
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
end $qa$;
select * from results;
rollback;