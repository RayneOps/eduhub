"use client";

import Hub from "@/hub/Hub";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/Brand";
import { useUser } from "@/components/UserProvider";
import { navigation } from "@/lib/foundation";
import { getSupabase } from "@/lib/supabase/client";

const opportunities = [
  ["Browse", "/discover"], ["For you", "/recommend"], ["Saved", "/saved"],
  ["Deadlines", "/deadlines"], ["Applications", "/applications"],
  ["Monitors", "/monitors"], ["Competitions", "/competitions"], ["Overview", "/command-center"],
];
const administration = [
  ["Overview", "/admin"], ["Users", "/admin/users"], ["Reviews", "/admin/reviews"],
  ["Sources", "/admin/sources"], ["Crawlers", "/admin/crawlers"], ["System", "/admin/system"],
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { access, preferences, preferencesError } = useUser();
  const [failed, setFailed] = useState(false);
  const discover = opportunities.some(([, href]) => path === href) || path.startsWith("/opportunities/");
  const links = discover ? opportunities : path.startsWith("/admin") && access.admin ? administration : [];
  async function signOut() {
    try {
      const { error } = await getSupabase().auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("/");
    } catch { setFailed(true); }
  }
  if (["/home","/play","/learn","/growth","/editorial"].includes(path)) return <Hub />;
  return <div data-large-text={preferences.large_text} className="min-h-dvh bg-[#fafaf6]">
    <a className="sr-only focus:not-sr-only" href="#content">Skip to content</a>
    <header className="border-b border-hair bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <Brand href="/home" />
        <nav aria-label="Main" className="order-last grid w-full grid-cols-3 gap-1 sm:flex sm:justify-between lg:order-none lg:w-auto">
          {navigation.map(([href, label]) => {
            const active = path === href || (href === "/discover" && discover);
            return <Link key={href} href={href} aria-current={path === href ? "page" : active ? "location" : undefined}
              className={"rounded-lg px-1 py-3 text-center text-sm font-medium sm:px-3 " +
                (active ? "bg-ink text-white" : "hover:bg-wash")}>{label}</Link>;
          })}
        </nav>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {access.admin && <Link href="/admin" className="underline">Admin</Link>}
          {(access.review || access.contribute) && <Link href="/editorial" className="underline">Editorial</Link>}
          <button onClick={signOut} className="min-h-11 underline">Sign out</button>
        </div>
      </div>
      {links.length > 0 && <nav aria-label={discover ? "Opportunities" : "Administration"}
        className="mx-auto flex max-w-7xl flex-wrap gap-x-5 border-t border-hair px-4 py-2 sm:px-8">
        {links.map(([label, href]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className="py-2 text-sm hover:underline aria-[current=page]:font-bold">{label}</Link>)}
      </nav>}
    </header>
    {failed && <p role="alert" className="p-3 text-alert">Sign out failed. Check your connection and try again.</p>}
    {preferencesError && <p role="alert" className="p-3 text-alert">Some account settings could not load. Refresh to try again.</p>}
    <main id="content" className="mx-auto min-w-0 max-w-6xl px-4 py-8 sm:px-8">{children}</main>
  </div>;
}
