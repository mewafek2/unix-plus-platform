import {ArrowUpRight,Menu,X} from "lucide-react";
import {useEffect,useRef,useState} from "react";
import {request} from "../lib/platform-auth";
type Program={id:string;title_ar:string;title_en:string;kind:string};
export function GuestCatalog({ar,toggleLanguage,openAuth}:{ar:boolean;toggleLanguage:()=>void;openAuth:(mode:"login"|"signup")=>void}){
 const [programs,setPrograms]=useState<Program[]>([]);
 const [status,setStatus]=useState("loading");
 const [search,setSearch]=useState("");
 const tr=(en:string,a:string)=>ar?a:en;
 useEffect(()=>{let live=true;request<Program[]>("/rest/v1/programs?select=id,title_ar,title_en,kind&published=eq.true").then(p=>{if(live){setPrograms(p);setStatus("ready");}}).catch(()=>{if(live)setStatus("error");});return()=>{live=false;};},[]);
 const [menu,setMenu]=useState(false);
 const [topic,setTopic]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const home=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const root=home.current;
   if(!root||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   for(const key of ["u","p"]){
     const target=root.querySelector<HTMLElement>(".join-"+key);
     const source=root.querySelector<HTMLElement>(".origin-"+key);
     if(!target||!source||!target.animate)continue;
     const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
     target.animate([{transform:"translate("+(a.left-b.left)+"px,"+(a.top-b.top)+"px) scale(.35)",opacity:0},{opacity:1,offset:.23},{transform:"translate(0,0) scale(1)",opacity:1}],{duration:850,delay:key==="u"?80:190,easing:"cubic-bezier(.22,.8,.2,1)",fill:"backwards"});
   }
 },[]);
 const topics=[
 ["APPLIED AI","الذكاء الاصطناعي التطبيقي",tr("Use AI to research, draft and produce visual content.","اتعلّم إزاي تبحث وتكتب وتنتج محتوى بصري باستخدام أدوات الذكاء الاصطناعي.")],
 ["DATA ANALYSIS","تحليل البيانات",tr("Clean a sales file, measure performance and build a dashboard.","نظّف ملف مبيعات واحسب مؤشرات الأداء واعرضها في لوحة تفاعلية.")],
 ["MARKETING","التسويق الرقمي",tr("Turn a product brief into a campaign for a specific audience.","حوّل فكرة منتج لحملة إعلانية تناسب جمهورك.")],
 ["WORKSHOPS","الورش العملية",tr("Explore hands-on workshops in the catalog.","هنا تقدر تتابع الورش العملية المتاحة في دليل البرامج.")],
 ["PROJECTS","المشروعات",tr("Sign in to submit projects and see instructor feedback.","سجّل دخولك وافتح «مشروعاتي» لتسليم مشروعك ومتابعة ملاحظات المدرب.")],
 ["ABOUT US","عن المنصة",tr("UNIX PLUS brings your lessons, recordings, files and projects together.","يونكس بلس منصة تدريب عملي بتجمع دروسك وتسجيلاتك وملفاتك ومشروعاتك في مكان واحد.")]
 ] as const;
 const show=(i:number)=>{setTopic(i);setMenu(false);dialog.current?.showModal()};
 const selected=topics[topic]??topics[0];
 const cards=(items:number[])=>items.map(i=>{
  const t=topics[i]!;
  return <button className={"tile pic"+(i+1)} key={i} onClick={()=>show(i)}>
    <span className="photo"/><strong dir="ltr">{t[0]}</strong>
    <span className="under">{ar?t[1]:tr("Explore","استكشف")}<ArrowUpRight/></span>
  </button>
 });
 const brand=(origin=false)=><span className="wordmark" dir="ltr"><img src="/up-mark.svg" alt=""/><span><span><b className={origin?"origin-u":""}>U</b>NIX</span><span><b className={origin?"origin-p":""}>P</b>LUS</span></span></span>;
 const matches=programs.filter(p=>(p.title_ar+" "+p.title_en).toLowerCase().includes(search.trim().toLowerCase()));
 const workshops=programs.filter(p=>p.kind==="workshop");
 const kind=(k:string)=>k==="workshop"?tr("Workshop","ورشة"):k==="diploma"?tr("Diploma","دبلومة"):tr("Course","كورس");
 return <div ref={home} className="studio" lang={ar?"ar":"en"} dir="ltr" onKeyDown={e=>{if(e.key==="Escape")setMenu(false)}}>
  <div className="frame">
   <header><a href="#home" aria-label="UNIX PLUS">{brand(true)}</a>
    <nav dir={ar?"rtl":"ltr"}>
     <button aria-label={tr("Menu","القائمة")} aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
     <a href="#catalog">{tr("Programs","البرامج")}</a>
     <button onClick={()=>show(3)}>{tr("Workshops","الورش")}</button>
     <button onClick={()=>openAuth("login")}>{tr("Sign in","تسجيل الدخول")}</button>
     <button className="language" onClick={toggleLanguage}>{ar?"EN":"عربي"}</button>
    </nav>
    {menu&&<div className="drawer" dir={ar?"rtl":"ltr"}>
     <button onClick={()=>openAuth("signup")}>{tr("Create account","إنشاء حساب")}</button>
     <button onClick={()=>show(4)}>{tr("Projects","المشروعات")}</button>
     <button onClick={()=>show(5)}>{tr("About us","عن المنصة")}</button>
     <a href="#verify" onClick={()=>setMenu(false)}>{tr("Verify certificate","التحقق من الشهادة")}</a>
     <button onClick={()=>{toggleLanguage();setMenu(false)}}>{ar?"English":"العربية"}</button>
    </div>}
   </header>
   <section id="home">
    <div className="pitch">
     <span className="ghost" aria-hidden="true">LEARNING</span>
     <h1>LEVEL UP<b>.</b><small>YOUR FUTURE</small></h1>
     <p dir="auto">{tr("Build skills. Shape your future.","ارتقِ بمهاراتك واصنع مستقبلك")}</p>
     <button className="under" onClick={()=>openAuth("signup")}>{tr("Start your journey","ابدأ رحلتك")}<ArrowUpRight/></button>
    </div>
    <div className="heroArt"><span className="photo"/><div className="monogram"><strong><b className="join-u">U</b><b className="join-p">P</b></strong><span><b>U</b>NIX <b>P</b>LUS</span></div></div>
    <span className="ghost end" aria-hidden="true">EDUCATION</span>
   </section>
  </div>
  <section id="catalog" dir={ar?"rtl":"ltr"}>
   <h3>{tr("Available programs","البرامج المتاحة")}{status==="ready"&&programs.length>0&&<b>{programs.length}</b>}</h3>
   {programs.length>3&&<input aria-label={tr("Search","بحث")} value={search} onChange={e=>setSearch(e.target.value)} placeholder={tr("Search programs","ابحث عن برنامج")}/>}
   {status==="loading"?<p role="status">{tr("Loading…","جاري التحميل…")}</p>:status==="error"?<p role="alert">{tr("Catalog unavailable","تعذر تحميل البرامج")}</p>:matches.length?<div className="courses">{matches.map(p=><a key={p.id} className="course" href={"/programs/"+encodeURIComponent(p.id)}><em>{kind(p.kind)}</em><strong dir="auto">{ar?p.title_ar:p.title_en}</strong><span className="under">{tr("View details","عرض التفاصيل")}<ArrowUpRight/></span></a>)}</div>:<p>{programs.length?tr("No matches","لا توجد نتائج"):tr("New programs coming soon.","برامج جديدة قريبًا.")}</p>}
  </section>
  <section className="tracks"><div><h2>PROGRAMS</h2><a className="under" href="#catalog">{tr("All programs","البرامج التدريبية")}<ArrowUpRight/></a></div>{cards([0,1,2])}</section>
  <section className="duo">{cards([3,4])}</section>
  <div className="ending"><section><h2>READY TO<br/>LEVEL UP?</h2><button className="under" onClick={()=>openAuth("login")}>{tr("Sign in","تسجيل الدخول")}<ArrowUpRight/></button></section>
   <button className="about pic5" onClick={()=>show(5)}><span className="photo"/><h2>ABOUT US</h2><ArrowUpRight/></button></div>
  <footer>{brand()}<span>KNOWLEDGE · GROWTH · IMPACT</span><a href="#verify">{tr("Verify certificate","التحقق من الشهادة")}</a></footer>
  <dialog ref={dialog} dir={ar?"rtl":"ltr"}>
   <button aria-label={tr("Close","إغلاق")} onClick={()=>dialog.current?.close()}><X/></button>
   <h3>{ar?selected[1]:selected[0]}</h3><p>{selected[2]}</p>
   {topic===3&&status==="ready"&&(workshops.length?workshops.map(p=><a key={p.id} className="result" href={"/programs/"+encodeURIComponent(p.id)} onClick={()=>dialog.current?.close()}>{ar?p.title_ar:p.title_en} ↗</a>):<p>{tr("No workshops listed yet.","لا توجد ورش منشورة حاليًا.")}</p>)}
   {topic===4?<button className="under" onClick={()=>openAuth("login")}>{tr("Sign in","تسجيل الدخول")} ↗</button>:<a className="under" href="#catalog" onClick={()=>dialog.current?.close()}>{tr("View catalog","تصفّح البرامج")} ↗</a>}
  </dialog>
 </div>;
}
