import {useEffect,useState} from "react";
import {request,type Session} from "../lib/platform-auth";
type Program={id:string;title_ar:string;title_en:string;kind:string;published:boolean};
type Group={id:string;name:string;starts_at:string|null;version_id:string};
type Lesson={id:string;title_ar:string;title_en:string;body:string;position:number;module_id:string};
export function LearningPanel({session,ar,page}:{session:Session;ar:boolean;page:string}){
 const [programs,setPrograms]=useState<Program[]>([]);
 const [groups,setGroups]=useState<Group[]>([]);
 const [lessons,setLessons]=useState<Lesson[]>([]);
 const [selected,setSelected]=useState<Lesson|null>(null);
 const [error,setError]=useState(false);
 const [loading,setLoading]=useState(true);
 const tr=(en:string,a:string)=>ar?a:en;
 useEffect(()=>{let live=true;setLoading(true);setError(false);
 Promise.all([request<Program[]>("/rest/v1/programs?select=*",session.access_token),request<Group[]>("/rest/v1/learning_groups?select=id,name,starts_at,version_id",session.access_token),request<Lesson[]>("/rest/v1/lessons?select=*&order=position",session.access_token)]).then(([p,g,l])=>{if(live){setPrograms(p);setGroups(g);setLessons(l);}}).catch(()=>{if(live)setError(true);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[session.access_token,page]);
 if(loading)return <p>{tr("Loading learning workspace…","جاري تحميل مساحة التعلم…")}</p>;
 if(error)return <p role="alert">{tr("Unable to load learning data","تعذر تحميل البيانات التعليمية")}</p>;
 return <div className="mt-6 space-y-6"><p className="text-sm text-teal-700">{tr("Live database","بيانات قاعدة البيانات الفعلية")}</p>
 {page!=="My Courses"&&page!=="Groups & Instructors"&&<div className="grid gap-4 sm:grid-cols-2">{programs.map(p=><article key={p.id} className="rounded-xl border p-5"><h2 className="font-bold">{ar?p.title_ar:p.title_en}</h2><p>{p.kind}</p><p>{p.published?tr("Published","منشور"):tr("Draft","مسودة")}</p></article>)}{!programs.length&&<p>{tr("No programs yet","لا توجد برامج حتى الآن")}</p>}</div>}
 {page!=="Courses"&&<><h2 className="font-bold">{tr("Groups","المجموعات")}</h2>{groups.map(g=><article key={g.id} className="rounded-xl border p-4">{g.name}<p>{g.starts_at?new Date(g.starts_at).toLocaleDateString():tr("Not scheduled","لم يحدد الموعد")}</p></article>)}{!groups.length&&<p>{tr("No groups available","لا توجد مجموعات متاحة")}</p>}<h2 className="font-bold">{tr("Accessible lessons","الدروس المتاحة")}</h2>{lessons.map(l=><button key={l.id} className="block w-full rounded border p-3 text-start" onClick={()=>setSelected(l)}>{ar?l.title_ar:l.title_en}</button>)}{selected&&<article className="rounded-xl bg-slate-50 p-5"><h3 className="font-bold">{ar?selected.title_ar:selected.title_en}</h3><p className="whitespace-pre-wrap">{selected.body}</p></article>}</>}
 </div>;
}
