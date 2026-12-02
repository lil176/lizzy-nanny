import { describe, expect, it } from "vitest";
import { nannyCompleteness, parentCompleteness } from "./profile-completeness";

describe("profile completeness", () => {
  it("identifies missing parent safety details", () => {
    const result = parentCompleteness({
      id: 1,
      profile_photo: null,
      address: "12 Demo Avenue",
      emergency_contact_name: "",
      emergency_contact_phone: "",
    });
    expect(result.percent).toBe(25);
    expect(result.missing).toEqual(["profile photo", "emergency contact", "emergency phone"]);
  });

  it("marks a ready nanny profile complete", () => {
    const result = nannyCompleteness({
      id: 2,
      profile_photo: "/media/photo.jpg",
      bio: "Experienced caregiver",
      date_of_birth: "1995-06-15",
      service_area: "Avondale, Harare",
      experience_years: 5,
      hourly_rate: "8.00",
      availability_status: "available",
      average_rating: "0.00",
      total_reviews: 0,
      qualifications: [],
      skills: [{ id: 1, name: "First Aid", created_at: "" }],
      languages: [{ id: 1, name: "English", created_at: "" }],
      availability: [{ id: 1, day_of_week: "monday", start_time: "08:00:00", end_time: "18:00:00", is_available: true }],
    });
    expect(result.percent).toBe(100);
    expect(result.missing).toEqual([]);
  });
});
