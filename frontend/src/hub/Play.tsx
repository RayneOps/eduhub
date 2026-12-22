"use client";
import {useMemo,useRef} from "react";
import {Arcade,registry,ids,type GameId,type Host} from "@/arcade";
import {useHub} from "./context";
import {day} from "./model";
export default function Play({game}:{game:string}){
 const {v}=useHub(),player=v.me?.id||"guest";
 const status=useRef<HTMLSpanElement>(null);
 const host=useMemo<Host>(()=>{
  let raw=v.me?.arcade||null, volatile=false, timer:ReturnType<typeof setTimeout>;
  const key="arcade:1:"+player;
  try{raw=localStorage.getItem(key)||raw}catch{volatile=true}
  const persist=(value:string)=>{
   if(!v.me)return;
   const slots=JSON.parse(value).games;
   const latest=Object.keys(slots).sort((a,b)=>slots[b].start.localeCompare(slots[a].start))[0]||"";
   fetch("/api/hub",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"arcade",data:value,game:latest,player})}).then(r=>{if(!r.ok)throw Error()}).catch(()=>{if(status.current)status.current.textContent="Sync unavailable. Keep this browser open."});
  };
  return {player,volatile,samples:v.preview,enabled:registry.filter(g=>v.config.games.includes(g.name)).map(g=>g.id),day:()=>day(),
   load:k=>{try{return localStorage.getItem(k)||raw}catch{return raw}},
   save(k,value){raw=value;try{localStorage.setItem(k,value)}catch{this.volatile=true}clearTimeout(timer);timer=setTimeout(()=>persist(value),500)},
   submit(){clearTimeout(timer);if(raw)persist(raw)},
   exit(){location.assign(game?"/play":v.me?"/home":"/")},
   read(id){const topics=["Memory and attention","Logical reasoning","Critical thinking","Game theory","Decision-making"];location.assign("/learn?topic="+encodeURIComponent(topics[ids.indexOf(id)]))}
  };
 },[player]);
 const initial=host.enabled?.includes(game as GameId)?game as GameId:undefined;
 return <div className="eh-arcade">{!game&&<a href="/campus-kiosk/index.html" className="kiosk-launch"><img src="/campus-kiosk/shop.svg" alt="" width="200" height="100"/><div><small>Business simulation</small><h2>Campus Kiosk →</h2><p>Set prices, watch the queue and grow ₦6,000 in seven days. Results stay on this device.</p></div></a>}<span ref={status} role="status"/><Arcade key={player+game} host={host} initial={initial}/></div>
}
