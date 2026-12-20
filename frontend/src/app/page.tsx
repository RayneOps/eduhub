import Link from "next/link";
import { Brand } from "@/components/Brand";
import { getServerSupabase, serverSupabaseConfigured } from "@/lib/supabase/server";

export default async function Landing() {
  const user = serverSupabaseConfigured() ? (await (await getServerSupabase()).auth.getUser()).data.user : null;
  return <div className="min-h-dvh bg-[#faf8f1] text-ink">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
      <Brand />
      <Link className="btn-secondary" href={user ? "/home" : "/login"}>{user ? "My home" : "Sign in"}</Link>
    </header>
    <main className="mx-auto max-w-6xl px-5">
      <section className="grid items-center gap-9 border-y border-[#c6cdbd] py-10 md:grid-cols-[1.3fr_1fr] md:py-16">
        <div>
          <p className="eyebrow text-signal">Learn. Think. Discover. Grow.</p>
          <h1 className="display my-6 text-[clamp(2.8rem,6.2vw,5.6rem)] leading-[1.02]">We teach the things school often <em className="text-[#9b4021]">leaves out.</em></h1>
          <p className="max-w-lg text-lg leading-relaxed">A free space for learners across Africa to question ideas, make better decisions and find opportunities.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/discover" className="btn-primary">Explore opportunities</Link>
            {!user && <Link href="/signup" className="btn-secondary">Join for free</Link>}
          </div>
          {!user && <p className="mt-3 text-sm text-muted">Sign in to browse, save and track opportunities.</p>}
        </div>
        <svg aria-hidden="true" viewBox="0 0 440 450" className="mx-auto w-full max-w-[25rem]">
          <defs><clipPath id="window"><path d="M20 420V215a200 200 0 0 1 400 0v205Z"/></clipPath></defs>
          <g clipPath="url(#window)">
            <path fill="#d7e6d5" d="M0 0H440V430H0Z"/>
            <circle cx="261" cy="158" r="78" fill="#f3b54a"/>
            <path fill="#c86440" d="M0 240Q85 147 207 231T440 182V440H0"/>
            <path fill="#40735c" d="M0 238Q120 308 237 267T440 236V430H0"/>
            <path fill="#123d34" d="M0 290Q207 254 440 370V440H0"/>
            <path fill="none" stroke="#fff4cc" strokeWidth="4" d="M68 142l19 8 19-17m5-23 13 7 11-12m9 52 15 5 16-12"/>
          </g>
          <path fill="#fff6da" stroke="#123d34" strokeWidth="5" d="M220 346Q155 276 40 315L8 419Q114 392 220 438Q326 392 432 419L400 315Q285 276 220 346Z"/>
          <path stroke="#123d34" fill="none" strokeWidth="4" d="M220 346V438M70 340Q130 320 188 357M60 371Q130 348 188 385M370 340Q310 320 252 357M380 371Q310 348 252 385"/>
        </svg>
      </section>
      <section className="grid gap-6 py-10 sm:grid-cols-3">
        {[
          ["Ask better questions", "What evidence would change your mind? Critical thinking starts with curiosity."],
          ["Consider the trade-offs", "Who benefits from a decision, and who carries the cost? Explore different perspectives."],
          ["Find your next step", "Compare eligibility, check original sources and follow deadlines for opportunities you save."],
        ].map(([title, detail]) => <div key={title}><h2 className="display text-3xl">{title}</h2><p className="mt-3 leading-relaxed">{detail}</p></div>)}
      </section>
    </main>
    <footer className="mx-auto max-w-6xl px-5 pb-8 text-sm text-muted">A RayneOps social-impact initiative · Free for every learner</footer>
  </div>;
}
