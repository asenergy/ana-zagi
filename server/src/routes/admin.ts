import type { FastifyInstance } from 'fastify';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  VerificationRequest,
  toVerificationJSON,
} from '../models/VerificationRequest.js';
import { InventoryItem, toInventoryJSON } from '../models/InventoryItem.js';
import {
  SubscriptionPlan,
  toClientPlanJSON,
  toContractorPlanJSON,
} from '../models/SubscriptionPlan.js';
import { User } from '../models/User.js';

const inventoryCreateSchema = z.object({
  name: z.string().min(1),
  quantity: z.number().int().nonnegative(),
  unit: z.string().min(1),
  status: z.enum(['In Stock', 'Low', 'Out']),
});

const inventoryPatchSchema = z.object({
  name: z.string().min(1).optional(),
  quantity: z.number().int().nonnegative().optional(),
  unit: z.string().min(1).optional(),
  status: z.enum(['In Stock', 'Low', 'Out']).optional(),
});

const verificationPatchSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

const listQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export async function adminRoutes(app: FastifyInstance): Promise<void> {
  // ── Plans (public to any signed-in user) ─────────────────────────────────
  app.get('/plans/client', { preHandler: requireAuth }, async (_req, reply) => {
    const docs = await SubscriptionPlan.find({ audience: 'client' }).sort({ order: 1 });
    return reply.send(docs.map(toClientPlanJSON));
  });

  app.get('/plans/contractor', { preHandler: requireAuth }, async (_req, reply) => {
    const docs = await SubscriptionPlan.find({ audience: 'contractor' }).sort({ order: 1 });
    return reply.send(docs.map(toContractorPlanJSON));
  });

  // ── Verification ─────────────────────────────────────────────────────────
  // A signed-in user submits a request for their own account.
  app.post('/verifications', { preHandler: requireAuth }, async (req, reply) => {
    const user = await User.findById(req.auth!.sub);
    if (!user) return reply.code(404).send({ error: 'User not found' });
    const existing = await VerificationRequest.findOne({ userId: user._id });
    if (existing) return reply.send(toVerificationJSON(existing));
    const doc = await VerificationRequest.create({
      userId: user._id,
      name: user.displayName,
      role: user.role ?? 'client',
      status: 'pending',
      submittedAtLabel: 'Just now',
    });
    return reply.code(201).send(toVerificationJSON(doc));
  });

  // Admin-only: list and review queue
  app.get(
    '/verifications',
    { preHandler: [requireAuth, requireRole('admin')] },
    async (req, reply) => {
      const parsed = listQuerySchema.safeParse(req.query);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid query' });
      const filter: Record<string, unknown> = {};
      if (parsed.data.status) filter.status = parsed.data.status;
      const docs = await VerificationRequest.find(filter).sort({ createdAt: -1 });
      return reply.send(docs.map(toVerificationJSON));
    },
  );

  app.patch<{ Params: { id: string } }>(
    '/verifications/:id',
    { preHandler: [requireAuth, requireRole('admin')] },
    async (req, reply) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return reply.code(404).send({ error: 'Not found' });
      }
      const parsed = verificationPatchSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid body' });
      const doc = await VerificationRequest.findById(req.params.id);
      if (!doc) return reply.code(404).send({ error: 'Not found' });
      doc.status = parsed.data.status;
      doc.reviewedBy = new mongoose.Types.ObjectId(req.auth!.sub);
      doc.reviewedAt = new Date();
      await doc.save();

      if (parsed.data.status === 'approved') {
        await User.findByIdAndUpdate(doc.userId, { verifiedAt: new Date() });
      } else {
        await User.findByIdAndUpdate(doc.userId, { verifiedAt: null });
      }
      return reply.send(toVerificationJSON(doc));
    },
  );

  // ── Inventory (admin only) ───────────────────────────────────────────────
  app.get('/inventory', { preHandler: [requireAuth, requireRole('admin')] }, async (_req, reply) => {
    const docs = await InventoryItem.find().sort({ createdAt: -1 });
    return reply.send(docs.map(toInventoryJSON));
  });

  app.post('/inventory', { preHandler: [requireAuth, requireRole('admin')] }, async (req, reply) => {
    const parsed = inventoryCreateSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: 'Invalid body' });
    const doc = await InventoryItem.create(parsed.data);
    return reply.code(201).send(toInventoryJSON(doc));
  });

  app.patch<{ Params: { id: string } }>(
    '/inventory/:id',
    { preHandler: [requireAuth, requireRole('admin')] },
    async (req, reply) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return reply.code(404).send({ error: 'Not found' });
      }
      const parsed = inventoryPatchSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid body' });
      const doc = await InventoryItem.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
      if (!doc) return reply.code(404).send({ error: 'Not found' });
      return reply.send(toInventoryJSON(doc));
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/inventory/:id',
    { preHandler: [requireAuth, requireRole('admin')] },
    async (req, reply) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return reply.code(404).send({ error: 'Not found' });
      }
      const doc = await InventoryItem.findByIdAndDelete(req.params.id);
      if (!doc) return reply.code(404).send({ error: 'Not found' });
      return reply.code(204).send();
    },
  );
}
