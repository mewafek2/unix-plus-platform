import { useRef, useState, type FormEvent } from "react";
import "./program-landing.css";

export type PublicProgram = { id: string; title_ar: string; title_en: string; kind: string };
export type LandingData = {
  title: string; description: string; subtitle: string;
  organizer: { name: string; description: string; image: string };
  cover?: { src: string; alt: string };
  panels: { src: string; alt: string; label: string; title: string; description: string }[];
  outline: { label: string; title: string; description: string }[];
  samplePrice?: number;
};
const organizer = {name:"UNIX PLUS",description:"تدريب عملي يساعدك على تطبيق الذكاء الاصطناعي في عملك، خطوة بخطوة.",image:"/up-mark.svg"};
const outline = [
  {label:"اليوم الأول",title:"خلّي العميل يشوف منتجك بعين تانية",description:"تجهيز المشاهد والإضاءة وصور المنتجات."},
  {label:"اليوم الثاني",title:"اعمل إعلان يخلي العميل يعرف يطلب",description:"تصميم الإعلان وكتابة الرسالة البيعية المناسبة."},
  {label:"اليوم الثالث",title:"أخرج فيديو إعلانك بإيدك",description:"من فكرة المشهد إلى فيديو إعلان قصير."},
];
export function getLandingData(program: PublicProgram): LandingData {
  const isAds = program.id === "514b4735-581e-42f0-a0a1-0e5189833f1b";
  if (!isAds) return {title:program.title_ar || program.title_en,description:"تعرّف على البرنامج وسجّل اهتمامك عند تفعيل التسجيل.",subtitle:program.kind === "workshop" ? "ورشة تدريبية" : program.kind === "diploma" ? "دبلومة تدريبية" : "برنامج تدريبي",organizer,panels:[],outline:[]};
  return {
    title:"مخرج إعلانات بالذكاء الاصطناعي",subtitle:"من صورة منتجك إلى إعلان وفيديو إعلاني.",
    description:"ده متصوّر في ستوديو؟ في الورشة هتتعلم إزاي تحوّل صورة عادية لمنتجك إلى إعلان بصري وفيديو قصير. اتفرج على أمثلة الشغل، وشوف محتوى الأيام الثلاثة. ولو مناسب ليك، سجّل بياناتك في نهاية الصفحة.",
    organizer,cover:{src:"/landing/cover.webp",alt:"إعلان ورشة أخرج إعلانك"},
    panels:[
      {src:"/landing/sneaker.webp",alt:"ثلاثة مشاهد سينمائية لحذاء داخل المنزل",label:"اليوم الأول",title:outline[0]!.title,description:"صورة واحدة من منتجك، ومشاهد مختلفة تحكي قصصًا جديدة."},
      {src:"/landing/cake.webp",alt:"إعلان الورشة بصورة كيكة بطلة الفيلم",label:"اليومان الثاني والثالث",title:outline[1]!.title,description:"حوّل فكرتك إلى تصميم إعلاني واضح، وتعلّم إخراج الفيديو بإيدك."}
    ],outline,samplePrice:400,
  };
}
export function ProgramLanding({data}: {data:LandingData}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [image,setImage] = useState<{src:string;alt:string}|null>(null);
  const [message,setMessage] = useState(false);
  const enlarge=(src:string,alt:string)=>{setImage({src,alt});modal.current?.showModal()};
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setMessage(true);};
  return <div className="unix-landing" lang="ar">
    <div className="ul-shell">
      <aside className="ul-profile" aria-label="الجهة المنظمة">
        <div className="ul-brand"><img src={data.organizer.image} alt={data.organizer.name}/></div>
        <h2>{data.organizer.name}</h2><p>{data.organizer.description}</p>
        <div className="ul-links"><a href="/">البرامج</a><a href="#registration">التسجيل</a></div>
      </aside>
      <main className="ul-feed" id="program">
        {data.cover && <div className="ul-hero"><img src={data.cover.src} alt={data.cover.alt}/><div className="ul-hero-copy"><small>ورشة أونلاين</small><strong>{data.title}</strong><span>{data.subtitle}</span></div><a href="/" className="ul-back" aria-label="الرجوع للبرامج">‹</a></div>}
        <h1 className="ul-title">{data.title}</h1>
        <p className="ul-intro">{data.description}</p>
        <a className="ul-cta" href="#registration">سجّل بياناتك</a>
        {!!data.panels.length && <section className="ul-panels" aria-label="معرض البرنامج">
          {data.panels.map(panel=><article className="ul-card" key={panel.src}>
            <button type="button" className="ul-image-button" aria-label={"تكبير: "+panel.alt} onClick={()=>enlarge(panel.src,panel.alt)}><img src={panel.src} alt={panel.alt} loading="lazy"/></button>
            <div className="ul-card-copy"><div className="ul-kicker">{panel.label}</div><h2>{panel.title}</h2><p>{panel.description}</p></div>
          </article>)}
        </section>}
        {!!data.outline.length && <section className="ul-outline"><h2>هنتعلم إيه؟</h2>{data.outline.map(day=><div className="ul-day" key={day.label}><small>{day.label}</small><h3>{day.title}</h3><p>{day.description}</p></div>)}</section>}
        {data.samplePrice!=null && <section className="ul-price"><h2>سعر الورشة</h2><div className="ul-price-row"><strong>{data.samplePrice}</strong><span>جنيه مصري</span></div><p>سعر تجريبي لأغراض المعاينة فقط، وليس عرضًا نهائيًا.</p><a className="ul-cta" href="#registration">احجز مكانك</a></section>}
        <section className="ul-reg" id="registration"><h2>سجّل بياناتك للتواصل مع فريقنا</h2><p>املأ البيانات وسيتواصل معك الفريق بعد تفعيل التسجيل.</p>
          <form className="ul-form" onSubmit={submit}>
            <label>الاسم<input name="name" type="text" placeholder="اسمك بالكامل" required maxLength={100}/></label>
            <label>البريد الإلكتروني<input name="email" type="email" placeholder="name@example.com" dir="ltr" required/></label>
            <label>رقم الهاتف<input name="phone" type="tel" placeholder="01xxxxxxxxx" dir="ltr" required/></label>
            <label>ما مجال عملك؟<select required name="occupation" defaultValue=""><option value="" disabled>اختر مجال عملك</option><option>صاحب مشروع أو متجر</option><option>موظف</option><option>تسويق وصناعة محتوى</option><option>معلم أو مدرب</option><option>مجال آخر</option></select></label>
            <label className="ul-checkbox"><input type="checkbox" required/>أوافق على التواصل معي بخصوص البرنامج.</label>
            <button className="ul-cta" type="submit">سجّل بياناتك</button>
            {message && <p className="ul-result" role="status">تم التحقق من البيانات في المعاينة فقط. لا يوجد تسجيل فعلي.</p>}
          </form>
          <p className="ul-preview-note">معاينة فقط — لا يتم إرسال أو حفظ أي بيانات.</p>
        </section>
        <footer className="ul-footer">UNIX PLUS · Knowledge · Growth · Impact</footer>
      </main>
    </div>
    <dialog className="ul-lightbox" ref={modal} onClick={e=>{if(e.target===e.currentTarget)modal.current?.close();}}><button type="button" onClick={()=>modal.current?.close()}>إغلاق ×</button>{image&&<img src={image.src} alt={image.alt}/>}</dialog>
  </div>
}
