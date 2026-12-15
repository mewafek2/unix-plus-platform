import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { platform, direction, featureFlags } from "../config/platform";

import { signIn, signUp, signOut, recover, roles, grants, canManage, activeGrants, ensureProfile, refreshSession, changePassword, type Session } from "../lib/platform-auth";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "UNIX PLUS — Platform Preview" }] }),
  component: Preview,
});

type NavEntry = [string, string];
const student: NavEntry[] = [
  ["Welcome","مرحبًا"],["What's New","الجديد"],["Live Workshops","الورش المباشرة"],["Resources","المصادر"],["YouTube Videos","الفيديوهات"],["Pro Access","العضوية المميزة"],["Workshop Recordings","التسجيلات"],
  ...(featureFlags.community ? ([["Pro Community","المجتمع"]] as NavEntry[]) : []),
  ...(featureFlags.officeHours ? ([["Office Hours","لقاءات المدربين"]] as NavEntry[]) : []),
  ["AI Starter","ابدأ التعلم"],["My Courses","كورساتي"],["My Projects","مشروعاتي"],["Certifications","الشهادات"],["YouTube Channel","قناة يوتيوب"],["Support","الدعم"],
];
const admin: NavEntry[] = [["Overview","نظرة عامة"],["Courses & Diplomas","البرامج"],["Groups & Instructors","المجموعات والمدربون"],["Workshops & Events","الورش والفعاليات"],["Recordings & Resources","التسجيلات والمصادر"],["Projects & Assessments","المشروعات والتقييمات"],["Certificates","الشهادات"],["CRM & Leads","العملاء"],["Orders & Payments","الطلبات والمدفوعات"],["Memberships","العضويات"],["Pricing & Discounts","التسعير"],["System Health","صحة النظام"]];
const top: NavEntry[] = [["Home","الرئيسية"],["Events","الفعاليات"],["Courses","البرامج"],["Search","البحث"],["Notifications","الإشعارات"],["Messages","الرسائل"],["Bookmarks","المفضلة"],["Profile","الحساب"]];
const courses = ["Applied AI for Work","Data Analysis with AI","AI Automation & Agents"];
function Preview() {
  const [session,setSession] = useState<Session|null>(null);
  const [allowed,setAllowed] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [memberships,setMemberships] = useState<string[]>([]);
  const [recoveryToken,setRecoveryToken] = useState("");
  useEffect(()=>{
    const hash=new URLSearchParams(window.location.hash.slice(1));
    const token=hash.get("access_token");
    if(hash.get("type")==="recovery" && token){setRecoveryToken(token);window.history.replaceState(null,"",window.location.pathname+window.location.search);}
  },[]);
  useEffect(()=>{

  if(!session) return;
    const timer=window.setInterval(()=>{
      void refreshSession(session.refresh_token).then(async s=>{
        const [r,g]=await Promise.all([roles(s.access_token),grants(s.access_token)]);
        setAllowed(canManage(r));setMemberships(activeGrants(g).map(x=>x.kind));setSession(s);
        if(!canManage(r)){setManagement(false);setPage("Welcome");}
      }).catch(()=>{setSession(null);setAllowed(false);setManagement(false);});
    }, 15*60*1000);
    return ()=>window.clearInterval(timer);
  },[session]);
  async function authenticate(mode: "login"|"signup"|"recover") {
    setBusy(true); setNotice("");
    try {
      if(mode==="signup"){await signUp(email,password);setNotice("Check your email / راجع بريدك الإلكتروني");}
      else if(mode==="recover"){await recover(email);setNotice("Check your email / راجع بريدك الإلكتروني");}
      else {const s=await signIn(email,password); await ensureProfile(s); const [r,g]=await Promise.all([roles(s.access_token),grants(s.access_token)]);setAllowed(canManage(r));setMemberships(activeGrants(g).map(x=>x.kind));setSession(s);setPassword("");}
    } catch {setNotice("Unable to complete request / تعذر تنفيذ الطلب");}
    finally {setBusy(false);}
  }
  const [ar,setAr] = useState(platform.defaultLanguage === "ar");
  const [management,setManagement] = useState(false);
  const [page,setPage] = useState("Welcome");
  const [search,setSearch] = useState("");
  const [menu,setMenu] = useState(false);
  const tr = (en:string, arabic:string) => ar ? arabic : en;
  const nav = management ? admin : student;
  const go = (name:string) => { setPage(name === "Home" ? "Welcome" : name); setMenu(false); setSearch(""); };
  const home = page === "Welcome" || page === "Overview";
  const label = [...nav,...top].find(x=>x[0]===page);
    if(recoveryToken) return <main dir={ar?"rtl":"ltr"} className="grid min-h-screen place-items-center p-6"><form className="space-y-4 rounded border p-8" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await changePassword(recoveryToken,password);await signOut(recoveryToken).catch(()=>{});setRecoveryToken("");setPassword("");setNotice(tr("Password changed. Sign in.","تم تغيير كلمة المرور. سجل الدخول."));}catch{setNotice(tr("Reset failed","تعذر تغيير كلمة المرور"));}finally{setBusy(false);}}}><h1>{tr("New password","كلمة مرور جديدة")}</h1><input aria-label={tr("New password","كلمة مرور جديدة")} type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} className="rounded border p-3"/><button disabled={busy} className="block rounded bg-teal-700 p-3 text-white">{tr("Save","حفظ")}</button><p role="status">{notice}</p></form></main>;
  if(!session) return <main dir={ar?"rtl":"ltr"} className="grid min-h-screen place-items-center bg-slate-50 p-6"><form className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-8" onSubmit={e=>{e.preventDefault();void authenticate("login");}}><h1 className="text-3xl font-bold">UNIX PLUS</h1><p>{tr("Sign in","تسجيل الدخول")}</p><button type="button" onClick={()=>setAr(!ar)}>{ar?"English":"العربية"}</button><label className="block">{tr("Email","البريد الإلكتروني")}<input type="email" required autoComplete="email" className="block w-full rounded border p-3" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="block">{tr("Password","كلمة المرور")}<input type="password" required autoComplete="current-password" className="block w-full rounded border p-3" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} className="w-full rounded bg-teal-700 p-3 text-white">{tr("Sign in","دخول")}</button><button type="button" disabled={busy||!email||password.length<8} onClick={()=>void authenticate("signup")}>{tr("Create account","إنشاء حساب")}</button><button type="button" disabled={busy||!email} className="block" onClick={()=>void authenticate("recover")}>{tr("Reset password","استعادة كلمة المرور")}</button><p role="status">{notice}</p></form></main>;
  return <div dir={direction(ar?"ar":"en")} lang={ar?"ar":"en"} className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-4 border-b bg-white px-5 py-4">
      <button className="md:hidden rounded border px-3 py-2" onClick={()=>setMenu(!menu)} aria-label={tr("Toggle navigation","فتح القائمة")} aria-expanded={menu}>☰</button>
      <button className="text-xl font-black tracking-tight" onClick={()=>go(management?"Overview":"Welcome")}>UNIX <span className="text-teal-600">PLUS</span></button>
      <div className="hidden flex-1 flex-wrap gap-4 text-sm lg:flex">{!management && top.map(([en,a])=><button key={en} onClick={()=>go(en)} className="hover:text-teal-700">{tr(en,a)}</button>)}</div>
      <div className="ms-auto flex gap-2 text-sm"><button className="rounded-lg border px-3 py-2" onClick={()=>setAr(!ar)}>{ar?"English":"العربية"}</button>{allowed && <button className="rounded-lg bg-slate-900 px-3 py-2 text-white" onClick={()=>{setManagement(!management);go(management?"Welcome":"Overview");}}>{management?tr("Student preview","واجهة المتدرب"):tr("Admin preview","واجهة الإدارة")}</button>}<button onClick={()=>{void signOut(session.access_token).catch(()=>{});setSession(null);setAllowed(false);setManagement(false);setPage("Welcome");setPassword("");}}>{tr("Sign out","خروج")}</button></div>
    </header>
    <div className="mx-auto flex max-w-[1600px]">
      <aside className={(menu?"block":"hidden")+" absolute z-10 w-64 shrink-0 border-e bg-white p-4 shadow-lg md:static md:block md:shadow-none"}>
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">{management?tr("Management","الإدارة"):tr("Learning space","مساحة التعلم")}</p>
        <nav aria-label="Sections" className="space-y-1">{nav.map(([en,a])=><button key={en} onClick={()=>go(en)} aria-current={page===en?"page":undefined} className={"block w-full rounded-lg px-3 py-2.5 text-start text-sm "+(page===en?"bg-teal-50 font-bold text-teal-800":"text-slate-600 hover:bg-slate-100")}>{tr(en,a)}</button>)}</nav>
        {!management && <nav className="mt-4 space-y-1 border-t pt-4 lg:hidden">{top.map(([en,a])=><button key={en} onClick={()=>go(en)} className="block w-full px-3 py-2 text-start text-sm">{tr(en,a)}</button>)}</nav>}
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-9">
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">{tr("Authenticated preview · fictional learning and payment data","معاينة بحساب حقيقي · بيانات التعليم والمدفوعات افتراضية")}</div>
        <p className="mb-4 text-sm">{session.user.email} · {memberships.join(", ") || tr("No active grants","لا توجد عضويات نشطة")}</p>{home ? <>
          <section className="rounded-3xl bg-slate-900 p-8 text-white md:p-12"><p className="mb-4 text-xs font-bold tracking-widest text-teal-300">KNOWLEDGE · GROWTH · IMPACT</p><h1 className="text-3xl font-bold md:text-5xl">{management?tr("Your business at a glance","أعمالك في نظرة واحدة"):tr("Your next chapter starts here.","رحلتك القادمة تبدأ هنا.")}</h1><p className="mt-4 max-w-xl text-slate-300">{management?tr("Learning, operations and sales in one workspace.","التعليم والتشغيل والمبيعات في مساحة واحدة."):tr("Build practical skills. Create real projects. Keep growing.","طوّر مهاراتك العملية ونفّذ مشروعات حقيقية.")}</p><button onClick={()=>go(management?"Courses & Diplomas":"Courses")} className="mt-7 rounded-xl bg-teal-300 px-5 py-3 font-bold text-slate-900">{management?tr("Manage programs","إدارة البرامج"):tr("Explore courses","استكشف البرامج")} ↗</button></section>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">{(management?[["48,500 EGP","Collected revenue"],["96","Enrollments"],["180","Pro members"]]:[["3","My courses"],["2","Upcoming workshops"],["1","Certificates"]]).map(([v,t])=><article key={t} className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">{t}</p><p className="mt-2 text-3xl font-bold">{v}</p><p className="mt-2 text-xs text-slate-500">Demo</p></article>)}</div>
          <h2 className="mb-4 mt-9 text-xl font-bold">{management?tr("Management workspace","مساحة الإدارة"):tr("Continue learning","استكمل التعلم")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{(management?admin.slice(1,7).map(x=>x[0]):courses).map((t,i)=><article key={t} className="overflow-hidden rounded-2xl border bg-white"><div className={"flex h-28 items-end p-5 text-3xl font-black text-white "+["bg-teal-700","bg-indigo-700","bg-slate-700"][i%3]}>0{i+1}</div><div className="p-5"><h3 className="font-bold">{t}</h3><p className="mt-2 text-xs text-slate-500">{tr("Sample content","محتوى تجريبي")}</p><button className="mt-4 text-sm font-semibold text-teal-700" onClick={()=>go(management?t:"My Courses")}>{tr("Open section","فتح القسم")} →</button></div></article>)}</div>
        </> : <section className="rounded-2xl border bg-white p-6"><h1 className="text-3xl font-bold">{label?tr(label[0],label[1]):page}</h1><p className="mt-3 text-slate-500">{tr("Section preview — live functionality will be implemented and tested separately.","معاينة القسم — سيتم تنفيذ الوظائف الفعلية واختبارها بشكل مستقل.")}</p>{page==="Search" && <><input aria-label="Search sections" className="mt-5 w-full rounded-lg border p-3" value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr("Search sections","ابحث في الأقسام")}/><div className="mt-4 grid gap-2">{student.filter(x=>x.join(" ").toLowerCase().includes(search.toLowerCase())).map(([en,a])=><button key={en} className="rounded border p-3 text-start" onClick={()=>go(en)}>{tr(en,a)}</button>)}</div></>}{["Courses","My Courses","Courses & Diplomas"].includes(page)&&<div className="mt-6 grid gap-4 sm:grid-cols-2">{courses.map(t=><article key={t} className="rounded-xl border p-5"><h2 className="font-bold">{t}</h2><p className="mt-2 text-sm text-slate-500">Demo program</p></article>)}</div>}<button className="mt-8 rounded-lg border px-4 py-2" onClick={()=>go(management?"Overview":"Welcome")}>{tr("Back to overview","العودة للرئيسية")}</button></section>}
      </main>
    </div>
  </div>;
}
