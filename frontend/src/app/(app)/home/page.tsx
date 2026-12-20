"use client";
import Link from "next/link";
import { useUser } from "@/components/UserProvider";

export default function Home() {
  const { profile, preferences } = useUser();
  const name = profile?.full_name?.trim().split(/\s+/)[0];
  return <div className="space-y-8">
    <section className="rounded-2xl bg-ink px-6 py-10 text-white sm:px-10">
      <p className="eyebrow text-[#ffce79]">Your home</p>
      <h1 className="display my-4 break-words text-5xl sm:text-6xl">Welcome{name ? ", " + name : ""}.</h1>
      {preferences.learning_goal ? <p className="max-w-xl break-words text-lg">Your goal · {preferences.learning_goal}</p> :
        <p>What would you like to understand better?</p>}
      <Link href="/profile#preferences" className="mt-4 inline-block underline underline-offset-4">
        {preferences.learning_goal ? "Edit your goal" : "Set a learning goal"}
      </Link>
    </section>
    <section><h2 className="display mb-4 text-3xl">Pick up where you left off</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["/discover","Discover opportunities","Search scholarships, competitions and programmes."],
          ["/growth","My Growth","Open saved opportunities and track applications."],
          ["/deadlines","Deadlines","Review upcoming dates and plan your next steps."],
        ].map(([href,title,description]) => <Link href={href} key={href} className="card-interactive rounded-xl p-6">
          <h3 className="mb-3 text-lg font-semibold">{title} →</h3><p className="text-muted">{description}</p>
        </Link>)}
      </div>
    </section>
    <section className="border-t border-hair pt-6">
      <h2 className="display text-3xl">Your interests</h2>
      <p className="my-3 break-words">{profile?.interests || "Add interests to help us match opportunities to you."}</p>
      <Link className="underline" href="/profile#interests">Update interests</Link>
    </section>
  </div>;
}
