"use client";
import {useEffect,useMemo,useState} from "react";
import {createClient} from "@supabase/supabase-js";
import {ArrowLeft,BookOpen,FileUp,LogOut,Trash2,Users,CheckCircle2,Clock3,FolderPlus,Eye,EyeOff} from "lucide-react";
import {catalog} from "@/lib/catalog";
const u=process.env.NEXT_PUBLIC_SUPABASE_URL,k=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,db=u&&k?createClient(u,k):null;
export default function Admin(){
 const [email,E]=useState(""),[password,P]=useState(""),[session,S]=useState<any>(null),[allowed,A]=useState(false),[sections,SS]=useState<any[]>([]),[docs,DD]=useState<any[]>([]),[events,V]=useState<any[]>([]),[message,M]=useState(""),[busy,B]=useState(false);
 const [cls,C]=useState("10"),[stream,T]=useState(""),[subject,U]=useState(""),[chapter,H]=useState(""),[scope,Q]=useState("chapter"),[title,TT]=useState(""),[description,Desc]=useState(""),[files,F]=useState<File[]>([]),[filterClass,FC]=useState("10");
 async function refresh(){if(!db)return;const {data:{user},error}=await db.auth.getUser();if(error||!user){S(null);A(false);return;}S((await db.auth.getSession()).data.session);const {data:p}=await db.from("admin_profiles").select("user_id").eq("user_id",user.id).maybeSingle();if(!p){A(false);return;}A(true);const [s,d,a]=await Promise.all([db.from("study_sections").select("*").order("created_at",{ascending:false}),db.from("study_documents").select("*").order("created_at",{ascending:false}),db.from("analytics_events").select("*").order("created_at",{ascending:false}).limit(500)]);SS(s.data||[]);DD(d.data||[]);V(a.data||[]);}
 useEffect(()=>{refresh();},[]);
 const subjects=useMemo(()=>{const c=(catalog as any)[cls];return c?(cls==="10"?c.General:c[stream])||[]:[];},[cls,stream]);
 const chapters=subjects.find((s:any)=>s.name===subject)?.chapters||[];
 const inventory=useMemo(()=>{const c=(catalog as any)[filterClass];if(!c)return [];if(filterClass==="10")return c.General.map((s:any)=>({...s,stream:""}));return Object.entries(c).flatMap(([st,arr]:any)=>(arr as any[]).map(s=>({...s,stream:st})));},[filterClass]);
 async function signIn(e:any){e.preventDefault();if(!db){M("Supabase configuration is not connected.");return;}B(true);const {data,error}=await db.auth.signInWithPassword({email,password});B(false);if(error){M(error.message);return;}S(data.session);await refresh();}
 async function signOut(){await db?.auth.signOut();S(null);A(false);}
 async function createSection(e:any){e.preventDefault();if(!db||!allowed||!subject||!title.trim()||(scope==="chapter"&&!chapter))return;B(true);const {data:s,error}=await db.from("study_sections").insert({scope_type:scope,class_level:cls,stream:stream||null,subject,chapter:scope==="chapter"?chapter:null,title:title.trim(),description:description.trim()||null,sort_order:sections.length,is_published:true}).select().single();if(error||!s){M(error?.message||"Section create nahi hua.");B(false);return;}let problem="";for(let i=0;i<files.length;i++){const file=files[i];if(file.type!=="application/pdf"&&!file.name.toLowerCase().endsWith(".pdf")){problem=file.name+" PDF nahi hai.";continue;}const path=cls+"/"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"-");const up=await db.storage.from("study-pdfs").upload(path,file,{contentType:"application/pdf"});if(up.error){problem=up.error.message;continue;}const ins=await db.from("study_documents").insert({section_id:s.id,title:file.name.replace(/\.pdf$/i,""),file_url:db.storage.from("study-pdfs").getPublicUrl(path).data.publicUrl,storage_path:path,sort_order:i,is_published:true});if(ins.error){problem=ins.error.message;await db.storage.from("study-pdfs").remove([path]);}}B(false);M(problem?"Section saved; upload issue: "+problem:"Section and PDFs saved.");TT("");Desc("");F([]);H("");await refresh();}
 async function addFiles(s:any,list:FileList|null){if(!db||!list?.length)return;B(true);let problem="";for(const file of Array.from(list)){if(file.type!=="application/pdf"&&!file.name.toLowerCase().endsWith(".pdf")){problem=file.name+" PDF nahi hai.";continue;}const path=s.class_level+"/"+Date.now()+"-"+Math.random().toString(36).slice(2)+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"-");const up=await db.storage.from("study-pdfs").upload(path,file,{contentType:"application/pdf"});if(up.error){problem=up.error.message;continue;}const ins=await db.from("study_documents").insert({section_id:s.id,title:file.name.replace(/\.pdf$/i,""),file_url:db.storage.from("study-pdfs").getPublicUrl(path).data.publicUrl,storage_path:path,is_published:true});if(ins.error){problem=ins.error.message;await db.storage.from("study-pdfs").remove([path]);}}B(false);M(problem||"PDF(s) added.");await refresh();}
 async function renameSection(s:any){const name=prompt("New section name",s.title);if(!name?.trim()||!db)return;const {error}=await db.from("study_sections").update({title:name.trim()}).eq("id",s.id);M(error?.message||"Section renamed.");await refresh();}
 async function removeDoc(d:any){if(!db||!confirm("Ye PDF delete karni hai?"))return;await db.storage.from("study-pdfs").remove([d.storage_path]);const {error}=await db.from("study_documents").delete().eq("id",d.id);M(error?.message||"PDF deleted.");await refresh();}
 async function removeSection(s:any){if(!db||!confirm("Section aur iske sabhi PDFs delete karne hain?"))return;const related=docs.filter(d=>d.section_id===s.id);if(related.length)await db.storage.from("study-pdfs").remove(related.map(d=>d.storage_path));const {error}=await db.from("study_sections").delete().eq("id",s.id);M(error?.message||"Section deleted.");await refresh();}
 async function toggleSection(s:any){const {error}=await db!.from("study_sections").update({is_published:!s.is_published}).eq("id",s.id);M(error?.message||"Section visibility updated.");await refresh();}
 async function toggleDoc(d:any){const {error}=await db!.from("study_documents").update({is_published:!d.is_published}).eq("id",d.id);M(error?.message||"PDF visibility updated.");await refresh();}
 async function setMode(s:any,mode:string){if(!db)return;let q=db.from("subject_display_settings").select("id").eq("class_level",filterClass).eq("subject",s.name);q=s.stream?q.eq("stream",s.stream):q.is("stream",null);const {data}=await q.maybeSingle();const r=data?await db.from("subject_display_settings").update({mode,updated_at:new Date().toISOString()}).eq("id",data.id):await db.from("subject_display_settings").insert({class_level:filterClass,stream:s.stream||null,subject:s.name,mode});M(r.error?.message||"Student view mode updated.");}
 if(!session)return <main className="admin-shell grid-bg flex min-h-screen items-center justify-center px-5"><div className="glass glow w-full max-w-md rounded-3xl p-8"><a href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400"><ArrowLeft size={16}/> Back to website</a><div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300"><BookOpen/></div><h1 className="text-3xl font-black">Admin <span className="text-violet-300">Login</span></h1><p className="mb-7 mt-2 text-sm text-slate-500">RS STUDY content management</p><form onSubmit={signIn} className="space-y-4"><input required type="email" value={email} onChange={e=>E(e.target.value)} placeholder="Admin email" className="w-full rounded-xl px-4 py-3"/><input required type="password" value={password} onChange={e=>P(e.target.value)} placeholder="Password" className="w-full rounded-xl px-4 py-3"/><button disabled={busy} className="w-full rounded-xl bg-violet-600 py-3 font-bold">{busy?"Please wait...":"Sign in securely"}</button></form>{message&&<p className="mt-4 text-sm text-amber-300">{message}</p>}<p className="mt-6 text-xs text-slate-600">Only an account authorised in the admin access list can manage content.</p></div></main>;
 if(!allowed)return <main className="admin-shell grid-bg flex min-h-screen items-center justify-center px-5"><div className="glass max-w-md rounded-3xl p-8"><h1 className="text-2xl font-bold">Admin access not enabled</h1><button onClick={signOut} className="mt-6 rounded-xl bg-white/10 px-5 py-3">Sign out</button></div></main>;
 return (
 <main className="admin-shell grid-bg min-h-screen overflow-x-clip">
  <header className="flex items-center justify-between border-b border-white/10 px-5 py-4"><a href="/" className="font-black">RS <span className="text-violet-300">STUDY</span> <small className="ml-2 text-slate-500">ADMIN</small></a><button onClick={signOut} className="flex items-center gap-2 text-sm text-slate-400"><LogOut size={16}/> Sign out</button></header>
  <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
   <p className="text-xs font-bold uppercase tracking-[.25em] text-violet-300">Content control center</p><h1 className="mt-2 text-3xl font-black">Study Material Manager</h1>
   <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <div className="glass rounded-2xl p-4"><Users className="mb-2 text-cyan-300"/><b className="text-3xl">{new Set(events.map(x=>x.visitor_id).filter(Boolean)).size}</b><p className="text-xs text-slate-400">Unique visitors</p></div>
    <div className="glass rounded-2xl p-4"><BookOpen className="mb-2 text-violet-300"/><b className="text-3xl">{docs.length}</b><p className="text-xs text-slate-400">PDF files</p></div>
    <div className="glass rounded-2xl p-4"><CheckCircle2 className="mb-2 text-emerald-300"/><b className="text-3xl">{sections.length}</b><p className="text-xs text-slate-400">Sections</p></div>
    <div className="glass rounded-2xl p-4"><Clock3 className="mb-2 text-amber-300"/><b className="text-3xl">{events.length}</b><p className="text-xs text-slate-400">Recent analytics events</p></div>
   </div>
   <div className="mt-7 grid gap-6 lg:grid-cols-[390px_1fr]">
    <section className="glass h-fit rounded-2xl p-5">
     <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><FolderPlus className="text-violet-300"/> Create Section</h2>
     <form onSubmit={createSection} className="space-y-3">
      <label className="block text-xs text-slate-400">Destination</label>
      <select value={scope} onChange={e=>Q(e.target.value)} className="w-full rounded-xl p-3"><option value="chapter">Inside a Chapter</option><option value="subject">Subject-level folder</option><option value="exam">Exam Special</option></select>
      <label className="block text-xs text-slate-400">Class</label>
      <select value={cls} onChange={e=>{C(e.target.value);T("");U("");H("");}} className="w-full rounded-xl p-3"><option value="10">Class 10</option><option value="11">Class 11</option><option value="12">Class 12</option></select>
      {cls!=="10"&&<><label className="block text-xs text-slate-400">Stream</label><select required value={stream} onChange={e=>{T(e.target.value);U("");H("");}} className="w-full rounded-xl p-3"><option value="">Select stream</option>{["Science","Arts","Commerce"].map(s=><option key={s}>{s}</option>)}</select></>}
      <label className="block text-xs text-slate-400">Subject</label>
      <select required value={subject} onChange={e=>{U(e.target.value);H("");}} className="w-full rounded-xl p-3"><option value="">Select subject</option>{subjects.map((s:any)=><option key={s.name}>{s.name}</option>)}</select>
      {scope==="chapter"&&<><label className="block text-xs text-slate-400">Chapter</label><select required value={chapter} onChange={e=>H(e.target.value)} className="w-full rounded-xl p-3"><option value="">Select chapter</option>{chapters.map((c:string)=><option key={c}>{c}</option>)}</select></>}
      <label className="block text-xs text-slate-400">Section name</label><input required value={title} onChange={e=>TT(e.target.value)} placeholder="Formula Notes / Important Questions" className="w-full rounded-xl p-3"/>
      <textarea value={description} onChange={e=>Desc(e.target.value)} placeholder="Description (optional)" className="w-full rounded-xl border border-white/10 bg-black/20 p-3 text-sm outline-none"/>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-violet-300/40 p-4 text-sm text-slate-300"><FileUp/><span>{files.length?files.length+" PDF(s) selected":"Choose multiple PDFs"}</span><input type="file" multiple accept="application/pdf,.pdf" className="hidden" onChange={e=>F(Array.from(e.target.files||[]))}/></label>
      <button disabled={busy||!subject||!title.trim()||(scope==="chapter"&&!chapter)} className="w-full rounded-xl bg-violet-600 py-3 font-bold">{busy?"Saving...":"Create Section & Upload PDFs"}</button>
     </form>
     {message&&<p className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-emerald-200">{message}</p>}
    </section>
    <section className="glass rounded-2xl p-5">
     <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Content folders</h2><p className="mt-1 text-xs text-slate-400">Manage chapter, subject and Exam Special folders.</p></div><select value={filterClass} onChange={e=>FC(e.target.value)} className="rounded-xl p-2 text-sm"><option value="10">Class 10</option><option value="11">Class 11</option><option value="12">Class 12</option></select></div>
     <div className="space-y-3">
      {inventory.map((s:any)=>(
       <details key={s.stream+s.name} className="rounded-xl border border-white/10 bg-white/[.025] p-3">
        <summary className="cursor-pointer font-semibold">{s.name}<span className="ml-2 text-xs text-slate-500">{s.stream} • {sections.filter(x=>x.class_level===filterClass&&x.subject===s.name&&(x.stream||"")===s.stream).length} sections</span></summary>
        <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-400/5 p-3">
         <p className="mb-2 text-xs font-bold text-amber-200">Complete Notes / Chapter visibility</p>
         <div className="flex flex-wrap gap-2"><button onClick={()=>setMode(s,"complete")} className="rounded-lg bg-amber-500/15 px-3 py-2 text-xs text-amber-100">Show Complete Notes only</button><button onClick={()=>setMode(s,"chapters")} className="rounded-lg bg-violet-500/15 px-3 py-2 text-xs text-violet-100">Show Chapters</button></div>
        </div>
        {sections.filter(x=>x.class_level===filterClass&&x.subject===s.name&&(x.stream||"")===s.stream).map((sec:any)=>(
         <article key={sec.id} className="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><b className="text-sm">{sec.title}</b><p className="text-[10px] text-slate-500">{sec.scope_type==="chapter"?sec.chapter:sec.scope_type==="exam"?"Exam Special":"Subject-level"} • {sec.is_published?"Published":"Hidden"}</p></div><div className="flex gap-2"><button onClick={()=>renameSection(sec)} className="rounded-lg bg-white/10 px-2 py-2 text-xs">Rename</button><button onClick={()=>toggleSection(sec)} className="rounded-lg bg-white/10 px-2 py-2">{sec.is_published?<Eye size={14}/>:<EyeOff size={14}/>}</button><button onClick={()=>removeSection(sec)} className="rounded-lg bg-red-500/10 px-2 py-2 text-red-300"><Trash2 size={14}/></button></div></div>
          {docs.filter(d=>d.section_id===sec.id).map((d:any)=>(
           <div key={d.id} className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2"><a href={d.file_url} target="_blank" rel="noreferrer" className="min-w-0 truncate text-xs text-cyan-100">{d.title}</a><div className="flex gap-2"><button onClick={()=>toggleDoc(d)}>{d.is_published?<Eye size={13}/>:<EyeOff size={13}/>}</button><button onClick={()=>removeDoc(d)} className="text-red-300"><Trash2 size={13}/></button></div></div>
          ))}
          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-violet-300/30 px-3 py-2 text-xs text-violet-200"><FileUp size={14}/> Add more PDFs<input type="file" multiple accept="application/pdf,.pdf" className="hidden" onChange={e=>{addFiles(sec,e.target.files);e.currentTarget.value="";}}/></label>
         </article>
        ))}
       </details>
      ))}
     </div>
    </section>
   </div>
   <section className="glass mt-6 rounded-2xl p-5"><h2 className="text-lg font-bold">Analytics overview</h2><p className="mt-1 text-xs text-slate-400">Latest 500 visitor actions</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{["10","11","12"].map(c=><div key={c} className="rounded-xl bg-black/20 p-3"><p className="text-xs text-slate-400">Class {c}</p><b className="text-2xl">{events.filter(x=>x.class_level===c).length}</b><p className="text-[10px] text-slate-500">events</p></div>)}</div></section>
  </div>
 </main>
 );
}
