import { io, type Socket } from 'socket.io-client';
import { apiBaseUrl } from './client';
import type { ApiChatMessage } from './projects';
import type { SiteUpdate } from '@/data/mock/types';

type ProjectUpdateEvent = SiteUpdate;

let socket: Socket | null = null;
let currentToken: string | null = null;
const joinedRooms = new Set<string>();
type MessageListener = (msg: ApiChatMessage) => void;
type UpdateListener = (update: ProjectUpdateEvent) => void;
const messageListeners = new Set<MessageListener>();
const updateListeners = new Set<UpdateListener>();

function attachHandlers(s: Socket): void {
  s.on('project:message:new', (msg: ApiChatMessage) => {
    for (const fn of messageListeners) fn(msg);
  });
  s.on('project:update:new', (update: ProjectUpdateEvent) => {
    for (const fn of updateListeners) fn(update);
  });
}

export function connectSocket(token: string): Socket {
  if (socket && currentToken === token && socket.connected) return socket;
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = token;
  joinedRooms.clear();
  const s = io(apiBaseUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
  });
  attachHandlers(s);
  socket = s;
  return s;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  currentToken = null;
  joinedRooms.clear();
}

export function getSocket(): Socket | null {
  return socket;
}

export function joinProjectRoom(projectId: string): void {
  if (!socket || joinedRooms.has(projectId)) return;
  socket.emit('project:join', { projectId }, (ack?: { ok?: boolean; error?: string }) => {
    if (ack?.ok) joinedRooms.add(projectId);
  });
}

export function leaveProjectRoom(projectId: string): void {
  if (!socket || !joinedRooms.has(projectId)) return;
  socket.emit('project:leave', { projectId }, () => {
    joinedRooms.delete(projectId);
  });
}

export function onProjectMessage(fn: MessageListener): () => void {
  messageListeners.add(fn);
  return () => messageListeners.delete(fn);
}

export function onProjectUpdate(fn: UpdateListener): () => void {
  updateListeners.add(fn);
  return () => updateListeners.delete(fn);
}
