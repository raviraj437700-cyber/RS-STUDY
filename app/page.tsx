"use client";
import {useEffect,useMemo,useState} from "react";
import {ArrowLeft,ArrowUpRight,BookOpen,GraduationCap,Layers3,Search,FileText,Download,Sparkles,Menu,X,BookMarked,ChevronRight,Home,Atom,FlaskConical,Calculator,Palette,Orbit,Stars} from "lucide-react";
import {catalog} from "@/lib/catalog";
import {createClient} from "@supabase/supabase-js";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db=url&&key?createClient(url,key):null;

export default function HomePage(){
 const [step,setStep]=useState("class"),[cls,setCls]=useState(""),[stream,setStream]=useState(""),[subject,setSubject]=useState<any>(null),[search,setSearch]=useState(""),[materials,setMaterials]=useState<any[]>([]),[menu,setMenu]=useState(false);
 useEffect(()=>{if(db)db.from("study_materials").select("*").eq("is_published",true).then(({data})=>setMaterials(data||[]));},[]);
 const subjects=useMemo(()=>{const c=(catalog as any)[cls];return c?(cls==="10"?c.General:c[stream])||[]:[];},[cls,stream]);
 const matching=subjects.filter((s:any)=>s.name.toLowerCase().includes(search.toLowerCase()));
 const back=()=>{if(step==="chapter")setStep("subject");else if(step==="subject")setStep(cls==="10"?"class":"stream");else if(step==="stream")setStep("class");};
 const reset=()=>{setStep("class");setCls("");setStream("");setSubject(null);setSearch("");};
 const track=(type:string,sub?:string,ch?:string)=>{if(!db)return;let id=localStorage.getItem("rs_visitor");if(!id){id=crypto.randomUUID();localStorage.setItem("rs_visitor",id);}db.from("analytics_events").insert({visitor_id:id,event_type:type,class_level:cls||null,stream:stream||null,subject:sub||null,chapter:ch||null});};
 useEffect(()=>{if(db){let id=localStorage.getItem("rs_visitor");if(!id){id=crypto.randomUUID();localStorage.setItem("rs_visitor",id);}db.from("analytics_events").insert({visitor_id:id,event_type:"visit",class_level:null});}},[]);
 const available=(m:any)=>materials.find(x=>x.class_level===cls&&(x.stream||"")===stream&&x.subject===subject?.name&&x.chapter===m);
 return <main className="rs-shell relative flex h-[100dvh] flex-col overflow-hidden text-white">
  <div className="ambient ambient-one"/><div className="ambient ambient-two"/><div className="ambient ambient-three"/>
  <div className="star-field" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span><span>✧</span></div>
  <header className="relative z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-white/[.08] bg-[#080a16]/65 px-4 backdrop-blur-xl sm:px-7">
   <button onClick={reset} className="flex items-center gap-3 text-left"><span className="brand-mark"><BookOpen size={21}/></span><span className="text-lg font-black tracking-tight">RS <span className="text-violet-300">STUDY</span><small className="block text-[8px] font-semibold tracking-[.24em] text-slate-500">LEARN • PRACTICE • GROW</small></span></button>
   <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.045] px-4 py-2 text-[11px] font-semibold tracking-wide text-slate-300 sm:flex"><Sparkles size={13} className="text-amber-300"/> BIHAR BOARD LEARNING SPACE</div>
   <div className="relative"><button onClick={()=>setMenu(!menu)} aria-label="Open menu" className="menu-button">{menu?<X size={18}/>:<Menu size={18}/>}</button>{menu&&<div className="absolute right-0 top-12 z-30 w-44 rounded-xl border border-white/10 bg-[#151629] p-2 shadow-2xl"><a href="/admin" className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5">Admin Login <ArrowUpRight className="ml-1 inline" size={13}/></a><button onClick={()=>{reset();setMenu(false)}} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-white/5">Home</button></div>}</div>
  </header>
  <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-center p-3 sm:p-6">
   <section className="study-panel glow flex min-h-0 max-h-full flex-col overflow-hidden rounded-[28px] p-4 sm:p-7 lg:p-9">
    <div className="mb-5 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/[.08] pb-4 sm:mb-6 sm:pb-5">
     <div><div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-violet-400/10 px-3 py-1 text-[9px] font-extrabold tracking-[.18em] text-violet-200"><Stars size={12}/> YOUR LEARNING HUB</div><h1 className="text-xl font-black tracking-tight sm:text-3xl">{step==="class"?"What are you studying?":step==="stream"?"Choose your stream":step==="subject"?"Pick a subject":subject?.name+" — Chapters"}</h1><p className="mt-1 text-[11px] text-slate-400 sm:text-sm">{step==="class"?"Select your Bihar Board class to explore study materials.":"Find your study material in just a few taps."}</p></div>
     {step!=="class"&&<button onClick={back} className="back-button"><ArrowLeft size={14}/> Back</button>}
    </div>
    <div className="mb-4 flex shrink-0 flex-wrap items-center gap-2 text-[10px]">
     <button onClick={reset} className={"crumb "+(step==="class"?"crumb-active":"")}><Home size={11} className="mr-1 inline"/> Home</button>
     {cls&&<><ChevronRight size={12} className="text-slate-600"/><button onClick={()=>setStep(cls==="10"?"subject":"stream")} className="crumb crumb-active">Class {cls}</button></>}
     {stream&&<><ChevronRight size={12} className="text-slate-600"/><button onClick={()=>setStep("subject")} className="crumb crumb-active">{stream}</button></>}
     {subject&&<><ChevronRight size={12} className="text-slate-600"/><span className="crumb crumb-active">{subject.name}</span></>}
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto px-0.5 pb-1">
     {step==="class"&&<div className="grid gap-4 sm:grid-cols-3">
      {["10","11","12"].map((n,i)=>{const icons=[<BookOpen key="b"/>,<Atom key="a"/>,<GraduationCap key="g"/>];const colors=["class-violet","class-cyan","class-pink"];const labels=["FOUNDATION","INTERMEDIATE","BOARD EXAM"];return <button key={n} onClick={()=>{setCls(n);setStep(n==="10"?"subject":"stream");track("class_select");}} className={"class-card "+colors[i]}><div className="class-card-top"><span className="class-icon">{icons[i]}</span><span className="class-tag">0{i+1} / 03</span></div><div className="class-number">{n}<small>th</small></div><div className="class-label">{labels[i]}</div><div className="class-bottom"><span>Explore study materials</span><span className="arrow-circle"><ArrowUpRight size={17}/></span></div><div className="card-orbit"/><div className="card-spark">✦</div></button>})}
     </div>}
     {step==="stream"&&<div className="grid gap-4 sm:grid-cols-3">{["Science","Arts","Commerce"].map((s:any,i:number)=>{const icons=[<FlaskConical key="f"/>,<Palette key="p"/>,<Calculator key="c"/>];const colors=["class-violet","class-cyan","class-pink"];return <button key={s} onClick={()=>{setStream(s);setStep("subject");track("stream_select");}} className={"class-card "+colors[i]}><div className="class-card-top"><span className="class-icon">{icons[i]}</span><span className="class-tag">STREAM 0{i+1}</span></div><div className="mt-5 text-2xl font-black">{s}</div><p className="mt-2 text-xs text-slate-300/70">Explore {s.toLowerCase()} subjects</p><div className="class-bottom"><span>View subjects</span><span className="arrow-circle"><ArrowUpRight size={17}/></span></div><div className="card-orbit"/></button>})}</div>}
     {step==="subject"&&<><div className="mb-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-3"><Search size={15} className="text-violet-300"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search subject..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-600"/></div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{matching.map((s:any,i:number)=><button key={s.name} onClick={()=>{setSubject(s);setStep("chapter");track("subject_select",s.name);}} className="subject-card"><span className="subject-icon"><BookOpen size={17}/></span><span className="min-w-0 flex-1 text-left"><b className="block truncate text-sm">{s.name}</b><small className="mt-1 block text-[10px] text-slate-400">{s.chapters.length} chapters</small></span><ArrowUpRight size={15} className="text-slate-400"/></button>)}</div>{matching.length===0&&<p className="py-12 text-center text-sm text-slate-500">No subject found.</p>}</>}
     {step==="chapter"&&<div className="grid gap-2 sm:grid-cols-2">{(subject?.chapters||[]).map((c:string,i:number)=>{const m=available(c);return <div key={c} className="chapter-card"><div className="flex min-w-0 items-center gap-3"><span className="chapter-number">{String(i+1).padStart(2,"0")}</span><div className="min-w-0"><p className="truncate text-xs font-semibold sm:text-sm">{c}</p><p className={"mt-1 text-[10px] "+(m?"text-emerald-300":"text-slate-500")}>{m?"PDF available":"Coming soon"}</p></div></div>{m?<a target="_blank" rel="noreferrer" href={m.file_url} onClick={()=>track("pdf_open",subject.name,c)} aria-label={"Open "+c+" PDF"} className="download-button"><Download size={15}/></a>:<span className="rounded-lg bg-white/[.05] p-2.5 text-slate-600"><FileText size={15}/></span>}</div>})}</div>}
    </div>
    <div className="mt-4 flex shrink-0 items-center justify-between border-t border-white/[.08] pt-3 text-[10px] text-slate-500"><span className="flex items-center gap-1.5"><BookMarked size={12} className="text-violet-300"/> Study material managed by RS STUDY</span><span>FREE • BSEB</span></div>
   </section>
   <p className="mt-3 text-center text-[10px] tracking-wide text-slate-600">© {new Date().getFullYear()} RS STUDY <span className="mx-2">✦</span> Made for Bihar Board learners</p>
  </div>
 </main>;
}
