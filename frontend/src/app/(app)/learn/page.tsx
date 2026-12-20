import Link from "next/link";

export default function Learn() {
  return <section className="card rounded-xl p-8">
    <h1 className="display text-5xl">Learn</h1>
    <p className="my-5">No written courses or articles have been published yet.</p>
    <Link href="/discover" className="btn-primary">Explore opportunities</Link>
  </section>;
}
