import { headers } from "next/headers";
import Hub from "@/hub/Hub";
import { previewEnabled } from "@/hub/local";
import { SetupScreen } from "@/components/SetupScreen";
import { serverSupabaseConfigured } from "@/lib/supabase/server";

export default async function AuthPages({ children }: { children: React.ReactNode }) {
  if (previewEnabled((await headers()).get("host"))) return <Hub />;
  return serverSupabaseConfigured() ? children : <SetupScreen />;
}
