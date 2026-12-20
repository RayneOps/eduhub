import { headers } from "next/headers";
import Hub from "@/hub/Hub";
import { previewEnabled } from "@/hub/local";
import { AppShell } from "@/components/AppShell";
import { SetupScreen } from "@/components/SetupScreen";
import { UserProvider } from "@/components/UserProvider";
import { defaults } from "@/lib/foundation";
import { getServerSupabase, serverSupabaseConfigured } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (previewEnabled((await headers()).get("host"))) return <Hub />;
  if (!serverSupabaseConfigured()) return <SetupScreen />;
  const sb = await getServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return <Hub />;
  const [profile, preferences, grants] = await Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    sb.from("learner_preferences").select("learning_goal,large_text,byline").eq("user_id", user.id).maybeSingle(),
    sb.from("editorial_grants").select("capability").eq("user_id", user.id),
  ]);
  if (profile.error || !profile.data) return <main className="p-8" role="alert">Your profile could not load. <a className="underline" href="/home">Try again</a></main>;
  return <UserProvider key={user.id} userId={user.id} email={user.email ?? null}
    initialProfile={profile.data as Profile} initialPreferences={preferences.data ?? defaults}
    grants={(grants.data ?? []).map(row => row.capability)} preferencesError={!!(preferences.error || grants.error)}>
    <AppShell>{children}</AppShell>
  </UserProvider>;
}
