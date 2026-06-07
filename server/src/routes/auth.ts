import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { User, toUserJSON } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../services/jwt.js';
import { startOtp, checkOtp } from '../services/twilio.js';
import { formatPhone, normalizeCountryCode, normalizeNational } from '../utils/phone.js';

const startSchema = z.object({
  phoneCountryCode: z.string().min(1),
  phoneNational: z.string().min(1),
});

const verifySchema = z.object({
  phoneCountryCode: z.string().min(1),
  phoneNational: z.string().min(1),
  code: z.string().min(4).max(10),
});

const patchMeSchema = z.object({
  businessName: z.string().optional(),
  displayName: z.string().optional(),
  role: z.enum(['client', 'contractor', 'admin']).optional(),
  profileComplete: z.boolean().optional(),
});

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/auth/otp/start', async (req, reply) => {
    const parsed = startSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const cc = normalizeCountryCode(parsed.data.phoneCountryCode);
    const nn = normalizeNational(parsed.data.phoneNational);
    if (!nn) return reply.code(400).send({ error: 'phoneNational required' });
    try {
      await startOtp(cc, nn);
    } catch (err) {
      req.log.error({ err }, 'Twilio startOtp failed');
      return reply.code(502).send({ error: 'OTP delivery failed' });
    }
    return reply.code(204).send();
  });

  app.post('/auth/otp/verify', async (req, reply) => {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const cc = normalizeCountryCode(parsed.data.phoneCountryCode);
    const nn = normalizeNational(parsed.data.phoneNational);
    const ok = await checkOtp(cc, nn, parsed.data.code).catch((err) => {
      req.log.error({ err }, 'Twilio checkOtp failed');
      return false;
    });
    if (!ok) {
      return reply.code(401).send({ error: 'Invalid code' });
    }

    const phone = formatPhone(cc, nn);
    let user = await User.findOne({ phoneCountryCode: cc, phoneNational: nn });
    if (!user) {
      user = await User.create({
        phoneCountryCode: cc,
        phoneNational: nn,
        phone,
        businessName: '',
        role: null,
        displayName: 'Guest',
        profileComplete: false,
      });
    } else if (user.phone !== phone) {
      user.phone = phone;
      await user.save();
    }

    const token = signToken({ sub: user._id.toString(), role: user.role ?? null });
    return reply.send({ token, user: toUserJSON(user) });
  });

  app.get('/auth/me', { preHandler: requireAuth }, async (req, reply) => {
    const user = await User.findById(req.auth!.sub);
    if (!user) return reply.code(404).send({ error: 'User not found' });
    return reply.send(toUserJSON(user));
  });

  app.patch('/auth/me', { preHandler: requireAuth }, async (req, reply) => {
    const parsed = patchMeSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid body', issues: parsed.error.issues });
    }
    const user = await User.findById(req.auth!.sub);
    if (!user) return reply.code(404).send({ error: 'User not found' });

    const { businessName, displayName, role, profileComplete } = parsed.data;
    if (businessName !== undefined) user.businessName = businessName;
    if (role !== undefined) user.role = role;
    if (profileComplete !== undefined) user.profileComplete = profileComplete;

    if (displayName !== undefined && displayName.trim()) {
      user.displayName = displayName.trim();
    } else if (businessName && businessName.trim()) {
      user.displayName = businessName.trim();
    } else if (role) {
      user.displayName =
        user.displayName && user.displayName !== 'Guest'
          ? user.displayName
          : role === 'admin'
            ? 'Admin'
            : role === 'contractor'
              ? 'Contractor'
              : 'Client';
    }

    await user.save();
    return reply.send(toUserJSON(user));
  });
}
