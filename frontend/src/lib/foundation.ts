import type { Role } from "./types";

export type EditorialGrant = "contributor" | "reviewer";
export interface Preferences {
  learning_goal: string;
  large_text: boolean;
  byline: string;
}
export const defaults: Preferences = { learning_goal: "", large_text: false, byline: "" };

// Presentation only. RLS and server routes decide access on every request.
export function permissions(role: Role | undefined, grants: EditorialGrant[]) {
  const admin = role === "admin";
  return {
    admin,
    review: admin || grants.includes("reviewer"),
    contribute: admin || grants.includes("contributor"),
    publish: admin,
  };
}

export function returnPath(value?: string | null) {
  if (!value || !/^\/(?!\/)/.test(value) || /[\\\r\n\t]/.test(value)) return "/home";
  const target = new URL(value, "https://local.invalid");
  if (target.origin !== "https://local.invalid" || target.pathname.startsWith("//")) return "/home";
  return target.pathname + target.search + target.hash;
}

export const navigation = [
  ["/home", "Home"], ["/learn", "Learn"], ["/play", "Play"],
  ["/discover", "Discover"], ["/growth", "My Growth"], ["/profile", "Profile"],
] as const;
