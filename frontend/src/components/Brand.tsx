import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return <Link href={href} className="inline-flex items-center gap-2 font-semibold tracking-tight">
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36">
      <rect width="36" height="36" rx="9" fill="#123d34"/>
      <circle cx="18" cy="12" r="5" fill="#ffc461"/>
      <path d="M6 14Q13 14 17 20V29Q12 24 6 24M30 14Q23 14 19 20V29Q24 24 30 24" fill="#fff9e9"/>
    </svg>
    <span className="leading-tight"><span className="block text-[10px] tracking-[.12em] uppercase">RayneOps</span>EduHub</span>
  </Link>;
}
