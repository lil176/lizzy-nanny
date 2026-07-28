import { describe, expect, it, vi } from "vitest";
import { ApiError, apiErrorMessage, clearSession, readApiError } from "./api";

describe("API error normalization", () => {
  it("prefers DRF detail messages", () => {
    expect(readApiError({ detail: "Authentication credentials were not provided." })).toBe(
      "Authentication credentials were not provided.",
    );
  });

  it("returns the first DRF field validation message", () => {
    expect(readApiError({ start_time: ["Start time must be before end time."] })).toBe(
      "Start time must be before end time.",
    );
  });

  it("uses a safe fallback for non-API failures", () => {
    expect(apiErrorMessage(new Error("network"), "Unable to save.")).toBe("Unable to save.");
    expect(apiErrorMessage(new ApiError(400, { hourly_rate: ["Ensure this value is positive."] }), "Fallback")).toBe(
      "Ensure this value is positive.",
    );
  });
});

describe("session cleanup", () => {
  it("removes both JWT tokens", () => {
    const removed: string[] = [];
    vi.stubGlobal("window", { sessionStorage: { removeItem: (key: string) => removed.push(key) } });
    clearSession();
    expect(removed).toEqual(["nanny-go-access", "nanny-go-refresh"]);
    vi.unstubAllGlobals();
  });
});
