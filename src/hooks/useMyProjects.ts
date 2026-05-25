import { useMemo } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useProjectStore } from '@/stores/projectStore';

export function useMyProjects() {
  const userId = useAuthStore((s) => s.userId);
  const allProjects = useProjectStore((s) => s.allProjects);
  const hydrated = useProjectStore((s) => s.hydrated);

  return useMemo(() => {
    if (!userId) return [];
    return allProjects.filter((p) => p.members.some((m) => m.userId === userId));
  }, [allProjects, userId, hydrated]);
}
