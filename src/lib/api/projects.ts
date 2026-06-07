import { api } from './client';
import type { ChatMessage, Conversation, Project, SiteUpdate } from '@/data/mock/types';

export async function listProjects(): Promise<Project[]> {
  return api<Project[]>('/projects');
}

export async function createProjectApi(input: {
  title: string;
  location: string;
}): Promise<Project> {
  return api<Project>('/projects', { method: 'POST', body: input });
}

export async function joinProjectApi(joinCode: string): Promise<Project> {
  return api<Project>('/projects/join', { method: 'POST', body: { joinCode } });
}

export async function getProjectUpdates(projectId: string): Promise<SiteUpdate[]> {
  return api<SiteUpdate[]>(`/projects/${projectId}/updates`);
}

export async function createSiteUpdate(
  projectId: string,
  input: {
    title: string;
    body: string;
    imageKey?: string;
    weather?: string;
    workersOnSite?: number;
    timestampLabel?: string;
  },
): Promise<SiteUpdate> {
  return api<SiteUpdate>(`/projects/${projectId}/updates`, { method: 'POST', body: input });
}

export type ApiChatMessage = {
  id: string;
  projectId: string;
  sender: string;
  senderId: string;
  text: string;
  timestamp: string;
};

export async function getProjectMessages(projectId: string): Promise<ApiChatMessage[]> {
  return api<ApiChatMessage[]>(`/projects/${projectId}/messages`);
}

export async function createMessage(projectId: string, text: string): Promise<ApiChatMessage> {
  return api<ApiChatMessage>(`/projects/${projectId}/messages`, {
    method: 'POST',
    body: { text },
  });
}

export async function listConversations(): Promise<Conversation[]> {
  return api<Conversation[]>('/conversations');
}

export function toClientChatMessage(msg: ApiChatMessage, currentUserId: string): ChatMessage {
  return {
    id: msg.id,
    projectId: msg.projectId,
    sender: msg.sender,
    text: msg.text,
    timestamp: msg.timestamp,
    isOwn: msg.senderId === currentUserId,
  };
}
