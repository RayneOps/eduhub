"use client";
import {Suspense,useState,useEffect,useCallback} from "react";
import {usePathname,useSearchParams} from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {Brand} from "@/components/Brand";
import {getSupabase} from "@/lib/supabase/client";
import {admin,moderator,reviewer,type View} from "./model";
import {Context,SignIn,type Action} from "./context";
import {Landing,Info,AccountPage,Discover,Dashboard,Catalogue} from "./Pages";
import {Reader} from "./Reader";
import {Studio,Write,Contribute} from "./Studio";
import {Bell,Search,UserRound,PanelLeft,PanelRight,Bookmark,Trophy,Newspaper} from "lucide-react";
import {navIcons,DesignPreview} from "@/design-system/Media";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@/design-system/tokens.css";
import "./hub.css";
import "./rayne.css";
const Play=dynamic(()=>import("./Play"),{ssr:false,loading:()=> <p role="status">Opening the Arcade…</p>});
const primary=[["Home","/home"],["Learn","/learn"],["Play","/play"],["Discover","/discover"],["My Growth","/growth"]];
const guest=[["Learn","/learn"],["Play","/play"],["Discover","/discover"],["About","/about"]];
export default function Hub(){
 return <Suspense fallback={<p>Opening EduHub…</p>}><Workspace/></Suspense>
}
function Workspace(){
 const [smallLeft,left]=useState(false),[smallRight,right]=useState(true);
 const path=usePathname(),q=useSearchParams(),id=q.get("id")||"";
 const [v,set]=useState<View|null>(null),[msg,alert]=useState(""),[failed,fail]=useState(false);
 const act=useCallback<Action>(async(data,message)=>{
  try{
   const res=await fetch("/api/hub",data.op?{method:"POST",body:JSON.stringify(data),headers:{"Content-Type":"application/json"}}:{cache:"no-store"});
   const json=await res.json();if(!res.ok)throw new Error(json.error);
   set(json.view);fail(false);if(message)alert(message);return json.result;
  }catch(e){if(!data.op)fail(true);alert(e instanceof Error?e.message:"Please try again.")}
 },[]);
 useEffect(()=>{void act({})},[act,path]);
 useEffect(()=>{if(msg&&v){const timer=setTimeout(()=>alert(""),5000);return()=>clearTimeout(timer)}},[msg,v]);
 if(!v)return <div style={{padding:36}} role="status">{failed?<><p>{msg}</p><button onClick={()=>act({})}>Retry</button></>:"Opening RayneOps EduHub…"}</div>;
 const u=v.me;
 async function change(person:string,go=false){
  if(v?.preview){const ok=await act({op:"switch",id:person});if(ok)location.assign(!person?"/":go||path==="/login"||path==="/signup"?person==="admin"?"/admin":person==="reviewer"?"/editorial":"/home":path+location.search)}
  else{await getSupabase().auth.signOut();location.assign("/")}
 }
 const personas=[["learner","Learner"],["reviewer","Reviewer"],["admin","Admin"]];
 const accountButtons=personas.map(([k,label])=><button key={k} className={u?.id===k?"chosen":""} onClick={()=>change(k,path==="/")}>{label}</button>);
 let content;
 if(path==="/")content=<Landing/>;
 else if(path==="/design-system"&&process.env.NODE_ENV==="development")content=<DesignPreview/>;
 else if(["/learn","/articles","/courses"].includes(path))content=<Catalogue key={path+q} kind={path.slice(1)} topic={q.get("topic")||""}/>;
 else if(path==="/read")content=<Reader key={id+q} id={id} index={Number(q.get("part"))||0}/>;
 else if(["/play","/games"].includes(path))content=<Play key={u?.id||"guest"} game={q.get("game")||""}/>;
 else if(["/discover","/opportunities","/saved","/applications","/deadlines","/recommend","/monitors","/competitions","/command-center"].includes(path))content=<Discover key={path} path={path}/>;
 else if(path==="/contribute")content=<Contribute/>;
 else if(["/about","/mission","/contributors","/author","/privacy","/terms","/contact"].includes(path))content=<Info path={path} id={id}/>;
 else if(["/login","/signup","/forgot-password","/update-password"].includes(path))content=<section className="eh-panel"><h1>Choose a preview account</h1><p>Local examples only. No email or password is required. Supabase verification and recovery stay separate from this preview.</p><div className="eh-row">{accountButtons}</div></section>;
 else if(!u)content=<SignIn/>;
 else if(path==="/write")content=<Write key={id+q} id={id} course={q.get("kind")==="course"}/>;
 else if(path==="/manage"||path.startsWith("/admin")||path==="/editorial"||path==="/submissions")content=<Studio key={path+q} tab={q.get("tab")|| (path==="/submissions"?"My drafts":path==="/editorial"?"Submissions":"Overview")}/>;
 else if(["/profile","/settings","/notifications"].includes(path))content=<AccountPage key={path} path={path}/>;
 else content=<Dashboard growth={path==="/growth"} gallery={path==="/badges"}/>;
 return <Context.Provider value={{v,act,alert}}><div className={u?"eh member"+(smallLeft?" slim-left":"")+(smallRight?" slim-right":""):"eh guest"}>
 {u&&<>
 <aside className="side-nav"><button aria-label="Toggle navigation" aria-expanded={!smallLeft} onClick={()=>left(!smallLeft)}><PanelLeft/><span>Navigation</span></button>
 {primary.map(([label,url],i)=>{const Icon=navIcons[i];return <Link key={url} aria-label={label} title={label} href={url} aria-current={path===url?"page":undefined}><Icon/><span>{label}</span></Link>})}
 <Link aria-label="Articles" href="/articles"><Newspaper/><span>Articles</span></Link></aside>
 <aside className="side-extra"><button aria-label="Toggle activity" aria-expanded={!smallRight} onClick={()=>right(!smallRight)}><PanelRight/><span>My activity</span></button>
 <Link href="/saved" aria-label="Saved"><Bookmark/><span>Saved</span></Link>
 <Link href="/badges" aria-label="Badges"><Trophy/><span>Badges</span></Link>
 <Link href="/notifications" aria-label="Notifications"><Bell/><span>Notifications ({u.notifications.length})</span></Link></aside>
 </>}
 <header className="eh-top"><Brand/><nav aria-label="Primary">{(u?primary:guest).map(([label,url])=><Link prefetch={false} key={url} href={url} aria-current={path===url?"page":undefined}>{label}</Link>)}</nav>
 <div className="eh-row">{u?<>{(admin(u)||moderator(u)||reviewer(u))&&<Link href={admin(u)?v.preview?"/admin":"/manage":moderator(u)&&!reviewer(u)?"/editorial?tab=Moderation":"/editorial"}>{admin(u)?"Admin":"Editorial"}</Link>}<Link href="/notifications" aria-label="Notifications"><Bell size={19}/>{u.notifications.length||""}</Link><Link href="/learn?search=1" aria-label="Search"><Search size={19}/></Link><details className="account"><summary aria-label="Account menu"><UserRound size={19}/></summary><div><Link href="/profile">Profile</Link><Link href="/settings">Settings</Link><Link href="/saved">Saved</Link><button onClick={()=>change("")}>Sign out</button></div></details></>:<><Link href="/login">Log in</Link><Link href="/signup" className="eh-btn">Join free</Link></>}</div></header>
 {msg&&<button className="eh-toast" role="status" onClick={()=>alert("")}>{msg} ×</button>}
 {v.config.notice&&<p className="eh-banner">{v.config.notice}</p>}
 <div className="eh-body">{content}</div>
 <nav className="mobile-nav" aria-label="Mobile">{primary.map(([name,url],i)=>{const Icon=navIcons[i];return <Link key={url} href={url} aria-current={path===url?"page":undefined}><Icon size={20}/>{i===4?"Growth":name}</Link>})}</nav>
 {v.preview&&<div className="eh-demo"><b>LOCAL PREVIEW · Sample data</b>{accountButtons}<button onClick={()=>change("")}>Guest</button></div>}
 <footer><Brand/><nav>{[["About","/about"],["Mission","/mission"],["Articles","/articles"],["Contributors","/contributors"],["Contribute","/contribute"],["Contact","/contact"],["Privacy","/privacy"],["Terms","/terms"],...(u?[["Settings","/settings"]]:[])].map(([label,url])=><Link key={url} href={url}>{label}</Link>)}</nav><p>Learn. Think. Discover. Grow.</p></footer>
 </div></Context.Provider>
}
