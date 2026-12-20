"use client";
import {createContext,useContext} from "react";
import {RayneImage,covers} from "@/design-system/Media";
import {Bookmark} from "lucide-react";
import {keyFor} from "./model";
import Link from "next/link";
import {View,Work,minutes,day} from "./model";

export type Result={saved?:string;score?:number;feedback?:string[];busy?:boolean};
export type Action=(data:Record<string,unknown>,message?:string)=>Promise<Result|undefined>;
export const Context=createContext<{v:View;act:Action;alert:(s:string)=>void}>(null!);
export const useHub=()=>useContext(Context);
export const fmt=(s:string)=>new Date(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
export const readLink=(w:Work,i=0)=>"/read?id="+w.id+"&part="+i;
export const total=(v:View)=>v.me?.events.reduce((a,e)=>a+e.amount,0)||0;
export function Title({tag,title,children}:{tag:string;title:string;children?:React.ReactNode}){
 return <header className="eh-title"><div><small>{tag}</small><h1>{title}</h1></div>{children}</header>
}
export function SignIn(){return <div className="eh-panel"><h2>Make this space yours</h2><p>Sign in to save progress and contribute.</p><Link className="eh-btn" href="/login">Sign in</Link></div>}
export function Cover({i=0}:{i?:number}){
 return <RayneImage src={covers[i%4]}/>
}
export function Shelf({list,empty="No publications here yet."}:{list:Work[];empty?:string}){
 const {v,act}=useHub();
 return list.length?<div className="eh-grid">{list.map(w=><article className="shelf-item" key={w.id}><Link className="eh-tile" href={readLink(w)}>
  {w.cover?<RayneImage src={w.cover}/>:<Cover i={Math.max(0,v.works.findIndex(item=>item.id===w.id))}/>}<small>{w.topic} · {w.kind}</small><h3>{w.title}</h3><p>{w.description}</p>
  <span>{v.people.find(p=>p.id===w.author)?.name||"Contributor"} · {w.kind==="course"?w.parts.length+" lessons":minutes(w.parts.map(p=>p.body).join(" "))+" min read"}</span>
 </Link>{v.me&&<><button className="bookmark" aria-label={"Bookmark "+w.title} aria-pressed={v.me.bookmarks.includes(w.id)} onClick={()=>act({op:"bookmark",id:w.id})}><Bookmark size={17} fill={v.me.bookmarks.includes(w.id)?"currentColor":"none"}/></button><progress aria-label="Course progress" max={w.parts.length} value={w.parts.filter(p=>v.me?.progress[keyFor(w,p)]?.completed).length}/></>}</article>)}</div>:<p className="eh-empty">{empty}</p>
}
export function related(v:View){return [...v.works].sort((a,b)=>Number(v.me?.interests.includes(b.topic))-Number(v.me?.interests.includes(a.topic)))}
export function challengeDone(v:View){return v.me?.events.some(e=>e.id==="daily:"+day())}
export async function picture(file:File){
 if(!file.type.match(/^image\/(png|jpeg|webp)$/)||file.size>5000000)throw Error("Choose a PNG, JPEG or WebP under 5 MB.");
 const img=await createImageBitmap(file);
 const canvas=document.createElement("canvas"),ratio=Math.min(1,900/Math.max(img.height,img.width));
 canvas.width=Math.round(img.width*ratio);canvas.height=Math.round(img.height*ratio);
 canvas.getContext("2d")?.drawImage(img,0,0,canvas.width,canvas.height);img.close();
 const value=canvas.toDataURL("image/webp",0.76);
 if(value.length>390000)throw Error("Please choose a smaller image.");return value;
}
