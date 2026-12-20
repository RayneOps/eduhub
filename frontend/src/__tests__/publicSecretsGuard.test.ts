/** @vitest-environment node */
import { afterEach, describe, expect, it, vi } from "vitest";

const KEY = "NEXT_PUBLIC_SUPABASE_ANON_KEY";
const original = process.env[KEY];

function jwt(payload: object) {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${b64({ alg: "HS256" })}.${b64(payload)}.sig`;
}

async function loadConfig() {
  vi.resetModules();
  return import("../../next.config");
}

afterEach(() => {
  if (original === undefined) delete process.env[KEY];
  else process.env[KEY] = original;
});

describe("next.config public-secret guard", () => {
  it("accepts a publishable key", async () => {
    process.env[KEY] = "sb_publishable_example";
    await expect(loadConfig()).resolves.toBeTruthy();
  });

  it("refuses a Supabase secret key in NEXT_PUBLIC_*", async () => {
    process.env[KEY] = "sb_secret_example";
    await expect(loadConfig()).rejects.toThrow(/server secret/);
  });

  it("refuses a legacy service_role JWT in NEXT_PUBLIC_*", async () => {
    process.env[KEY] = `eyJ${jwt({ role: "service_role" }).slice(3)}`;
    await expect(loadConfig()).rejects.toThrow(/server secret/);
  });

  it("accepts a legacy anon JWT", async () => {
    process.env[KEY] = `eyJ${jwt({ role: "anon" }).slice(3)}`;
    await expect(loadConfig()).resolves.toBeTruthy();
  });
});
