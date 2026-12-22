export async function dispatch(env, send = fetch) {
  if (!env.CRON_SECRET || env.CRON_SECRET.length < 32) throw Error("Missing CRON_SECRET");
  const url = new URL(env.NEXT_PUBLIC_API_URL);
  if (url.protocol !== "https:" || url.username || url.password || url.origin !== env.NEXT_PUBLIC_API_URL) {
    throw Error("Set the runtime NEXT_PUBLIC_API_URL to the exact HTTPS origin without a trailing slash");
  }
  const response = await send(url.origin + "/api/internal/crawl", {
    method: "POST", redirect: "error",
    headers: {Authorization: "Bearer " + env.CRON_SECRET},
    signal: AbortSignal.timeout(240000)
  });
  if (!response.ok) throw Error("Scheduled API returned " + response.status);
  const data = await response.json();
  if (!["ok","leased"].includes(data.status)) throw Error("Unexpected scheduler response");
  console.log("Opportunity tick", data.status, data.crawl, data.pages);
}
