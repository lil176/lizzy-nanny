import { i as apiRequest } from "./api-Dbp-lAMy.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/marketplace-BUyPpe4b.js
function adaptNanny(nanny) {
	return {
		id: String(nanny.id),
		name: `${nanny.first_name} ${nanny.last_name}`.trim(),
		photo: nanny.profile_photo,
		ageRange: nanny.age_range,
		serviceArea: nanny.service_area,
		experienceYears: nanny.experience_years,
		hourlyRate: Number(nanny.hourly_rate),
		skills: nanny.skills.map((skill) => skill.name),
		languages: nanny.languages.map((language) => language.name),
		rating: Number(nanny.average_rating),
		reviewCount: nanny.total_reviews,
		verification: "verified",
		availability: nanny.availability_status === "available" ? "available" : nanny.availability_status === "limited" ? "busy" : "offline",
		availabilitySchedule: nanny.availability || [],
		bio: nanny.bio,
		qualifications: nanny.qualifications || []
	};
}
function useNannies() {
	return useQuery({
		queryKey: ["public-nannies", "v2"],
		queryFn: () => apiRequest("/api/profiles/nannies/"),
		select: (items) => items.map(adaptNanny)
	});
}
function useNanny(id) {
	return useQuery({
		queryKey: ["public-nanny", id],
		queryFn: () => apiRequest(`/api/profiles/nannies/${id}/`),
		select: adaptNanny,
		retry: false
	});
}
function useSkills() {
	return useQuery({
		queryKey: ["skills"],
		queryFn: () => apiRequest("/api/profiles/skills/")
	});
}
function useLanguages() {
	return useQuery({
		queryKey: ["languages"],
		queryFn: () => apiRequest("/api/profiles/languages/")
	});
}
//#endregion
export { useSkills as a, useNanny as i, useLanguages as n, useNannies as r, adaptNanny as t };
