



import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState, useEffect } from "react";
import { CertificateVerification } from "../components/certificate-verification";
import { GuestCatalog } from "../components/guest-catalog";

import { StudentWorkspace } from "../components/student-workspace";
import { StudentHome } from "../components/student-home";
import { LearningPanel } from "../components/learning-panel";
import { platform, direction, featureFlags } from "../config/platform";

import { signIn, signUp, signOut, recover, roles, grants, canManage, activeGrants, ensureProfile, refreshSession, changePassword, type Session } from "../lib/platform-auth";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "UNIX PLUS — Learning Space" }], links: [{rel:"stylesheet",href:"https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Noto+Sans+Arabic:wght@400;600;700&display=swap"}] }),
  component: Preview,
});

const SystemMaintenance = lazy(() => import("../components/system-maintenance").then(m => ({default: m.SystemMaintenance})));
const ExecutiveReports = lazy(() => import("../components/executive-reports").then(m => ({default: m.ExecutiveReports})));
const ExecutiveDashboard = lazy(() => import("../components/executive-dashboard").then(m => ({default: m.ExecutiveDashboard})));
const SalesInsights = lazy(() => import("../components/sales-insights").then(m => ({default: m.SalesInsights})));
const ManagementWorkspace = lazy(() => import("../components/management-workspace").then(m => ({default: m.ManagementWorkspace})));

type NavEntry = [string, string];
const student: NavEntry[] = [
  ["Welcome","مرحبًا"],["What's New","الجديد"],["Live Workshops","الورش المباشرة"],["Resources","المصادر"],["Pro Access","العضوية المميزة"],["Workshop Recordings","التسجيلات"],
  ...(featureFlags.community ? ([["Pro Community","المجتمع"]] as NavEntry[]) : []),
  ...(featureFlags.officeHours ? ([["Office Hours","لقاءات المدربين"]] as NavEntry[]) : []),
  ["AI Starter","ابدأ التعلم"],["My Courses","كورساتي"],["My Projects","مشروعاتي"],["Certifications","الشهادات"],["Support","الدعم"],
];
const admin: NavEntry[] = [["Overview","نظرة عامة"],["Courses & Diplomas","البرامج"],["Groups & Instructors","المجموعات والمدربون"],["Workshops & Events","الورش والفعاليات"],["Recordings & Resources","التسجيلات والمصادر"],["Projects & Assessments","المشروعات والتقييمات"],["Certificates","الشهادات"],["CRM & Leads","العملاء"],["Orders & Payments","الطلبات والمدفوعات"],["Memberships","العضويات"],["Pricing & Discounts","التسعير"],["Attendance","الحضور"],["Student Services","خدمات الطلاب"],["System Health","صحة النظام"]];
const top: NavEntry[] = [["Home","الرئيسية"],["Events","الفعاليات"],["Courses","البرامج"],["Search","البحث"],["Notifications","الإشعارات"],["Messages","الرسائل"],["Bookmarks","المفضلة"],["Profile","الحساب"]];

function Preview() {
  const [authOpen,setAuthOpen]=useState(false);
  const [authMode,setAuthMode]=useState<"login"|"signup"|"recover">("login");
  const [showPassword,setShowPassword]=useState(false);
  const [session,setSession] = useState<Session|null>(null);
  const [restoring,setRestoring]=useState(true);
  const [instructor,setInstructor]=useState(false);
  const [allowed,setAllowed] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [memberships,setMemberships] = useState<string[]>([]);
  const [recoveryToken,setRecoveryToken] = useState("");
  useEffect(()=>{
    let live=true;
    const hash=new URLSearchParams(window.location.hash.slice(1));
    if(hash.get("type")==="recovery"){setRestoring(false);return;}
    const saved=sessionStorage.getItem("unix-refresh");
    if(!saved){setRestoring(false);return;}
    void refreshSession(saved).then(async s=>{
      if(!live)return;
      sessionStorage.setItem("unix-refresh",s.refresh_token);
      const [r,g]=await Promise.all([roles(s.access_token),grants(s.access_token)]);
      if(live){setSession(s);setAllowed(canManage(r));setInstructor(r.some(x=>x.role==="instructor"));setMemberships(activeGrants(g).map(x=>x.kind));}
    }).catch(()=>{if(live)sessionStorage.removeItem("unix-refresh");}).finally(()=>{if(live)setRestoring(false);});
    return()=>{live=false;};
  },[]);
  useEffect(()=>{
    if(session)sessionStorage.setItem("unix-refresh",session.refresh_token);
  },[session]);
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
        setInstructor(r.some(x=>x.role==="instructor"));setAllowed(canManage(r));setMemberships(activeGrants(g).map(x=>x.kind));setSession(s);
        if(!canManage(r)){setManagement(false);}
      }).catch(()=>{sessionStorage.removeItem("unix-refresh");setSession(null);setAllowed(false);setManagement(false);setInstructor(false);});
    }, 15*60*1000);
    return ()=>window.clearInterval(timer);
  },[session]);
  async function authenticate(mode: "login"|"signup"|"recover") {
    setBusy(true); setNotice("");
    try {
      if(mode==="signup"){await signUp(email,password);setNotice("Check your email / راجع بريدك الإلكتروني");}
      else if(mode==="recover"){await recover(email);setNotice("Check your email / راجع بريدك الإلكتروني");}
      else {const s=await signIn(email,password); await ensureProfile(s); const [r,g]=await Promise.all([roles(s.access_token),grants(s.access_token)]);setInstructor(r.some(x=>x.role==="instructor"));setAllowed(canManage(r));setMemberships(activeGrants(g).map(x=>x.kind));setSession(s);setPassword("");}
    } catch {setNotice("Unable to complete request / تعذر تنفيذ الطلب");}
    finally {setBusy(false);}
  }
  const [ar,setAr] = useState(platform.defaultLanguage === "ar");
  useEffect(()=>{document.documentElement.lang=ar?"ar":"en";document.documentElement.dir=ar?"rtl":"ltr";},[ar]);
  const [management,setManagement] = useState(false);
  const [page,setPage] = useState("Welcome");
  const [search,setSearch] = useState("");
  const [menu,setMenu] = useState(false);
  const tr = (en:string, arabic:string) => ar ? arabic : en;
  const nav = management ? admin : instructor?[...student,["Instructor Dashboard","لوحة المدرب"] as NavEntry]:student;
  const go = (name:string) => { setPage(name === "Home" ? (management ? "Overview" : "Welcome") : name === "What\u0027s New" ? "Notifications" : name === "AI Starter" ? "Courses" : name); setMenu(false); setSearch(""); };
  const home = page === "Welcome" || page === "Overview";
  const label = [...nav,...top].find(x=>x[0]===page);
    if(recoveryToken) return <main dir={ar?"rtl":"ltr"} className="grid min-h-screen place-items-center p-6"><form className="space-y-4 rounded border p-8" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await changePassword(recoveryToken,password);await signOut(recoveryToken).catch(()=>{});setRecoveryToken("");setPassword("");setNotice(tr("Password changed. Sign in.","تم تغيير كلمة المرور. سجل الدخول."));}catch{setNotice(tr("Reset failed","تعذر تغيير كلمة المرور"));}finally{setBusy(false);}}}><h1>{tr("New password","كلمة مرور جديدة")}</h1><input aria-label={tr("New password","كلمة مرور جديدة")} type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} className="rounded border p-3"/><button disabled={busy} className="block rounded bg-teal-700 p-3 text-white">{tr("Save","حفظ")}</button><p role="status">{notice}</p></form></main>;
  if(restoring&&!recoveryToken)return <main className="p-8" role="status">{tr("Restoring session…","جاري استعادة الجلسة…")}</main>;
  if(!session && !authOpen) return <><GuestCatalog ar={ar} toggleLanguage={()=>setAr(!ar)} openAuth={mode=>{setAuthMode(mode);setAuthOpen(true);setNotice("");}}/><section id="verify" dir={ar?"rtl":"ltr"}><CertificateVerification ar={ar}/></section></>;
  if(!session) return <main dir={ar?"rtl":"ltr"} className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-2"><section className="up-auth flex flex-col justify-center bg-slate-900 p-10 text-white lg:p-20"><img src="/up-logo.svg" className="w-44" alt="UNIX PLUS"/><p dir="ltr" className="up-kicker mt-8">KNOWLEDGE · GROWTH · IMPACT</p><h1 className="mt-5 text-4xl font-bold lg:text-6xl">{tr("Build your next chapter.","ابدأ فصلًا جديدًا في رحلتك.")}</h1><p className="mt-6 text-slate-300">{tr("Learn practical skills. Build a portfolio.","تعلم مهارات عملية وابنِ ملف أعمالك.")}</p></section><section className="flex items-center justify-center p-6 lg:p-12"><form className="up-form w-full max-w-md space-y-5" onSubmit={e=>{e.preventDefault();void authenticate(authMode);}}><div className="flex justify-between text-sm"><button type="button" onClick={()=>{setAuthOpen(false);setPassword("");setNotice("");}}>{tr("Back to browsing","العودة للتصفح")}</button><button type="button" onClick={()=>setAr(!ar)}>{ar?"English":"العربية"}</button></div><h2 className="text-3xl font-bold">{authMode==="login"?tr("Welcome back","أهلًا بعودتك"):authMode==="signup"?tr("Create your account","أنشئ حسابك"):tr("Reset password","استعادة كلمة المرور")}</h2><label className="block">{tr("Email","البريد الإلكتروني")}<input type="email" required autoComplete="email" className="mt-2 block w-full rounded-xl border bg-white p-3" value={email} onChange={e=>setEmail(e.target.value)}/></label>{authMode!=="recover"&&<label className="block">{tr("Password","كلمة المرور")}<div className="mt-2 flex rounded-xl border bg-white"><input type={showPassword?"text":"password"} required minLength={authMode==="signup"?8:undefined} autoComplete={authMode==="signup"?"new-password":"current-password"} className="min-w-0 flex-1 rounded-xl p-3" value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="px-3 text-sm" onClick={()=>setShowPassword(!showPassword)}>{showPassword?tr("Hide","إخفاء"):tr("Show","إظهار")}</button></div></label>}<button disabled={busy} className="w-full rounded-xl bg-teal-700 p-4 font-bold text-white">{busy?tr("Please wait…","جاري التنفيذ…"):authMode==="login"?tr("Sign in","دخول"):authMode==="signup"?tr("Create account","إنشاء حساب"):tr("Send reset link","إرسال رابط الاستعادة")}</button><div className="flex flex-wrap justify-between gap-3 text-sm text-teal-800"><button type="button" onClick={()=>{setAuthMode(authMode==="login"?"signup":"login");setNotice("");}}>{authMode==="login"?tr("Create account","إنشاء حساب"):tr("Sign in","تسجيل الدخول")}</button>{authMode!=="recover"&&<button type="button" onClick={()=>{setAuthMode("recover");setNotice("");}}>{tr("Forgot password?","نسيت كلمة المرور؟")}</button>}</div><p role="status">{notice}</p></form></section></main>;
  return <div dir={direction(ar?"ar":"en")} lang={ar?"ar":"en"} className="up-space min-h-screen bg-slate-50 text-slate-900">
    <header className="up-header sticky top-0 z-20 flex flex-wrap items-center gap-4 border-b bg-white px-5 py-4">
      <button className="md:hidden rounded border px-3 py-2" onClick={()=>setMenu(!menu)} aria-label={tr("Toggle navigation","فتح القائمة")} aria-expanded={menu}>☰</button>
      <button className="text-xl font-black tracking-tight" onClick={()=>go(management?"Overview":"Welcome")}><img className="up-logo" src="/up-logo.svg" alt="UNIX PLUS"/><img className="up-mini" src="/up-mark.svg" alt="UP"/></button>
      <div className="hidden flex-1 flex-wrap gap-4 text-sm lg:flex">{!management && top.map(([en,a])=><button key={en} onClick={()=>go(en)} className="hover:text-teal-700">{tr(en,a)}</button>)}</div>
      <div className="ms-auto flex gap-2 text-sm"><button className="rounded-lg border px-3 py-2" onClick={()=>setAr(!ar)}>{ar?"English":"العربية"}</button>{allowed && <button className="rounded-lg bg-slate-900 px-3 py-2 text-white" onClick={()=>{setManagement(!management);go(management?"Welcome":"Overview");}}>{management?tr("Student preview","واجهة المتدرب"):tr("Admin preview","واجهة الإدارة")}</button>}<button onClick={()=>{sessionStorage.removeItem("unix-refresh");void signOut(session.access_token).catch(()=>{});setSession(null);setInstructor(false);setAuthOpen(false);setAllowed(false);setManagement(false);setPage("Welcome");setPassword("");}}>{tr("Sign out","خروج")}</button></div>
    </header>
    <div className="mx-auto flex max-w-[1600px]">
      <aside className={(menu?"block":"hidden")+" absolute z-10 w-64 shrink-0 border-e bg-white p-4 shadow-lg md:static md:block md:shadow-none"}>
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">{management?tr("Management","الإدارة"):tr("Learning space","مساحة التعلم")}</p>
        <nav aria-label={tr("Sections","الأقسام")} className="space-y-1">{nav.map(([en,a])=><button key={en} onClick={()=>go(en)} aria-current={page===en?"page":undefined} className={"block w-full rounded-lg px-3 py-2.5 text-start text-sm "+(page===en?"bg-teal-50 font-bold text-teal-800":"text-slate-600 hover:bg-slate-100")}>{tr(en,a)}</button>)}</nav>
        {!management && <nav className="mt-4 space-y-1 border-t pt-4 lg:hidden">{top.map(([en,a])=><button key={en} onClick={()=>go(en)} className="block w-full px-3 py-2 text-start text-sm">{tr(en,a)}</button>)}</nav>}
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-9"><Suspense fallback={<p role="status">{tr("Loading…","جاري التحميل…")}</p>}>
        <p className="mb-4 text-sm">{session.user.email} · {memberships.join(", ") || tr("No active grants","لا توجد عضويات نشطة")}</p>{home ? <>
          {management&&<section className="rounded-3xl bg-slate-900 p-8 text-white md:p-12"><p className="mb-4 text-xs font-bold tracking-widest text-teal-300">KNOWLEDGE · GROWTH · IMPACT</p><h1 className="text-3xl font-bold md:text-5xl">{management?tr("Your business at a glance","أعمالك في نظرة واحدة"):tr("Your next chapter starts here.","رحلتك القادمة تبدأ هنا.")}</h1><p className="mt-4 max-w-xl text-slate-300">{management?tr("Learning, operations and sales in one workspace.","التعليم والتشغيل والمبيعات في مساحة واحدة."):tr("Build practical skills. Create real projects. Keep growing.","طوّر مهاراتك العملية ونفّذ مشروعات حقيقية.")}</p><button onClick={()=>go(management?"Courses & Diplomas":"Courses")} className="mt-7 rounded-xl bg-teal-300 px-5 py-3 font-bold text-slate-900">{management?tr("Manage programs","إدارة البرامج"):tr("Explore courses","استكشف البرامج")} ↗</button></section>}
          {!management?<StudentHome session={session} ar={ar} go={go}/>:<><ExecutiveDashboard session={session} ar={ar} go={go}/><ExecutiveReports session={session} ar={ar} go={go}/></>}</> : <section className="rounded-2xl border bg-white p-6"><h1 className="text-3xl font-bold">{label?tr(label[0],label[1]):page}</h1>{management&&page==="Search" && <><input aria-label="Search sections" className="mt-5 w-full rounded-lg border p-3" value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr("Search sections","ابحث في الأقسام")}/><div className="mt-4 grid gap-2">{admin.filter(x=>x.join(" ").toLowerCase().includes(search.toLowerCase())).map(([en,a])=><button key={en} className="rounded border p-3 text-start" onClick={()=>go(en)}>{tr(en,a)}</button>)}</div></>}{!management&&instructor&&page==="Instructor Dashboard"&&<ManagementWorkspace key={page} session={session} ar={ar} page={page}/>}{management&&allowed&&["Workshops & Events","Projects & Assessments","Certificates","Student Services","Attendance","CRM & Leads","Orders & Payments","Memberships","Pricing & Discounts"].includes(page)&&<ManagementWorkspace key={page} session={session} ar={ar} page={page}/>}{management&&allowed&&page==="System Health"&&<SystemMaintenance session={session} ar={ar}/>}{management&&allowed&&page==="CRM & Leads"&&<SalesInsights session={session} ar={ar}/>}{!management&&page==="Pro Access"&&<div className="mt-4"><p>{memberships.includes("pro")?tr("Active Pro membership","العضوية المميزة نشطة"):tr("No active Pro membership","لا توجد عضوية مميزة نشطة")}</p><button className="rounded border p-3" onClick={()=>go("Support")}>{tr("Membership support","دعم العضوية")}</button></div>}{!management&&["YouTube Videos","YouTube Channel"].includes(page)&&<p role="status" className="mt-4">{tr("Channel link is not configured yet.","رابط القناة غير متاح حاليًا.")}</p>}{!management&&["Live Workshops","Events","Resources","Search","Bookmarks","Notifications","Messages","Profile","My Projects","Certifications","Support"].includes(page)&&<StudentWorkspace key={page} session={session} ar={ar} page={page==="Live Workshops"?"Events":page} go={go}/>}{["Courses","My Courses","Workshop Recordings","Courses & Diplomas","Groups & Instructors","Recordings & Resources"].includes(page)&&<LearningPanel key={page} session={session} ar={ar} page={page}/>}<button className="mt-8 rounded-lg border px-4 py-2" onClick={()=>go(management?"Overview":"Welcome")}>{tr("Back to overview","العودة للرئيسية")}</button></section>}
      </Suspense></main>
    </div>
  </div>;
}
