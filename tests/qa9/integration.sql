begin;
do $$
declare u uuid; r text; p uuid:=gen_random_uuid();
begin
perform set_config('qa.p',p::text,true);
insert into public.programs(id,title_ar,title_en,kind,published) values(p,'QA','QA','course',true);
foreach r in array array['owner','admin','sales','finance','instructor','student','pro'] loop
u:=gen_random_uuid();
insert into auth.users(id) values(u);
if r='pro' then insert into public.access_grants(user_id,kind,source_ref,starts_at,ends_at) values(u,'pro',u::text,now(),now()+interval '1 day');
elsif r<>'student' then insert into public.staff_roles(user_id,role) values(u,r);end if;
perform set_config('qa.'||r,u::text,true);
insert into public.student_notifications(user_id,title) values(u,p::text);
end loop;
insert into public.student_certificates(user_id,title,certificate_code) values(current_setting('qa.student')::uuid,'QA9',p::text);
end $$;
set local role anon;
select set_config('qa.cert',(select count(*)::text from public.verify_certificate(current_setting('qa.p'))),true);
select set_config('qa.catalog',(select count(*)::text from public.programs where id=current_setting('qa.p')::uuid),true);
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('qa.owner'),true);
select set_config('qa.result_owner',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.admin'),true);
select set_config('qa.result_admin',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.sales'),true);
select set_config('qa.result_sales',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.finance'),true);
select set_config('qa.result_finance',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.instructor'),true);
select set_config('qa.result_instructor',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.student'),true);
select set_config('qa.result_student',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select set_config('request.jwt.claim.sub',current_setting('qa.pro'),true);
select set_config('qa.result_pro',json_build_object('manager',private.is_global_manager(),'finance',private.has_finance_role(),'alerts',(select count(*) from public.student_notifications where title=current_setting('qa.p')),'own',(select count(*) from public.student_notifications where title=current_setting('qa.p') and user_id=auth.uid()))::text,true);
select current_setting('qa.cert') cert,current_setting('qa.catalog') catalog,current_setting('qa.result_owner')::json as "owner",current_setting('qa.result_admin')::json as "admin",current_setting('qa.result_sales')::json as "sales",current_setting('qa.result_finance')::json as "finance",current_setting('qa.result_instructor')::json as "instructor",current_setting('qa.result_student')::json as "student",current_setting('qa.result_pro')::json as "pro";
rollback;

begin;
create temporary table results(k text,v text) on commit drop;
do $qa$
declare u uuid:=gen_random_uuid(); c uuid; p uuid; o uuid; a uuid; b uuid; r text:=u::text; n numeric;
begin
insert into auth.users(id) values(u);
perform set_config('request.jwt.claim.sub',r,true);
insert into public.crm_customers(name,user_id) values('QA9',u) returning id into c;
insert into public.membership_plans(title,price,period_days,active) values('QA',250,30,true) returning id into p;
for i in 1..2 loop
insert into public.sales_orders(customer_id,membership_plan_id) values(c,p) returning id into o;
insert into public.sales_payments(order_id,amount,method,reference) values(o,250,'bank',r||i) returning id into a;
update public.sales_payments set status='verified' where id=a;
end loop;
insert into results select 'days',extract(epoch from max(ends_at)-min(starts_at))/86400 from public.access_grants where user_id=u;
insert into results select 'active',count(*) from public.access_grants where user_id=u and starts_at<=now() and ends_at>now();
end $qa$;
select * from results;
rollback;

begin;
create temporary table results(k text,v text) on commit drop;
grant insert on results to authenticated;
do $qa$
declare u uuid:=gen_random_uuid(); c uuid; p uuid; o uuid; a uuid; b uuid; r text:=u::text; n numeric;
begin
insert into auth.users(id) values(u);
perform set_config('request.jwt.claim.sub',r,true);
insert into public.crm_customers(name,user_id) values('QA9',u) returning id into c;
insert into public.programs(title_ar,title_en,kind) values('اختبار','QA9','course') returning id into p;
update public.programs set published=true where id=p;
insert into public.program_versions(program_id,version) values(p,1) returning id into a;
insert into public.modules(version_id,title_ar,title_en,position) values(a,'QA','QA',1) returning id into b;
insert into public.lessons(module_id,title_ar,title_en,position) values(b,'QA','QA',1) returning id into o;
insert into public.learning_groups(version_id,name) values(a,'QA') returning id into b;
insert into public.enrollments(group_id,user_id) values(b,u);
set local role authenticated;
insert into results select 'lesson',count(*) from public.lessons where id=o;
insert into public.lesson_progress(user_id,lesson_id) values(u,o);
insert into results select 'completed',count(*) from public.lesson_progress where user_id=u and lesson_id=o and completed_at is not null;
insert into public.student_projects(user_id,title,submission) values(u,'QA','https://example.org/qa') returning id into a;
reset role;
insert into public.staff_roles(user_id,role) values(u,'admin');
set local role authenticated;
update public.student_projects set feedback='QA review' where id=a;
insert into results select 'feedback',count(*) from public.student_projects where id=a and feedback='QA review';
reset role;
end $qa$;
select * from results;
rollback;