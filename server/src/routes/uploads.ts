import { mkdir, writeFile, stat, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { presignUpload } from '../services/uploads.js';

const presignSchema = z.object({
  kind: z.enum(['site-update', 'portfolio', 'avatar']),
  contentType: z.string().min(1),
});

const UPLOAD_ROOT = resolve(process.cwd(), 'uploads');

function contentTypeForKey(key: string): string {
  const ext = key.split('.').pop()?.toLowerCase() ?? '';
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    default:
      return 'application/octet-stream';
  }
}

function safeKeyParam(rawKey: string): string | null {
  const decoded = decodeURIComponent(rawKey);
  if (decoded.includes('..') || decoded.startsWith('/')) return null;
  return decoded;
}

export async function uploadsRoutes(app: FastifyInstance): Promise<void> {
  // Accept binary bodies on local-dev PUT only; buffer the body.
  for (const mime of ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/octet-stream']) {
    app.addContentTypeParser(mime, { parseAs: 'buffer' }, (_req, body, done) => {
      done(null, body);
    });
  }

  app.post('/uploads/presign', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = presignSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const result = await presignUpload(parsed.data.kind, req.auth!.sub, parsed.data.contentType);
    return reply.send(result);
  });

  app.put<{ Params: { '*': string }; Body: Buffer }>('/uploads/local/*', async (req, reply) => {
    const rawKey = (req.params as { '*'?: string })['*'] ?? '';
    const key = safeKeyParam(rawKey);
    if (!key) return reply.code(400).send({ error: 'Invalid key' });

    const body = req.body;
    if (!body || !(body instanceof Buffer)) {
      return reply.code(400).send({ error: 'Missing binary body' });
    }
    const filePath = join(UPLOAD_ROOT, key);
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, body);
    return reply.code(204).send();
  });

  app.get<{ Params: { '*': string } }>('/uploads/*', async (req, reply) => {
    const rawKey = (req.params as { '*'?: string })['*'] ?? '';
    const key = safeKeyParam(rawKey);
    if (!key) return reply.code(400).send({ error: 'Invalid key' });
    const filePath = join(UPLOAD_ROOT, key);
    try {
      await stat(filePath);
    } catch {
      return reply.code(404).send({ error: 'Not found' });
    }
    const data = await readFile(filePath);
    reply.header('content-type', contentTypeForKey(key));
    reply.header('cache-control', 'public, max-age=31536000, immutable');
    return reply.send(data);
  });
}
