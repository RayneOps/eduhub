import { describe, expect, it } from "vitest";
import { navigation, permissions, returnPath } from "@/lib/foundation";

describe("learner foundation", () => {
  it("uses six distinct paths", () => {
    expect(navigation.map(([, title]) => title)).toEqual(["Home", "Learn", "Play", "Discover", "My Growth", "Profile"]);
    expect(new Set(navigation.map(([href]) => href)).size).toBe(6);
  });
  it("keeps safe local deep links", () => {
    expect(returnPath("/discover?q=grants")).toBe("/discover?q=grants");
    expect(returnPath("/update-password")).toBe("/update-password");
  });
  it.each([null, "https://example.invalid", "//example.invalid", "/\\example.invalid", "/a/..//example.invalid", "/\n/example.invalid"])("rejects unsafe return path %s", value => {
    expect(returnPath(value)).toBe("/home");
  });
  it("separates reviewer, contributor and administrator capabilities", () => {
    expect(permissions(undefined, [])).toEqual({ admin: false, contribute: false, review: false, publish: false });
    expect(permissions("member", ["reviewer"])).toEqual({ admin: false, contribute: false, review: true, publish: false });
    expect(permissions("member", ["contributor"])).toEqual({ admin: false, contribute: true, review: false, publish: false });
    expect(permissions("member", ["contributor", "reviewer"]).publish).toBe(false);
    expect(permissions("admin", []).admin).toBe(true);
  });
});
