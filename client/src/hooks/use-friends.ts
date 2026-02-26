import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { User } from "@shared/schema";

export function useFriends(userId: string | null) {
  return useQuery({
    queryKey: [api.friends.list.path, userId],
    queryFn: async (): Promise<User[]> => {
      if (!userId) return [];
      const url = buildUrl(api.friends.list.path, { userId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch friends");
      return res.json();
    },
    enabled: !!userId,
  });
}

export function useAddFriend() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, friendId }: { userId: string; friendId: string }) => {
      const res = await fetch(api.friends.add.path, {
        method: api.friends.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, friendId }),
      });
      
      if (!res.ok) {
        if (res.status === 400) throw new Error("معرف الصديق غير صحيح أو مضاف مسبقاً");
        throw new Error("حدث خطأ أثناء إضافة الصديق");
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.friends.list.path, variables.userId] });
    },
  });
}
