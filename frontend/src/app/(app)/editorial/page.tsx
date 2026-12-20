import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export default async function Editorial() {
  const sb = await getServerSupabase();
  const [review, contribute] = await Promise.all(["reviewer","contributor"].map(requested =>
    sb.rpc("has_editorial_access", { requested })));
  if (review.error || contribute.error) throw new Error("Access check unavailable");
  if (!review.data && !contribute.data) redirect("/home");
  return <>
    <h1 className="display text-5xl">Editorial access</h1>
    <ul className="my-6 list-inside list-disc">
      {contribute.data && <li>Contributor access</li>}
      {review.data && <li>Reviewer access</li>}
    </ul>
    <p>Written submissions and review queues are not open yet.</p>
  </>;
}
