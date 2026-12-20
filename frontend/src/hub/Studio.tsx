"use client";
import {RayneImage} from "@/design-system/Media";
import {useRef,useState} from "react";
import Link from "next/link";
import {admin,reviewer,moderator,roles,Work,Draft,Question,Part,blankPart,blankWork,badgeGroups,games,levels,Opportunity} from "./model";
import {useHub,Title,picture,fmt,SignIn} from "./context";
import {Text} from "./Reader";

export function Contribute(){
 const {v,act}=useHub(),[kind,choose]=useState("Educational resource"),[body,write]=useState(""),[ok,check]=useState(false);
 return <><Title tag="Contribute to EduHub" title="What can you share?"/>
 <p>Help learners access original, freely distributed educational material. Editors review submissions before publication. Include attribution and permission for any work you did not create.</p>
 {v.me?<><div className="eh-row"><Link className="eh-btn" href="/write">Write an article</Link><Link className="eh-btn plain" href="/write?kind=course">Create a course</Link><Link href="/submissions">My submissions →</Link></div>
 <form className="eh-panel eh-form" onSubmit={async e=>{e.preventDefault();if(await act({op:"offer",kind,body,permission:ok},"Sent for review")){write("");check(false)}}}>
 <h2>Offer support or resources</h2><select aria-label="Offer type" value={kind} onChange={e=>choose(e.target.value)}>{["Educational resource","Editorial support","Game development","Design support","Volunteering","Contact the team"].map(t=><option key={t}>{t}</option>)}</select>
 <textarea placeholder="Describe your contribution or question" required aria-label="Contribution" value={body} onChange={e=>write(e.target.value)}/>
 <label><input type="checkbox" required checked={ok} onChange={e=>check(e.target.checked)}/> I have permission to share any attached material freely with credit.</label><button className="eh-btn">Submit proposal</button></form></>:<SignIn/>}</>
}
function Manuscript({work}:{work:Work}){
 return <div className="eh-prose">{work.cover&&<RayneImage src={work.cover}/>}<h2>{work.title}</h2><p>{work.description}</p>{work.parts.map(p=><article key={p.id}><small>{p.module}</small><h3>{p.title}</h3><Text body={p.body}/><p>{p.reflection}</p>{p.questions.map((q,i)=><p key={i}>{q.prompt} · {q.choices.join(" / ")} · Key: {q.choices[q.answer||0]}</p>)}</article>)}</div>
}
export function Write({id,course}:{id:string;course:boolean}){
 const {v,act,alert}=useHub(),original=v.drafts.find(d=>d.id===id);
 const [w,set]=useState<Work>(()=>original||blankWork(course?"course":"article",v.me!.id));
 const [i,select]=useState(0),[view,preview]=useState(false),[rights,confirm]=useState(false),[busy,wait]=useState(false);
 const area=useRef<HTMLTextAreaElement>(null);
 if(id&&!original)return <p>Draft unavailable.</p>;
 const p=w.parts[i],isCourse=w.kind==="course";
 function change(patch:Partial<Part>){set({...w,parts:w.parts.map((x,j)=>i===j?{...x,...patch}:x)})}
 function question(j:number,patch:Partial<Question>){change({questions:p.questions.map((q,k)=>k===j?{...q,...patch}:q)})}
 function insert(prefix:string,suffix="",placeholder="text"){
  const start=area.current?.selectionStart||0,end=area.current?.selectionEnd||0;
  change({body:p.body.slice(0,start)+prefix+(p.body.slice(start,end)||placeholder)+suffix+p.body.slice(end)});
  area.current?.focus();
 }
 async function save(submit:boolean){
  wait(true);const result=await act({...w,op:"draft",permission:rights,submit},submit?"Submitted":"Draft saved");
  if(result?.saved)location.assign(submit?"/submissions":"/write?id="+result.saved);else wait(false);
 }
 return <><Title tag={w.kind+" · revision "+(w.revision+1)} title={id?"Edit written work":"New "+w.kind}><Link href="/submissions">My drafts</Link></Title>
 {original?.feedback&&<p className="eh-banner">{original.feedback}</p>}
 <div className="eh-form">
 <input aria-label="Title" className="eh-name" placeholder="Give your work a title" value={w.title} onChange={e=>set({...w,title:e.target.value})}/>
 <label>Cover photograph<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const f=e.target.files?.[0];if(f)try{const cover=await picture(f);set(prev=>({...prev,cover}))}catch{alert("Use a smaller PNG, JPEG or WebP.")}}}/></label>{w.cover&&<><RayneImage src={w.cover}/><button type="button" onClick={()=>set({...w,cover:""})}>Remove cover</button></>}
 <textarea aria-label="Summary" placeholder="Summary for the catalogue" value={w.description} onChange={e=>set({...w,description:e.target.value})}/>
 <div className="eh-grid"><label>Topic<select value={w.topic} onChange={e=>set({...w,topic:e.target.value})}>{v.config.topics.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Learning path<input value={w.path} onChange={e=>set({...w,path:e.target.value})}/></label>
 {admin(v.me)&&<label>Author<select value={w.author} onChange={e=>set({...w,author:e.target.value})}>{v.people.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}</div>
 {isCourse&&<><h2>Modules & lessons</h2><p>Give consecutive lessons the same module name to group them.</p>
 <div className="eh-row tabs">{w.parts.map((x,j)=><button className={j===i?"chosen":""} key={x.id} onClick={()=>select(j)}>{j+1}. {x.title||"Untitled"}</button>)}
 <button onClick={()=>{set({...w,parts:[...w.parts,{...blankPart(),module:p.module}]});select(w.parts.length)}}>+ Lesson</button></div>
 <div className="eh-row"><input placeholder="Module name" aria-label="Module" value={p.module} onChange={e=>change({module:e.target.value})}/>
 <input aria-label="Lesson title" placeholder="Lesson title" value={p.title} onChange={e=>change({title:e.target.value})}/>
 {i>0&&<button onClick={()=>{const parts=w.parts.slice();[parts[i-1],parts[i]]=[parts[i],parts[i-1]];set({...w,parts});select(i-1)}}>Move earlier</button>}
 {w.parts.length>1&&<button onClick={()=>{if(window.confirm("Remove this lesson from the draft?")){set({...w,parts:w.parts.filter((_,k)=>k!==i)});select(0)}}}>Remove lesson</button>}</div></>}
 <div className="eh-row tabs"><button onClick={()=>insert("**","**")}>Bold</button><button onClick={()=>insert("*","*")}>Italic</button><button onClick={()=>insert("\n## ")}>Heading</button>
 <button onClick={()=>insert("\n- ")}>List</button><button onClick={()=>insert("[","](https://)","Reference")}>Link</button>
 <label>Import Markdown<input type="file" accept=".md,.txt" onChange={async e=>{const f=e.target.files?.[0];if(f&&f.size<700000)change({body:p.body+"\n"+await f.text()});else alert("Choose a text file under 700 KB.")}}/></label>
 <label>Insert image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const f=e.target.files?.[0];if(f)try{const url=await picture(f);change({body:p.body+"\n\n![Describe the image]("+url+")\n"})}catch(err){alert(String(err))}}}/></label></div>
 <textarea className="eh-editor" ref={area} aria-label="Written material" placeholder="Write here. Use Markdown for lists, references and diagrams." value={p.body} onChange={e=>change({body:e.target.value})}/>
 <label>Reflection prompt<input value={p.reflection} onChange={e=>change({reflection:e.target.value})}/></label>
 <h3>Knowledge checks</h3>{p.questions.map((q,j)=><div className="eh-panel eh-form" key={j}>
 <input aria-label="Question" placeholder="Question" value={q.prompt} onChange={e=>question(j,{prompt:e.target.value})}/>
 {q.choices.map((c,k)=><label key={k}><input type="radio" name={"answer"+j} checked={q.answer===k} onChange={()=>question(j,{answer:k})}/> Correct answer {k+1}
 <input value={c} placeholder={"Option "+(k+1)} onChange={e=>question(j,{choices:q.choices.map((x,m)=>m===k?e.target.value:x)})}/></label>)}
 <input aria-label="Explanation" placeholder="Answer explanation" value={q.explanation} onChange={e=>question(j,{explanation:e.target.value})}/>
 <input aria-label="Question pool" placeholder="Optional question bank label" value={q.pool||""} onChange={e=>question(j,{pool:e.target.value})}/>
 <div className="eh-row"><button disabled={q.choices.length>=8} onClick={()=>question(j,{choices:[...q.choices,""]})}>Add option</button>
 <button onClick={()=>change({questions:p.questions.filter((_,k)=>k!==j)})}>Remove question</button></div></div>)}
 <button onClick={()=>change({questions:[...p.questions,{prompt:"",choices:["",""],answer:0,explanation:""}]})}>+ Add question</button>
 <label><input type="checkbox" checked={rights} onChange={e=>confirm(e.target.checked)}/> I own this material or have permission to distribute it freely.</label>
 <div className="eh-row"><button className="eh-btn plain" disabled={busy} onClick={()=>save(false)}>Save draft</button><button className="eh-btn" disabled={busy} onClick={()=>save(true)}>Submit for review</button><button onClick={()=>preview(!view)}>Toggle preview</button></div>
 {view&&<Manuscript work={w}/>}</div></>
}
function Review({d}:{d:Draft}){
 const {v,act}=useHub(),u=v.me!,staff=admin(u),[feedback,set]=useState(""),[person,assign]=useState(""),[schedule,date]=useState("");
 const step=(status:string)=>act({op:"review",id:d.id,revision:d.revision,status,feedback,reviewer:person,schedule:schedule?new Date(schedule).toISOString():""},"Workflow updated");
 return <div className="eh-panel"><small>{d.kind} · {d.status.replaceAll("_"," ")} · v{d.revision}</small><h3>{d.title}</h3>
 <p>{v.people.find(p=>p.id===d.author)?.name} · {d.reviewer?"Reviewer: "+v.people.find(p=>p.id===d.reviewer)?.name:"Unassigned"}</p>
 {d.feedback&&<p>{d.feedback}</p>}{d.scheduled&&<p>Scheduled for {new Date(d.scheduled).toLocaleString()}</p>}
 <details><summary>Read manuscript</summary><Manuscript work={d}/></details>
 <details><summary>Revision history</summary>{d.history.map((h,i)=><details key={i}><summary>v{h.work.revision} · {h.status} · {fmt(h.at)}</summary><Manuscript work={h.work}/></details>)}</details>
 <div className="eh-row">
 {["DRAFT","PUBLISHED","REJECTED","ARCHIVED","REVISION_REQUESTED"].includes(d.status)&&(staff||d.author===u.id)&&<Link className="eh-btn plain" href={"/write?id="+d.id}>Edit</Link>}
 {reviewer(u)&&["SUBMITTED","UNDER_REVIEW"].includes(d.status)&&<>
 {staff&&<select aria-label="Assign reviewer" value={person} onChange={e=>assign(e.target.value)}><option value="">Review myself</option>{v.people.filter(p=>reviewer({...u,roles:p.roles})&&p.id!==d.author).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>}
 <button className="eh-btn" onClick={()=>step("UNDER_REVIEW")}>{person?"Assign reviewer":"Start review"}</button></>}
 {d.status==="UNDER_REVIEW"&&d.author!==u.id&&(staff||d.reviewer===u.id)&&<>
 <input aria-label="Feedback" placeholder="Feedback for the author" value={feedback} onChange={e=>set(e.target.value)}/>{["REVISION_REQUESTED","REJECTED","APPROVED"].map(t=><button key={t} onClick={()=>step(t)}>{t==="REVISION_REQUESTED"?"Request changes":t==="APPROVED"?"Approve":"Reject"}</button>)}</>}
 {staff&&d.status==="APPROVED"&&<><input aria-label="Schedule publication" type="datetime-local" value={schedule} onChange={e=>date(e.target.value)}/><button className="eh-btn" onClick={()=>step("PUBLISHED")}>{schedule?"Schedule":"Publish"}</button></>}
 {staff&&d.status!=="ARCHIVED"&&<button onClick={()=>step("ARCHIVED")}>Archive & unpublish</button>}</div></div>
}
function Controls({tab}:{tab:string}){
 const {v,act}=useHub(),[c,set]=useState(v.config);
 const fresh:Opportunity={id:"",title:"",kind:"Scholarship",eligibility:"",funding:"",topic:c.topics[0],url:"",active:true,deadline:""};
 const [opp,edit]=useState(fresh),[recipient,choose]=useState(v.people[0]?.id),[badge,pick]=useState("Author");
 const save=()=>act({...c,op:"config"},"Settings saved");
 if(tab==="Users"||tab==="Contributors")return <>{!v.preview&&<Link href="/admin/users">Manage Supabase accounts →</Link>}{v.people.map(p=><div className="eh-panel" key={p.id}><h3>{p.name}</h3><p>{p.roles.join(" · ")||"Learner"}</p><div className="eh-row tabs">{p.id!==v.me?.id&&roles.slice(0,v.preview&&v.me?.roles.includes("super administrator")?6:5).map(role=><button key={role} className={p.roles.includes(role)?"chosen":""} onClick={()=>act({op:"role",id:p.id,role},"Permissions updated")}>{role}</button>)}</div></div>)}</>;
 if(tab==="Badges")return <div className="eh-panel eh-form"><h3>Contributor recognition</h3><select value={recipient} aria-label="Recipient" onChange={e=>choose(e.target.value)}>{v.people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><select aria-label="Badge" value={badge} onChange={e=>pick(e.target.value)}>{badgeGroups.Contributors.map(b=><option key={b}>{b}</option>)}</select>
 <button className="eh-btn" onClick={()=>act({op:"badge",id:recipient,badge},"Recognition updated")}>Award or revoke</button><p>Early-user awards are disabled for demonstration identities.</p></div>;
 if(tab==="Opportunities")return <><div className="eh-panel eh-form"><h3>{opp.id?"Edit opportunity":"New opportunity"}</h3><div className="eh-grid">{(["title","kind","eligibility","funding","url","deadline"] as const).map(k=><label key={k}>{k}<input type={k==="deadline"?"date":"text"} value={opp[k]} onChange={e=>edit({...opp,[k]:e.target.value})}/></label>)}</div>
 <select aria-label="Topic" value={opp.topic} onChange={e=>edit({...opp,topic:e.target.value})}>{c.topics.map(t=><option key={t}>{t}</option>)}</select><label><input type="checkbox" checked={opp.active} onChange={e=>edit({...opp,active:e.target.checked})}/> Visible</label>
 <button className="eh-btn" onClick={async()=>{if(await act({...opp,op:"opportunity"},"Opportunity saved"))edit(fresh)}}>Save opportunity</button></div>{v.opportunities.map(o=><button className="eh-panel" key={o.id} onClick={()=>{edit(o);window.scrollTo(0,0)}}>{o.title} · Edit</button>)}</>;
 return <div className="eh-form eh-panel">
 {tab==="Games"&&games.map(g=><label key={g}><input type="checkbox" checked={c.games.includes(g)} onChange={()=>set({...c,games:c.games.includes(g)?c.games.filter(x=>x!==g):[...c.games,g]})}/> {g}</label>)}
 {tab==="Settings"&&<><label>Site notice<input value={c.notice} onChange={e=>set({...c,notice:e.target.value})}/></label><label>Contact instructions<input value={c.contact} onChange={e=>set({...c,contact:e.target.value})}/></label><label>Topics, one per line<textarea rows={12} value={c.topics.join("\n")} onChange={e=>set({...c,topics:e.target.value.split("\n")})}/></label></>}
 {tab==="Gamification"&&<><h3>XP per activity</h3><div className="eh-grid">{Object.entries(c.rewards).map(([k,n])=><label key={k}>{k}<input type="number" value={n} onChange={e=>set({...c,rewards:{...c.rewards,[k]:+e.target.value}})}/></label>)}</div>
 <h3>Levels</h3><div className="eh-grid">{levels.map((name,i)=><label key={name}>{name}<input type="number" value={c.thresholds[i]} onChange={e=>set({...c,thresholds:c.thresholds.map((n,j)=>i===j?+e.target.value:n)})}/></label>)}</div>
 <h3>Early access and distinct reader milestones</h3><div className="eh-grid">{(["betaStart","launch","earlyDays","voice","influential"] as const).map(k=><label key={k}>{k}<input type={typeof c[k]==="number"?"number":"date"} value={c[k]} onChange={e=>set({...c,[k]:typeof c[k]==="number"?+e.target.value:e.target.value})}/></label>)}</div></>}
 <button className="eh-btn" onClick={save}>Save settings</button></div>
}
export function Studio({tab}:{tab:string}){
 const {v,act}=useHub(),u=v.me!,staff=admin(u);
 const tabs=["My drafts",...(reviewer(u)?["Submissions"]:[]),...(moderator(u)?["Moderation"]:[]),...(staff?["Overview","Users","Courses","Articles","Games","Opportunities","Badges","Gamification","Contributors","Reports","Settings"]:[])];
 if(!tabs.includes(tab))return <p>Access restricted. <Link href="/submissions">View my submissions</Link></p>;
 const drafts=v.drafts.filter(d=>tab==="Courses"?d.kind==="course":tab==="Articles"?d.kind==="article":tab==="My drafts"?d.author===u.id:d.status!=="DRAFT");
 const offers=v.offers.filter(o=>tab!=="My drafts"||o.owner===u.id);
 return <>
 <Title tag={staff?"Administration":"Contributor workspace"} title={tab}><div className="eh-row"><Link className="eh-btn plain" href="/write">+ Article</Link><Link className="eh-btn" href="/write?kind=course">+ Course</Link></div></Title>
 <div className="eh-row tabs">{tabs.map(t=><Link className={tab===t?"chosen":""} key={t} href={"/manage?tab="+encodeURIComponent(t)}>{t}</Link>)}</div>
 {["Overview","Reports"].includes(tab)?<>
 <div className="eh-stats">{[["Members",v.totals?.members],["Published",v.works.length],["Awaiting review",v.drafts.filter(d=>["SUBMITTED","UNDER_REVIEW"].includes(d.status)).length],["Reading minutes",v.totals?.minutes],["Reading completions",v.totals?.completions],["Comments",v.comments.length]].map(([k,n])=><div key={k}><small>{k}</small><h2>{n}</h2></div>)}</div>
 <h2>Recent administration</h2>{v.audit.slice(0,25).map((a,i)=><p key={i}>{a}</p>)}{!v.audit.length&&<p>No administrative activity yet.</p>}{!v.preview&&<Link href="/admin">Opportunity system administration →</Link>}</>:
 ["My drafts","Courses","Articles","Submissions"].includes(tab)?<>
 {!drafts.length&&<p className="eh-empty">No written submissions in this view.</p>}{drafts.map(d=><Review key={d.id} d={d}/>)}
 {["My drafts","Submissions"].includes(tab)&&<><h2>Proposals</h2>{offers.map(o=><div className="eh-panel" key={o.id}><small>{o.kind} · {o.status}</small><p>{o.body}</p>{reviewer(u)&&<div className="eh-row">{["UNDER_REVIEW","REVISION_REQUESTED","APPROVED","REJECTED","ARCHIVED"].map(status=><button key={status} onClick={()=>act({op:"offerStatus",id:o.id,status})}>{status.replaceAll("_"," ")}</button>)}</div>}</div>)}</>}</>:
 tab==="Moderation"?<>{!v.comments.length&&<p>No comments yet.</p>}{v.comments.map(c=><div key={c.id} className="eh-panel"><small>{c.reports.length} reports</small><p>{c.body}</p><button onClick={()=>act({op:"hide",id:c.id})}>{c.hidden?"Restore":"Hide comment"}</button></div>)}</>:<Controls tab={tab}/>}
 </>
}
