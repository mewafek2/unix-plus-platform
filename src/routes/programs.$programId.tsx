import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { request } from "../lib/platform-auth";
import { getLandingData, ProgramLanding, type PublicProgram } from "../components/program-landing";

export const Route = createFileRoute("/programs/$programId")({
  head: () => ({meta:[{title:"UNIX PLUS — تفاصيل البرنامج"},{name:"robots",content:"noindex"}]}),
  component: PublicProgramPage,
});
function PublicProgramPage() {
  const {programId}=Route.useParams();
  const [program,setProgram]=useState<PublicProgram|null>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"missing"|"error">("loading");
  useEffect(()=>{
    let active=true;
    setProgram(null);setStatus("loading");
    request<PublicProgram[]>("/rest/v1/programs?select=id,title_ar,title_en,kind&published=eq.true&id=eq."+encodeURIComponent(programId)+"&limit=1")
      .then(rows=>{if(active){setProgram(rows[0]??null);setStatus(rows[0]?"ready":"missing")}})
      .catch(()=>{if(active)setStatus("error")});
    return ()=>{active=false;};
  },[programId]);
  if(status!=="ready" || !program || program.id!==programId) {
    return <main className="unix-landing" lang="ar" dir="rtl" style={{padding:"60px 20px",textAlign:"center"}}><h1>{status==="missing"?"البرنامج غير متاح":status==="error"?"تعذر تحميل البرنامج":"جاري تحميل البرنامج…"}</h1><a href="/">العودة إلى البرامج</a></main>
  }
  return <ProgramLanding key={program.id} data={getLandingData(program)}/>;
}
