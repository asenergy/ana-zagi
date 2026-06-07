import { create } from 'zustand';
import type {
  ChatMessage,
  Conversation,
  InventoryItem,
  Project,
  SiteUpdate,
  UserRole,
} from '@/data/mock/types';
import {
  createMessage,
  createProjectApi,
  createSiteUpdate,
  getProjectMessages,
  getProjectUpdates,
  joinProjectApi,
  listConversations,
  listProjects,
  toClientChatMessage,
  type ApiChatMessage,
} from '@/lib/api/projects';
import { ApiError } from '@/lib/api/client';
import {
  joinProjectRoom,
  onProjectMessage,
  onProjectUpdate,
} from '@/lib/api/socket';
import { useAuthStore } from '@/stores/authStore';

type ProjectState = {
  hydrated: boolean;
  allProjects: Project[];
  siteUpdates: SiteUpdate[];
  conversations: Conversation[];
  messages: ChatMessage[];
  inventory: InventoryItem[];
  hydrate: (userId: string, displayName: string, role: UserRole) => Promise<void>;
  getMyProjects: (userId: string) => Project[];
  createProject: (
    input: { title: string; location: string },
    member: { userId: string; displayName: string; role: UserRole },
  ) => Promise<Project>;
  joinProject: (
    code: string,
    member: { userId: string; displayName: string; role: UserRole },
  ) => Promise<{ ok: true; project: Project } | { ok: false; error: string }>;
  addSiteUpdate: (update: Omit<SiteUpdate, 'id'>) => Promise<void>;
  addMessage: (msg: Omit<ChatMessage, 'id'>) => Promise<void>;
  ingestRemoteMessage: (msg: ApiChatMessage) => void;
  ingestRemoteUpdate: (update: SiteUpdate) => void;
  refreshProject: (projectId: string) => Promise<void>;
};

function withoutId<T>(arr: T[], id: string, key: keyof T = 'id' as keyof T): T[] {
  return arr.filter((x) => (x[key] as unknown as string) !== id);
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  hydrated: false,
  allProjects: [],
  siteUpdates: [],
  conversations: [],
  messages: [],
  inventory: [],

  hydrate: async (userId) => {
    if (get().hydrated) return;
    try {
      const projects = await listProjects();
      const [updates, msgArrays, conversations] = await Promise.all([
        Promise.all(projects.map((p) => getProjectUpdates(p.id).catch(() => []))),
        Promise.all(projects.map((p) => getProjectMessages(p.id).catch(() => []))),
        listConversations().catch(() => [] as Conversation[]),
      ]);
      const siteUpdates = updates.flat();
      const messages: ChatMessage[] = msgArrays
        .flat()
        .map((m) => toClientChatMessage(m, userId));
      set({
        allProjects: projects,
        siteUpdates,
        messages,
        conversations,
        hydrated: true,
      });
      for (const p of projects) joinProjectRoom(p.id);
    } catch (err) {
      // Token missing/expired or server unreachable — leave state empty, mark hydrated to unblock UI
      if (err instanceof ApiError && err.status === 401) {
        // auth will redirect to onboarding
      }
      set({ hydrated: true });
    }
  },

  getMyProjects: (userId) =>
    get().allProjects.filter((p) => p.members.some((m) => m.userId === userId)),

  createProject: async (input) => {
    const project = await createProjectApi({
      title: input.title.trim(),
      location: input.location.trim(),
    });
    set({ allProjects: [project, ...get().allProjects] });
    joinProjectRoom(project.id);
    return project;
  },

  joinProject: async (code) => {
    const normalized = code.replace(/\D/g, '').slice(0, 8);
    if (normalized.length !== 8) {
      return { ok: false, error: 'Enter a valid 8-digit project code.' };
    }
    try {
      const project = await joinProjectApi(normalized);
      const existing = get().allProjects.find((p) => p.id === project.id);
      const allProjects = existing
        ? get().allProjects.map((p) => (p.id === project.id ? project : p))
        : [project, ...get().allProjects];
      set({ allProjects });
      joinProjectRoom(project.id);
      return { ok: true, project };
    } catch (err) {
      const message =
        err instanceof ApiError && err.status === 404
          ? 'No project found with that code.'
          : err instanceof Error
            ? err.message
            : 'Could not join project.';
      return { ok: false, error: message };
    }
  },

  addSiteUpdate: async (update) => {
    const created = await createSiteUpdate(update.projectId, {
      title: update.title,
      body: update.body,
      timestampLabel: update.timestamp,
      ...(update.imageUri ? { imageKey: update.imageUri } : {}),
    });
    // Server response already has author and imageUri populated; replace.
    set({ siteUpdates: [created, ...get().siteUpdates] });
  },

  addMessage: async (msg) => {
    const userId = useAuthStore.getState().userId;
    const created = await createMessage(msg.projectId, msg.text);
    const next = toClientChatMessage(created, userId);
    set({ messages: [...withoutId(get().messages, next.id), next] });
  },

  ingestRemoteMessage: (msg) => {
    const userId = useAuthStore.getState().userId;
    const mapped = toClientChatMessage(msg, userId);
    if (get().messages.some((m) => m.id === mapped.id)) return;
    set({ messages: [...get().messages, mapped] });
  },

  ingestRemoteUpdate: (update) => {
    if (get().siteUpdates.some((u) => u.id === update.id)) return;
    set({ siteUpdates: [update, ...get().siteUpdates] });
  },

  refreshProject: async (projectId) => {
    const [updates, messages] = await Promise.all([
      getProjectUpdates(projectId).catch(() => [] as SiteUpdate[]),
      getProjectMessages(projectId).catch(() => [] as ApiChatMessage[]),
    ]);
    const userId = useAuthStore.getState().userId;
    const otherUpdates = get().siteUpdates.filter((u) => u.projectId !== projectId);
    const otherMessages = get().messages.filter((m) => m.projectId !== projectId);
    set({
      siteUpdates: [...updates, ...otherUpdates],
      messages: [...otherMessages, ...messages.map((m) => toClientChatMessage(m, userId))],
    });
  },
}));

onProjectMessage((msg) => {
  useProjectStore.getState().ingestRemoteMessage(msg);
});

onProjectUpdate((update) => {
  useProjectStore.getState().ingestRemoteUpdate(update);
});
