import { describe, expect, it } from "vitest";
import { bookingActionsFor, bookingStatusDetails, buildBookingRequest } from "./bookings";

describe("booking request contract", () => {
  it("maps the booking form to Django field names and trims notes", () => {
    expect(buildBookingRequest({ nannyId: "12", date: "2026-08-03", startTime: "09:00", endTime: "13:00", notes: "  Two children  " })).toEqual({
      nanny: 12,
      booking_date: "2026-08-03",
      start_time: "09:00",
      end_time: "13:00",
      parent_notes: "Two children",
    });
  });
});

describe("booking lifecycle actions", () => {
  it("allows parents to cancel only pending or accepted bookings", () => {
    expect(bookingActionsFor("parent", "pending")).toEqual(["cancel"]);
    expect(bookingActionsFor("parent", "accepted")).toEqual(["cancel"]);
    expect(bookingActionsFor("parent", "in_progress")).toEqual([]);
    expect(bookingActionsFor("parent", "completed")).toEqual([]);
  });

  it("follows the nanny state machine", () => {
    expect(bookingActionsFor("nanny", "pending")).toEqual(["accept", "reject"]);
    expect(bookingActionsFor("nanny", "accepted")).toEqual(["start", "cancel"]);
    expect(bookingActionsFor("nanny", "in_progress")).toEqual(["complete"]);
    expect(bookingActionsFor("nanny", "cancelled")).toEqual([]);
  });

  it("provides reader-facing details for every status", () => {
    expect(Object.keys(bookingStatusDetails)).toHaveLength(6);
    expect(bookingStatusDetails.in_progress.label).toBe("In progress");
  });
});
