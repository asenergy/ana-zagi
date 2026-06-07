import type { FastifyInstance } from 'fastify';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { Project, toProjectJSON, type ProjectDoc } from '../models/Project.js';
import { SiteUpdate, toSiteUpdateJSON } from '../models/SiteUpdate.js';
import { User } from '../models/User.js';
import { publicImageBase } from '../config.js';
import { emitProjectUpdateNew } from '../realtime/emit.js';

const createSchema = z.object({
  title: z.string().min(1),
  location: z.string().min(1),
});

const joinSchema = z.object({
  joinCode: z.string().regex(/^\d{8}$/),
});

const updateSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  imageKey: z.string().optional(),
  weather: z.string().optional(),
  workersOnSite: z.number().int().nonnegative().optional(),
  timestampLabel: z.string().optional(),
});

async function generateJoinCode(): Promise<string> {
  for (let i = 0; i < 50; i++) {
    const code = String(Math.floor(10000000 + Math.random() * 90000000));
    const exists = await Project.exists({ joinCode: code });
    if (!exists) return code;
  }
  // pathological fallback
  return String(Date.now()).slice(-8);
}

function isObjectId(value: string): boolean {
  return mongoose.isValidObjectId(value);
}

async function findMemberProject(
  projectId: string,
  userId: string,
): Promise<ProjectDoc | null> {
  if (!isObjectId(projectId)) return null;
  return Project.findOne({
    _id: projectId,
    'members.userId': new mongoose.Types.ObjectId(userId),
  });
}

export async function projectRoutes(app: FastifyInstance): Promise<void> {
  app.get('/projects', { preHandler: requireAuth }, async (req, reply) => {
    const userId = new mongoose.Types.ObjectId(req.auth!.sub);
    const docs = await Project.find({ 'members.userId': userId }).sort({ updatedAt: -1 });
    return reply.send(docs.map(toProjectJSON));
  });

  app.post('/projects', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const user = await User.findById(req.auth!.sub);
    if (!user) return reply.code(404).send({ error: 'User not found' });

    const joinCode = await generateJoinCode();
    const project = await Project.create({
      title: parsed.data.title.trim(),
      location: parsed.data.location.trim(),
      status: 'Active',
      scheduleLabel: 'On Schedule',
      progressPercent: 0,
      lastUpdated: 'Just now',
      phases: [
        { name: 'Foundation', percent: 0 },
        { name: 'Structure', percent: 0 },
        { name: 'Finishing', percent: 0 },
      ],
      joinCode,
      createdByUserId: user._id,
      members: [
        {
          userId: user._id,
          displayName: user.displayName,
          role: user.role ?? 'client',
          joinedAt: new Date(),
        },
      ],
    });
    return reply.code(201).send(toProjectJSON(project));
  });

  app.post('/projects/join', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = joinSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid join code' });
    }
    const user = await User.findById(req.auth!.sub);
    if (!user) return reply.code(404).send({ error: 'User not found' });

    const project = await Project.findOne({ joinCode: parsed.data.joinCode });
    if (!project) return reply.code(404).send({ error: 'No project found with that code.' });

    const already = project.members.some((m) => m.userId.toString() === user._id.toString());
    if (!already) {
      project.members.push({
        userId: user._id,
        displayName: user.displayName,
        role: user.role ?? 'client',
        joinedAt: new Date(),
      });
      await project.save();
    }
    return reply.send(toProjectJSON(project));
  });

  app.get<{ Params: { id: string } }>(
    '/projects/:id',
    { preHandler: requireAuth },
    async (req, reply) => {
      const project = await findMemberProject(req.params.id, req.auth!.sub);
      if (!project) return reply.code(404).send({ error: 'Project not found' });
      return reply.send(toProjectJSON(project));
    },
  );

  app.get<{ Params: { id: string } }>(
    '/projects/:id/updates',
    { preHandler: requireAuth },
    async (req, reply) => {
      const project = await findMemberProject(req.params.id, req.auth!.sub);
      if (!project) return reply.code(404).send({ error: 'Project not found' });
      const updates = await SiteUpdate.find({ projectId: project._id }).sort({ createdAt: -1 });
      const base = publicImageBase();
      return reply.send(updates.map((u) => toSiteUpdateJSON(u, base)));
    },
  );

  app.post<{ Params: { id: string } }>(
    '/projects/:id/updates',
    { preHandler: requireAuth },
    async (req, reply) => {
      const project = await findMemberProject(req.params.id, req.auth!.sub);
      if (!project) return reply.code(404).send({ error: 'Project not found' });
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
      }
      const user = await User.findById(req.auth!.sub);
      if (!user) return reply.code(404).send({ error: 'User not found' });

      const doc = await SiteUpdate.create({
        projectId: project._id,
        title: parsed.data.title.trim(),
        body: parsed.data.body.trim(),
        authorId: user._id,
        authorName: user.displayName,
        imageKey: parsed.data.imageKey ?? '',
        weather: parsed.data.weather ?? '',
        workersOnSite: parsed.data.workersOnSite ?? 0,
        timestampLabel: parsed.data.timestampLabel ?? '',
      });

      project.lastUpdated = 'Just now';
      await project.save();

      const base = publicImageBase();
      const json = toSiteUpdateJSON(doc, base);
      emitProjectUpdateNew(app, project._id.toString(), json);
      return reply.code(201).send(json);
    },
  );

  app.get('/conversations', { preHandler: requireAuth }, async (req, reply) => {
    const userId = new mongoose.Types.ObjectId(req.auth!.sub);
    const projects = await Project.find({ 'members.userId': userId }).sort({ updatedAt: -1 });
    // Last message preview will be filled by Phase 3 (ChatMessage lookup).
    const ChatMessage = (await import('../models/ChatMessage.js')).ChatMessage;
    const conversations = await Promise.all(
      projects.map(async (p) => {
        const last = await ChatMessage.findOne({ projectId: p._id })
          .sort({ createdAt: -1 })
          .lean();
        return {
          id: p._id.toString(),
          projectId: p._id.toString(),
          projectTitle: p.title,
          lastMessage: last?.text ?? '',
          timestamp: last ? new Date(last.createdAt).toISOString() : '',
          unread: 0,
        };
      }),
    );
    return reply.send(conversations);
  });
}
