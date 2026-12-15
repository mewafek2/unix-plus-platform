import {useState} from "react";
export function ResourcePreview({url,ar}:{url:string;ar:boolean}){
 const [open,setOpen]=useState(false);
 const [expanded,setExpanded]=useState(false);
 const tr=(en:string,a:string)=>ar?a:en;
 let safe:string;
 try{const parsed=new URL(url);if(parsed.protocol!=="https:"||parsed.username||parsed.password)return null;safe=parsed.href;}catch{return null;}
 return <section className="my-3 rounded-xl border bg-white p-3"><div className="flex flex-wrap items-center gap-3"><button className="rounded-lg bg-teal-700 px-4 py-2 text-white" onClick={()=>setOpen(!open)}>{open?tr("Close preview","إغلاق المعاينة"):tr("Preview inside platform","معاينة داخل المنصة")}</button>{open&&<button className="rounded border px-3 py-2" onClick={()=>setExpanded(!expanded)}>{expanded?tr("Reduce","تصغير"):tr("Expand","تكبير")}</button>}<a href={safe} target="_blank" rel="noopener noreferrer" className="text-sm text-teal-700 underline">{tr("Open separately","فتح في نافذة مستقلة")}</a></div>{open&&<><iframe key={safe} src={safe} title={tr("Learning resource preview","معاينة المصدر التعليمي")} sandbox="allow-scripts" referrerPolicy="no-referrer" className={"mt-3 w-full rounded-lg border bg-slate-50 "+(expanded?"h-[85vh]":"h-[520px]")}/><p className="mt-2 text-xs text-slate-500">{tr("PDF and HTML preview depends on browser and source permissions. If blank, open separately.","تعتمد معاينة ملفات PDF وصفحات HTML على المتصفح وسماح المصدر بالتضمين. إذا لم يظهر المحتوى افتحه في نافذة مستقلة.")}</p></>}</section>;
}
