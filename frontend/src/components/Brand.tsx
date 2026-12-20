import Link from "next/link";
import {BookOpen} from "lucide-react";
export function Brand({href="/"}:{href?:string}){
 return <Link className="rayne-brand" href={href}><BookOpen size={30} strokeWidth={2.1}/><span>EduHub<span style={{color:"var(--rayne-accent,#2447ff)"}}>.</span></span></Link>
}
