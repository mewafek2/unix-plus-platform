import {useEffect,useState} from "react";
import {ResourcePreview} from "./resource-preview";
import {request,roles,canManage,uploadLearningFile,signedLearningFile,type Session} from "../lib/platform-auth";
type RecordRow={id:string;[key:string]:unknown};
type Field={key:string;en:string;ar:string;type?:string;options?:string[];ref?:string};
type Spec={table:string;en:string;ar:string;fields:Field[]};
const titles:Field[]=[{key:"title_ar",en:"Arabic title",ar:"العنوان العربي"},{key:"title_en",en:"English title",ar:"العنوان الإنجليزي"}];
const specs:Spec[]=[
{table:"programs",en:"Programs",ar:"البرامج",fields:[...titles,{key:"kind",en:"Type",ar:"النوع",options:["course","diploma","workshop"]},{key:"published",en:"Published",ar:"منشور",type:"boolean"}]},
{table:"program_versions",en:"Versions",ar:"الإصدارات",fields:[{key:"program_id",en:"Program",ar:"البرنامج",ref:"programs"},{key:"version",en:"Version",ar:"الإصدار",type:"number"}]},
{table:"modules",en:"Modules",ar:"الوحدات",fields:[{key:"version_id",en:"Version",ar:"الإصدار",ref:"program_versions"},...titles,{key:"position",en:"Position",ar:"الترتيب",type:"number"}]},
{table:"lessons",en:"Lessons",ar:"الدروس",fields:[{key:"module_id",en:"Module",ar:"الوحدة",ref:"modules"},...titles,{key:"position",en:"Position",ar:"الترتيب",type:"number"},{key:"body",en:"Content",ar:"المحتوى",type:"textarea"}]},
{table:"learning_groups",en:"Groups",ar:"المجموعات",fields:[{key:"version_id",en:"Version",ar:"الإصدار",ref:"program_versions"},{key:"name",en:"Name",ar:"الاسم"},{key:"starts_at",en:"Start",ar:"البداية",type:"datetime-local"}]},
{table:"learning_resources",en:"Resources",ar:"المصادر",fields:[{key:"lesson_id",en:"Lesson",ar:"الدرس",ref:"lessons"},{key:"title",en:"Title",ar:"العنوان"},{key:"description",en:"Description",ar:"الوصف",type:"textarea"},{key:"external_url",en:"HTTPS link (public resources only)",ar:"رابط مصدر عام فقط",type:"url"}]}
];
export function LearningPanel({session,ar,page}:{session:Session;ar:boolean;page:string}){
 const [file,setFile]=useState<File|null>(null);
 const [privatePreview,setPrivatePreview]=useState<{id:string;url:string}|null>(null);
 const [data,setData]=useState<Record<string,RecordRow[]>>({});
 const [admin,setAdmin]=useState(false);
 const [tab,setTab]=useState("programs");
 const [edit,setEdit]=useState<string|null>(null);
 const [form,setForm]=useState<Record<string,string>>({});
 const [selected,setSelected]=useState<RecordRow|null>(null);
 const [completed,setCompleted]=useState<string[]>([]);
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [revision,setRevision]=useState(0);
 const tr=(en:string,a:string)=>ar?a:en;
 const token=session.access_token;
 useEffect(()=>{
 if(!privatePreview)return;
 const resource=(data.learning_resources??[]).find(r=>r.id===privatePreview.id);
 if(!resource||typeof resource.storage_path!=="string")return;
 let active=true;
 const renew=async()=>{try{const url=await signedLearningFile(String(resource.storage_path),token);if(active)setPrivatePreview(current=>current?.id===resource.id?{id:resource.id,url}:current);}catch{if(active){setPrivatePreview(null);setNotice(ar?"تعذر تجديد الوصول للملف":"File access could not be renewed");}}};
 const timer=window.setTimeout(()=>void renew(),50*60*1000);
 return()=>{active=false;window.clearTimeout(timer);};
 },[privatePreview,token,data,ar]);
 const rows=(t:string)=>data[t]??[];
 const name=(r:RecordRow)=>String(r[ar?"title_ar":"title_en"]??r.name??r.title??r.version??r.id);
 const spec=specs.find(s=>s.table===tab)??specs[0]!;
 useEffect(()=>{let live=true;setBusy(true);setNotice("");Promise.all([roles(token),...specs.map(s=>request<RecordRow[]>("/rest/v1/"+s.table+"?select=*",token)),request<{lesson_id:string}[]>("/rest/v1/lesson_progress?select=lesson_id",token)]).then(result=>{if(!live)return;setAdmin(canManage(result[0] as Awaited<ReturnType<typeof roles>>));setData(Object.fromEntries(specs.map((s,i)=>[s.table,result[i+1] as RecordRow[]])));setCompleted((result[result.length-1] as {lesson_id:string}[]).map(x=>x.lesson_id));}).catch(()=>{if(live)setNotice(tr("Unable to load data","تعذر تحميل البيانات"));}).finally(()=>{if(live)setBusy(false);});return()=>{live=false;};},[token,revision]);
 const manage=admin&&["Courses & Diplomas","Groups & Instructors","Recordings & Resources"].includes(page);
 function reset(){setEdit(null);setForm({});setFile(null);setPrivatePreview(null); }
 async function save(){setBusy(true);setNotice("");try{const body:Record<string,unknown>={};for(const f of spec.fields){const v=form[f.key]??"";body[f.key]=f.type==="boolean"?v==="true":f.type==="number"?Number(v):f.type==="datetime-local"?(v?new Date(v).toISOString():null):f.type==="url"?(v||null):v;}if(tab==="learning_resources"&&file){body.storage_path=await uploadLearningFile(file,token);body.external_url=null;}await request("/rest/v1/"+tab+(edit?"?id=eq."+encodeURIComponent(edit):""),token,body,edit?"PATCH":"POST");reset();setRevision(x=>x+1);}catch{setNotice(tr("Save failed. Check fields and permissions.","تعذر الحفظ. راجع البيانات والصلاحيات."));}finally{setBusy(false);}}
 async function complete(id:string){setBusy(true);try{await request("/rest/v1/lesson_progress",token,{user_id:session.user.id,lesson_id:id});setCompleted(x=>[...x,id]);}catch{setNotice(tr("Unable to save progress","تعذر حفظ التقدم"));}finally{setBusy(false);}}
 return <div className="mt-6 space-y-5"><p role="status" className="text-sm text-teal-800">{notice|| (busy?tr("Working…","جاري التنفيذ…"):tr("Live database","بيانات فعلية"))}</p>
 {manage?<><div className="flex flex-wrap gap-2">{specs.map(s=><button key={s.table} className={"rounded-lg border px-3 py-2 "+(tab===s.table?"bg-teal-700 text-white":"")} onClick={()=>{setTab(s.table);reset();}}>{tr(s.en,s.ar)}</button>)}</div><form className="grid gap-4 rounded-xl border bg-slate-50 p-5 sm:grid-cols-2" onSubmit={e=>{e.preventDefault();void save();}}><h2 className="font-bold sm:col-span-2">{edit?tr("Edit","تعديل"):tr("Add new","إضافة جديد")}</h2>{spec.fields.map(f=><label key={f.key} className="block text-sm">{tr(f.en,f.ar)}{f.type==="boolean"?<input className="ms-3" type="checkbox" checked={form[f.key]==="true"} onChange={e=>setForm(x=>({...x,[f.key]:String(e.target.checked)}))}/>:f.ref||f.options?<select required className="mt-2 block w-full rounded border bg-white p-3" value={form[f.key]??""} onChange={e=>setForm(x=>({...x,[f.key]:e.target.value}))}><option value="">{tr("Select","اختر")}</option>{f.ref?rows(f.ref).map(r=><option key={r.id} value={r.id}>{name(r)}</option>):f.options?.map(v=><option key={v}>{v}</option>)}</select>:f.type==="textarea"?<textarea className="mt-2 block w-full rounded border bg-white p-3" value={form[f.key]??""} onChange={e=>setForm(x=>({...x,[f.key]:e.target.value}))}/>:<input required={f.type!=="url"&&f.type!=="datetime-local"} type={f.type??"text"} className="mt-2 block w-full rounded border bg-white p-3" value={form[f.key]??""} onChange={e=>setForm(x=>({...x,[f.key]:e.target.value}))}/>}</label>)}{tab==="learning_resources"&&<label className="block text-sm">{tr("Private PDF or HTML (20 MB max)","ملف PDF أو HTML خاص (حتى 20 ميجابايت)")}<input key={edit??"new"} type="file" accept=".pdf,.html,.htm" className="mt-2 block w-full" onChange={e=>setFile(e.target.files?.[0]??null)}/></label>}<button disabled={busy} className="rounded bg-teal-700 p-3 text-white">{tr("Save","حفظ")}</button><button type="button" onClick={reset}>{tr("Clear","مسح النموذج")}</button></form>{rows(tab).map(r=><article key={r.id} className="flex items-center justify-between rounded-xl border p-4"><span>{name(r)}</span><button className="text-teal-700" onClick={()=>{setEdit(r.id);setForm(Object.fromEntries(spec.fields.map(f=>[f.key,f.type==="datetime-local"?String(r[f.key]??"").slice(0,16):String(r[f.key]??"")])));}}>{tr("Edit","تعديل")}</button></article>)}</>:<>{page==="Courses"?rows("programs").filter(p=>p.published).map(p=><article key={p.id} className="rounded-xl border p-5">{name(p)}</article>):<><h2 className="font-bold">{tr("My groups","مجموعاتي")}</h2>{rows("learning_groups").map(g=><p key={g.id}>{name(g)}</p>)}<h2 className="font-bold">{tr("Lessons","الدروس")} · {completed.length}</h2>{rows("lessons").map(l=><button key={l.id} className="block w-full rounded border p-3 text-start" onClick={()=>{setPrivatePreview(null);setSelected(l);}}>{completed.includes(l.id)?"✓ ":""}{name(l)}</button>)}{selected&&<article className="rounded-xl border p-5"><h3 className="font-bold">{name(selected)}</h3><p className="my-4 whitespace-pre-wrap">{String(selected.body??"")}</p>{rows("learning_resources").filter(r=>r.lesson_id===selected.id).map(r=><div key={r.id} className="my-2"><p>{name(r)}</p><p>{String(r.description??"")}</p>{typeof r.storage_path==="string"?<><button className="rounded border px-3 py-2" onClick={async()=>{try{setPrivatePreview({id:r.id,url:await signedLearningFile(String(r.storage_path),token)});}catch{setNotice(tr("File unavailable","الملف غير متاح"));}}}>{tr("Open private file","فتح الملف الخاص")}</button>{privatePreview?.id===r.id&&<ResourcePreview key={r.id} url={privatePreview.url} ar={ar}/>}</>:null}{!r.storage_path&&typeof r.external_url==="string"&&r.external_url.startsWith("https://")&&<ResourcePreview url={r.external_url} ar={ar}/>}</div>)}<button disabled={busy||completed.includes(selected.id)} onClick={()=>void complete(selected.id)} className="mt-4 rounded bg-teal-700 p-3 text-white">{completed.includes(selected.id)?tr("Completed","مكتمل"):tr("Mark complete","إتمام الدرس")}</button></article>}</>}</>}
 </div>;
}
