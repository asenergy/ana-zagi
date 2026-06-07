import type { FastifyReply, FastifyRequest } from 'fastify';
import { verifyToken, type JwtPayload } from '../services/jwt.js';
import { User } from '../models/User.js';

declare module 'fastify' {
  interface FastifyRequest {
    auth?: JwtPayload;
  }
}

export async function requireAuth(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return reply.code(401).send({ error: 'Missing bearer token' });
  }
  const token = header.slice('Bearer '.length).trim();
  try {
    req.auth = verifyToken(token);
  } catch {
    return reply.code(401).send({ error: 'Invalid or expired token' });
  }
}

export function requireRole(role: 'client' | 'contractor' | 'admin') {
  return async function (req: FastifyRequest, reply: FastifyReply): Promise<void> {
    if (!req.auth) {
      return reply.code(401).send({ error: 'Not authenticated' });
    }
    // Trust the JWT first; fall back to a DB lookup so a freshly granted
    // role works without forcing the client to re-issue a token.
    if (req.auth.role === role) return;
    const user = await User.findById(req.auth.sub).select('role');
    if (user?.role === role) {
      req.auth.role = role;
      return;
    }
    return reply.code(403).send({ error: `Requires role ${role}` });
  };
}
