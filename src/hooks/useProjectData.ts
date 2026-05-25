import { useMemo } from 'react';
import { useProjectStore } from '@/stores/projectStore';

export function useProjectDetails(projectId: string | undefined) {
  const projects = useProjectStore((s) => s.allProjects);
  const siteUpdates = useProjectStore((s) => s.siteUpdates);

  return useMemo(() => {
    if (!projectId) {
      return { project: undefined, updates: [] as typeof siteUpdates };
    }
    return {
      project: projects.find((p) => p.id === projectId),
      updates: siteUpdates.filter((u) => u.projectId === projectId),
    };
  }, [projects, siteUpdates, projectId]);
}

export function useProjectMessages(projectId: string | undefined) {
  const messages = useProjectStore((s) => s.messages);
  const projects = useProjectStore((s) => s.allProjects);

  return useMemo(() => {
    if (!projectId) {
      return { project: undefined, messages: [] as typeof messages };
    }
    return {
      project: projects.find((p) => p.id === projectId),
      messages: messages.filter((m) => m.projectId === projectId),
    };
  }, [messages, projects, projectId]);
}
