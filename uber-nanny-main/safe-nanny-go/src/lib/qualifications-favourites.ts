import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type { PublicNanny } from "./marketplace";
import type { Qualification } from "./nanny-operations";

export interface Favourite {
  id: number;
  nanny: PublicNanny;
  created_at: string;
}

export function useCreateQualification() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: { title: string; issuer: string; issued_on: string; expires_on: string | null }) =>
      apiRequest<Qualification>("/api/profiles/me/qualifications/", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useDeleteQualification() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<void>(`/api/profiles/me/qualifications/${id}/`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["my-profile"] }),
  });
}

export function useAdminQualifications() {
  return useQuery({
    queryKey: ["admin-qualifications"],
    queryFn: () => apiRequest<Qualification[]>("/api/profiles/admin/qualifications/"),
  });
}

export function useReviewQualification(action: "verify" | "reject") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: number; notes?: string }) =>
      apiRequest<Qualification>(`/api/profiles/admin/qualifications/${id}/${action}/`, {
        method: "POST",
        body: JSON.stringify(action === "reject" ? { rejection_notes: notes || "" } : {}),
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-qualifications"] });
      client.invalidateQueries({ queryKey: ["public-nannies"] });
      client.invalidateQueries({ queryKey: ["public-nanny"] });
    },
  });
}

export function useFavourites(enabled = true) {
  return useQuery({
    queryKey: ["favourites"],
    queryFn: () => apiRequest<Favourite[]>("/api/profiles/me/favourites/"),
    enabled,
  });
}

export function useAddFavourite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (nannyId: number) =>
      apiRequest<Favourite>("/api/profiles/me/favourites/", {
        method: "POST",
        body: JSON.stringify({ nanny_id: nannyId }),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["favourites"] }),
  });
}

export function useRemoveFavourite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<void>(`/api/profiles/me/favourites/${id}/`, { method: "DELETE" }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["favourites"] }),
  });
}
