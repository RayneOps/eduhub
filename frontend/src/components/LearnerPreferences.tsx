"use client";

import { useState } from "react";
import { useUser } from "@/components/UserProvider";
import { getSupabase } from "@/lib/supabase/client";

export function LearnerPreferences() {
  const { preferences, preferencesError, setPreferences, userId, access } = useUser();
  const [draft, setDraft] = useState(preferences);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { error } = await getSupabase().from("learner_preferences")
        .upsert({ user_id: userId, ...draft }).select("user_id").single();
      if (error) throw error;
      setPreferences(draft);
      setMessage("Preferences saved.");
    } catch {
      setMessage("Couldn’t save your preferences. Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return <form id="preferences" className="card mb-8 rounded-xl p-5" onSubmit={save}>
    <fieldset className="space-y-4" disabled={busy || preferencesError}>
      <legend className="display text-3xl">Learning preferences</legend>
      <label className="block">My learning goal (optional)
        <textarea className="field-area mt-2" maxLength={240} rows={2} value={draft.learning_goal}
          onChange={e => setDraft({ ...draft, learning_goal: e.target.value })} />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={draft.large_text} onChange={e => setDraft({ ...draft, large_text: e.target.checked })} />
        Use larger text
      </label>
      {access.contribute && <label className="block">Preferred byline (private until publication)
        <input className="field mt-2" maxLength={80} value={draft.byline}
          onChange={e => setDraft({ ...draft, byline: e.target.value })} />
      </label>}
      <button className="btn-primary">{busy ? "Saving…" : "Save preferences"}</button>
    </fieldset>
    <p role="status" className="mt-2">{message}</p>
  </form>;
}
