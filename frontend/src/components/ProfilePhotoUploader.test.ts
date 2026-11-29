import { describe, expect, it } from "vitest";
import { profilePhotoValidation } from "./ProfilePhotoUploader";

describe("profile photo client validation", () => {
  it("accepts supported image types within the size limit", () => {
    expect(profilePhotoValidation({ type: "image/jpeg", size: 250_000 })).toBeNull();
    expect(profilePhotoValidation({ type: "image/webp", size: 250_000 })).toBeNull();
  });

  it("rejects unsupported files and oversized images", () => {
    expect(profilePhotoValidation({ type: "application/pdf", size: 100 })).toContain("JPEG");
    expect(profilePhotoValidation({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).toContain("5 MB");
  });
});
