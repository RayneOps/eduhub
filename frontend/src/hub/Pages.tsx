"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {RayneImage} from "@/design-system/Media";
import {GameCover} from "@/design-system/GameCover";
import {ArrowUpRight,CalendarDays,Award,BookOpen,GraduationCap,CodeXml,Feather,Flame,Gamepad2,PenTool,Star} from "lucide-react";
function Medal({name}:{name:string}){
 const Icon=/Founding|Pioneer|Day One|Early/.test(name)?Star:/Writer|Author/.test(name)?Feather:/Contributor/.test(name)?PenTool:/Developer/.test(name)?CodeXml:/Educator|Course|Scholar/.test(name)?GraduationCap:/Learner|streak/i.test(name)?Flame:/Chapter|Mind/.test(name)?BookOpen:name in reasons?Gamepad2:Award;
 return <span className="insignia"><Icon size={25}/></span>
}
import {View, Work, level, levels, streak, badgeGroups, games, day, keyFor} from "./model";
import {useHub,readLink,Shelf,Title,fmt,picture,related,total,challengeDone} from "./context";
import {restore} from "@/arcade/core/storage";
import {ids} from "@/arcade/core";
import {reasons} from "@/arcade/ui";

export function Landing(){
 const {v}=useHub();
 return <>
  <section className="eh-hero"><div><small>A RAYNEOPS INITIATIVE</small>
   <h1>Practise the decisions school rarely teaches.</h1>
   <p>Free courses, thinking games and opportunities for young Africans.</p>
   <div className="eh-row"><Link className="eh-btn" href={v.me?"/home":"/signup"}>{v.me?"My dashboard":"Get started"} →</Link><Link className="eh-btn plain" href="/learn">Explore courses</Link></div>
  </div><a href="/campus-kiosk/index.html" className="kiosk-card"><small>Business simulation · Day 1 / 7</small><img src="/campus-kiosk/shop.svg" alt="Water kiosk" width="560" height="280"/><strong>Play Campus Kiosk →</strong></a></section>
  <div className="eh-strip">{[["01","Learn","Written courses & essays","/learn"],["02","Play","Games for curious minds","/play"],["03","Discover","Programmes & opportunities","/discover"]].map(([n,t,d,url])=><Link key={url} href={url}><small>{n}</small><div><h3>{t} <ArrowUpRight size={19} aria-hidden/></h3><span>{d}</span></div></Link>)}</div>
  {["course","article"].map((kind,i)=><section className="collection" key={kind}><h2>{i?"Selected articles":"Featured courses"}<Link href={"/"+kind+"s"}>View all →</Link></h2><Shelf list={v.works.filter(w=>w.kind===kind).slice(0,3)}/></section>)}
  <section className="collection"><h2>Explore the Arcade<Link href="/play">All games →</Link></h2><div className="game-reel">{ids.map((id,i)=>v.config.games.includes(games[i])&&<Link key={id} href={"/play?game="+id}><GameCover game={id}/>{games[i]}</Link>)}</div></section>
  <section className="collection"><h2>Featured opportunities<Link href="/discover">Discover →</Link></h2>{v.preview&&<small>Sample listings</small>}{v.opportunities.filter(o=>o.active).slice(0,3).map((o,i)=><Link className="recommend" key={o.id} href="/discover"><RayneImage variant="thumb" src={[3184291,1370295,356079][i]}/><span>{o.title}<br/><small>{o.kind} · {o.funding}</small></span>↗</Link>)}</section>
  <div className="eh-grid"><section><h2>Contributor programme</h2><Link href="/contribute">Share your knowledge →</Link></section><section><h2>About RayneOps EduHub</h2><Link href="/about">Read our mission →</Link></section></div>
  {!v.me&&<div className="eh-call"><h2>What will you learn next?</h2><Link href="/signup" className="eh-btn gold">Join free →</Link></div>}
 </>}
export function Catalogue({kind,topic}:{kind:string;topic:string}){
 const {v}=useHub();const [search,setSearch]=useState(""),[category,setCategory]=useState(topic),[type,choose]=useState(kind),[path,setPath]=useState("");
 useEffect(()=>{if(location.search.includes("search=1"))document.querySelector<HTMLInputElement>("input[type=search]")?.focus()},[]);
 const works=v.works.filter(w=>(type==="learn"||w.kind+"s"===type)&&(!category||w.topic===category)&&(!path||path===w.path)&&[w.title,w.topic,w.description,w.path,v.people.find(p=>p.id===w.author)?.name].join(" ").toLowerCase().includes(search.toLowerCase()));
 return <>
  <Title tag="The library" title="Learn at your own pace"><Link className="eh-btn plain" href="/contribute">Contribute</Link></Title>
  <div className="eh-row tabs">{["learn","courses","articles"].map(x=><button key={x} className={type===x?"chosen":""} onClick={()=>choose(x)}>{x==="learn"?"All reading":x}</button>)}</div>
  <div className="eh-filter"><input type="search" placeholder="Search title, topic or author" aria-label="Search library" value={search} onChange={e=>setSearch(e.target.value)}/>
  <select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All topics</option>{[...new Set([...v.config.topics,...v.works.map(w=>w.topic)])].map(t=><option key={t}>{t}</option>)}</select>
  <select aria-label="Learning path" value={path} onChange={e=>setPath(e.target.value)}><option value="">All paths</option>{[...new Set(v.works.map(w=>w.path).filter(Boolean))].map(t=><option key={t}>{t}</option>)}</select></div>
  <Shelf list={works} empty="No matching publications yet. Try another topic or view all reading."/>
 </>
}
export function Info({path,id}:{path:string;id:string}){
 const {v}=useHub();
 const texts:Record<string,string[]>={
  "/about":["About EduHub","RayneOps EduHub is a free social-impact initiative for African students and young adults. We pair written learning with original games and opportunity discovery.","Read a new argument. Test a strategy. Decide what you think."],
  "/mission":["Mission & vision","Our mission is to help learners think independently, ask better questions and make thoughtful choices.","We envision a future where every young person in Africa can access ideas and opportunities regardless of income."],
  "/privacy":["Privacy","Signed-in reading uses active seconds, visited sections, reading depth, a resume position and assessment scores. Hidden and inactive periods are paused. Reading activity is separate from quiz results. We do not record keystrokes or track you across sites.","Your profile is private by default. Comments and publications identify you by display name. Public profiles also share your bio and avatar. Game saves are stored locally and signed-in play can sync to your account. Local preview personas share this device. Use fictional information only."],
  "/terms":["Terms of use","Learning is free. Submit only material you own or may distribute freely with credit. Give sources, treat others respectfully and report inappropriate content.","Opportunities may change. Check eligibility and deadlines at the original source. Gameplay is educational and does not measure your intelligence or mental health."],
  "/contact":["Contact EduHub",v.config.contact||"Send an editorial enquiry or offer to help through the contribution form. In the local preview, messages stay on this computer.","For feedback on a publication, include its title and describe what should be checked."]};
 if(path==="/author"||path==="/contributors"){
  const people=v.people.filter(p=>id?p.id===id:v.works.some(w=>w.author===p.id)||p.bio);
  return <><Title tag="People behind the ideas" title="Contributors"/>{people.length===0&&<p>No public profiles yet.</p>}{people.map(p=><div key={p.id} className="eh-panel"><h2><Link href={"/author?id="+p.id}>{p.name}</Link></h2>{p.avatar&&<img className="eh-avatar" src={p.avatar} alt=""/>}<p>{p.bio}</p><Shelf list={v.works.filter(w=>w.author===p.id)} empty="No published works."/></div>)}</>
 }
 const [heading,...paragraphs]=texts[path];
 return <article className="eh-prose"><small>RayneOps EduHub</small><h1>{heading}</h1>{paragraphs.map(p=><p key={p}>{p}</p>)}<Link href="/contribute" className="eh-btn">Get in touch</Link></article>
}
export function AccountPage({path}:{path:string}){
 const {v,act,alert}=useHub(),[user,set]=useState(v.me!);
 if(path==="/notifications")return <><Title tag="Inbox" title="Notifications"><button onClick={()=>act({op:"readNotifications"})}>Clear notifications</button></Title>{v.me!.notifications.map((m,i)=><div className="eh-panel" key={i}>{m}</div>)}{!v.me!.notifications.length&&<p>You’re all caught up.</p>}</>;
 return <><Title tag="Your account" title={path==="/profile"?"Profile":"Settings"}><Link href="/submissions">My contributions →</Link></Title>
 <form className="eh-panel eh-form" onSubmit={e=>{e.preventDefault();act({...user,op:"profile"},"Profile saved")}}>
 <div className="eh-row">{user.avatar&&<RayneImage variant="avatar" src={user.avatar}/>}<label>Profile picture<input type="file" accept="image/png,image/webp,image/jpeg" onChange={async e=>{const f=e.target.files?.[0];if(f)try{set({...user,avatar:await picture(f)})}catch(err){alert(String(err))}}}/></label></div>
 <div className="eh-grid">{([["name","Display name"],["education","Educational background"],["goal","My learning goal"]] as const).map(([k,t])=><label key={k}>{t}<input value={user[k]} onChange={e=>set({...user,[k]:e.target.value})}/></label>)}</div>
 <label>About me<textarea value={user.bio} onChange={e=>set({...user,bio:e.target.value})}/></label>
 <h3>Interests</h3><div className="eh-row tabs">{v.config.topics.map(t=><button type="button" className={user.interests.includes(t)?"chosen":""} key={t} onClick={()=>set({...user,interests:user.interests.includes(t)?user.interests.filter(x=>x!==t):[...user.interests,t]})}>{t}</button>)}</div>
 <label>Reading size · {user.size}px<input type="range" min="16" max="28" value={user.size} onChange={e=>set({...user,size:+e.target.value})}/></label>
 <label><input type="checkbox" checked={user.notify} onChange={e=>set({...user,notify:e.target.checked})}/> In-app achievement and editorial notifications</label>
 <label><input type="checkbox" checked={user.visible} onChange={e=>set({...user,visible:e.target.checked})}/> Show my bio and picture on my public profile</label>
 <div className="eh-row"><button className="eh-btn">Save changes</button>{!v.preview&&<Link href="/update-password">Change password</Link>}</div>
 </form></>
}
export function Discover({path}:{path:string}){
 const {v,act}=useHub(),u=v.me;
 const [grid,toggleGrid]=useState(false);const [search,find]=useState(""),[filter,set]=useState(""),[tab,show]=useState(path==="/applications"?"Applications":path==="/saved"?"Saved":"All");
 const list=v.opportunities.filter(o=>o.active&&(!filter||o.kind===filter)&&(o.title+" "+o.topic+" "+o.eligibility).toLowerCase().includes(search.toLowerCase())&&(tab==="All"||tab==="Saved"&&u?.saved.includes(o.id)||tab==="Applications"&&u?.applications[o.id]||tab==="Matches"&&u?.interests.includes(o.topic))).sort((a,b)=>a.deadline.localeCompare(b.deadline));
 return <><Title tag="Discover" title="Find your next opportunity"><button aria-pressed={grid} onClick={()=>toggleGrid(!grid)}>{grid?"List view":"Grid view"}</button></Title>
 {!v.preview&&<Link href="/discover" className="eh-btn">Open full search and tracking →</Link>}
 {v.preview&&<p>Fictional opportunities for review. No external listings or applications are active.</p>}
 <div className="eh-filter"><input type="search" placeholder="Search opportunities" aria-label="Search opportunities" onChange={e=>find(e.target.value)}/><select aria-label="Type" onChange={e=>set(e.target.value)}><option value="">All types</option>{[...new Set(v.opportunities.map(o=>o.kind))].map(t=><option key={t}>{t}</option>)}</select></div>
 {u&&<div className="eh-row tabs">{["All","Matches","Saved","Applications"].map(t=><button className={tab===t?"chosen":""} key={t} onClick={()=>show(t)}>{t}</button>)}</div>}
 {!list.length&&<p className="eh-empty">No opportunities in this view yet.</p>}
 <div className={grid?"eh-grid":"op-list"}>{list.map((o,i)=><section className="eh-panel" key={o.id}><RayneImage src={[3184291,1370295,356079][i%3]}/><small>{o.kind} · {o.topic} {u?.interests.includes(o.topic)?"· Matches your interests":""}</small><h2>{o.title}</h2><p>{o.eligibility} · {o.funding}</p><p className="due"><CalendarDays size={16}/> {o.deadline ? <time dateTime={o.deadline}>{o.deadline<day()?"Closed":"Apply by"} {fmt(o.deadline)}</time> : "Check source for deadline"}</p>
 <div className="eh-row">{o.url&&<a className="eh-btn" href={o.url} target="_blank" rel="noreferrer">View opportunity <ArrowUpRight size={16}/></a>}{u&&v.preview?<><button className="eh-btn plain" aria-pressed={u.saved.includes(o.id)} onClick={()=>act({op:"saveOpportunity",id:o.id})}>{u.saved.includes(o.id)?"Saved ✓":"Save"}</button><select aria-label="Application status" value={u.applications[o.id]||""} onChange={e=>act({op:"apply",id:o.id,status:e.target.value})}><option value="">Not tracking</option>{["Interested","Preparing","Applied","Interview","Accepted","Declined"].map(t=><option key={t}>{t}</option>)}</select></>:!u&&<Link href="/login">Sign in to track</Link>}<Link href={"/learn?topic="+encodeURIComponent(o.topic)}>Related reading</Link></div></section>)}</div></>
}
const descriptions:Record<string,string>={"First Chapter":"Finish a lesson","Curious Mind":"Read three articles","Deep Thinker":"Pass three assessments","Knowledge Seeker":"Finish five lessons","Consistent Learner":"Seven active days","Scholar":"Finish a course","Author":"Publish an article","Published Author":"Publish a reviewed article","Course Creator":"Publish a course","Knowledge Contributor":"Publish a course","Content Reviewer":"Approve a reviewed submission","Day One":"First launch day","Beta Pioneer":"Join during beta","Founding 100":"First 100 eligible members","Early Adopter":"Join in the early access window"};
export function Dashboard({growth,gallery}:{growth:boolean;gallery:boolean}){
 const {v}=useHub(),u=v.me!,xp=total(v),lv=level(xp,v.config.thresholds),next=v.config.thresholds[lv+1],st=streak(u.days);
 const [localBook,loadBook]=useState<string|null>(null);
 useEffect(()=>{try{loadBook(localStorage.getItem("arcade:1:"+u.id))}catch{}},[u.id]);
 const book=restore(localBook||u.arcade||null),records=Object.values(u.progress);
 const complete=(w:Work)=>w.parts.every(p=>u.progress[keyFor(w,p)]?.completed);
 const active=related(v).filter(w=>!complete(w)&&(u.enrolled.includes(w.id)||w.parts.some(p=>u.progress[keyFor(w,p)])));
 const counts=(kind:string)=>v.works.filter(w=>w.kind===kind&&complete(w)).length;
 const awards={...u.awards,...book.badges};
 const available=v.opportunities.filter(o=>o.active&&(!o.deadline||o.deadline>=day())).sort((a,b)=>a.deadline.localeCompare(b.deadline));
 const suggested=[...available].sort((a,b)=>Number(u.interests.includes(b.topic))-Number(u.interests.includes(a.topic)));
 return <>
 <Title tag={growth?"Personal activity":gallery?"Your collection":"My home"} title={growth?"My Growth":gallery?"Achievements":"Welcome back, "+u.name.split(" ")[0]}><Link href={growth?"/badges":"/growth"} className="eh-btn plain">{growth?"All badges":"My Growth"} →</Link></Title>
 {!gallery&&<>
 <div className="dashboard"><section className="reading-now"><h2>{active.length?"Continue reading":"Start learning"}</h2>
 {(active.length?active:related(v)).slice(0,2).map((w,i)=>{const part=Math.max(0,w.parts.findIndex(p=>!u.progress[keyFor(w,p)]?.completed));return <Link key={w.id} className="current" href={readLink(w,part)}><RayneImage src={w.cover||[8199766,6281908][i]}/><div><small>{w.kind} · {w.topic}</small><h3>{w.title}</h3>{w.parts[part]?.title}<progress aria-label={w.title+" completion"} value={w.parts.filter(p=>u.progress[keyFor(w,p)]?.completed).length} max={w.parts.length}/><small>Part {part+1} of {w.parts.length}</small>
 <span className="resume-action">{active.length?(w.kind==="course"?"Resume lesson":"Keep reading"):"Start reading"} →</span></div></Link>})}
 </section>
 <div className="eh-stats"><div><small>Level {lv+1}</small><h2>{levels[lv]}</h2><progress aria-label="Progress towards next level" value={xp-v.config.thresholds[lv]} max={next?next-v.config.thresholds[lv]:Math.max(1,xp)}/><p>{xp} XP {next?"· "+(next-xp)+" to next level":"· Top level"}</p></div><div><small><Flame size={15} aria-hidden/> Streak</small><h2>{st.current} {st.current===1?"day":"days"}</h2><p>Longest · {st.longest} days</p></div><div><small>Active reading</small><h2>{Math.floor(records.reduce((n,r)=>n+r.seconds,0)/60)} min</h2><p>{counts("course")} courses · {counts("article")} articles finished</p></div></div>
 <section className="eh-call daily-read"><div><small>Daily challenge · {v.config.rewards.daily} XP</small><h2>{challengeDone(v)?"Challenge complete":"Finish one reading today"}</h2><p>{u.goal}</p></div><Link className="eh-btn gold" href="/learn">Open library →</Link></section>
 <div className="compact"><h2>Recommended articles</h2><Shelf list={related(v).filter(w=>w.kind==="article").slice(0,3)}/><h2>Saved reading</h2><Shelf list={v.works.filter(w=>u.bookmarks.includes(w.id)).slice(0,3)} empty="Bookmark a course or article to keep it here."/></div>
  <aside className="extras">
 <div className="eh-grid"><div className="eh-panel"><small>Arcade · provisional</small><h3>{u.lastGame?.replaceAll("-"," ")||"Choose a game"}</h3><p>{book.history.length} games · {book.xp} provisional XP</p><Link href={"/play"+(u.lastGame?"?game="+u.lastGame:"")}>{u.lastGame?"Continue playing":"Play now"} →</Link></div>
 <div className="eh-panel"><small>Upcoming deadlines</small>{available.slice(0,3).map(o=><p key={o.id}><Link href="/discover">{o.deadline?fmt(o.deadline):"Open"} · {o.title}</Link></p>)}{!available.length&&<p>No upcoming deadlines.</p>}<Link href="/saved">{u.saved.length} saved opportunities →</Link></div>
 <div className="eh-panel"><RayneImage src={3184291}/><small>Opportunity for you</small><h3>{suggested[0]?.title||"Find opportunities"}</h3><Link href="/discover">Discover →</Link><p><Link href="/applications">{Object.keys(u.applications).length} applications tracked</Link></p></div></div>
</aside></div>
 {growth&&<>
 <h2>Activity over two weeks</h2><div className="eh-chart">{Array.from({length:14},(_,i)=>{const d=day(Date.now()-(13-i)*86400000),a=u.events.filter(e=>e.at.startsWith(d)).reduce((n,e)=>n+e.amount,0);return <div key={d} title={d+" · "+a+" XP"}><b style={{height:Math.min(95,4+a)+"px"}}/><span>{d.slice(-2)}</span></div>})}</div>
 <div className="eh-grid"><div className="eh-panel"><h3>Practice by area</h3>{["Memory and attention","Logical reasoning","Critical thinking","Strategic thinking","Decision-making"].map((n,i)=><p key={n}>{n} · {book.history.filter(h=>h.id===ids[i]).length} games</p>)}<p>Activity counts only. No intelligence or personality scores.</p></div>
 <div className="eh-panel"><h3>Personal bests</h3>{Object.entries(book.best).map(([k,n])=><p key={k}>{k} · {n}</p>)}{!book.history.length&&<p>Complete a game to see results here.</p>}</div>
 <div className="eh-panel"><h3>Assessments</h3>{u.attempts.slice(0,8).map((a,i)=><p key={i}>{v.works.find(w=>w.id===a.part.split(":")[0])?.title} · {a.score}% · {fmt(a.at)}</p>)}{!u.attempts.length&&<p>No attempts yet.</p>}</div></div>
 <h2>Completed courses</h2><Shelf list={v.works.filter(w=>w.kind==="course"&&complete(w))} empty="Your finished courses will appear here."/>
 <h2>Reading history</h2>{v.works.flatMap(w=>w.parts.map((p,i)=>{const r=u.progress[keyFor(w,p)];return r?<p key={p.id}><Link href={readLink(w,i)}>{p.title}</Link> · {r.completed?"Finished":r.depth+"% reached"} · {r.seconds}s active · {r.visits} visits</p>:null}))}
 <h2>Bookmarks</h2><Shelf list={v.works.filter(w=>u.bookmarks.includes(w.id))} empty="Bookmark a reading to find it here."/>
 </>}
 <h2>Courses for you</h2><Shelf list={related(v).filter(w=>w.kind==="course"&&!complete(w)&&!active.includes(w)).slice(0,3)} empty="You’re all caught up on new courses."/>
 <h2>Recent activity</h2>{u.events.slice(0,growth?30:4).map(e=><p key={e.id}>{fmt(e.at)} · {e.reason} · +{e.amount} XP</p>)}{!u.events.length&&<p>Complete your first activity to start your history.</p>}
 </>}
 <Title title={gallery?"Badge gallery":"Recently earned"} tag={Object.keys(awards).length+" unlocked"}>{!gallery&&<Link href="/badges">See all →</Link>}</Title>
 {!gallery&&!Object.keys(awards).length&&<p>Your first badge will appear here.</p>}
 {Object.entries({...badgeGroups,"Arcade · provisional":Object.keys(reasons)}).map(([group,names])=>{
 const shown=names.filter(b=>gallery||awards[b]);if(!shown.length)return null;
 return <section key={group}><h3>{group}</h3><div className="eh-grid">{shown.map(name=><div key={name} className={"eh-medal "+(awards[name]?"earned":"")}><b><Medal name={name}/> {name}</b>
 <p>{descriptions[name]||(reasons as Record<string,string>)[name]||(name==="Community Voice"?v.config.voice+" distinct readers reacting":name==="Influential Writer"?v.config.influential+" distinct readers reacting":"Awarded for a reviewed contribution")}</p>
 <small>{awards[name]?fmt(awards[name]):"Locked"}</small>{!awards[name]&&["Curious Mind","First Chapter","Consistent Learner","Scholar"].includes(name)&&<progress value={name==="Curious Mind"?counts("article"):name==="Consistent Learner"?st.current:name==="Scholar"?counts("course"):u.events.filter(e=>e.reason==="lesson").length} max={name==="Curious Mind"?3:name==="Consistent Learner"?7:1}/>}</div>)}</div></section>})}
 </>
}