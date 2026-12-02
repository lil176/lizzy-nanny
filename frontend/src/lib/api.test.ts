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

describe("requestBioDraft", () => {
  it("POSTs to the bio-draft endpoint", async () => {
    const { requestBioDraft } = await import("./api");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ draft: "Hi", ai_generated: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const result = await requestBioDraft();
    expect(result.draft).toBe("Hi");
    expect(String(fetchMock.mock.calls[0][0])).toContain("/api/profiles/me/bio-draft/");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
    vi.unstubAllGlobals();
  });
});
