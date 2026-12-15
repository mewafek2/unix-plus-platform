import {useEffect,useState} from "react";
import {request} from "../lib/platform-auth";
type Program={id:string;title_ar:string;title_en:string;kind:string};
export function GuestCatalog({ar,toggleLanguage,openAuth}:{ar:boolean;toggleLanguage:()=>void;openAuth:(mode:"login"|"signup")=>void}){
 const [programs,setPrograms]=useState<Program[]>([]);
 const [status,setStatus]=useState("loading");
 const [search,setSearch]=useState("");
 const tr=(en:string,a:string)=>ar?a:en;
 useEffect(()=>{let live=true;request<Program[]>("/rest/v1/programs?select=id,title_ar,title_en,kind&published=eq.true").then(p=>{if(live){setPrograms(p);setStatus("ready");}}).catch(()=>{if(live)setStatus("error");});return()=>{live=false;};},[]);
 const matches=programs.filter(p=>(p.title_ar+" "+p.title_en).toLowerCase().includes(search.trim().toLowerCase()));
 return <div dir={ar?"rtl":"ltr"} lang={ar?"ar":"en"} className="up-space">
 <header className="up-header flex items-center gap-6">
  <a href="#"><img className="up-logo" src="/up-logo.svg" alt="UNIX PLUS"/><img className="up-mini" src="/up-mark.svg" alt="UP"/></a>
  <a className="hidden sm:block" href="#catalog">{tr("Programs","البرامج")}</a>
  <div className="ms-auto flex items-center gap-4 text-sm">
   <button onClick={toggleLanguage}>{ar?"English":"العربية"}</button>
   <button onClick={()=>openAuth("login")}>{tr("Sign in","دخول")}</button>
   <button className="up-action" onClick={()=>openAuth("signup")}>{tr("Join","انضم إلينا")}</button>
  </div>
 </header>
 <main className="mx-auto max-w-7xl px-4 py-6 md:p-10">
  <section className="up-hero up-guest">
   <div>
    <p className="up-kicker" dir="ltr">KNOWLEDGE · GROWTH · IMPACT</p>
    <h1>{tr("Learn a skill.","اتعلّم مهارة.")}<br/><em>{tr("Put it to work.","طبّقها في شغلك.")}</em></h1>
    <p className="my-6 max-w-md text-lg leading-8 text-slate-200">{tr("Find your courses, replay sessions and track each lesson in one place.","افتح كورساتك، راجع تسجيلات المحاضرات، وتابع تقدّمك درس ورا درس.")}</p>
    <div className="flex flex-wrap items-center gap-6">
     <button className="up-action" onClick={()=>openAuth("login")}>{tr("Go to my courses","ادخل على كورساتي")}</button>
     <a className="font-bold underline underline-offset-8" href="#catalog">{tr("Explore programs","استكشف البرامج")}</a>
    </div>
   </div>
   <div aria-hidden="true" className="up-orbit"><img src="/up-mark.svg" alt=""/></div>
  </section>
  <section id="catalog" className="scroll-mt-24 pt-10">
   <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
    <h2 className="text-2xl font-bold">{tr("Training programs","البرامج التدريبية")}</h2>
    {programs.length>0&&<input aria-label={tr("Search programs","البحث في البرامج")} value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr("Search programs","ابحث عن برنامج")} className="w-full max-w-sm rounded-xl border bg-white p-3"/>}
   </div>
   {status==="loading"?<p role="status">{tr("Loading…","جاري التحميل…")}</p>:status==="error"?<p role="alert">{tr("Catalog unavailable","تعذر تحميل البرامج")}</p>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {matches.map(p=><article key={p.id} className="rounded-2xl border bg-white p-6">
     <p className="mb-3 font-bold text-orange-800">{ar?(p.kind==="course"?"كورس":p.kind==="workshop"?"ورشة":"دبلومة"):p.kind}</p>
     <h3 className="text-xl font-bold" dir="auto">{ar?p.title_ar:p.title_en}</h3>
     <button onClick={()=>openAuth("signup")} className="up-action mt-5">{tr("Create account","إنشاء حساب")}</button>
    </article>)}
    {!matches.length&&<div className="col-span-full rounded-2xl border bg-white p-6" role="status">{programs.length?tr("No matching programs.","مفيش برامج مطابقة للبحث."):tr("New programs coming soon. Already enrolled? Sign in to access your courses.","برامج جديدة قريبًا. لو أنت متدرب مسجّل، ادخل على حسابك علشان تشوف كورساتك.")}</div>}
   </div>}
  </section>
 </main>
 </div>;
}
