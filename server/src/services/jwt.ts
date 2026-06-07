import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config.js';

export type JwtPayload = {
  sub: string;
  role: 'client' | 'contractor' | 'admin' | null;
};

export function signToken(payload: JwtPayload): string {
  const opts: SignOptions = { expiresIn: config.JWT_TTL as SignOptions['expiresIn'] };
  return jwt.sign(payload, config.JWT_SECRET, opts);
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, config.JWT_SECRET);
  if (typeof decoded === 'string') {
    throw new Error('Invalid token payload');
  }
  return decoded as JwtPayload;
}
