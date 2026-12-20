 "use client";
import {useState} from "react";
import {BookOpen,Bookmark,Compass,Gamepad2,Home,TrendingUp,ImageOff} from "lucide-react";
export const navIcons=[Home,BookOpen,Gamepad2,Compass,TrendingUp];
export const covers=[5668858,260024,267669,4386431];
export const gamesArt=[277092,260024,267669,411207,466685];
export function RayneImage({src,alt="",variant="cover",focus="center"}:{src:number|string;alt?:string;variant?:"hero"|"cover"|"avatar"|"thumb"|"game"|"portrait"|"original";focus?:string}){
 const [broken,set]=useState<string|number>();
 return <span className={"rayne-media "+variant}>{broken===src||!src?<span role="img" aria-label={alt||"Image unavailable"}><ImageOff/></span>:<img src={typeof src==="number"?"/editorial/"+src+".jpg":src} alt={alt} loading={variant==="hero"?"eager":"lazy"} style={{objectPosition:focus}} onError={()=>set(src)}/>}</span>
}
export function DesignPreview(){
 return <><small>RayneOps / V1.0</small><h1>Design system<em>.</em></h1><div className="eh-grid">{["black","ink","white","off-white","surface","border","secondary","accent"].map(c=><div key={c}><div style={{background:"var(--rayne-"+c+")",height:64,border:"1px solid var(--rayne-border)"}}/><code>--rayne-{c}</code></div>)}</div><h2>Manrope display</h2><p>Inter body text for reading and navigation.</p><small>IBM Plex Mono / Category</small><div className="eh-row"><button className="eh-btn">Continue</button><button className="eh-btn plain"><Bookmark/> Save</button><input aria-label="Search" placeholder="Search"/><progress value={58} max={100}/></div><div className="eh-grid"><RayneImage src={8199766}/><RayneImage src={5940863} variant="portrait"/><RayneImage src={5940863} variant="avatar"/></div></>
}
