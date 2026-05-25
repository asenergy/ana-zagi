import { create } from 'zustand';
import {
  MOCK_CHAT_MESSAGES,
  MOCK_CONVERSATIONS,
  MOCK_INVENTORY,
  MOCK_PROJECTS,
  MOCK_SITE_UPDATES,
} from '@/data/mock/seed';
import type { ChatMessage, Project, ProjectMember, SiteUpdate, UserRole } from '@/data/mock/types';
import { getJSON, setJSON } from '@/lib/storage';

const STORAGE_KEY = 'ana-zagi-projects';

function generateJoinCode(existing: Project[]): string {
  const codes = new Set(existing.map((p) => p.joinCode));
  for (let i = 0; i < 50; i++) {
    const code = String(Math.floor(10000000 + Math.random() * 90000000));
    if (!codes.has(code)) return code;
  }
  return String(Date.now()).slice(-8);
}

function slugId(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Date.now().toString(36)
  );
}

function migrateMockProjects(userId: string, displayName: string, role: UserRole): Project[] {
  return MOCK_PROJECTS.map((p, i) => ({
    ...p,
    joinCode: p.joinCode ?? String(48291000 + i),
    createdByUserId: p.createdByUserId ?? userId,
    members: p.members ?? [
      {
        userId,
        displayName,
        role,
        joinedAt: new Date().toISOString(),
      },
    ],
  }));
}

function ensureProjectFields(
  projects: Partial<Project>[],
  userId: string,
  displayName: string,
  role: UserRole,
): Project[] {
  return projects.map((p, i) => ({
    id: p.id!,
    title: p.title!,
    location: p.location!,
    status: p.status ?? 'Active',
    scheduleLabel: p.scheduleLabel ?? 'On Schedule',
    progressPercent: p.progressPercent ?? 0,
    lastUpdated: p.lastUpdated ?? 'Just now',
    phases: p.phases ?? [],
    joinCode: p.joinCode ?? String(48291000 + i),
    createdByUserId: p.createdByUserId ?? userId,
    members:
      p.members && p.members.length > 0
        ? p.members
        : [{ userId, displayName, role, joinedAt: new Date().toISOString() }],
  }));
}

type ProjectState = {
  hydrated: boolean;
  allProjects: Project[];
  siteUpdates: SiteUpdate[];
  conversations: typeof MOCK_CONVERSATIONS;
  messages: ChatMessage[];
  inventory: typeof MOCK_INVENTORY;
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
  addSiteUpdate: (update: Omit<SiteUpdate, 'id'>) => void;
  addMessage: (msg: Omit<ChatMessage, 'id'>) => void;
};

async function persistProjects(projects: Project[]) {
  await setJSON(STORAGE_KEY, { projects });
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  hydrated: false,
  allProjects: [],
  siteUpdates: MOCK_SITE_UPDATES,
  conversations: MOCK_CONVERSATIONS,
  messages: MOCK_CHAT_MESSAGES,
  inventory: MOCK_INVENTORY,

  hydrate: async (userId, displayName, role) => {
    if (get().hydrated) return;
    const saved = await getJSON<{ projects: Partial<Project>[] }>(STORAGE_KEY);
    let allProjects: Project[];
    if (saved?.projects?.length) {
      allProjects = ensureProjectFields(saved.projects, userId, displayName, role);
    } else {
      allProjects = migrateMockProjects(userId, displayName, role);
      await persistProjects(allProjects);
    }
    set({ allProjects, hydrated: true });
  },

  getMyProjects: (userId) =>
    get().allProjects.filter((p) => p.members.some((m) => m.userId === userId)),

  createProject: async (input, member) => {
    const all = get().allProjects;
    const project: Project = {
      id: slugId(input.title),
      title: input.title.trim(),
      location: input.location.trim(),
      status: 'Active',
      scheduleLabel: 'On Schedule',
      progressPercent: 0,
      lastUpdated: 'Just now',
      phases: [
        { name: 'Foundation', percent: 0 },
        { name: 'Structure', percent: 0 },
        { name: 'Finishing', percent: 0 },
      ],
      joinCode: generateJoinCode(all),
      createdByUserId: member.userId,
      members: [
        {
          userId: member.userId,
          displayName: member.displayName,
          role: member.role,
          joinedAt: new Date().toISOString(),
        },
      ],
    };
    const allProjects = [project, ...all];
    await persistProjects(allProjects);
    set({ allProjects });
    return project;
  },

  joinProject: async (code, member) => {
    const normalized = code.replace(/\D/g, '').slice(0, 8);
    if (normalized.length !== 8) {
      return { ok: false, error: 'Enter a valid 8-digit project code.' };
    }
    const project = get().allProjects.find((p) => p.joinCode === normalized);
    if (!project) {
      return { ok: false, error: 'No project found with that code.' };
    }
    if (project.members.some((m) => m.userId === member.userId)) {
      return { ok: true, project };
    }
    const updated: Project = {
      ...project,
      members: [
        ...project.members,
        {
          userId: member.userId,
          displayName: member.displayName,
          role: member.role,
          joinedAt: new Date().toISOString(),
        },
      ],
    };
    const allProjects = get().allProjects.map((p) => (p.id === project.id ? updated : p));
    await persistProjects(allProjects);
    set({ allProjects });
    return { ok: true, project: updated };
  },

  addSiteUpdate: (update) => {
    const id = `su-${Date.now()}`;
    set({ siteUpdates: [{ ...update, id }, ...get().siteUpdates] });
  },

  addMessage: (msg) => {
    const id = `m-${Date.now()}`;
    set({ messages: [...get().messages, { ...msg, id }] });
  },
}));
