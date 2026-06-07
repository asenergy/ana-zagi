import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { ContractorProfile, toContractorProfileJSON } from '../models/ContractorProfile.js';
import { User } from '../models/User.js';

const patchSchema = z.object({
  headline: z.string().max(200).optional(),
  bio: z.string().max(4000).optional(),
  expertise: z.array(z.string()).optional(),
  serviceAreas: z.array(z.string()).optional(),
  yearsExperience: z.number().int().nonnegative().max(80).optional(),
  certifications: z
    .array(
      z.object({
        name: z.string().min(1),
        issuer: z.string().optional(),
        year: z.string().optional(),
      }),
    )
    .optional(),
});

const portfolioCreateSchema = z.object({
  title: z.string().min(1).max(200),
  buildingTypeId: z.string().min(1),
  location: z.string().min(1),
  year: z.string().min(1),
  description: z.string().optional(),
  imageKey: z.string().optional(),
});

const portfolioPatchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  buildingTypeId: z.string().min(1).optional(),
  location: z.string().min(1).optional(),
  year: z.string().min(1).optional(),
  description: z.string().optional(),
  imageKey: z.string().optional(),
});

async function getOrCreateProfile(userId: string) {
  let doc = await ContractorProfile.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  if (!doc) {
    doc = await ContractorProfile.create({ userId: new mongoose.Types.ObjectId(userId) });
  }
  return doc;
}

export async function contractorRoutes(app: FastifyInstance): Promise<void> {
  app.get('/me/contractor-profile', { preHandler: requireAuth }, async (req, reply) => {
    const profile = await getOrCreateProfile(req.auth!.sub);
    return reply.send(toContractorProfileJSON(profile));
  });

  app.patch('/me/contractor-profile', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const profile = await getOrCreateProfile(req.auth!.sub);
    if (parsed.data.headline !== undefined) profile.headline = parsed.data.headline;
    if (parsed.data.bio !== undefined) profile.bio = parsed.data.bio;
    if (parsed.data.expertise !== undefined) profile.expertise = parsed.data.expertise;
    if (parsed.data.serviceAreas !== undefined) profile.serviceAreas = parsed.data.serviceAreas;
    if (parsed.data.yearsExperience !== undefined) profile.yearsExperience = parsed.data.yearsExperience;
    if (parsed.data.certifications !== undefined) {
      profile.certifications = parsed.data.certifications.map((c) => ({
        name: c.name,
        ...(c.issuer ? { issuer: c.issuer } : {}),
        ...(c.year ? { year: c.year } : {}),
      })) as typeof profile.certifications;
    }
    await profile.save();
    return reply.send(toContractorProfileJSON(profile));
  });

  app.post('/me/contractor-profile/portfolio', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = portfolioCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const profile = await getOrCreateProfile(req.auth!.sub);
    const id = `pi-${randomUUID()}`;
    profile.portfolioItems.push({
      id,
      title: parsed.data.title,
      buildingTypeId: parsed.data.buildingTypeId,
      location: parsed.data.location,
      year: parsed.data.year,
      description: parsed.data.description ?? '',
      imageKey: parsed.data.imageKey ?? '',
    });
    await profile.save();
    const json = toContractorProfileJSON(profile);
    const item = json.portfolioItems.find((p) => p.id === id);
    return reply.code(201).send(item);
  });

  app.patch<{ Params: { itemId: string } }>(
    '/me/contractor-profile/portfolio/:itemId',
    { preHandler: requireAuth },
    async (req, reply) => {
      const parsed = portfolioPatchSchema.safeParse(req.body);
      if (!parsed.success) return reply.code(400).send({ error: 'Invalid body' });
      const profile = await getOrCreateProfile(req.auth!.sub);
      const item = profile.portfolioItems.find((p) => p.id === req.params.itemId);
      if (!item) return reply.code(404).send({ error: 'Portfolio item not found' });
      if (parsed.data.title !== undefined) item.title = parsed.data.title;
      if (parsed.data.buildingTypeId !== undefined) item.buildingTypeId = parsed.data.buildingTypeId;
      if (parsed.data.location !== undefined) item.location = parsed.data.location;
      if (parsed.data.year !== undefined) item.year = parsed.data.year;
      if (parsed.data.description !== undefined) item.description = parsed.data.description;
      if (parsed.data.imageKey !== undefined) item.imageKey = parsed.data.imageKey;
      await profile.save();
      const json = toContractorProfileJSON(profile);
      const updated = json.portfolioItems.find((p) => p.id === req.params.itemId);
      return reply.send(updated);
    },
  );

  app.delete<{ Params: { itemId: string } }>(
    '/me/contractor-profile/portfolio/:itemId',
    { preHandler: requireAuth },
    async (req, reply) => {
      const profile = await getOrCreateProfile(req.auth!.sub);
      const before = profile.portfolioItems.length;
      profile.portfolioItems = profile.portfolioItems.filter(
        (p) => p.id !== req.params.itemId,
      ) as typeof profile.portfolioItems;
      if (profile.portfolioItems.length === before) {
        return reply.code(404).send({ error: 'Portfolio item not found' });
      }
      await profile.save();
      return reply.code(204).send();
    },
  );

  app.get<{ Querystring: { location?: string; specialty?: string } }>(
    '/contractors',
    { preHandler: requireAuth },
    async (req, reply) => {
      const { location, specialty } = req.query;
      const filter: Record<string, unknown> = {};
      if (location) filter.serviceAreas = { $regex: location, $options: 'i' };
      if (specialty) filter.expertise = { $regex: specialty, $options: 'i' };

      const profiles = await ContractorProfile.find(filter).limit(100);
      const userIds = profiles.map((p) => p.userId);
      const users = await User.find({
        _id: { $in: userIds },
        role: 'contractor',
      });
      const usersById = new Map(users.map((u) => [u._id.toString(), u]));

      const items = profiles
        .filter((p) => usersById.has(p.userId.toString()))
        .map((p) => {
          const user = usersById.get(p.userId.toString())!;
          return {
            id: user._id.toString(),
            name: user.displayName,
            specialty: (p.expertise && p.expertise[0]) || 'General',
            rating: 0,
            location: (p.serviceAreas && p.serviceAreas[0]) || '',
            verified: !!user.verifiedAt,
          };
        });
      return reply.send(items);
    },
  );

  app.get<{ Params: { userId: string } }>(
    '/contractors/:userId',
    { preHandler: requireAuth },
    async (req, reply) => {
      if (!mongoose.isValidObjectId(req.params.userId)) {
        return reply.code(404).send({ error: 'Not found' });
      }
      const user = await User.findById(req.params.userId);
      if (!user) return reply.code(404).send({ error: 'Not found' });
      const profile = await ContractorProfile.findOne({ userId: user._id });
      const json = profile
        ? toContractorProfileJSON(profile)
        : toContractorProfileJSON(
            new ContractorProfile({ userId: user._id }) as ContractorProfileDoc,
          );
      return reply.send({
        ...json,
        user: {
          userId: user._id.toString(),
          displayName: user.displayName,
          verified: !!user.verifiedAt,
        },
      });
    },
  );
}

type ContractorProfileDoc = import('../models/ContractorProfile.js').ContractorProfileDoc;
