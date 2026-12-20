"use client";
import { useEffect, useState } from "react";

export function ConnectionStatus() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return <div role="status">{offline && <p className="bg-caution-wash p-3 text-center text-caution">
    You’re offline. Reconnect before saving changes or opening a new page.
  </p>}</div>;
}
