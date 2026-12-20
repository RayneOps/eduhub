"use client";
export default function PageError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl p-8">
    <h1 className="display text-4xl">This page couldn’t load</h1>
    <p role="alert" className="my-4">Check your connection and try again.</p>
    <button className="btn-primary" onClick={reset}>Try again</button>
  </main>;
}
