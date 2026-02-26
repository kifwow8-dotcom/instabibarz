import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { Message } from "@shared/schema";

export function useMessages(userId: string | null, friendId: string | null) {
  return useQuery({
    queryKey: [api.messages.list.path, userId, friendId],
    queryFn: async (): Promise<Message[]> => {
      if (!userId || !friendId) return [];
      const url = buildUrl(api.messages.list.path, { userId, friendId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    enabled: !!userId && !!friendId,
    refetchInterval: 3000, // Poll every 3 seconds
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ senderId, receiverId, content }: { senderId: string; receiverId: string; content: string }) => {
      const res = await fetch(api.messages.send.path, {
        method: api.messages.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderId, receiverId, content }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.messages.list.path, variables.senderId, variables.receiverId] 
      });
      // Also invalidate reverse direction just in case
      queryClient.invalidateQueries({ 
        queryKey: [api.messages.list.path, variables.receiverId, variables.senderId] 
      });
    },
  });
}
