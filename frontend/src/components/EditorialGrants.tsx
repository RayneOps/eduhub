"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import type { EditorialGrant } from "@/lib/foundation";

export function EditorialGrants({ userId, name, initial }: { userId: string; name: string; initial: EditorialGrant[] }) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function change(capability: EditorialGrant) {
    const remove = items.includes(capability);
    if (!confirm((remove ? "Revoke " : "Grant ") + capability + " access for " + name + "?")) return;
    setBusy(true);
    setError("");
    try {
      const table = getSupabase().from("editorial_grants");
      const action = remove ? table.delete().match({ user_id: userId, capability })
        : table.insert({ user_id: userId, capability });
      const { error } = await action.select("capability").single();
      if (error) throw error;
      setItems(remove ? items.filter(v => v !== capability) : [...items, capability]);
    } catch { setError("Could not update access. Refresh and try again."); }
    finally { setBusy(false); }
  }
  return <fieldset disabled={busy}>
    <legend className="sr-only">Editorial access for {name}</legend>
    {error && <span role="alert">{error}</span>}
    {(["reviewer", "contributor"] as const).map(item =>
      <label key={item} className="flex items-center gap-2 py-2">
        <input type="checkbox" checked={items.includes(item)} onChange={() => change(item)} /> {item}
      </label>)}
  </fieldset>;
}
