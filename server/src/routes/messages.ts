import type { FastifyInstance } from 'fastify';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { Project } from '../models/Project.js';
import { ChatMessage, toChatMessageJSON } from '../models/ChatMessage.js';
import { User } from '../models/User.js';
import { emitProjectMessageNew } from '../realtime/emit.js';

const postSchema = z.object({
  text: z.string().min(1).max(2000),
});

const querySchema = z.object({
  before: z.string().optional(),
  limit: z.coerce.number().int().positive().max(200).default(100),
});

async function ensureMember(projectId: string, userId: string): Promise<boolean> {
  if (!mongoose.isValidObjectId(projectId)) return false;
  const exists = await Project.exists({
    _id: projectId,
    'members.userId': new mongoose.Types.ObjectId(userId),
  });
  return !!exists;
}

export async function messageRoutes(app: FastifyInstance): Promise<void> {
  app.get<{ Params: { id: string }; Querystring: { before?: string; limit?: string } }>(
    '/projects/:id/messages',
    { preHandler: requireAuth },
    async (req, reply) => {
      const ok = await ensureMember(req.params.id, req.auth!.sub);
      if (!ok) return reply.code(404).send({ error: 'Project not found' });
      const q = querySchema.safeParse(req.query);
      if (!q.success) return reply.code(400).send({ error: 'Invalid query' });

      const filter: Record<string, unknown> = { projectId: req.params.id };
      if (q.data.before) {
        const before = new Date(q.data.before);
        if (!Number.isNaN(before.getTime())) {
          filter.createdAt = { $lt: before };
        }
      }
      const docs = await ChatMessage.find(filter)
        .sort({ createdAt: -1 })
        .limit(q.data.limit);
      return reply.send(docs.reverse().map(toChatMessageJSON));
    },
  );

  app.post<{ Params: { id: string } }>(
    '/projects/:id/messages',
    { preHandler: requireAuth },
    async (req, reply) => {
      const parsed = postSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid body' });
      const ok = await ensureMember(req.params.id, req.auth!.sub);
      if (!ok) return reply.code(404).send({ error: 'Project not found' });
      const user = await User.findById(req.auth!.sub);
      if (!user) return reply.code(404).send({ error: 'User not found' });

      const doc = await ChatMessage.create({
        projectId: req.params.id,
        senderId: user._id,
        senderName: user.displayName,
        text: parsed.data.text.trim(),
      });
      const json = toChatMessageJSON(doc);
      emitProjectMessageNew(app, req.params.id, json);
      return reply.code(201).send(json);
    },
  );
}
