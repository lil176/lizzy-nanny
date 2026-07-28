import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";

export interface Review {
  id: number;
  booking?: number;
  parent_name: string;
  nanny_name?: string;
  rating: number;
  comment: string;
  status?: "published" | "hidden";
  created_at: string;
}

export function usePublicReviews(nannyId: string) {
  return useQuery({
    queryKey: ["reviews", nannyId],
    queryFn: () => apiRequest<Review[]>(`/api/bookings/reviews/?nanny=${nannyId}`),
  });
}

export function useCreateReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, rating, comment }: { bookingId: number; rating: number; comment: string }) =>
      apiRequest<Review>(`/api/bookings/${bookingId}/review/`, { method: "POST", body: JSON.stringify({ rating, comment }) }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["bookings"] });
      client.invalidateQueries({ queryKey: ["reviews"] });
      client.invalidateQueries({ queryKey: ["public-nannies"] });
      client.invalidateQueries({ queryKey: ["public-nanny"] });
    },
  });
}

export function useAdminReviews() {
  return useQuery({ queryKey: ["admin-reviews"], queryFn: () => apiRequest<Review[]>("/api/bookings/admin/reviews/") });
}

export function useModerateReview(action: "hide" | "publish") {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiRequest<Review>(`/api/bookings/admin/reviews/${id}/${action}/`, { method: "POST", body: "{}" }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-reviews"] });
      client.invalidateQueries({ queryKey: ["reviews"] });
      client.invalidateQueries({ queryKey: ["public-nannies"] });
    },
  });
}
