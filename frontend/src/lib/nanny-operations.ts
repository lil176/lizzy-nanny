import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiBlobRequest, apiRequest } from "./api";
import type { AvailabilityEntry, CatalogItem } from "./marketplace";

export interface Qualification {
  id: number;
  title: string;
  issuer: string;
  issued_on: string;
  expires_on: string | null;
  status: "pending" | "verified" | "rejected";
  rejection_notes: string;
  nanny_name?: string;
  nanny_email?: string;
}

export interface NannyProfile {
  id: number;
  profile_photo: string | null;
  bio: string;
  date_of_birth: string | null;
  service_area: string;
  experience_years: number;
  hourly_rate: string;
  availability_status: "available" | "limited" | "unavailable";
  average_rating: string;
  total_reviews: number;
  skills: CatalogItem[];
  languages: CatalogItem[];
  availability: AvailabilityEntry[];
  qualifications: Qualification[];
}

export interface ParentProfile {
  id: number;
  profile_photo: string | null;
  address: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
}

export type IdentityProfile = Pick<ParentProfile, "profile_photo">;

export function useIdentityProfile(role: "parent" | "nanny" | "admin" | undefined) {
  return useQuery({
    queryKey: ["identity-profile", role],
    queryFn: () => apiRequest<IdentityProfile>("/api/profiles/me/"),
    enabled: role === "parent" || role === "nanny",
  });
}

export interface VerificationDocument {
  id: number;
  document_type: "national_id_front" | "national_id_back" | "selfie";
  file_url: string;
}

export interface Verification {
  id: number;
  status: "draft" | "pending" | "approved" | "rejected";
  submitted_at: string | null;
  rejection_notes: string;
  documents: VerificationDocument[];
}

export interface AdminVerification {
  id: number;
  nanny: { id: number; email: string; first_name: string; last_name: string; is_verified: boolean };
  status: Verification["status"];
  submitted_at: string | null;
  document_count: number;
}

export interface AdminVerificationDetail extends AdminVerification {
  rejection_notes: string;
  documents: VerificationDocument[];
}

export function useMyProfile() {
  return useQuery({ queryKey: ["my-profile"], queryFn: () => apiRequest<NannyProfile>("/api/profiles/me/") });
}

export function useUpdateMyProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<NannyProfile> & { skill_ids?: number[]; language_ids?: number[] }) =>
      apiRequest<NannyProfile>("/api/profiles/me/", { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useParentProfile() {
  return useQuery({ queryKey: ["parent-profile"], queryFn: () => apiRequest<ParentProfile>("/api/profiles/me/") });
}

export function useUpdateParentProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<ParentProfile>) =>
      apiRequest<ParentProfile>("/api/profiles/me/", { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["parent-profile"] }),
  });
}

export function useUploadProfilePhoto() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("profile_photo", file);
      return apiRequest<NannyProfile | ParentProfile>("/api/profiles/me/", { method: "PATCH", body });
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["my-profile"] });
      client.invalidateQueries({ queryKey: ["parent-profile"] });
      client.invalidateQueries({ queryKey: ["public-nannies"] });
      client.invalidateQueries({ queryKey: ["public-nanny"] });
      client.invalidateQueries({ queryKey: ["identity-profile"] });
    },
  });
}

export function useCreateAvailability() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: { day_of_week: string; start_time: string; end_time: string; is_available: boolean }) =>
      apiRequest<AvailabilityEntry>("/api/profiles/me/availability/", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useUpdateAvailability() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: number; start_time: string | null; end_time: string | null; is_available: boolean }) =>
      apiRequest<AvailabilityEntry>(`/api/profiles/me/availability/${id}/`, { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useDeleteAvailability() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<void>(`/api/profiles/me/availability/${id}/`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useVerification() {
  return useQuery({ queryKey: ["my-verification"], queryFn: () => apiRequest<Verification>("/api/verification/me/", { method: "POST", body: "{}" }) });
}

export function useUploadVerificationDocument() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ document_type, file }: { document_type: string; file: File }) => {
      const body = new FormData();
      body.append("document_type", document_type);
      body.append("file", file);
      return apiRequest("/api/verification/me/documents/", { method: "POST", body });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] }),
  });
}

export function useDeleteVerificationDocument() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<void>(`/api/verification/me/documents/${id}/`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] }),
  });
}

export function useSubmitVerification() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiRequest<Verification>("/api/verification/me/submit/", { method: "POST", body: "{}" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-verification"] }),
  });
}

export function useAdminVerifications(status: Verification["status"] | "all" = "all") {
  const query = status === "all" ? "" : `?status=${status}`;
  return useQuery({ queryKey: ["admin-verifications", status], queryFn: () => apiRequest<AdminVerification[]>(`/api/verification/admin/submissions/${query}`) });
}

export function useAdminVerification(id: number | null) {
  return useQuery({
    queryKey: ["admin-verification", id],
    queryFn: () => apiRequest<AdminVerificationDetail>(`/api/verification/admin/submissions/${id}/`),
    enabled: id !== null,
  });
}

export function useProtectedDocument(fileUrl: string | null) {
  return useQuery({
    queryKey: ["protected-document", fileUrl],
    queryFn: () => apiBlobRequest(fileUrl!),
    enabled: Boolean(fileUrl),
  });
}

export function useAdminVerificationAction(action: "approve" | "reject") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: number; notes?: string }) =>
      apiRequest(`/api/verification/admin/submissions/${id}/${action}/`, {
        method: "POST",
        body: JSON.stringify(action === "reject" ? { rejection_notes: notes || "Documents require resubmission." } : {}),
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-verifications"] });
      client.invalidateQueries({ queryKey: ["admin-verification"] });
    },
  });
}
