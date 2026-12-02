import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./api";

export interface BookingMessage {
  id: number;
  booking: number;
  sender: number;
  sender_name: string;
  is_mine: boolean;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface Conversation {
  booking: number;
  booking_status: "accepted" | "in_progress" | "completed";
  booking_date: string;
  other_name: string;
  last_message: BookingMessage | null;
  unread_count: number;
}

export function useConversations(enabled = true) {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => apiRequest<Conversation[]>("/api/bookings/conversations/"),
    enabled,
    refetchInterval: 15_000,
  });
}

export function useMessages(bookingId: number | null) {
  const client = useQueryClient();
  return useQuery({
    queryKey: ["messages", bookingId],
    queryFn: async () => {
      const messages = await apiRequest<BookingMessage[]>(`/api/bookings/${bookingId}/messages/`);
      await client.invalidateQueries({ queryKey: ["conversations"] });
      return messages;
    },
    enabled: bookingId !== null,
    refetchInterval: 8_000,
  });
}

export function useSendMessage(bookingId: number | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      apiRequest<BookingMessage>(`/api/bookings/${bookingId}/messages/`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["messages", bookingId] });
      await client.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

