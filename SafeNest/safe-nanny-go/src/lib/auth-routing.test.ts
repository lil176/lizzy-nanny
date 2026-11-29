import { describe, expect, it } from "vitest";
import { roleHome } from "./auth-routing";

describe("role-aware dashboard routing", () => {
  it("routes parents and nannies to their own dashboards", () => {
    expect(roleHome({ role: "parent", is_staff: false })).toBe("/dashboard");
    expect(roleHome({ role: "nanny", is_staff: false })).toBe("/nanny-dashboard");
  });

  it("uses explicit staff capability for reviewer access", () => {
    expect(roleHome({ role: "admin", is_staff: true })).toBe("/admin");
    expect(roleHome({ role: "parent", is_staff: true })).toBe("/admin");
  });
});
