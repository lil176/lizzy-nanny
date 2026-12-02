import type { NannyProfile, ParentProfile } from "./nanny-operations";

export interface ProfileCompleteness {
  completed: number;
  total: number;
  percent: number;
  missing: string[];
}

function summarize(checks: Array<[string, boolean]>): ProfileCompleteness {
  const missing = checks.filter(([, done]) => !done).map(([label]) => label);
  const completed = checks.length - missing.length;
  return { completed, total: checks.length, percent: Math.round((completed / checks.length) * 100), missing };
}

export function parentCompleteness(profile: ParentProfile): ProfileCompleteness {
  return summarize([
    ["profile photo", Boolean(profile.profile_photo)],
    ["home address", Boolean(profile.address.trim())],
    ["emergency contact", Boolean(profile.emergency_contact_name.trim())],
    ["emergency phone", Boolean(profile.emergency_contact_phone.trim())],
  ]);
}

export function nannyCompleteness(profile: NannyProfile): ProfileCompleteness {
  return summarize([
    ["profile photo", Boolean(profile.profile_photo)],
    ["bio", Boolean(profile.bio.trim())],
    ["date of birth", Boolean(profile.date_of_birth)],
    ["service area", Boolean(profile.service_area.trim())],
    ["experience", profile.experience_years > 0],
    ["hourly rate", Number(profile.hourly_rate) > 0],
    ["skills", profile.skills.length > 0],
    ["languages", profile.languages.length > 0],
    ["weekly availability", profile.availability.some((entry) => entry.is_available)],
  ]);
}
