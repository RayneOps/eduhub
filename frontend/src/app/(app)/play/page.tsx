import Link from "next/link";

export default function Play() {
  return <section className="card rounded-xl p-8">
    <h1 className="display text-5xl">Play</h1>
    <p className="my-5">No games are available yet.</p>
    <Link href="/discover" className="btn-primary">Explore opportunities</Link>
  </section>;
}
