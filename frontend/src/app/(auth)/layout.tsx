import { SetupScreen } from "@/components/SetupScreen";
import { serverSupabaseConfigured } from "@/lib/supabase/server";

export default function AuthPages({ children }: { children: React.ReactNode }) {
  return serverSupabaseConfigured() ? children : <SetupScreen />;
}
