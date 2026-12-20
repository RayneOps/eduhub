"use client";

import { createContext, useContext, useState } from "react";

import { permissions, type Preferences, type EditorialGrant } from "@/lib/foundation";
import type { Profile } from "@/lib/types";

interface UserContextValue {
  userId: string;
  email: string | null;
  profile: Profile | null;
  isAdmin: boolean;
  access: ReturnType<typeof permissions>;
  preferences: Preferences;
  preferencesError: boolean;
  setPreferences: (value: Preferences) => void;
  setProfile: (p: Profile) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ userId, email, initialProfile, grants, preferencesError, initialPreferences, children }: {
  grants: EditorialGrant[]; preferencesError: boolean; initialPreferences: Preferences;
  userId: string; email: string | null; initialProfile: Profile | null; children: React.ReactNode;
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [preferences, setPreferences] = useState(initialPreferences);
  const access = permissions(profile?.role, grants);
  return (
    <UserContext.Provider value={{ userId, email, profile, isAdmin: access.admin, setProfile,
      access, preferences, setPreferences, preferencesError }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
