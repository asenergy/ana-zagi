import type { FastifyInstance } from 'fastify';
import type { Server as HttpServer } from 'node:http';
import { Server as IOServer, type Socket } from 'socket.io';
import mongoose from 'mongoose';
import { verifyToken } from '../services/jwt.js';
import { Project } from '../models/Project.js';
import { ChatMessage, toChatMessageJSON } from '../models/ChatMessage.js';
import { User } from '../models/User.js';
import { config } from '../config.js';

declare module 'fastify' {
  interface FastifyInstance {
    io?: IOServer;
  }
}

type SocketData = {
  userId: string;
  role: 'client' | 'contractor' | 'admin' | null;
};

type Ack = (response: { ok: true } | { ok: false; error: string }) => void;

async function isMember(projectId: string, userId: string): Promise<boolean> {
  if (!mongoose.isValidObjectId(projectId)) return false;
  const exists = await Project.exists({
    _id: projectId,
    'members.userId': new mongoose.Types.ObjectId(userId),
  });
  return !!exists;
}

export function attachSocketServer(app: FastifyInstance, httpServer: HttpServer): IOServer {
  const io = new IOServer(httpServer, {
    cors: {
      origin: config.CORS_ORIGIN === '*' ? true : config.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use((socket, next) => {
    const token = (socket.handshake.auth as { token?: string } | undefined)?.token;
    if (!token) return next(new Error('missing token'));
    try {
      const payload = verifyToken(token);
      const data: SocketData = { userId: payload.sub, role: payload.role };
      Object.assign(socket.data, data);
      return next();
    } catch {
      return next(new Error('invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const { userId } = socket.data as SocketData;
    socket.join(`user:${userId}`);
    app.log.info({ userId, sid: socket.id }, 'socket connected');

    socket.on('project:join', async (payload: { projectId?: string }, ack?: Ack) => {
      const projectId = payload?.projectId ?? '';
      const allowed = await isMember(projectId, userId);
      if (!allowed) {
        ack?.({ ok: false, error: 'Not a member' });
        return;
      }
      socket.join(`project:${projectId}`);
      ack?.({ ok: true });
    });

    socket.on('project:leave', (payload: { projectId?: string }, ack?: Ack) => {
      const projectId = payload?.projectId ?? '';
      if (projectId) socket.leave(`project:${projectId}`);
      ack?.({ ok: true });
    });

    socket.on(
      'project:message:send',
      async (payload: { projectId?: string; text?: string }, ack?: Ack) => {
        const projectId = payload?.projectId ?? '';
        const text = (payload?.text ?? '').trim();
        if (!text) {
          ack?.({ ok: false, error: 'Empty text' });
          return;
        }
        const allowed = await isMember(projectId, userId);
        if (!allowed) {
          ack?.({ ok: false, error: 'Not a member' });
          return;
        }
        const user = await User.findById(userId);
        if (!user) {
          ack?.({ ok: false, error: 'User missing' });
          return;
        }
        const doc = await ChatMessage.create({
          projectId,
          senderId: user._id,
          senderName: user.displayName,
          text,
        });
        const json = toChatMessageJSON(doc);
        io.to(`project:${projectId}`).emit('project:message:new', json);
        ack?.({ ok: true });
      },
    );

    socket.on('disconnect', () => {
      app.log.info({ userId, sid: socket.id }, 'socket disconnected');
    });
  });

  app.io = io;
  return io;
}
