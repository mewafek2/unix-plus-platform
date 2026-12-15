import { BookOpen, CirclePlay, FolderOpen, LifeBuoy, Users } from "lucide-react";
import {useEffect,useState} from "react";
import {request,type Session} from "../lib/platform-auth";
type Row={id:string;[key:string]:unknown};
export function StudentHome({session,ar,go}:{session:Session;ar:boolean;go:(page:string)=>void}){
 const [data,setData]=useState<{lessons:Row[];groups:Row[];progress:{lesson_id:string}[]}|null>(null);
 const [error,setError]=useState(false);
 const tr=(en:string,a:string)=>ar?a:en;
 useEffect(()=>{let live=true;const token=session.access_token;Promise.all([request<Row[]>("/rest/v1/lessons?select=id,title_ar,title_en,position&order=position",token),request<Row[]>("/rest/v1/learning_groups?select=id,name,starts_at",token),request<{lesson_id:string}[]>("/rest/v1/lesson_progress?select=lesson_id&user_id=eq."+encodeURIComponent(session.user.id),token)]).then(([lessons,groups,progress])=>{if(live){setData({lessons,groups,progress});setError(false);}}).catch(()=>{if(live)setError(true);});return()=>{live=false;};},[session.access_token,session.user.id]);
 if(error)return <p role="alert" className="mt-6">{tr("Unable to load your learning space.","تعذر تحميل مساحة التعلم.")}</p>;
 if(!data)return <p role="status" className="mt-6">{tr("Loading your learning space…","جاري تحميل مساحة التعلم…")}</p>;
 const done=new Set(data.progress.map(p=>p.lesson_id));const completed=data.lessons.filter(l=>done.has(l.id)).length;const percent=data.lessons.length?Math.round(completed/data.lessons.length*100):0;const next=data.lessons.find(l=>!done.has(l.id));
 const shortcuts = [
  {id:"My Courses", icon:BookOpen,label:tr("My courses","كورساتي"),hint:tr("Lessons and modules","الدروس والوحدات")},
  {id:"Workshop Recordings",icon:CirclePlay,label:tr("Recordings","التسجيلات"),hint:tr("Replay a session","راجع محاضرة")},
  {id:"Resources",icon:FolderOpen,label:tr("Resources","المصادر"),hint:tr("Files and links","الملفات والروابط")},
  {id:"Support",icon:LifeBuoy,label:tr("Support","الدعم"),hint:tr("Ask for help","اطلب مساعدة")}
 ];
 return <section className="space-y-7">
   <article className="up-hero">
    <div>
     <p className="up-kicker" dir="ltr">UP · LEARNING SPACE</p>
     <h1>{next?tr("Pick up where you left off","كمّل من مكانك"):tr("Your learning space","مساحة تعلّمك")}</h1>
     <p className="my-5 text-slate-200" dir="auto">{next?String(next[ar?"title_ar":"title_en"]):data.lessons.length?tr("You finished all available lessons.","أكملت كل الدروس المتاحة."):tr("Your courses and recordings will appear here when you enroll.","هتلاقي كورساتك وتسجيلاتك هنا بعد التسجيل في مجموعتك.")}</p>
     <button className="up-action" onClick={()=>go("My Courses")}>{tr("Open my courses","افتح كورساتي")}</button>
    </div>
    <div className="up-ring" role="progressbar" aria-label={tr("Lesson progress","تقدّم الدروس")} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} style={{background:"conic-gradient(#ff762f "+percent+"%, #ffffff26 0)"}}>
     <div><strong dir="ltr">{percent}%</strong><span>{tr("Lessons complete","الدروس المكتملة")}</span><b dir="ltr">{completed} / {data.lessons.length}</b></div>
    </div>
   </article>
   <nav className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label={tr("Shortcuts","اختصارات")}>
   {shortcuts.map(({id,icon:Icon,label,hint})=><button key={id} className="up-shortcut" onClick={()=>go(id)}><Icon size={25} aria-hidden="true"/><strong>{label}</strong><span>{hint}</span></button>)}
   </nav>
   <article className="rounded-2xl border bg-white p-6">
   <h2 className="flex items-center gap-3 text-xl font-bold"><Users aria-hidden="true"/>{tr("My groups","مجموعاتي")} · {data.groups.length}</h2>
   {data.groups.map(g=><p key={g.id} className="mt-4 flex flex-wrap justify-between gap-2 border-t pt-4"><bdi>{String(g["name"])}</bdi><span>{g["starts_at"]?new Date(String(g["starts_at"])).toLocaleDateString(ar?"ar-EG":"en-GB"):""}</span></p>)}
   {!data.groups.length&&<p className="mt-4 text-slate-600">{tr("Already enrolled? Contact support to link your group.","لو سجلت بالفعل ومجموعتك مش ظاهرة، تواصل مع الدعم.")}</p>}
   </article>
 </section>;
}
