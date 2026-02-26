import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/routes';

// Fallback UUID generator if crypto.randomUUID is unavailable
function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function useAuth() {
  const [userId, setUserId] = useState<string | null>(localStorage.getItem('chat_userId'));

  const createUserMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(api.users.create.path, {
        method: api.users.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name: 'مستخدم جديد' }),
      });
      if (!res.ok) throw new Error('Failed to create user');
      return res.json();
    }
  });

  useEffect(() => {
    if (!userId) {
      const newId = generateUUID();
      createUserMutation.mutate(newId, {
        onSuccess: () => {
          localStorage.setItem('chat_userId', newId);
          setUserId(newId);
        }
      });
    }
  }, [userId]);

  return { userId, isReady: !!userId };
}
