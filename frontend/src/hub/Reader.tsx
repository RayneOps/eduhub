"use client";
import {Bookmark,Heart} from "lucide-react";
import {RayneImage} from "@/design-system/Media";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import Markdown,{defaultUrlTransform} from "react-markdown";
import {keyFor,minutes,Comment,Work} from "./model";
import {Shelf,fmt,readLink,useHub} from "./context";
import {ids} from "@/arcade/core";

export function Text({body}:{body:string}){
 return <Markdown components={{img:({src,alt})=>typeof src==="string"?<RayneImage variant="original" src={src} alt={alt}/>:null}} skipHtml urlTransform={(url,key)=>key==="src"?(/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(url)?url:""):defaultUrlTransform(url)}>{body}</Markdown>
}
function Discussion({work}:{work:Work}){
 const {v,act}=useHub(),[body,write]=useState(""),[reply,to]=useState("");
 const items=v.comments.filter(c=>c.work===work.id&&!c.hidden);
 function thread(c:Comment,depth=0):React.ReactNode{
  return <div key={c.id} className="eh-comment" style={{marginLeft:depth>0&&depth<4?18:0}}>
  <b>{v.people.find(p=>p.id===c.owner)?.name||"Member"}</b> · {fmt(c.at)}<p>{c.body}</p>
  {v.me&&<div className="eh-row"><a href="#reply" onClick={()=>to(c.id)}>Reply</a><button onClick={()=>act({op:"flag",id:c.id},"Reported for moderation")}>Report</button></div>}
  {items.filter(x=>x.parent===c.id).map(x=>thread(x,depth+1))}</div>
 }
 return <section><h2>Conversation</h2>{items.filter(c=>!c.parent||!items.some(x=>x.id===c.parent)).map(c=>thread(c))}
 {v.me?<form id="reply" className="eh-form" onSubmit={async e=>{e.preventDefault();if(await act({op:"comment",id:work.id,body,parent:reply})){write("");to("")}}}>
 {reply&&<button type="button" onClick={()=>to("")}>Replying to “{items.find(c=>c.id===reply)?.body.slice(0,40)}” · Cancel</button>}
 <textarea aria-label="Comment" required placeholder="Add a thought or a question…" value={body} onChange={e=>write(e.target.value)}/>
 <button className="eh-btn">{reply?"Post reply":"Post comment"}</button></form>:<Link href="/login">Sign in to join the conversation</Link>}</section>
}
export function Reader({id,index}:{id:string;index:number}){
 const {v,act}=useHub(),u=v.me,w=v.works.find(x=>x.id===id),part=w?.parts[index];
 const article=w?.kind==="article",enrolled=!!u&&(article||u.enrolled.includes(id));
 const r=w&&part?u?.progress[keyFor(w,part)]:undefined;
 const [size,resize]=useState(u?.size||19),[answers,answer]=useState<number[]>([]),[feedback,set]=useState<string[]>([]),[score,grade]=useState<number>(),[pct,depth]=useState(r?.position||0);
 const box=useRef<HTMLElement>(null),pulse=useRef<()=>Promise<unknown>>(async()=>{}),last=useRef(Date.now());
 useEffect(()=>{
  if(!w||!part||!box.current)return;
  const session=crypto.randomUUID(),seen=new Set<string>();
  const root=box.current;
  const position=()=>{
   const area=root.getBoundingClientRect();
   const pos=Math.max(0,Math.min(100,Math.round((innerHeight-area.top)/Math.max(1,area.height)*100)));
   Array.from(root.children).forEach((el,i)=>{const a=el.getBoundingClientRect();if(a.bottom>0&&a.top<innerHeight)seen.add(String(i))});
   depth(pos);return pos;
  };
  if(r?.position&&!r.completed&&r.position<100)window.scrollTo(0,Math.max(0,root.offsetTop+root.offsetHeight*r.position/100-innerHeight));
  let stamp=Date.now(),waiting=false;
  const active=()=>{last.current=Date.now();position()};
  const reset=()=>{stamp=Date.now();if(!document.hidden)active()};
  const events=["scroll","pointerdown","keydown","focus"];
  events.forEach(e=>window.addEventListener(e,active));document.addEventListener("visibilitychange",reset);
  async function send(){
   const start=Date.now(),seconds=(start-stamp)/1000;stamp=start;
   if(waiting||document.hidden||!document.hasFocus()||start-last.current>120000||!enrolled)return;
   waiting=true;
   const result=await act({op:"beat",id,part:part!.id,revision:w!.revision,session,position:position(),seconds,sections:[...seen]});
   waiting=false;return result;
  }
  position();pulse.current=send;void send();
  const interval=setInterval(send,6000);
  return()=>{clearInterval(interval);events.forEach(e=>window.removeEventListener(e,active));document.removeEventListener("visibilitychange",reset)};
 },[id,index,enrolled,w?.revision]);
 if(!w||!part)return <p className="eh-empty">This reading is unavailable. <Link href="/learn">Browse the library</Link></p>;
 const auth=v.people.find(p=>p.id===w.author);
 const post=(op:string)=>({op,id,revision:w.revision,part:part.id});
 const related=w.topic==="Game theory"?3:w.topic==="Media literacy"||w.topic==="Critical thinking"?2:w.topic==="Memory and attention"?0:w.topic==="Decision-making"?4:1;
 return <div className="eh-reader"><aside>
  <Link href="/learn">← All reading</Link><h3>{w.title}</h3>
  {w.parts.map((p,i)=><div key={p.id}>{p.module&&w.parts[i-1]?.module!==p.module&&<small>{p.module}</small>}<Link className={index===i?"active":""} href={readLink(w,i)}>{u?.progress[keyFor(w,p)]?.completed?"✓":i+1+"."} {p.title}</Link></div>)}
  <hr/><p>{w.parts.filter(p=>u?.progress[keyFor(w,p)]?.completed).length} of {w.parts.length} finished</p>
  {u&&!article&&!enrolled&&<button className="eh-btn" onClick={()=>act({op:"enrol",id},"Enrolled")}>Enrol for free</button>}
 </aside><div className="eh-reading">
 {enrolled&&w.parts.every(p=>u?.progress[keyFor(w,p)]?.completed)&&<p className="eh-banner">{article?"Reading complete":"Course complete"} · <Link href="/growth">View My Growth →</Link></p>}
 <small>{w.topic} · {minutes(part.body)} min read</small><h1>{article?w.title:part.title}</h1>
 <p>By <Link href={"/author?id="+w.author}>{auth?.name||"Contributor"}</Link> · {w.released&&fmt(w.released)}</p>
 <div className="eh-row"><button onClick={()=>resize(Math.max(16,size-2))}>A−</button><button onClick={()=>resize(Math.min(30,size+2))}>A+</button>
 {u?<><button onClick={()=>act({op:"bookmark",id})}><Bookmark size={17} fill={u.bookmarks.includes(id)?"currentColor":"none"}/>{u.bookmarks.includes(id)?"Saved":"Bookmark"}</button>
 <button onClick={()=>act({op:"like",id})}><Heart size={17} fill={v.liked.includes(id)?"currentColor":"none"}/> {v.likes[id]||0} helpful</button></>:<Link href="/login">Sign in to save</Link>}</div>
 <progress aria-label="Reading position" value={pct} max={100}/>
 {w.cover&&<RayneImage src={w.cover}/>}<article className="eh-prose" ref={box} style={{fontSize:size}}><Text body={part.body}/></article>
 {part.reflection&&<div className="eh-panel"><small>Reflection</small><h3>{part.reflection}</h3><textarea aria-label="Private reflection" placeholder="Think aloud here. This note stays on this page."/></div>}
 {enrolled&&<div className="eh-row"><button className="eh-btn" disabled={!!r?.completed} onClick={async()=>{last.current=Date.now();await pulse.current();await act(post("finish"),"Reading completed")}}>{r?.completed?"✓ Finished":"Mark as finished"}</button>
 <span>{r?.seconds||0}s active · {r?.depth||0}% reached</span><button onClick={()=>{last.current=Date.now();void pulse.current()}}>Still reading</button></div>}
 {u&&!enrolled&&<button className="eh-btn" onClick={()=>act({op:"enrol",id},"Enrolled")}>Enrol to save progress</button>}
 {part.questions.length>0&&<form className="eh-panel eh-form" onSubmit={async e=>{e.preventDefault();const result=await act({...post("grade"),answers});if(result){set(result.feedback||[]);grade(result.score)}}}>
 <small>Knowledge check · Passing score 70%</small>
 {part.questions.map((q,i)=><fieldset key={i}><legend>{q.prompt}</legend>{q.choices.map((choice,j)=><label key={j}><input type="radio" name={"q"+i} required onChange={()=>{const copy=[...answers];copy[i]=j;answer(copy)}}/> {choice}</label>)}{feedback[i]&&<p>{feedback[i]}</p>}</fieldset>)}
 {enrolled?<button className="eh-btn">Check answers</button>:<p>Sign in and enrol to submit answers.</p>}
 {score!==undefined&&<strong role="status">{score}% · {score>=70?"Passed":"Review and try again"}</strong>}
 </form>}
 <div className="eh-row">{index>0&&<Link href={readLink(w,index-1)}>← Previous lesson</Link>}{w.parts[index+1]&&<Link className="eh-btn" href={readLink(w,index+1)}>Next lesson →</Link>}</div>
 {v.opportunities.filter(o=>o.active&&o.topic===w.topic).slice(0,2).map(o=><p key={o.id}>Related opportunity · <Link href="/discover">{o.title} →</Link></p>)}
 <Discussion work={w}/>
 <h2>Explore further</h2><div className="eh-row"><Link href={"/play?game="+ids[related]}>Related game →</Link><Link href="/discover">Explore opportunities →</Link></div>
 <Shelf list={v.works.filter(x=>x.id!==w.id).sort((a,b)=>Number(b.topic===w.topic)-Number(a.topic===w.topic)).slice(0,2)}/>
 </div></div>
}
