import Link from "next/link";
export function Brand({href="/"}:{href?:string}){
 return <Link className="rayne-brand" href={href}>
 <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="12" width="12" height="40" rx="3" fill="currentColor"/><path fillRule="evenodd" fill="currentColor" d="M16 12H40C56 12 56 36 40 36H16ZM28 19H40C47 19 47 29 40 29H28Z"/><path d="M24 36H34L50 52H38Z" fill="currentColor"/><circle cx="40" cy="24" r="4.5" fill="#2563eb"/></svg>
 <span>RayneOps <span style={{color:"#2563eb"}}>EduHub</span></span></Link>
}
