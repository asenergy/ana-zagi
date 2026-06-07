import type { FastifyInstance } from 'fastify';

type ProjectMessagePayload = {
  id: string;
  projectId: string;
  sender: string;
  senderId: string;
  text: string;
  timestamp: string;
};

type ProjectUpdatePayload = {
  id: string;
  projectId: string;
  title: string;
  body: string;
  author: string;
  timestamp: string;
  imageUri?: string;
};

function getIo(app: FastifyInstance): { to(room: string): { emit(event: string, payload: unknown): void } } | null {
  const io = (app as unknown as { io?: { to(room: string): { emit(event: string, payload: unknown): void } } }).io;
  return io ?? null;
}

export function emitProjectMessageNew(
  app: FastifyInstance,
  projectId: string,
  payload: ProjectMessagePayload,
): void {
  const io = getIo(app);
  if (!io) return;
  io.to(`project:${projectId}`).emit('project:message:new', payload);
}

export function emitProjectUpdateNew(
  app: FastifyInstance,
  projectId: string,
  payload: ProjectUpdatePayload,
): void {
  const io = getIo(app);
  if (!io) return;
  io.to(`project:${projectId}`).emit('project:update:new', payload);
}
