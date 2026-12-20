import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export default async function Growth() {
  const sb = await getServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const results = await Promise.all(["saved_opportunities", "applications"].map(table =>
    sb.from(table).select("user_id", { count: "exact", head: true }).eq("user_id", user.id)));
  return <>
    <h1 className="display text-5xl">My Growth</h1>
    <p className="my-5">Your saved opportunities and application tracker.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {["Saved opportunities","Applications"].map((label, index) => {
        const { count, error } = results[index];
        return <Link key={label} href={index ? "/applications" : "/saved"} className="card-interactive rounded-xl p-6">
          <h2 className="font-semibold">{label} →</h2>
          {error || count == null ? <p role="alert">Couldn’t load the count.</p> :
            <p className="display mt-4 text-3xl">{count || (index ? "No applications tracked yet" : "Nothing saved yet")}</p>}
        </Link>;
      })}
    </div>
    <Link href="/discover" className="btn-primary mt-7">Find opportunities</Link>
  </>;
}
